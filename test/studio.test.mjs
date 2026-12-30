import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=['data/templates/templates','src/js/sketches','src/js/figure-design','src/js/studio'].map(f=>readFileSync(new URL('../'+f+'.js',import.meta.url),'utf8')).join('\n');
const {
 PLANS,FIGURE_PRESETS,FIGURE_GOALS,FIGURE_DESIGNS,FIGURE_EVIDENCE,FIGURE_RULES,
 PANEL_LIBRARY,PLAN_CASES,recommendFigure,panelSketch,figurePanel,studioSVG,figureMarkdown
}=runInNewContext(src+`;({PLANS,FIGURE_PRESETS,FIGURE_GOALS,FIGURE_DESIGNS,FIGURE_EVIDENCE,FIGURE_RULES,
 PANEL_LIBRARY,PLAN_CASES,recommendFigure,panelSketch,figurePanel,studioSVG,figureMarkdown})`,{
 safe:text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
});
test('all six presets lead to the intended template',()=>{
 for(const [name,design,id,data] of FIGURE_PRESETS){
  const result=recommendFigure({design,evidence:data.split(' ')});
  assert.equal(result.plan.id,id,name);
  assert.equal(result.gaps.length,0,name);
  assert.ok(result.panels.length>=3);
 }
});
test('all design and goal combinations have explainable panels and three source figures',()=>{
 const inputs=Object.keys(FIGURE_EVIDENCE);
 for(const p of PLANS){
  assert.equal(FIGURE_RULES[p.id].length,p.panels.length);
  for(const key of FIGURE_RULES[p.id].join(' ').split(/[ /]/).filter(Boolean))assert.ok(inputs.includes(key),key);
 }
 for(const design of Object.keys(FIGURE_DESIGNS)){
  for(const goal of ['',...Object.keys(FIGURE_GOALS)]){
   for(const evidence of [[],['de'],inputs]){
    const result=recommendFigure({design,goal,evidence});
    assert.ok(result.panels.length>=1);
    assert.ok(PLAN_CASES[result.plan.id].length>=3);
    for(const p of result.panels){
     assert.ok(p.question&&p.label&&p.note&&p.basis);
     assert.ok(panelSketch(p.kind).includes('<svg'));
     for(const source of p.basis.split('、')){
      assert.ok(source===FIGURE_DESIGNS[design][0]||evidence.some(k=>FIGURE_EVIDENCE[k]===source),source);
     }
    }
    if(!evidence.length)assert.ok(result.gaps.length>0)
   }
  }
 }
});
test('do not claim rescue from two groups, or invent unsupplied measurements',()=>{
 const x=recommendFigure({design:'two',goal:'rescue',evidence:['de','pca']});
 assert.ok(x.mismatch&&x.gaps[0].includes('三组'));
 assert.deepEqual(Array.from(x.panels,p=>p.kind),['design','pca','volcano']);
 const y=recommendFigure({design:'two',goal:'mechanism',evidence:['de','gsea']});
 assert.deepEqual(Array.from(y.panels,p=>p.kind),['design','volcano','gsea']);
 assert.ok(y.gaps.join('').includes('功能读数'));
});
test('export follows reordered panels and quotes XML text',()=>{
 const panels=PANEL_LIBRARY.map(figurePanel).reverse();
 const d={title:'RNA <A & B>',question:'共同变化？',columns:3,panels};
 const svg=studioSVG(d),md=figureMarkdown(d);
 assert.ok(svg.includes('RNA &lt;A &amp; B&gt;'));
 assert.equal(svg.match(/<g transform="translate\(\d+,\d+\)">/g).length,panels.length);
 assert.ok(md.includes('### A · '+panels[0].label));
 assert.ok(!svg.includes('NaN'));
});

test('the gallery and both studio tools share one navigation strip',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const nav=html.match(/<nav class="tabs"[^>]*>([\s\S]*?)<\/nav>/)[1];
 const sections=['wallBtn','plansBtn','pairsBtn','designBtn','studioBtn'];
 assert.deepEqual(Array.from(nav.matchAll(/<button id="([^"]+)"/g),m=>m[1]),sections);
 for(const id of sections)assert.equal(html.split('id="'+id+'"').length,2);
});
test('gallery filters stay in reading order and studio assets load before the router',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const filters=html.split('id="facets"')[1].split('id="pairFilters"')[0];
 const ids=Array.from(filters.matchAll(/id="(journals|years|topics|types)"/g),m=>m[1]);
 assert.deepEqual(ids,['journals','years','topics','types']);
 const scripts=Array.from(html.matchAll(/<script defer src="([^"?]+)\?/g),m=>m[1]);
 assert.deepEqual(scripts.slice(-3),['src/js/figure-design.js','src/js/studio.js','src/js/gallery.js']);
 assert.ok(html.includes('href="src/css/studio.css?'));
});
test('two-group previews and exported drawings keep the same group labels',()=>{
 const panels=recommendFigure({design:'two',evidence:FIGURE_PRESETS[0][3].split(' ')}).panels;
 const svg=studioSVG({title:'示例',question:'',design:'two',columns:3,panels});
 for(const panel of panels){
  const chart=panelSketch(panel.kind,'two');
  assert.ok(!/NaN|undefined/.test(chart));
  if(['design','pca','heat','points'].includes(panel.kind))assert.ok(chart.includes('Group A')&&chart.includes('Group B'));
  assert.ok(svg.includes(chart.slice(chart.indexOf('>')+1)));
 }
});
