// Rebuild the standalone page and the annotated source index. No network required.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
import {runInNewContext, Script} from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseReleases,applyReleases} from './docs/versions.mjs';
import {buildReadme} from './docs/build-readme.mjs';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const read=f=>readFileSync(f,'utf8');
const releases=parseReleases(read('CHANGELOG.md'));
const dataset=['papers.js','stories.js','more.js','templates.js','sketches.js','planner.js','figure-design.js','studio.js'].map(read).join('\n');
const [records,stories,pairs,areas,plans,examples,sketch,trimNotes]=runInNewContext(dataset+';[PAPERS,STORIES,PAIRS,REGIONS,PLANS,PLAN_CASES,panelSketch,PLAN_TRIM]');
const all=Object.values(records);
assert.equal(all.length,stories.length);
for(const attr of ['pmc','doi','src','id','source'])assert.equal(new Set(all.map(x=>x[attr])).size,all.length,attr);
for(const attr of ['q','id','finding','lesson','limit'])assert.equal(new Set(stories.map(x=>x[attr])).size,stories.length,attr);
const plates={},hashes=new Set();
for(const x of all){
 for(const attr of ['title','author','date','journal','fig','anchor','lic','width','height'])assert.ok(x[attr],x.id+' '+attr);
 assert.ok(/^10\./.test(x.doi)&&/^PMC\d+/.test(x.pmc)&&/^https:\/\//.test(x.source));
 const ext=x.src.split('.').pop(),bytes=readFileSync(x.src);
 hashes.add(createHash('sha256').update(bytes).digest('hex'));
 plates[x.id]=['image/'+(ext==='jpg'?'jpeg':ext),bytes.toString('base64')];
}
assert.equal(hashes.size,all.length);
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
  PAPERS[id].src=URL.createObjectURL(new Blob([bytes],{type:mime}));
 }
}
const embedded='('+unpackImages.toString()+')('+JSON.stringify(plates)+');';
const scripts=[dataset,embedded,read('gallery.js')].join('\n');
new Script(scripts);
assert.ok(!/<\/script/i.test(scripts));
const original=read('index.html');
const page=applyReleases(original,releases);
const html=page.replace(/<link rel="stylesheet" href="(gallery|templates|studio)\.css(?:\?v=[\d.]+)?">/g,(_,name)=>'<style>'+read(name+'.css')+'</style>').replace(/<script defer[^>]+><\/script>/g,'').replace('</body>',()=>'<script>\n'+scripts+'\n</script></body>');
assert.ok(!/<link rel="stylesheet"|<script defer/.test(html),'离线资源未完整嵌入');
if(page!==original)writeFileSync('index.html',page);
const preview=page.match(/class="release preview-note"><h3>(v[0-9.]+)</);
const suffix=preview?'-'+preview[1]+'-预览':'';
writeFileSync('../Bulk-RNA-seq-组图指南'+suffix+'.html',html);
const site=html.match(/<link rel="canonical" href="(https:[^"]+)">/)[1];
buildReadme({records,stories,pairs,plans,examples,sketch,steps,site,tag:releases[0].tag});
