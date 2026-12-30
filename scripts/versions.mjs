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

export function applyReleases(html,releases){
 const {tag:current,date:updated}=releases[0];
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
  .replace(/<span id="versionTag">[^<]*<\/span>(?:<time id="versionDate"[^>]*>[^<]*<\/time>)?/,()=>badge)
  .replace(/<!-- releases:start -->[\s\S]*?<!-- releases:end -->/,()=>`<!-- releases:start -->\n${sections}\n <!-- releases:end -->`)
  .replace(/((?:src|href)="(?:[\w-]+\/)*[\w-]+\.(?:js|css))(?:\?v=[\d.]+)?"/g,(_,path)=>path+'?v='+current.slice(1)+'"');
 assert.ok(result.includes(badge)&&result.includes(sections),'缺少网页版本标记');
 return result;
}
