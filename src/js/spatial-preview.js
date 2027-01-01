'use strict';
// Only a local build can supply review material. The public site stays usable without it.
const spatialAssets='output/releases/v0.5.0/spatial/';
const spatialPreview=new Promise(resolve=>{
  const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if(!local){resolve(null);return}
  const script=document.createElement('script');
  const gallery=document.body.dataset.gallery==='spatial';
  script.src=spatialAssets+(gallery?'papers.js':'summary.js');
  script.onload=()=>resolve(window.spatialPreviewData||null);
  script.onerror=()=>resolve(null);
  document.head.append(script);
});
const spatialCount=document.querySelector('[data-count="spatial"]');
if(spatialCount)spatialPreview.then(info=>{
  if(info?.count)spatialCount.textContent=info.count+' 张论文组图'+(info.guides?' · '+info.guides+' 篇图注导读':'')+' · 本地预览';
});
