import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,appendFileSync,renameSync} from 'node:fs';

const root=path=>new URL('../'+path,import.meta.url);
const base='data/spatial/';
const parse=(file,prefix)=>{
 const text=readFileSync(root(file),'utf8').trim();
 assert.ok(text.startsWith(prefix)&&text.endsWith(';'),file);
 return JSON.parse(text.slice(prefix.length,-1));
};

export function catalog(){
 const rows=parse('data/papers/spatial.js','window.spatialCatalog=');
 const seen=new Set();
 for(const p of rows){
  assert.ok(/^10\.\d+\/[a-z0-9._~-]+$/.test(p.doi)&&!seen.has(p.doi),'空间馆 DOI 缺失或重复');
  seen.add(p.doi);
  assert.ok(p.title&&p.author&&p.fig&&p.plan&&p.panel&&p.steps>0&&p.platform&&p.tags.length,'空间馆题录不完整');
  assert.ok(['species','background','omics'].every(k=>p.study[k].length),'空间研究标签缺失');
  assert.equal(new URL(p.source).protocol,'https:');
  assert.deepEqual(Object.keys(p).sort(),['author','category','doi','family','fig','journal','panel','plan',
   'platform','pmid','source','steps','study','tags','title','year'],'正式索引不得写入核查记录或解读');
  assert.deepEqual(Object.keys(p.study).sort(),['background','comparison','omics','species','technology','tissue','unit']);
 }
 assert.ok(seen.size,'空间馆正式目录为空');
 return rows;
}
export function validateGuide(p,r){
 assert.equal(r.fig,p.fig,'图号不一致');
 assert.equal(r.steps.length,p.steps);
 assert.equal(r.templateCase.plan,p.plan);
 assert.equal(r.templateCase.label,p.panel);
 assert.ok(r.steps.some(step=>step.label===p.panel),'模板面板缺失');
 const [x,y,u,v]=r.crop;
 let boxes=0;
 for(const step of r.steps){
  assert.ok(step.label&&step.task&&step.read&&step.loss&&step.rects?.length,'逐格解读不完整');
  for(const [l,t,h,b] of step.rects){
   assert.ok(x<=l&&l<h&&h<=u&&y<=t&&t<b&&b<=v,'定位框越界');
   boxes++;
  }
 }
 return boxes;
}

export function edition(rows,publicOnly=false){
 if(publicOnly||!existsSync(root(base)))return null;
 const data=parse(base+'papers.js','window.spatialEdition=');
 const manifest=JSON.parse(readFileSync(root(base+'manifest.json'),'utf8'));
 assert.ok(data.enrolled&&data.papers.length===rows.length&&manifest.length===rows.length);
 assert.equal(Object.keys(data.readings).length,rows.length);
 let boxes=0;
 const images=[];
 for(const [i,p] of rows.entries()){
  const original=data.papers[i],entry=manifest[i];
  for(const a of [entry,original]){
   assert.equal(a.doi,p.doi);
   assert.equal(a.fig,p.fig);
  }
  assert.equal(entry.checks,'四项通过');
  assert.equal(entry.status,'正式收录');
  boxes+=validateGuide(p,data.readings[p.doi]);
  const stem=p.doi.replace('/','_');
  assert.equal(original.fileStem,stem);
  for(const name of [stem+'.jpg',stem+'-thumb.jpg']){
   const path=root(base+name);
   assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),entry.hashes[name],name);
   images.push({name,path});
  }
 }
 return {data,boxes,images};
}

// Stream the plates as individual scripts, never one concatenated 350 MB JS string.
export function packSpatial(page,local,filename){
 const inline=code=>{
  assert.doesNotMatch(code,/<\/script/i);
  return '<script>\n'+code+'\n</script>';
 };
 const read=path=>readFileSync(root(path),'utf8');
 const urls=[...page.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
 assert.ok(urls.includes('src/js/spatial-preview.js')&&urls.at(-1)==='src/js/spatial.js');
 const shell=page.replace(/<nav class="omics-nav"[\s\S]*?<\/nav>/,'')
  .replace(/<link rel="stylesheet" href="(src\/css\/[\w-]+\.css)(?:\?v=[\d.]+)?">/g,(_,url)=>'<style>'+read(url)+'</style>')
  .replace(/<script defer[^>]+><\/script>/g,'').split('</body>');
 assert.equal(shell.length,2);
 const tmp=filename+'.tmp';
 const embed=value=>JSON.stringify(value).replaceAll('<','\\u003c');
 writeFileSync(tmp,shell[0]);
 for(const url of urls){
  if(url!=='src/js/spatial-preview.js'){
   appendFileSync(tmp,inline(read(url)));
   continue;
  }
  if(local){
   appendFileSync(tmp,inline(`window.spatialImages={};
    function loadPlate(name,b64){
     const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
     window.spatialImages[name]=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
    }`));
   for(const {name,path} of local.images){
    appendFileSync(tmp,inline('loadPlate('+embed(name)+',"'+readFileSync(path,'base64')+'");'));
   }
  }
  appendFileSync(tmp,inline("const spatialAssets='',spatialPreview=Promise.resolve("+
   (local?embed(local.data):'{catalog:window.spatialCatalog}')+');'));
 }
 appendFileSync(tmp,'</body>'+shell[1]);
 renameSync(tmp,filename);
}
