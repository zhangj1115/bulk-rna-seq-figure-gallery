import test from 'node:test';
import assert from 'node:assert/strict';
import {generateReadmes,summarize,totals} from '../scripts/build-readme.mjs';

import {catalog,validateGuide,publicEdition} from '../scripts/spatial-edition.mjs';
const paper={doi:'10.1234/Test',fig:'Fig. 2',journal:'Cell',year:'2025',steps:['base']};
test('同文跨馆只计一篇论文，各馆组图独立计数',()=>{
 const rows=[paper,{...paper,doi:'https://doi.org/10.1234/test',fig:'Fig. 4'}];
 assert.deepEqual(totals(rows),{figures:2,papers:1,journals:1});
 assert.throws(()=>summarize(rows.map(r=>({...r,steps:r.steps.length})),[]),/重复/);
});

test('正式索引只收题录，定位校验拒绝错图、错面板和越界坐标',()=>{
 const rows=catalog();
 assert.ok(rows.length>=200);
 for(const p of rows){
  assert.ok(!('reading' in p||'answer' in p||'crop' in p||'fileStem' in p));
  assert.ok(Number.isInteger(p.steps));
 }
 const p={fig:'Fig. 1',steps:1,plan:'layers',panel:'B'};
 const guide={fig:p.fig,steps:[{label:'B',read:'x',task:'y',loss:'z',rects:[[0,0,5,5]]}],
  crop:[0,0,10,10],templateCase:{plan:'layers',label:'B'}};
 assert.equal(validateGuide(p,guide),1);
 assert.throws(()=>validateGuide(p,{...guide,fig:'Fig. 2'}));
 assert.throws(()=>validateGuide({...p,panel:'A'},guide));
 assert.throws(()=>validateGuide(p,{...guide,crop:[0,0,4,4]}));
});

test('两种语言和双馆索引只依赖正式目录，同文跨馆保留两张图',()=>{
 const files=generateReadmes({publicOnly:true});
 const zh=files['README.md'];
 assert.ok(zh.includes('| [常规转录组（Bulk RNA-seq）](bulk.html) |'));
 assert.ok(zh.includes('| [空间转录组（Spatial Transcriptomics）](spatial.html) |'));
 assert.ok(zh.includes('| 出版系列 | 常规转录组（Bulk RNA-seq） | 空间转录组（Spatial Transcriptomics） |'));
 for(const name of ['README.md','README.en.md']){
  const text=files[name];
  const header=text.split('</div>')[0];
  for(const label of ['常规转录组（Bulk RNA-seq）','空间转录组（Spatial Transcriptomics）'])
   assert.ok(header.includes(label));
  assert.doesNotMatch(header,/### Omics Figure Gallery|线上正式版|本地预览|Online release|local preview|[{][{]/);
  const counts=[...header.matchAll(/\.html\) · (\d+) (?:张|figures)/g)].map(m=>Number(m[1]));
  assert.equal(counts.length,2);
  assert.ok(header.includes('[Figures '+(counts[0]+counts[1])+']'));
  assert.match(header,/\[Papers \d+\]/);
  assert.match(text,/^# Omics Figure Gallery$/m);
  assert.ok(text.includes(' | '+catalog().length+' | '+catalog().reduce((n,r)=>n+r.steps,0)+' | '));
  assert.match(text,/\(bulk.html#templates\)/);
  assert.doesNotMatch(text,/<!-- (stats|cases|plans)|output\/releases|spatialPreviewData/);
 }
 const index=files['docs/figures.html'];
 const entries=JSON.parse(index.match(/const records=(.*);/)[1]);
 assert.deepEqual(entries.filter(r=>r.doi==='10.1126/sciadv.aec6749').map(r=>r.fig).sort(),['Fig. 4','Fig. 8']);
 assert.equal(entries.filter(r=>r.gallery==='spatial').length,catalog().length);
 assert.doesNotMatch(index,/spatialEdition|data\/spatial|output\/releases|literature\//);
 assert.match(files['src/assets/banner.svg'],/<title>Omics Figure Gallery<\/title>/);
});

test('双语指南分别列出两馆模板、案例数、组图与工作台入口及对读示例',()=>{
 const files=generateReadmes();
 const guides=['README.md','README.en.md'].map(key=>files[key]);
 const records=JSON.parse(files['docs/figures.html'].match(/const records=(.*);/)[1]);
 for(const gallery of ['bulk','spatial']){
  const rows=records.filter(r=>r.gallery===gallery);
  const tables=guides.map(text=>{
   const links=[...text.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]);
   for(const route of ['design','studio','templates',gallery==='bulk'?'pairs/volcano':'pairs/expression'])
    assert.ok(links.some(link=>link.endsWith(gallery+'.html#'+route)),gallery+' '+route);
   const table=text.split('\n').filter(line=>line.startsWith('| ')&&line.includes(gallery+'.html#templates/'));
   const counts=table.map(line=>{
    const id=line.match(/#templates\/([\w-]+)\)/)[1];
    return [id,Number(line.split('|').at(-2))];
   });
   assert.equal(new Set(counts.map(([id])=>id)).size,new Set(rows.map(r=>r.plan)).size);
   assert.equal(counts.reduce((total,[,n])=>total+n,0),rows.length);
   return counts.sort();
  });
  assert.deepEqual(tables[0],tables[1]);
 }
});

test('空间馆全部 DOI 都有原图和缩略图，展示与文章许可分别核对',()=>{
 const rows=catalog();
 const {guides,images,boxes}=publicEdition(rows);
 assert.ok(boxes>=rows.reduce((n,p)=>n+p.steps,0));
 assert.equal(images.length,2*rows.length);
 for(const {doi} of rows){
  const g=guides[doi];
  assert.ok(g.steps.every(s=>s.read&&s.task&&s.loss));
  assert.deepEqual(Object.keys(g.reading).sort(),['direction','title']);
  assert.match(g.source,/\/figures?\/|#(?:fig|F)\d+/);
  const stem=doi.replace('/','_');
  assert.ok(g.hashes[stem+'.jpg']&&g.hashes[stem+'-thumb.jpg']&&g.palette.length);
  if(g.license)assert.match(g.license,/^by(?:-nc(?:-nd)?)?\/4\.0$/);
 }
});
