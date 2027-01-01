import test from 'node:test';
import assert from 'node:assert/strict';
import {generateReadmes,spatialRows,summarize,totals} from '../scripts/build-readme.mjs';

const paper={doi:'10.1234/Test',fig:'Fig. 2',journal:'Cell',year:'2025',steps:['base']};
const bundle=guide=>'window.spatialPreviewData='+JSON.stringify({
 papers:[paper],readings:{[paper.doi]:guide},pending:[{doi:'10.1234/pending'}]
})+';';

test('同文跨馆只计一篇论文，各馆组图独立计数',()=>{
 const rows=[paper,{...paper,doi:'https://doi.org/10.1234/test',fig:'Fig. 4'}];
 assert.deepEqual(totals(rows),{figures:2,papers:1,journals:1});
 assert.throws(()=>summarize(rows.map(r=>({...r,steps:r.steps.length})),[]),/重复/);
});

test('空间馆匹配图号、精读步骤和模板，不导出私有文字',()=>{
 const guide={fig:paper.fig,steps:['private','notes'],templateCase:{plan:'layers',note:'private'}};
 const rows=spatialRows(bundle(guide));
 assert.equal(rows.length,1);
 assert.ok(!JSON.stringify(rows).includes('private'));
 const stats=summarize(rows,[{id:'layers'}]);
 assert.equal(stats.steps,2);
 assert.equal(stats.cases.get('layers'),1);
 assert.throws(()=>summarize(rows,[]),/未知组图模板/);
 const [base]=spatialRows(bundle({...guide,fig:'Fig. 1'}));
 assert.equal(base.steps,1);
 assert.equal(base.plan,undefined);
 assert.throws(()=>spatialRows(bundle(guide)+'alert(1)'),SyntaxError);
});

test('公开生成保留双馆入口，缺失的论文资料不写成零',()=>{
 const files=generateReadmes({publicOnly:true});
 for(const name of ['README.md','README.en.md']){
  const text=files[name];
  assert.match(text,/^# Omics Figure Gallery$/m);
  assert.match(text,/\(spatial.html\) \| [^|]+ \| — \| — \| — \| — \|/);
  assert.match(text,/\(bulk.html#templates\)/);
  assert.doesNotMatch(text,/<!-- (stats|cases|plans)|output\/releases|spatialPreviewData/);
 }
 assert.match(files['src/assets/banner.svg'],/<title>Omics Figure Gallery<\/title>/);
});
