import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const code=['data/templates/templates','src/js/figure-design','src/js/studio'].map(f=>readFileSync(new URL('../'+f+'.js',import.meta.url),'utf8')).join('\n');
const {recommendFigure,parseFigureBrief,briefExamples,figureMarkdown,figureState,editPanels,FIGURE_GOALS,FIGURE_DESIGNS,FIGURE_EVIDENCE}=
 runInNewContext(code+`
 saveAndDraw=()=>{};
 ({recommendFigure,parseFigureBrief,briefExamples,figureMarkdown,figureState,editPanels,FIGURE_GOALS,FIGURE_DESIGNS,FIGURE_EVIDENCE})`);

const input={design:'two',goal:'pathway',evidence:['pca','de','heat','go','gsea','qpcr']};
test('moving enrichment to the supplement narrows the title and identifies both restore actions',()=>{
 const start=recommendFigure(input);
 assert.equal(start.supplements[0].basis,'GO / KEGG');
 assert.match(start.caption,/富集/);
 const key=start.panels.find(p=>p.kind==='gsea').key;
 const moved=recommendFigure({...input,placement:{[key]:'supplement'}});
 assert.doesNotMatch(moved.caption,/富集/);
 assert.equal(moved.panels.find(p=>p.kind==='heat').label,'表达热图');
 const missing=moved.checks.find(c=>!c.ok);
 assert.equal(missing.restore.length,2);
 assert.match(missing.text,/功能富集、GSEA/);
 for(const index of missing.restore){
  const restored=recommendFigure({...input,placement:{[key]:'supplement',[moved.supplements[index].key]:'main'}});
  assert.equal(restored.gaps.length,0);
  assert.match(restored.caption,/富集/);
 }
});
test('the same inputs lead to different captions and checks for different goals',()=>{
 const path=recommendFigure(input),candidate=recommendFigure({...input,goal:'candidate'});
 assert.notEqual(path.caption,candidate.caption);
 assert.notEqual(path.panels[0].label,candidate.panels[0].label);
 const limited=recommendFigure({...input,evidence:['de','heat']});
 assert.doesNotMatch(limited.caption,/富集|通路|复核/);
 assert.match(limited.gaps.join(''),/富集/);
 const two=recommendFigure({...input,goal:'rescue'});
 assert.ok(two.mismatch);
 assert.doesNotMatch(two.caption,/恢复|逆转/);
 const noInteraction=recommendFigure({design:'factor',goal:'context',evidence:['effects','heat']});
 assert.match(noInteraction.gaps.join(''),/交互检验/);
 assert.doesNotMatch(noInteraction.caption,/交互/);
});
test('each evidence claim points to a visible panel and only selected inputs',()=>{
 for(const design of Object.keys(FIGURE_DESIGNS))for(const goal of ['',...Object.keys(FIGURE_GOALS)]){
  for(const evidence of [[],['pca'],['de','expr'],['go','gsea','qpcr'],Object.keys(FIGURE_EVIDENCE)]){
   const r=recommendFigure({design,goal,evidence});
   assert.ok(r.caption&&!/undefined|NaN/.test(r.caption));
   assert.equal(r.gaps.length,r.checks.filter(c=>!c.ok).length);
   const keys=new Set();
   for(const p of [...r.panels,...r.supplements]){
    assert.ok(p.loss&&p.basis&&p.key,p.label);
    assert.ok(!keys.has(p.key));keys.add(p.key);
    assert.ok(p.inputs.every(k=>evidence.includes(k)));
   }
   for(const c of r.checks.filter(c=>c.ok))assert.ok(r.panels.some(p=>p.inputs.some(k=>c.keys.includes(k))));
  }
 }
});
test('local keyword matching separates stated results, negatives and intended goals',()=>{
 const path=parseFigureBrief(briefExamples[0]);
 assert.equal(path.goal,'pathway');assert.equal(path.design,'two');
 assert.deepEqual([...path.evidence],['pca','de','heat','gsea']);
 assert.equal(parseFigureBrief(briefExamples[1]).design,'rescue');
 assert.equal(parseFigureBrief(briefExamples[2]).goal,'candidate');
 const missing=parseFigureBrief('两组，只有火山图，没有 GO 和 GSEA，想看能否恢复');
 assert.deepEqual([...missing.evidence],['vol']);
 assert.equal(missing.design,'two');assert.equal(missing.goal,'rescue');
 assert.equal(parseFigureBrief('有热图').design,'');
});
test('workbench refreshes suggested titles, preserves edits and exports the reasoning',()=>{
 for(const manual of [false,true]){
  const r=recommendFigure(input);
  const d={...r,plan:r.plan.id,title:'草稿',suggestions:r.supplements,design:input.design,goal:input.goal,autoCaption:r.caption};
  if(manual)d.caption='作者改过的标题';
  figureState.docs=[d];
  editPanels(d.panels.findIndex(p=>p.kind==='gsea'),1);
  if(manual)assert.equal(d.caption,'作者改过的标题');
  else assert.doesNotMatch(d.caption,/富集/);
  const md=figureMarkdown({...d,plan:''});
  assert.match(md,/补图与备选结果/);assert.match(md,/已移出「GSEA」/);
  assert.match(md,/移出后/);
 }
});
