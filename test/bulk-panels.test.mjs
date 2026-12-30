import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const files=['data/papers/papers','data/stories/stories','data/comparisons/comparisons','data/templates/templates'];
const source=files.map(x=>readFileSync(new URL('../'+x+'.js',import.meta.url),'utf8')).join('\n');
const {PAPERS,STORIES,PAIRS,PLAN_CASES,COMPANIONS}=runInNewContext(source+';({PAPERS,STORIES,PAIRS,PLAN_CASES,COMPANIONS})');
const figures=[
 ['pmc13818257','10.1016/j.isci.2026.118280','fig4','B–D','trait'],
 ['pmc13893719','10.1038/s41698-026-01703-8','Fig1','A–O','candidate'],
 ['pmc13841537','10.1016/j.isci.2026.118291','fig3','D','replicate'],
 ['pmc13848813','10.1038/s43856-026-01880-4','Fig1','A–D','pathway'],
 ['pmc13889730','10.1038/s43856-026-01887-x','Fig4','A–D','rescue']
];
const story=id=>STORIES.find(s=>s.id===id);

test('R1 counts bulk evidence separately from the array and single-cell comparison',()=>{
 const comparison=COMPANIONS.pmc13830796;
 assert.equal(comparison.pmid,'43126915');
 assert.equal(story(comparison.id),undefined);
 assert.equal(PAPERS[comparison.id],undefined);
 assert.ok(comparison.companion);
 assert.equal(PAPERS.pmc13848867.fig,3);
 assert.equal(story('pmc13848867').bulk,'D、H');
 assert.ok(!story('pmc13848867').tags.includes('WGCNA'));
 assert.equal(PAPERS.pmid43138045.fig,2);
 assert.ok(story('pmid43138045').tags.includes('WGCNA'));
 const ids=['pmid43138045','pmid43187718','pmc13817767','pmc13848867','pmc13818946'];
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
 for(const [id,doi,anchor,bulk,template] of figures){
  const p=PAPERS[id];
  assert.equal(p.doi,doi);
  assert.equal(p.anchor,anchor);
  assert.ok(p.source.includes('/'+p.pmc+'.'));
  assert.equal(story(id).bulk,bulk);
  assert.ok(PLAN_CASES[template].some(([key])=>key===id));
 }
});

test('the ten additional R1 figures keep panel scope, reading steps and template links',()=>{
 const additions=[
  ['pmc13855906','Fig3','a、c、e、h、i','trait','h–i'],
  ['pmc13882068','Fig2','a、b','phenotype','b 上'],
  ['pmc13855890','Fig6','A–D','context','A 左'],
  ['pmc13874436','Fig3','B 中的 RNA、C','omics','B'],
  ['pmc13820704','Fig7','b–e、f 的表达端','omics','f–i'],
  ['pmc13832515','fig2','B–E','candidate','C'],
  ['pmc13834705','fig5','A–C','time','B'],
  ['pmc13814807','Fig4','a–e','shared','d–e'],
  ['pmc13869781','Fig7','A–C、D 的样本表达','pathway','D'],
  ['pmc13808878','Fig5','D、E','origin','C']
 ];
 let total=0;
 for(const [id,anchor,bulk,template,panel] of additions){
  const record=PAPERS[id],s=story(id);
  assert.equal(record.anchor,anchor);
  assert.ok(record.caption.endsWith('/'+record.pmc+'/#'+anchor));
  assert.equal(s.bulk,bulk);
  assert.equal(s.tags.includes('WGCNA'),id==='pmc13855906');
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
  ["R2-01", "pmc11252308", "Fig1", "A–C", "context", "B"],
  ["R2-02", "pmc8326195", "fig4", "A–B", "candidate", "B · darkred"],
  ["R2-03", "pmc13573676", "fig5", "A–D", "trait", "A"],
  ["R2-04", "pmc10545679", "Fig8", "a、c–g", "time", "g"],
  ["R2-05", "pmc6978526", "Fig2", "a–b", "time", "b · 下排"],
  ["R2-06", "pmc12513425", "F3", "A–F", "shared", "D、E"],
  ["R2-07", "pmc12223067", "Fig1", "a–f", "phenotype", "a–b"],
  ["R2-08", "pmc12756580", "fig1", "A–D", "context", "D"],
  ["R2-09", "pmc13826996", "F4", "A–C", "omics", "D–E"],
  ["R2-10", "pmc13882990", "fig3", "A–G", "context", "D–F"],
  ["R2-11", "pmc13039344", "Fig3", "A–C", "rescue", "B"],
  ["R2-12", "pmc9065075", "Fig5", "a–d", "context", "c–d"],
  ["R2-13", "pmc7968847", "F1", "C–E", "candidate", "E"],
  ["R2-14", "pmc12396305", "fig2", "A 左侧、D 的 mRNA 曲线", "omics", "D"],
  ["R2-15", "pmc11063075", "Fig1", "b", "shared", "b · 右"]
 ];
 const batch=STORIES.filter(s=>s.batchId?.startsWith('R2-'));
 assert.equal(batch.length,expected.length);
 assert.equal(batch.reduce((n,s)=>n+s.steps.length,0),50);
 for(const [no,id,anchor,bulk,template,panel] of expected){
  const s=story(id),p=PAPERS[id];
  assert.equal(s.batchId,no);
  assert.equal(s.bulk,bulk);
  assert.equal(p.anchor,anchor);
  assert.ok(p.caption.endsWith('/'+p.pmc+'/#'+anchor));
  assert.equal(s.steps.length,s.omissions.length);
  assert.ok(s.omissions.every(text=>text.trim()));
  assert.equal(s.tags.includes('WGCNA'),['R2-02','R2-03','R2-04','R2-05'].includes(no));
  if(no==='R2-07')assert.ok(s.tags.includes('既有WGCNA模块'));
  const example=PLAN_CASES[template].find(([key])=>key===id);
  assert.equal(s.steps[example[1]][0],panel);
 }
});

test('R3 keeps the 15 approved figures, their 54 steps, caveats and template panels',()=>{
 const expected=[
  ["R3-01", "pmc12765840", "fig4", "A–C、E–F 的 RF8 评分", "replicate", "A"],
  ["R3-02", "pmc8111681", "fig6", "整图", "trait", "M8、M11"],
  ["R3-03", "pmc11648249", "fig2", "A–E", "candidate", "C"],
  ["R3-04", "pmc13486859", "fig2", "A–J", "replicate", "D–E、I–J"],
  ["R3-05", "pmc12727815", "Fig3", "a、b 的转录组部分与 c 的 B 细胞表达特征", "trait", "c"],
  ["R3-06", "pmc12375241", "fig6", "A–D", "replicate", "E"],
  ["R3-07", "pmc8357784", "Fig3", "A–C", "origin", "B"],
  ["R3-08", "pmc8060402", "Fig4", "A、B", "context", "A · CD4"],
  ["R3-09", "pmc6598981", "Fig2", "b–e 的小鼠部分", "time", "d"],
  ["R3-10", "pmc12663429", "Fig6", "b、c 及 f 的 bulk 列", "origin", "d、e"],
  ["R3-11", "pmc12857411", "fig2", "A–C、G–H 转录端", "omics", "G、H"],
  ["R3-12", "pmc7411074", "Fig1", "e、f", "phenotype", "f"],
  ["R3-13", "pmc12800341", "Fig5", "A–D", "rescue", "G–I"],
  ["R3-14", "pmc13883538", "fig4", "B–D", "pathway", "C、D"],
  ["R3-15", "pmc12828385", "fig4", "A–E", "shared", "C"]
 ];
 const batch=STORIES.filter(s=>s.batchId?.startsWith('R3-'));
 assert.equal(batch.length,expected.length);
 assert.equal(batch.reduce((n,s)=>n+s.steps.length,0),54);
 for(const [no,id,anchor,bulk,template,panel] of expected){
  const s=story(id),p=PAPERS[id];
  assert.equal(s.batchId,no);
  assert.equal(s.bulk,bulk);
  assert.equal(p.anchor,anchor);
  assert.ok(p.caption.endsWith('/'+p.pmc+'/#'+anchor));
  assert.ok(s.peerId!==id && story(s.peerId)?.batchId?.startsWith('R3-'));
  assert.equal(s.steps.length,s.omissions.length);
  assert.ok(s.omissions.every(text=>text.trim()));
  assert.equal(s.tags.includes('WGCNA'),['R3-02','R3-03','R3-07','R3-15'].includes(no));
  assert.equal(!!s.reviewNote,['R3-02','R3-05','R3-07','R3-12','R3-14'].includes(no));
  const example=PLAN_CASES[template].find(([key])=>key===id);
  assert.equal(s.steps[example[1]][0],panel);
 }
});

test('the gallery header and study counts stay in sync when the corpus changes',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.equal(Number(html.match(/组图画廊 <b>(\d+)<\/b>/)[1]),STORIES.length);
 assert.equal(Object.keys(PAPERS).length,STORIES.length);
 const progress=html.match(/本地已收录 (\d+) 张 bulk 组图、(\d+) 步解读/);
 if(progress){
  assert.equal(Number(progress[1]),STORIES.length);
  assert.equal(Number(progress[2]),STORIES.reduce((n,s)=>n+s.steps.length,0));
 }
});
