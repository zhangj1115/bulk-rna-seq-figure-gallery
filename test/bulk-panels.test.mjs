import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const files=['data/papers/papers','data/stories/stories','data/comparisons/comparisons','data/templates/templates'];
const source=files.map(x=>readFileSync(new URL('../'+x+'.js',import.meta.url),'utf8')).join('\n');
const {PAPERS,STORIES,PAIRS,PLAN_CASES,COMPANIONS}=runInNewContext(source+';({PAPERS,STORIES,PAIRS,PLAN_CASES,COMPANIONS})');
const figures=[
 ['10.1016/j.isci.2026.118280','fig4','B–D','trait'],
 ['10.1038/s41698-026-01703-8','Fig1','A–O','candidate'],
 ['10.1016/j.isci.2026.118291','fig3','D','replicate'],
 ['10.1038/s43856-026-01880-4','Fig1','A–D','pathway'],
 ['10.1038/s43856-026-01887-x','Fig4','A–D','rescue']
];
const story=id=>STORIES.find(s=>s.id===id);

test('canonical DOI keys identify every paper, figure and story',()=>{
 const entries=[...Object.entries(PAPERS),...Object.entries(COMPANIONS)];
 assert.equal(new Set(entries.map(([key])=>key)).size,entries.length);
 for(const [key,paper] of entries){
  assert.match(key,/^10\.\d{4,9}\/[a-z0-9._-]+$/);
  assert.equal(paper.id,key);
  assert.equal(paper.doi,key);
  const stem='data/figures/'+key.replace('/','_');
  assert.equal(paper.src.slice(0,paper.src.lastIndexOf('.')),stem);
 }
 assert.deepEqual(STORIES.map(s=>s.id).sort().join(' '),Object.keys(PAPERS).sort().join(' '));
});

test('R1 counts bulk evidence separately from the array and single-cell comparison',()=>{
 const comparison=COMPANIONS["10.1038/s41540-026-00817-w"];
 assert.equal(comparison.pmid,'43126915');
 assert.equal(story(comparison.id),undefined);
 assert.equal(PAPERS[comparison.id],undefined);
 assert.ok(comparison.companion);
 assert.equal(PAPERS["10.1038/s41540-026-00820-1"].fig,3);
 assert.equal(story('10.1038/s41540-026-00820-1').bulk,'D、H');
 assert.ok(!story('10.1038/s41540-026-00820-1').tags.includes('WGCNA'));
 assert.equal(PAPERS["10.1016/j.celrep.2026.118447"].fig,2);
 assert.ok(story('10.1016/j.celrep.2026.118447').tags.includes('WGCNA'));
 const ids=['10.1016/j.celrep.2026.118447','10.1038/s41564-026-02532-y','10.1016/j.isci.2026.118310','10.1038/s41540-026-00820-1','10.1016/j.isci.2026.117858'];
 const cases=[...ids.map(story),comparison];
 for(const s of cases){
  const paper=PAPERS[s.id]||comparison;
  assert.match(paper.caption,/^https:\/\//);
  assert.equal(s.omissions.length,s.steps.length);
  assert.ok(s.omissions.every(text=>text.trim().length>0));
 }
 assert.equal(cases.reduce((n,s)=>n+s.steps.length,0),25);
});

test('figure links retain PMC anchor case, bulk panel scope and template mapping',()=>{
 for(const [id,anchor,bulk,template] of figures){
  const p=PAPERS[id];
  assert.equal(p.doi,id);
  assert.equal(p.anchor,anchor);
  assert.ok(p.source.includes('/'+p.pmc+'.'));
  assert.equal(story(id).bulk,bulk);
  assert.ok(PLAN_CASES[template].some(([key])=>key===id));
 }
});

test('the ten additional R1 figures keep panel scope, reading steps and template links',()=>{
 const additions=[
  ['10.1038/s41698-026-01680-y','Fig3','a、c、e、h、i','trait','h–i'],
  ['10.1038/s43856-026-01879-x','Fig2','a、b','phenotype','b 上'],
  ['10.1038/s42003-026-11333-2','Fig6','A–D','context','A 左'],
  ['10.1038/s41698-026-01672-y','Fig3','B 中的 RNA、C','omics','B'],
  ['10.1038/s41467-026-79439-z','Fig7','b–e、f 的表达端','omics','f–i'],
  ['10.1016/j.isci.2026.118286','fig2','B–E','candidate','C'],
  ['10.1016/j.isci.2026.118307','fig5','A–C','time','B'],
  ['10.1038/s41598-026-68270-7','Fig4','a–e','shared','d–e'],
  ['10.1038/s41467-026-80155-x','Fig7','A–C、D 的样本表达','pathway','D'],
  ['10.1038/s41598-026-76299-x','Fig5','D、E','origin','C']
 ];
 let total=0;
 for(const [id,anchor,bulk,template,panel] of additions){
  const record=PAPERS[id],s=story(id);
  assert.equal(record.anchor,anchor);
  assert.ok(record.caption.endsWith('/'+record.pmc+'/#'+anchor));
  assert.equal(s.bulk,bulk);
  assert.equal(s.tags.includes('WGCNA'),id==='10.1038/s41698-026-01680-y');
  const example=PLAN_CASES[template].find(([key])=>key===id);
  assert.equal(s.steps[example[1]][0],panel);
  assert.equal(s.omissions.length,s.steps.length);
  assert.ok(s.omissions.every(text=>text.trim().length>0));
  total+=s.steps.length;
 }
 assert.equal(total,36);
});

test('WGCNA comparison opens the module–trait panels and excludes other networks',()=>{
 const pairs=PAIRS.filter(([name])=>name==='WGCNA');
 assert.equal(pairs.length,1);
 for(const [i,[id]] of figures.entries()){
  assert.equal(story(id).tags.includes('WGCNA'),i<2,id);
  if(i<2){
   const [linked,step]=pairs[0][i+2];
   assert.equal(linked,id);
   assert.equal(story(id).steps[step][0],'C');
  }
 }
});

test('R2 links each of its 15 figures to the intended panel and keeps reused modules separate',()=>{
 const expected=[
  ["10.1038/s41467-024-47000-5", "Fig1", "A–C", "context", "B"],
  ["10.1016/j.isci.2021.102831", "fig4", "A–B", "candidate", "B · darkred"],
  ["10.1016/j.isci.2026.117408", "fig5", "A–D", "trait", "A"],
  ["10.1038/s41467-023-41857-8", "Fig8", "a、c–g", "time", "g"],
  ["10.1038/s41467-019-14266-z", "Fig2", "a–b", "time", "b · 下排"],
  ["10.1126/sciadv.ads2905", "F3", "A–F", "shared", "D、E"],
  ["10.1038/s41467-025-60987-9", "Fig1", "a–f", "phenotype", "a–b"],
  ["10.1016/j.isci.2025.114119", "fig1", "A–D", "context", "D"],
  ["10.1126/sciadv.aeg6821", "F4", "A–C", "omics", "D–E"],
  ["10.1016/j.isci.2026.118455", "fig3", "A–G", "context", "D–F"],
  ["10.1038/s42003-026-09818-1", "Fig3", "A–C", "rescue", "B"],
  ["10.1038/s42003-022-03339-3", "Fig5", "a–d", "context", "c–d"],
  ["10.1126/sciadv.abf2283", "F1", "C–E", "candidate", "E"],
  ["10.1016/j.isci.2025.113272", "fig2", "A 左侧、D 的 mRNA 曲线", "omics", "D"],
  ["10.1038/s41467-024-45966-w", "Fig1", "b", "shared", "b · 右"]
 ];
 const batch=STORIES.filter(s=>s.batch==='R2');
 assert.equal(batch.length,expected.length);
 assert.equal(batch.reduce((n,s)=>n+s.steps.length,0),50);
 for(const [id,anchor,bulk,template,panel] of expected){
  const s=story(id),p=PAPERS[id];
  assert.equal(s.id,p.doi);
  assert.equal(s.bulk,bulk);
  assert.equal(p.anchor,anchor);
  assert.ok(p.caption.endsWith('/'+p.pmc+'/#'+anchor));
  assert.equal(s.steps.length,s.omissions.length);
  assert.ok(s.omissions.every(text=>text.trim()));
  assert.equal(s.tags.includes('WGCNA'),["10.1016/j.isci.2021.102831","10.1016/j.isci.2026.117408","10.1038/s41467-023-41857-8","10.1038/s41467-019-14266-z"].includes(id));
  if(id==="10.1038/s41467-025-60987-9")assert.ok(s.tags.includes('既有WGCNA模块'));
  const example=PLAN_CASES[template].find(([key])=>key===id);
  assert.equal(s.steps[example[1]][0],panel);
 }
});

test('R3 keeps the 15 approved figures, their 54 steps, caveats and template panels',()=>{
 const expected=[
  ["10.1016/j.xcrm.2025.102461", "fig4", "A–C、E–F 的 RF8 评分", "replicate", "A"],
  ["10.1016/j.isci.2021.102451", "fig6", "整图", "trait", "M8、M11"],
  ["10.1016/j.isci.2024.111423", "fig2", "A–E", "candidate", "C"],
  ["10.1016/j.isci.2026.117038", "fig2", "A–J", "replicate", "D–E、I–J"],
  ["10.1038/s41467-025-66366-8", "Fig3", "a、b 的转录组部分与 c 的 B 细胞表达特征", "trait", "c"],
  ["10.1016/j.isci.2025.112804", "fig6", "A–D", "replicate", "E"],
  ["10.1038/s41467-021-24981-1", "Fig3", "A–C", "origin", "B"],
  ["10.1038/s42003-021-02000-9", "Fig4", "A、B", "context", "A · CD4"],
  ["10.1038/s41467-019-10769-x", "Fig2", "b–e 的小鼠部分", "time", "d"],
  ["10.1038/s41467-025-66504-2", "Fig6", "b、c 及 f 的 bulk 列", "origin", "d、e"],
  ["10.1016/j.isci.2026.114639", "fig2", "A–C、G–H 转录端", "omics", "G、H"],
  ["10.1038/s41467-020-17704-5", "Fig1", "e、f", "phenotype", "f"],
  ["10.1038/s41467-025-67134-4", "Fig5", "A–D", "rescue", "G–I"],
  ["10.1016/j.isci.2026.118396", "fig4", "B–D", "pathway", "C、D"],
  ["10.1016/j.isci.2025.114542", "fig4", "A–E", "shared", "C"]
 ];
 const batch=STORIES.filter(s=>s.batch==='R3');
 assert.equal(batch.length,expected.length);
 assert.equal(batch.reduce((n,s)=>n+s.steps.length,0),54);
 for(const [id,anchor,bulk,template,panel] of expected){
  const s=story(id),p=PAPERS[id];
  assert.equal(s.id,p.doi);
  assert.equal(s.bulk,bulk);
  assert.equal(p.anchor,anchor);
  assert.ok(p.caption.endsWith('/'+p.pmc+'/#'+anchor));
  assert.ok(s.peerId!==id && story(s.peerId)?.batch==='R3');
  assert.equal(s.steps.length,s.omissions.length);
  assert.ok(s.omissions.every(text=>text.trim()));
  assert.equal(s.tags.includes('WGCNA'),["10.1016/j.isci.2021.102451","10.1016/j.isci.2024.111423","10.1038/s41467-021-24981-1","10.1016/j.isci.2025.114542"].includes(id));
  assert.equal(!!s.reviewNote,["10.1016/j.isci.2021.102451","10.1038/s41467-025-66366-8","10.1038/s41467-021-24981-1","10.1038/s41467-020-17704-5","10.1016/j.isci.2026.118396"].includes(id));
  const example=PLAN_CASES[template].find(([key])=>key===id);
  assert.equal(s.steps[example[1]][0],panel);
 }
});

test('the gallery header and study counts stay in sync when the corpus changes',()=>{
 const html=readFileSync(new URL('../bulk.html',import.meta.url),'utf8');
 assert.equal(Number(html.match(/组图画廊 <b>(\d+)<\/b>/)[1]),STORIES.length);
 assert.equal(Object.keys(PAPERS).length,STORIES.length);
 const progress=html.match(/本地已收录 (\d+) 张 bulk 组图、(\d+) 步解读/);
 if(progress){
  assert.equal(Number(progress[1]),STORIES.length);
  assert.equal(Number(progress[2]),STORIES.reduce((n,s)=>n+s.steps.length,0));
 }
});
