"""Import an explicitly approved DOI/figure list. Normal builds never enroll candidates."""
from pathlib import Path
import argparse, csv, hashlib, json, re, shutil, tempfile

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'data/papers/spatial.js'
LOCAL = ROOT / 'data/spatial'
PREFIX = 'window.spatialCatalog='


def require(ok, message):
    if not ok:
        raise ValueError(message)


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def enroll(source, audit, approved):
    raw = (source / 'papers.js').read_text().strip()
    require(raw.startswith('window.spatialPreviewData='), 'Expected a local review bundle')
    data = json.loads(raw.split('=', 1)[1].rstrip(';'))
    with audit.open(encoding='utf-8-sig') as stream:
        passed = {(r['DOI'], r['图号']) for r in csv.DictReader(stream) if r['结果'] == '四项通过'}
    papers = {p['doi']: p for p in data['papers']}
    require(len(papers) == len(data['papers']), 'Duplicate DOI in review bundle')
    selected, readings, rows = [], {}, []
    for doi, fig in approved:
        require(re.fullmatch(r'10\.\d+/[a-z0-9._~-]+', doi) and doi not in readings, 'Invalid or duplicate DOI')
        p, r = papers[doi], data['readings'][doi]
        require((doi, fig) in passed and p['fig'] == r['fig'] == fig, 'Selection does not match verified figure')
        require(p['fileStem'] == doi.replace('/', '_') and p.get('how') != '图注导读', 'Missing original')
        require(all(p['study'][k] for k in ['species', 'background', 'omics']), 'Incomplete study tags')
        labels = [s['label'] for s in r['steps']]
        case = r['templateCase']
        require(len(labels) == len(set(labels)) == r['n'] and case['label'] in labels, 'Invalid panel set')
        selected.append(p)
        readings[doi] = r
        # Explicit allowlist. Never serialize the review object or its prose into Git.
        row = {k:p[k] for k in ('doi','fig','title','author','year','journal','family','category','platform','pmid','study','tags')}
        row['study'] = {k:p['study'][k] for k in ('species','background','omics','technology','tissue','unit','comparison')}
        row['platform'] = p['platform'] or '平台未标注'
        row.update(source=p.get('source') or 'https://doi.org/' + doi,
                   plan=case['plan'], panel=case['label'], steps=len(labels))
        require(row['source'].startswith('https://'), 'Non-public source URL')
        rows.append(row)
    require(rows, 'Empty selection')
    manifest = []
    with tempfile.TemporaryDirectory(dir=ROOT / 'work') as tmp:
        staging = Path(tmp)
        for p in selected:
            hashes = {}
            for suffix in ('.jpg','-thumb.jpg'):
                name = p['fileStem'] + suffix
                shutil.copyfile(source / name, staging / name)
                blob = (staging / name).read_bytes()
                require(blob.startswith(b'\xff\xd8') and blob.endswith(b'\xff\xd9'), 'Invalid JPEG')
                hashes[name] = hashlib.sha256(blob).hexdigest()
            manifest.append(dict(doi=p['doi'], fig=p['fig'], status='正式收录', checks='四项通过',
                                 display='仅本机，公开展示待确认', hashes=hashes))
        bundle = dict(papers=selected, readings=readings, bookmarks=data['bookmarks'], enrolled=True)
        (staging/'papers.js').write_text('window.spatialEdition='+encode(bundle)+';\n')
        (staging/'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n')
        catalog = PREFIX+'[\n'+',\n'.join(map(encode, rows))+'\n];\n'
        if LOCAL.exists():
            require(all((LOCAL/f.name).is_file() and (LOCAL/f.name).read_bytes()==f.read_bytes()
                        for f in staging.iterdir()), 'Existing local edition differs. Archive it before replacing.')
        else:
            staging.rename(LOCAL)
        CATALOG.write_text(catalog)
    print(f'正式收录 {len(rows)} 张，{sum(r["steps"] for r in rows)} 格，私有图像 {2*len(rows)} 份')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('audit', type=Path)
    parser.add_argument('--approved', type=Path, help='CSV with DOI and 图号 columns. Defaults to the existing roster.')
    args = parser.parse_args()
    if args.approved:
        with args.approved.open(encoding='utf-8-sig') as stream:
            approved = [(r['DOI'], r['图号']) for r in csv.DictReader(stream)]
    else:
        approved = [(r['doi'], r['fig']) for r in json.loads(CATALOG.read_text().strip()[len(PREFIX):].rstrip(';'))]
    enroll(args.source, args.audit, approved)
