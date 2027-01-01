'use strict';
// The catalog is the authority. A local edition may enrich only those same figures.
const spatialAssets='data/spatial/';
const spatialPreview=new Promise(resolve=>{
 const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const fallback=()=>resolve({catalog:window.spatialCatalog,guides:window.spatialGuides});
 if(!local)return fallback();
 const script=document.createElement('script');
 script.src=spatialAssets+'papers.js';
 script.onload=()=>{
  const edition=window.spatialEdition;
  const roster=new Map(edition?.papers?.map(p=>[p.doi,p.fig]));
  if(!edition?.enrolled||roster.size!==window.spatialCatalog.length||
     !window.spatialCatalog.every(p=>roster.get(p.doi)===p.fig))return fallback();
  resolve(edition);
 };
 script.onerror=fallback;
 document.head.append(script);
});
