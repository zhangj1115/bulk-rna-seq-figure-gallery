import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,appendFileSync,renameSync,mkdirSync,readdirSync} from 'node:fs';

const root=path=>new URL('../'+path,import.meta.url);
const base='data/spatial/';
const parse=(file,prefix)=>{
 const text=readFileSync(root(file),'utf8').trim();
 assert.ok(text.startsWith(prefix)&&text.endsWith(';'),file);
 return JSON.parse(text.slice(prefix.length,-1));
};

export function catalog(){
 const rows=parse('data/papers/spatial.js','window.spatialCatalog=');
 const seen=new Set();
 for(const p of rows){
  assert.ok(/^10\.\d+\/[a-z0-9._~-]+$/.test(p.doi)&&!seen.has(p.doi),'空间馆 DOI 缺失或重复');
  seen.add(p.doi);
  assert.ok(p.title&&p.author&&p.fig&&p.plan&&p.panel&&p.steps>0&&p.platform&&p.tags.length,'空间馆题录不完整');
  assert.ok(['species','background','omics'].every(k=>p.study[k].length),'空间研究标签缺失');
  assert.equal(new URL(p.source).protocol,'https:');
  assert.deepEqual(Object.keys(p).sort(),['author','category','doi','family','fig','journal','panel','plan',
   'platform','pmid','source','steps','study','tags','title','year'],'正式索引不得写入核查记录或解读');
  assert.deepEqual(Object.keys(p.study).sort(),['background','comparison','omics','species','technology','tissue','unit']);
 }
 assert.ok(seen.size,'空间馆正式目录为空');
 return rows;
}
export function validateGuide(p,r){
 assert.equal(r.fig,p.fig,'图号不一致');
 assert.equal(r.steps.length,p.steps);
 assert.equal(r.templateCase.plan,p.plan);
 assert.equal(r.templateCase.label,p.panel);
 assert.ok(r.steps.some(step=>step.label===p.panel),'模板面板缺失');
 const [x,y,u,v]=r.crop;
 let boxes=0;
 for(const step of r.steps){
  assert.ok(step.label&&step.task&&step.read&&step.loss&&step.rects?.length,'逐格解读不完整');
  for(const [l,t,h,b] of step.rects){
   assert.ok(x<=l&&l<h&&h<=u&&y<=t&&t<b&&b<=v,'定位框越界');
   boxes++;
  }
 }
 return boxes;
}

export function edition(rows,publicOnly=false){
 if(publicOnly||!existsSync(root(base)))return null;
 const data=parse(base+'papers.js','window.spatialEdition=');
 const manifest=JSON.parse(readFileSync(root(base+'manifest.json'),'utf8'));
 assert.ok(data.enrolled&&data.papers.length===rows.length&&manifest.length===rows.length);
 assert.equal(Object.keys(data.readings).length,rows.length);
 let boxes=0;
 const images=[];
 for(const [i,p] of rows.entries()){
  const original=data.papers[i],entry=manifest[i];
  for(const a of [entry,original]){
   assert.equal(a.doi,p.doi);
   assert.equal(a.fig,p.fig);
  }
  assert.equal(entry.checks,'四项通过');
  assert.equal(entry.status,'正式收录');
  boxes+=validateGuide(p,data.readings[p.doi]);
  const stem=p.doi.replace('/','_');
  assert.equal(original.fileStem,stem);
  for(const name of [stem+'.jpg',stem+'-thumb.jpg']){
   const path=root(base+name);
   assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),entry.hashes[name],name);
   images.push({name,path});
  }
 }
 return {data,boxes,images};
}

const publicDir='data/figures/spatial/';
const guidesPath='data/stories/spatial.js';
const prefix='window.spatialGuides=';
const keys=(o,list)=>Object.fromEntries(list.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
function readerFields(d){
 const guide=keys(d,['fig','question','topic','units','answer','route','borrow','trim','limit','crop','source']);
 guide.reading=keys(d.reading,['title','direction']);
 guide.templateCase=keys(d.templateCase,['plan','label','note','rank']);
 guide.steps=d.steps.map(s=>keys(s,['label','task','read','loss','why','alternative','rects']));
 if(d.overview)guide.overview=d.overview.map(s=>keys(s,['label','task','read','loss']));
 // Only explicitly selected pairs are exported. Licence metadata is independent.
 if(d.license)assert.match(d.license,/^by(?:-nc(?:-nd)?)?\/4\.0$/);
 if(d.hashes){
  assert.ok(d.palette.every(c=>/^#[a-f0-9]{6}$/i.test(c)));
  Object.assign(guide,keys(d,['license','palette','hashes','credit']));
 }
 return guide;
}
const namesFor=doi=>['.jpg','-thumb.jpg'].map(ext=>doi.replace('/','_')+ext);
function validatePublic(p,g){
 const count=validateGuide(p,g);
 assert.deepEqual(g,readerFields(g));
 assert.ok(g.question&&g.answer&&g.borrow&&g.limit&&g.reading.title);
 assert.match(g.source,/^https:\/\/(?:www\.(?:nature|sciencedirect)\.com|www\.science\.org|pmc\.ncbi\.nlm\.nih\.gov|doi\.org)\//);
 assert.doesNotMatch(JSON.stringify(g),/待复核|待人工|精修稿|精读稿|本机|\/Users\/|\.pdf\b|literature\/|file:|<script/i);
 if(g.hashes)assert.deepEqual(Object.keys(g.hashes).sort(),namesFor(p.doi).sort());
 return count;
}
// Explicit editorial export only. Never infer redistribution from a downloaded file.
export function publishGuides(){
 const rows=catalog(),{data}=edition(rows);
 const decisions=JSON.parse(readFileSync(root('literature/spatial/review/public-plates.json'),'utf8'));
 const guides={};
 const names=[];
 for(const [i,p] of rows.entries()){
  const choice=decisions[p.doi];
  assert.equal(choice.fig,p.fig);
  if(choice.hashes&&!choice.license)assert.ok(choice.display,'Missing explicit publication decision: '+p.doi);
  const g=guides[p.doi]=readerFields({...data.papers[i],...data.readings[p.doi],
   source:choice.source,license:choice.license,hashes:choice.hashes,credit:choice.credit});
  validatePublic(p,g);
  if(g.hashes)for(const name of namesFor(p.doi)){
   assert.equal(createHash('sha256').update(readFileSync(root(base+name))).digest('hex'),g.hashes[name]);
   names.push({name,g});
  }
 }
 mkdirSync(root(publicDir),{recursive:true});
 for(const {name,g} of names){
  const jpg=readFileSync(root(base+name));
  // Remove workstation paths from XMP in-place. Preserve all offsets and image bytes.
  if(jpg.includes('stRef:filePath')){
   for(const m of jpg.toString('latin1').matchAll(/stRef:filePath(?:="|>)([^"<]+)/g)){
    const end=m.index+m[0].length;
    jpg.fill(32,end-m[1].length,end);
   }
  }
  assert.ok(!/\/(?:Users|Volumes|home|private)\/|GPSLatitude|GPSLongitude/.test(jpg.toString('latin1')),name);
  g.hashes[name]=createHash('sha256').update(jpg).digest('hex');
  writeFileSync(root(publicDir+name),jpg);
 }
 writeFileSync(root(guidesPath),prefix+JSON.stringify(guides,null,1).replaceAll('<','\\u003c')+';\n');
 return publicEdition(rows).boxes;
}
export function publicEdition(rows=catalog()){
 const guides=parse(guidesPath,prefix);
 assert.equal(Object.keys(guides).length,rows.length);
 const images=[];
 let boxes=0;
 for(const p of rows){
  const g=guides[p.doi];
  boxes+=validatePublic(p,g);
  if(g.hashes)for(const name of namesFor(p.doi)){
   const path=root(publicDir+name);
   const jpg=readFileSync(path);
   assert.equal(jpg.readUInt16BE(0),0xffd8);
   assert.equal(createHash('sha256').update(jpg).digest('hex'),g.hashes[name],name);
   images.push({path,name});
  }
 }
 assert.deepEqual(readdirSync(root(publicDir)).filter(n=>n!=='.DS_Store').sort(),images.map(x=>x.name).sort());
 return {guides,images,boxes};
}

// Stream the plates as individual scripts, never one concatenated 350 MB JS string.
export function packSpatial(page,local,filename){
 const inline=code=>{
  assert.doesNotMatch(code,/<\/script/i);
  return '<script>\n'+code+'\n</script>';
 };
 const read=path=>readFileSync(root(path),'utf8');
 const urls=[...page.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
 assert.ok(urls.includes('src/js/spatial-preview.js')&&urls.at(-1)==='src/js/spatial.js');
 const shell=page.replace(/<nav class="omics-nav"[\s\S]*?<\/nav>/,'')
  .replace(/<link rel="stylesheet" href="(src\/css\/[\w-]+\.css)(?:\?v=[\d.]+)?">/g,(_,url)=>'<style>'+read(url)+'</style>')
  .replace(/<script defer[^>]+><\/script>/g,'').split('</body>');
 assert.equal(shell.length,2);
 const tmp=filename+'.tmp';
 const embed=value=>JSON.stringify(value).replaceAll('<','\\u003c');
 writeFileSync(tmp,shell[0]);
 for(const url of urls){
  if(url!=='src/js/spatial-preview.js'){
   appendFileSync(tmp,inline(read(url)));
   continue;
  }
  const assets=local||publicEdition();
  if(assets.images.length){
   appendFileSync(tmp,inline(`window.spatialImages={};
    function loadPlate(name,b64){
     const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
     window.spatialImages[name]=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    }`));
   for(const {name,path} of assets.images){
    appendFileSync(tmp,inline('loadPlate('+embed(name)+',"'+readFileSync(path,'base64')+'");'));
   }
  }
  appendFileSync(tmp,inline("const spatialAssets='',spatialPreview=Promise.resolve("+
   (local?embed(local.data):'{catalog:window.spatialCatalog,guides:window.spatialGuides}')+');'));
 }
 appendFileSync(tmp,'</body>'+shell[1]);
 renameSync(tmp,filename);
}
