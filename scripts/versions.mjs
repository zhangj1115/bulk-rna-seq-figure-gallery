import assert from 'node:assert/strict';

const repo='https://github.com/zhangj1115/bulk-rna-seq-figure-gallery';
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Only stable tags and plain-text list items belong in release sections.
export function parseReleases(markdown){
 const [, ...blocks]=markdown.replaceAll('\r','').split(/^## /m);
 assert.ok(blocks.length,'CHANGELOG.md 缺少版本记录');
 const releases=[];
 for(const block of blocks){
  const [head,...lines]=block.trim().split('\n');
  const match=/^(v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)) \((\d{4}-\d{2}-\d{2})\)$/.exec(head);
  assert.ok(match,'版本标题格式错误 '+head);
  const [,tag,date]=match;
  assert.equal(new Date(date).toISOString().slice(0,10),date,'发布日期无效');
  const notes=lines.filter(line=>line.trim()).map(line=>{
   assert.ok(/^- \S/.test(line),'每条更新说明应以短横线和空格开头');
   return line.slice(2);
  });
  assert.ok(notes.length,'缺少更新说明 '+tag);
  const newer=releases.at(-1);
  if(newer){
   assert.ok(newer.tag.localeCompare(tag,'en',{numeric:true})>0,'版本必须唯一且按版本号倒序排列');
   assert.ok(newer.date>=date,'发布日期必须倒序排列');
  }
  releases.push({tag,date,notes});
 }
 return releases;
}

export function applyReleases(html,releases,updated=releases[0].date){
 const {tag:current}=releases[0];
 const badge=`<span id="versionTag">${current}</span><time id="versionDate" datetime="${updated}">更新于 ${updated}</time>`;
 const sections=releases.map(({tag,date,notes},i)=>` <section class="release">
  <h3>${tag}${i===0?'<small>当前版本</small>':''}<time datetime="${date}">${date}</time></h3>
  <ul>${notes.map(note=>'<li>'+escapeText(note)+'</li>').join('')}</ul>
  <div class="release-links">
   <a class="btn primary" href="${repo}/archive/refs/tags/${tag}.zip" aria-label="下载 ${tag} ZIP">下载此版 ZIP</a>
   <a href="${repo}/releases/tag/${tag}" target="_blank" rel="noopener noreferrer">GitHub 发布页 ↗</a>
  </div>
 </section>`).join('\n');
 const result=html
  .replace(/(<section class="release preview-note"><h3>[^<]+<small>本地预览<\/small>)<time[^>]*>[^<]*<\/time>/,
   (_,title)=>title+'<time datetime="'+updated+'">'+updated+'</time>')
  .replace(/<span id="versionTag">[^<]*<\/span>(?:<time id="versionDate"[^>]*>[^<]*<\/time>)?/,()=>badge)
  .replace(/<!-- releases:start -->[\s\S]*?<!-- releases:end -->/,()=>`<!-- releases:start -->\n${sections}\n <!-- releases:end -->`)
  .replace(/((?:src|href)="(?:[\w-]+\/)*[\w-]+\.(?:js|css))(?:\?v=[\d.]+)?"/g,(_,path)=>path+'?v='+current.slice(1)+'"');
 assert.ok(result.includes(badge)&&result.includes(sections),'缺少网页版本标记');
 return result;
}

// A preview graduates only when its exact tag appears at the top of CHANGELOG.
export function synchronizePages(pages,releases,counts,builtAt=new Date()){
 const {tag,date:released}=releases[0];
 const previewOf=html=>html.match(/class="release preview-note"><h3>(v[0-9.]+)</)?.[1];
 const planned=previewOf(pages.bulk);
 assert.equal(planned,previewOf(pages.spatial),'分馆预览版本不一致');
 const preview=planned&&planned!==tag?planned:null;
 // Capture the local calendar day once for all preview pages, including builds after midnight.
 const date=preview?[builtAt.getFullYear(),builtAt.getMonth()+1,builtAt.getDate()]
  .map(n=>String(n).padStart(2,'0')).join('-'):released;
 if(preview)assert.ok(preview.localeCompare(tag,'en',{numeric:true})>0,'过期的预览标记');
 const result={};
 for(const name of ['bulk','spatial']){
  let html=pages[name];
  if(!preview)html=html.replace(/<span class="local-version">[^<]+<\/span>/,'')
   .replace(/ <section class="release preview-note">[\s\S]*?<\/section>\s*/,' ');
  html=applyReleases(html,releases,date).replace(/双馆正式收录[^。]+。/,
   '双馆正式收录常规转录组（Bulk RNA-seq） '+counts.bulk.figures+' 张、空间转录组（Spatial Transcriptomics） '+counts.spatial.figures+' 张。');
  const {figures,plans,pairs}=counts[name];
  for(const [id,n] of Object.entries({wallBtn:figures,plansBtn:plans,pairsBtn:pairs})){
   const re=new RegExp('(<button id="'+id+'"[^>]*>[^<]*?(?:<i [^>]*></i>)?[^<]*<b>)\\d+(</b>)');
   assert.ok(re.test(html),'缺少馆内统计 '+id);
   html=html.replace(re,(_,a,b)=>a+n+b);
  }
  if(name==='spatial')html=html.replace(/论文组图 \d+ 张/g,'论文组图 '+figures+' 张')
   .replace(/论文组图 <b>\d+<\/b>/g,'论文组图 <b>'+figures+'</b>')
   .replace(/全部期刊 · \d+ 本/,'全部期刊 · '+counts.spatial.journals+' 本');
  result[name]=html;
 }
 const portal=pages.index.replace(/data-version="[^"]+" data-stage="[^"]+" data-stable="[^"]+"/,
  'data-version="'+(preview||tag)+'" data-stage="'+(preview?'preview':'release')+'" data-stable="'+tag+'"')
  .replace(/data-count="(bulk|spatial)">\d+/g,(_,name)=>'data-count="'+name+'">'+counts[name].figures)
  .replace(/更新于 \d{4}-\d{2}-\d{2}/,'更新于 '+date)
  .replace(/((?:src|href)="src\/[\w/-]+\.(?:js|css))(?:\?v=[\d.]+)?"/g,(_,path)=>path+'?v='+tag.slice(1)+'"');
 assert.ok(portal.includes('data-version="'+(preview||tag)+'"'));
 return {...result,index:portal,preview};
}
