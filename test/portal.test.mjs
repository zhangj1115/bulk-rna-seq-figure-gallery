import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const roster=JSON.parse(read('data/papers/spatial.js').split('window.spatialCatalog=')[1].trim().slice(0,-1));
const home=read('index.html'),bulk=read('bulk.html'),spatial=read('spatial.html');

test('the portal points at independent galleries; legacy URLs keep their original target',()=>{
  for(const name of ['bulk','spatial'])assert.ok(home.includes('href="'+name+'.html"'));
  assert.doesNotMatch(home,/data\/(papers|stories)\//);
  const {legacyBulkURL}=runInNewContext(read('src/js/portal.js')+';({legacyBulkURL})',{
    URL,location:{href:'https://example.org/gallery/'},addEventListener(){}
  });
  for(const root of ['https://example.org/gallery/','file:///tmp/gallery/']){
    for(const path of ['','index.html']){
      for(const hash of ['#fig-pmc13818257','#fig-10.1016/j.isci.2026.118280','#templates','#templates/pathway','#pairs','#pairs/wgcna','#design','#studio']){
        assert.equal(legacyBulkURL(root+path+'?test=1'+hash),root+'bulk.html?test=1'+hash);
      }
      for(const suffix of ['','#unrelated','#studio-extra'])assert.equal(legacyBulkURL(root+path+suffix),null);
    }
  }
});

test('all omics galleries use the Bulk header, controls, viewer and shared code',()=>{
  const order=['saved','about','support','theme','wallBtn','random','search','journal','sort','collapse',
    'journals','years','topics','types','studyToggle','gallery','detail','stage','plate','fit','article'];
  for(const page of [bulk,spatial]){
    assert.match(page,/href="src\/css\/gallery\.css/);
    assert.match(page,/src="src\/js\/gallery-core\.js/);
    assert.match(page,/src="src\/js\/study-filters\.js/);
    assert.match(page,/class="codebadge">生信技能树出品/);
    let previous=-1;
    for(const id of order){
      const index=page.indexOf('id="'+id+'"');
      assert.ok(index>previous,id);
      previous=index;
    }
    assert.deepEqual(Array.from(page.matchAll(/data-layout="(\w+)"/g),m=>m[1]),['masonry','grid','compact']);
  }
  assert.match(bulk,/href="spatial.html"/);
  assert.match(spatial,/href="bulk.html"/);
});

test('the portal only needs counts and only local readers can load matching private plates',async()=>{
  assert.doesNotMatch(home,/spatial-preview|data\/papers/);
  for(const url of ['https://example.org/','file:///tmp/spatial.html','http://127.0.0.1:8765/spatial.html']){
   for(const valid of [true,false]){
    const requests=[],spatialGuides={};
    const document={createElement:()=>({}),head:{append(script){requests.push(script.src);script.onload()}}};
    const spatialEdition={enrolled:true,papers:valid?roster:[]};
    const result=await runInNewContext(read('src/js/spatial-preview.js')+';spatialPreview',
      {location:new URL(url),document,window:{spatialEdition,spatialCatalog:roster,spatialGuides}});
    const local=!url.startsWith('https:');
    assert.deepEqual(requests,local?['data/spatial/papers.js']:[]);
    if(local&&valid)assert.equal(result,spatialEdition);
    else {assert.equal(result.catalog,roster);assert.equal(result.guides,spatialGuides)}
   }
  }
});

test('preview counts separate simulated examples from papers; every panel has a reason and a valid locator',()=>{
  const count=runInNewContext(read('data/stories/stories.js')+';STORIES.length');
  assert.ok(home.includes('data-count="bulk">'+count+'</b>'));
  const ctx={URL,Blob,window:{},document:{querySelectorAll:()=>[]}};
  const examples=runInNewContext(read('src/js/figure-art.js')+'\n'+read('src/js/spatial-examples.js')+';spatialExamples',ctx);
  assert.ok(spatial.includes('论文组图 <b>'+roster.length+'</b>'));
  assert.ok(spatial.includes('教学示例 <b>'+examples.length+'</b>'));
  assert.ok(home.includes('data-count="spatial">'+roster.length+' 张论文组图'));
  assert.equal(new Set(examples.map(e=>e.id)).size,examples.length);
  for(const example of examples){
    assert.ok(example.id.startsWith('example-')&&!example.doi&&!example.journal);
    const plate=ctx.window.spatialPlate(example.panels);
    assert.equal(plate.boxes.length,example.panels.length);
    for(const [x,y,w,h] of plate.boxes)assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=100.0001&&y+h<=100.0001);
    for(const panel of example.panels)assert.ok(panel.length===5&&panel.every(Boolean));
    URL.revokeObjectURL(plate.src);
  }
});

test('the two homepages keep the same five tabs, layout switches and publication rows',()=>{
  const nav=page=>page.match(/<nav class="tabs"[^>]*>([\s\S]*?)<\/nav>/)[1].replace(/<b>\d+<\/b>/g,'');
  assert.equal(nav(spatial),nav(bulk));
  const included=page=>Array.from(page.matchAll(/href="(src\/css\/[^"?]+\.css)/g),m=>m[1]);
  assert.deepEqual(included(spatial).slice(0,included(bulk).length),included(bulk));
  const facets=page=>page.split('<div id="facets">')[1].split('<div id="studyBar">')[0]
    .replace(/<small class="publication-note">.*?<\/small>/,'');
  assert.equal(facets(spatial),facets(bulk));
  assert.doesNotMatch(spatial,/id="journal"[^>]*disabled/);
  assert.doesNotMatch(spatial,/id="(?:papers|demos)Btn"/);
});

const examples=runInNewContext(read('src/js/spatial-examples.js')+'\n'+read('data/templates/spatial.js')+
  ';({spatialExamples,PLANS,PAIRS,PLAN_CASES,spatialFacets})');
test('spatial templates work independently of local papers and teaching comparisons',()=>{
  const {spatialExamples,PLANS,PAIRS,PLAN_CASES,spatialFacets}=examples;
  for(const [id,n] of [['wallBtn',roster.length],['plansBtn',PLANS.length],['pairsBtn',PAIRS.length]]){
    assert.ok(spatial.split('id="'+id+'"')[1].split('</button>')[0].includes('<b>'+n+'</b>'));
  }
  const ids=new Set(PLANS.map(p=>p.id));
  assert.equal(ids.size,12);
  assert.equal(new Set(PLANS.map(p=>p.group)).size,4);
  assert.ok(spatialExamples.every(e=>ids.has(e.id.slice(8))));
  const ctx={window:{},document:{querySelectorAll:()=>[]}};
  runInNewContext(read('src/js/figure-art.js'),ctx);
  for(const plan of PLANS){
    assert.equal(PLAN_CASES[plan.id].length,0);
    assert.ok(ids.has(plan.alternate)&&plan.alternate!==plan.id);
    assert.ok(plan.trim&&plan.layout&&plan.need&&plan.plus&&plan.limit&&plan.titles.length===2);
    assert.equal(plan.panels.length,6);
    assert.equal(new Set(plan.panels.map(row=>row[0])).size,6);
    for(const row of plan.panels){
      assert.ok(row.length===5&&row.every(Boolean));
      const svg=ctx.window.spatialSketch(row[0]);
      assert.match(svg,/<(path|circle|g|text)\b|<rect.*<rect/);
      assert.doesNotMatch(svg,/undefined|NaN/);
    }
  }
  for(const [type,,a,b] of PAIRS){
    assert.notEqual(a[0],b[0]);
    for(const [id,i] of [a,b]){
      const source=spatialExamples.find(e=>e.id===id);
      assert.ok(source.tags.includes(type)&&source.panels[i]);
    }
  }
  for(const field of ['tissue','unit','comparison']){
    for(const e of spatialExamples)assert.ok(spatialFacets[field].includes(e.study[field]));
  }
  assert.equal(spatialFacets.technology.length,0);
  assert.ok(spatialExamples.every(e=>!e.study.technology.length));
});

test('spatial filters label units in both languages and count multi-platform figures once',()=>{
  const model=runInNewContext(read('src/js/spatial-examples.js')+'\n'+read('src/js/study-filters.js')+
    ';({spatialStudy,spatialLabels,spatialFacets,studySelection,studyCounts,matchesStudy})');
  const {spatialStudy,spatialLabels,spatialFacets,studySelection,studyCounts,matchesStudy}=model;
  assert.deepEqual(Object.values(spatialLabels),['物种','研究背景','联合组学','组织背景','分析单位','比较方式','空转技术']);
  assert.ok(!('validation' in studySelection()));
  for(const [unit,label] of Object.entries({'点位':'spots(点)','细胞':'cells(细胞)','网格':'bins(网格)','区域':'regions(区域)','微珠':'beads(微珠)'})){
    assert.equal(spatialStudy({unit}).unit,label);
  }
  spatialFacets.technology=['Visium','Visium HD','Xenium'];
  const entries=[['点位',['Visium']],['细胞',['Xenium']],['网格',['Visium HD','Xenium']]].map(
    ([unit,technology])=>({study:spatialStudy({unit,technology})}));
  const selected=studySelection();
  const matched=()=>entries.filter(x=>matchesStudy(x.study,selected));
  selected.technology.add('Visium HD').add('Xenium');
  assert.equal(matched().length,2);
  const counts=studyCounts(entries,selected,'technology');
  assert.equal(counts.get(''),3);
  assert.equal(counts.get('Xenium'),2);
  assert.equal(counts.get('Visium'),1);
  selected.unit.add('bins(网格)');
  assert.equal(matched().length,1);
  assert.equal(studyCounts(entries,selected,'technology').get('Visium'),0);
});

test('spatial study tags combine across rows, without double counting or tagging teaching examples',()=>{
  const {spatialExamples,spatialStudy,studySelection,matchesStudy,studyCounts}=runInNewContext(
    read('src/js/spatial-examples.js')+'\n'+read('src/js/study-filters.js')+
    ';({spatialExamples,spatialStudy,studySelection,matchesStudy,studyCounts})');
  const study=spatialStudy({species:['人源','小鼠','跨物种'],background:['肿瘤','免疫与炎症'],omics:['scRNA-seq','蛋白组']});
  const selected=studySelection();
  selected.species.add('人源').add('小鼠');
  selected.background.add('肿瘤');
  selected.omics.add('scRNA-seq').add('蛋白组');
  assert.ok(matchesStudy(study,selected));
  assert.equal(studyCounts([{study}],selected,'species').get(''),1);
  assert.ok(spatialExamples.every(({study})=>!study.species.length&&!study.background.length&&!study.omics.length));
  selected.background.clear();
  selected.background.add('衰老');
  assert.ok(!matchesStudy(study,selected));
});

test('Slide-seq filters pool versions once per figure while retaining the reported technology',()=>{
  const {spatialStudy,spatialFacets,studySelection,studyCounts,matchesStudy}=runInNewContext(
    read('src/js/spatial-examples.js')+'\n'+read('src/js/study-filters.js')+
    ';({spatialStudy,spatialFacets,studySelection,studyCounts,matchesStudy})');
  const versions=['Slide-seq','Slide-seqV2','Slide-seq V2','SlideSeqV2'];
  const originals=versions.map(v=>[v]).concat([['Slide-seq','Slide-seqV2','Visium'],['Slide-tags']]);
  const entries=originals.map(technology=>({study:spatialStudy({technology})}));
  spatialFacets.technology=[...new Set(entries.flatMap(e=>e.study.technology))];
  assert.deepEqual(spatialFacets.technology,['Slide-seq','Visium','Slide-tags']);
  const selection=studySelection();
  const counts=studyCounts(entries,selection,'technology');
  assert.equal(counts.get('Slide-seq'),5);
  assert.equal(counts.get('Slide-tags'),1);
  assert.equal(counts.get('Visium'),1);
  assert.ok(!counts.has('Slide-seqV2'));
  assert.deepEqual(originals[4],['Slide-seq','Slide-seqV2','Visium']);
  selection.technology.add('Slide-seq');
  assert.equal(entries.filter(e=>matchesStudy(e.study,selection)).length,5);
  selection.technology.add('Visium');
  assert.equal(entries.filter(e=>matchesStudy(e.study,selection)).length,5);
});

test('featured reading links and captions agree with the actual gallery records',()=>{
  const {PAPERS,STORIES}=runInNewContext(read('data/papers/papers.js')+'\n'+read('data/stories/stories.js')+';({PAPERS,STORIES})');
  const links=Array.from(home.matchAll(/<a href="(bulk|spatial)\.html#fig-([^"]+)">(.*?)<\/a>/g));
  assert.ok(links.length>=2);
  for(const [,gallery,id,html] of links){
    const example=gallery==='spatial';
    const item=(example?examples.spatialExamples:STORIES).find(s=>s.id===id);
    assert.ok(item&&html.includes(item.q)&&html.includes(item.route));
    if(example)assert.match(html,/模拟示例/);
    else assert.ok(html.includes(PAPERS[id].journal)&&html.includes('Fig. '+PAPERS[id].fig));
  }
});

test('总入口、分馆标题和切换导航统一使用中文（英文）',()=>{
 for(const [page,label] of [[bulk,'常规转录组（Bulk RNA-seq）'],[spatial,'空间转录组（Spatial Transcriptomics）']]){
  const plain=html=>html.replace(/<[^>]+>/g,'');
  assert.ok(plain(home).includes(label));
  assert.equal(plain(page.match(/<h1>.*?<\/h1>/)[0]),label);
  for(const gallery of [bulk,spatial])assert.ok(plain(gallery.match(/<nav class="omics-nav"[^]*?<\/nav>/)[0]).includes(label));
 }
});

test('both galleries and all public entry points use the same Pages and repository URLs',()=>{
 const base='https://zhangj1115.github.io/omics-figure-gallery/';
 const repo='https://github.com/zhangj1115/omics-figure-gallery';
 for(const [html,part] of [[home,''],[bulk,'bulk.html'],[spatial,'spatial.html']]){
  assert.ok(html.includes('rel="canonical" href="'+base+part+'"'));
  assert.ok(html.includes(repo+'/'));
 }
 for(const path of ['src/js/omics.js','scripts/sync-about.mjs','README.md','README.en.md','docs/figures.md']){
  const source=read(path);
  assert.ok(source.includes(base),path);
  assert.doesNotMatch(source,/zhangj1115(?:\.github\.io)?\/bulk-rna-seq-figure-gallery\b/);
 }
});
