import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const files=['papers','stories','more','templates'];
const source=files.map(x=>readFileSync(new URL('../'+x+'.js',import.meta.url),'utf8')).join('\n');
const {PAPERS,STORIES,PAIRS,PLAN_CASES}=runInNewContext(source+';({PAPERS,STORIES,PAIRS,PLAN_CASES})');
const figures=[
 ['pmc13818257','10.1016/j.isci.2026.118280','fig4','B–D','trait'],
 ['pmc13893719','10.1038/s41698-026-01703-8','Fig1','A–O','candidate'],
 ['pmc13841537','10.1016/j.isci.2026.118291','fig3','D','replicate'],
 ['pmc13848813','10.1038/s43856-026-01880-4','Fig1','A–D','pathway'],
 ['pmc13889730','10.1038/s43856-026-01887-x','Fig4','A–D','rescue']
];
const story=id=>STORIES.find(s=>s.id===id);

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
