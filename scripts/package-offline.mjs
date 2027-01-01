// Build both galleries and reader indexes offline. Private plates require explicit --local.
import {mkdirSync,readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
import {runInNewContext, Script} from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseReleases,synchronizePages} from './versions.mjs';
import {catalog,edition,packSpatial} from './spatial-edition.mjs';
import {buildReadme} from './build-readme.mjs';
process.chdir(dirname(dirname(fileURLToPath(import.meta.url))));
const read=f=>readFileSync(f,'utf8');
const releases=parseReleases(read('CHANGELOG.md'));
const original=read('bulk.html');
const files=Array.from(original.matchAll(/<script defer src="((?:data|src)\/[\w/-]+\.js)(?:\?v=[\d.]+)?"><\/script>/g),m=>m[1]);
assert.equal(files.pop(),'src/js/gallery.js','入口脚本须在数据和功能脚本之后加载');
const coreFile='src/js/gallery-core.js';
assert.ok(files.includes(coreFile),'画廊缺少共享脚本');
const dataset=files.filter(f=>f!==coreFile).map(read).join('\n');
const [records,stories,pairs,areas,plans,examples,sketch,trimNotes,companions,studies,facets]=runInNewContext(dataset+';[PAPERS,STORIES,PAIRS,REGIONS,PLANS,PLAN_CASES,panelSketch,PLAN_TRIM,COMPANIONS,STUDIES,STUDY_FACETS]');
const all=Object.values(records);
const figures=[...all,...Object.values(companions)];
assert.equal(all.length,stories.length);
assert.deepEqual(Object.keys(studies).sort(),Object.keys(records).sort(),'主图和研究标签的 ID 需要一一对应');
for(const [id,study] of Object.entries(studies)){
 for(const field of ['material','condition','contrast'])assert.ok(study[field]?.trim(),id+' '+field);
 for(const field of ['species','background','design'])assert.ok(facets[field].includes(study[field]),id+' '+field);
 const designs=[study.design,...study.also];
 assert.ok(designs.every(d=>facets.design.includes(d))&&new Set(designs).size===designs.length,id+' 设计标签');
}
for(const attr of ['doi','src','id','source'])assert.equal(new Set(figures.map(x=>x[attr])).size,figures.length,attr);
for(const [key,paper] of Object.entries({...records,...companions})){
 assert.equal(key,paper.doi.toLowerCase(),'文献索引键须为 DOI');
 assert.equal(paper.id,key);
 assert.equal(paper.src.slice(0,paper.src.lastIndexOf('.')),'data/figures/'+key.replace('/','_'));
}
const pmcs=figures.map(x=>x.pmc).filter(Boolean);
assert.equal(new Set(pmcs).size,pmcs.length);
for(const attr of ['q','id','finding','lesson','limit'])assert.equal(new Set(stories.map(x=>x[attr])).size,stories.length,attr);
const plates={},hashes=new Set();
for(const x of figures){
 for(const attr of ['title','author','date','journal','fig','anchor','lic','width','height'])assert.ok(x[attr],x.id+' '+attr);
 assert.ok(/^10\./.test(x.doi)&&/^https:\/\//.test(x.source));
 if(x.pmc)assert.match(x.pmc,/^PMC\d+$/);
 else {
  assert.match(x.pmid,/^\d+$/);
  assert.match(x.caption,/^https:\/\//);
 }
 if(x.lic==='pending'||x.reviewPending)assert.ok(read('bulk.html').includes('release preview-note'),x.id+' 请在正式发布前核对'+(x.reviewPending||'图片许可'));
 const ext=x.src.split('.').pop(),bytes=readFileSync(x.src);
 hashes.add(createHash('sha256').update(bytes).digest('hex'));
 plates[x.id]=['image/'+(ext==='jpg'?'jpeg':ext),bytes.toString('base64')];
}
assert.equal(hashes.size,figures.length);
let steps=0;
for(const st of stories){
 assert.ok(records[st.id]&&st.sample&&st.bulk&&st.topic&&st.route&&st.need&&st.steps.length>=3,st.id);
 for(const [panel,title,body,rect] of st.steps){
  steps++;assert.ok(panel&&title&&body&&rect,st.id);
  for(const [l,t,w,h] of areas[st.id]?.[panel]||[rect])assert.ok(l>=0&&t>=0&&w>0&&h>0&&l+w<=100&&t+h<=100,st.id+' '+panel);
 }
}
for(const pair of pairs)for(const [id,n] of pair.slice(2,4))assert.ok(stories.find(st=>st.id===id)?.steps[n],id);
const linked=new Set();
assert.equal(new Set(plans.map(p=>p.id)).size,plans.length);
for(const p of plans){
 assert.ok(trimNotes[p.id] && p.panels.length===6 && p.titles.length===2 && plans.some(t=>t.id===p.alternate)&&examples[p.id].length>=2,p.id);
 for(const [kind,label,q,body] of p.panels){
  const drawn=sketch(kind);
  assert.ok(label&&q&&body&&drawn.includes('<svg')&&!/NaN|undefined/.test(drawn),p.id+' '+kind);
 }
 for(const [id,idx,note] of examples[p.id]){
  assert.ok(!linked.has(id)&&stories.find(s=>s.id===id)?.steps[idx]&&note,p.id+' '+id);
  linked.add(id);
 }
}
assert.equal(linked.size,stories.length);
console.log({templates:plans.length,panels:plans.reduce((a,p)=>a+p.panels.length,0),classified:linked.size});
const nJournals=new Set(all.map(x=>x.journal)).size;
const counts={};
for(const x of all)counts[x.family||x.journal]=(counts[x.family||x.journal]||0)+1;
console.log({articles:all.length,images:hashes.size,steps,pairs:pairs.length,journals:nJournals,counts});
function unpackImages(data){
 for(const [id,[mime,b64]] of Object.entries(data)){
  let bytes;
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(b64);
  else{
   const raw=atob(b64);bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  }
  (PAPERS[id]||COMPANIONS[id]).src=URL.createObjectURL(new Blob([bytes],{type:mime}));
 }
}
const embedded='('+unpackImages.toString()+')('+JSON.stringify(plates)+');';
const scripts=[dataset,embedded,read(coreFile),read('src/js/gallery.js')].join('\n');
new Script(scripts);
assert.ok(!/<\/script/i.test(scripts));
const args=process.argv.slice(2);
assert.ok(args.every(a=>['--public','--local'].includes(a))&&args.length<=1,'使用 --local 或 --public');
const spatial=catalog();
const local=edition(spatial,!args.includes('--local'));
if(args.includes('--local'))assert.ok(local,'没有本机正式原图，无法构建本机图文版');
const [spacePlans,spacePairs]=runInNewContext(read('src/js/spatial-examples.js')+'\n'+read('data/templates/spatial.js')+';[PLANS,PAIRS]');
assert.ok(spatial.every(row=>spacePlans.some(p=>p.id===row.plan)),'未知空间模板');
const pages={bulk:original,spatial:read('spatial.html'),index:read('index.html')};
const built=synchronizePages(pages,releases,{
 bulk:{figures:stories.length,plans:plans.length,pairs:pairs.length},
 spatial:{figures:spatial.length,plans:spacePlans.length,pairs:spacePairs.length,journals:new Set(spatial.map(p=>p.journal)).size}
});
const page=built.bulk;
// The standalone Bulk file doesn't require the portal files.
const html=page.replace(/<nav class="omics-nav"[\s\S]*?<\/nav>/,'').replace(/<link rel="stylesheet" href="(src\/css\/(?:gallery|templates|studio))\.css(?:\?v=[\d.]+)?">/g,(_,name)=>'<style>'+read(name+'.css')+'</style>').replace(/<script defer[^>]+><\/script>/g,'').replace('</body>',()=>'<script>\n'+scripts+'\n</script></body>');
assert.ok(!/<link rel="stylesheet"|<script defer/.test(html),'离线资源未完整嵌入');
const tag=built.preview||releases[0].tag;
const suffix=built.preview?'-'+tag+'-预览':'';
const folder='output/releases/'+tag;
mkdirSync(folder,{recursive:true});
packSpatial(built.spatial,local,folder+'/Spatial-'+(local?'本机图文版':'公开图文版')+suffix+'.html');
writeFileSync(folder+'/Bulk-RNA-seq-组图指南'+suffix+'.html',html);
for(const name of Object.keys(pages))if(built[name]!==pages[name])writeFileSync(name+'.html',built[name]);
buildReadme();
console.log({tag,spatial:spatial.length,templates:spacePlans.length,simulatedPairs:spacePairs.length,
  mode:local?'本机图文版，禁止上传':'公开图文版',...(local?{boxes:local.boxes}:{})});
