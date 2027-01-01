import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const scripts=['data/papers/papers','data/stories/stories','data/comparisons/comparisons','data/tags/study-tags','src/js/study-filters'].map(name=>read(name+'.js')).join('\n');
const {STORIES,PAPERS,COMPANIONS,STUDIES,STUDY_FACETS,studySelection,matchesStudy,studyCounts,studySearchText}=
  runInNewContext(scripts+';({STORIES,PAPERS,COMPANIONS,STUDIES,STUDY_FACETS,studySelection,matchesStudy,studyCounts,studySearchText})');
const figures=Array.from(STORIES,s=>({...s,study:STUDIES[s.id]}));
const paper=doi=>figures.find(f=>f.id===doi);
const matches=selection=>figures.filter(f=>matchesStudy(f.study,selection));

test('each main figure has one supported classification, with no repeated designs',()=>{
  assert.deepEqual(Object.keys(STUDIES).sort(),Object.keys(PAPERS).sort());
  assert.equal(Object.keys(STUDIES).length,figures.length);
  for(const id of Object.keys(COMPANIONS))assert.ok(!Object.hasOwn(STUDIES,id));
  for(const {id,study} of figures){
    for(const [k,values] of Object.entries(STUDY_FACETS))assert.ok(values.includes(study[k]),id+' '+k);
    for(const field of ['material','condition','contrast']){
      assert.ok(study[field].trim()&&!/待核|未知/.test(study[field]),id+' '+field);
      assert.ok(studySearchText(study).includes(study[field]));
    }
    const designs=[study.design,...study.also];
    assert.equal(designs.length,new Set(designs).size,id);
    assert.ok(designs.every(d=>STUDY_FACETS.design.includes(d)));
  }
});

test('three batches keep bulk sample provenance separate from external references',()=>{
  const additions=figures.filter(f=>['R1','R2','R3'].includes(f.batch));
  assert.deepEqual(Array.from(STUDY_FACETS.species,s=>additions.filter(f=>f.study.species===s).length),[25,15,3,2]);
  assert.equal(paper("10.1038/s41467-019-14266-z").study.species,'人源');
  assert.equal(paper("10.1038/s41467-019-10769-x").study.species,'小鼠');
  assert.equal(paper("10.1016/j.isci.2025.114542").study.species,'跨物种比较');
  assert.ok(studySearchText(paper("10.1016/j.celrep.2026.118447").study).includes('亨廷顿病'));
  assert.ok(!studySearchText(paper("10.1016/j.isci.2026.117038").study).includes('独立队列复核'));
});

test('OR within a row, AND across rows, counts respect all other filters',()=>{
  const selection=studySelection();
  assert.equal(matches(selection).length,figures.length);
  selection.species.add('人源').add('小鼠');
  selection.background.add('肿瘤');
  selection.design.add('配对比较').add('时间序列');
  const result=matches(selection);
  const expected=figures.filter(({study:s})=>['人源','小鼠'].includes(s.species)&&s.background==='肿瘤'&&
    [s.design,...s.also].some(d=>d==='配对比较'||d==='时间序列'));
  assert.deepEqual(result,expected);
  assert.ok(result.includes(paper("10.1038/s41467-024-47000-5")));
  assert.equal(result.length,new Set(result.map(x=>x.id)).size);
  const restricted=figures.filter(x=>x.batch==='R2');
  const counts=studyCounts(restricted,selection,'design');
  assert.equal(counts.get(''),3); // R2-01, R2-02 and the R2-13 mouse model
  assert.equal(counts.get('配对比较'),1);
  assert.equal(counts.get('时间序列'),1);
  selection.species.clear();
  selection.species.add('其他物种');
  assert.equal(matches(selection).filter(x=>x.batch==='R2').length,0);
});

test('paired and longitudinal are distinct, and controls start collapsed',()=>{
  const selection=studySelection();
  selection.design.add('配对比较');
  const paired=matches(selection);
  assert.ok(paired.includes(paper("10.1038/s41467-024-47000-5"))&&paired.includes(paper("10.1126/sciadv.ads2905")));
  assert.ok(!paired.includes(paper("10.1038/s42003-022-03339-3")));
  selection.design.clear();
  selection.design.add('时间序列');
  assert.ok(matches(selection).includes(paper("10.1038/s42003-022-03339-3")));
  assert.ok(!matches(selection).includes(paper("10.1016/j.isci.2026.117858")));
  const html=read('bulk.html');
  assert.ok(html.indexOf('id="types"')<html.indexOf('id="studyToggle"'));
  assert.match(html,/id="studyToggle" aria-expanded="false" aria-controls="studyPanel"/);
  assert.match(html,/id="studyPanel"[^>]+hidden/);
});
