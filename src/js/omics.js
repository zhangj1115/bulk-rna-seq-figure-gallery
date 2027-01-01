// Header and dialogs for the omics portal. All links are relative for local use.
(() => {
  const paths={wall:'M3 3h7v10H3zM3 17h7v4H3zM14 3h7v5h-7zM14 12h7v9h-7z',heart:'M20.6 5.4a5.6 5.6 0 0 0-7.9 0L12 6.1l-.7-.7a5.6 5.6 0 0 0-7.9 7.9L12 21l8.6-7.7a5.6 5.6 0 0 0 0-7.9Z',moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14z',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',x:'M6 6l12 12M6 18 18 6',star:'M12 2l3 6.5 7 1-5.1 5 1.2 7-6.1-3.4-6.1 3.4 1.2-7-5.1-5 7-1z',external:'M14 3h7v7M21 3L10 14M10 5H4v15h15v-6',copy:'M8 8h12v13H8zM4 15H3V3h12v1',history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',swap:'M3 8h17l-4-4m5 12H4l4 4',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6 6-6-6 6-6',chevron:'M9 6l6 6-6 6',book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',close:'M6 6l12 12M6 18 18 6',check:'M4 12l6 6L20 6'};
  const icon=name=>`<svg class="ic icon-${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const $=id=>document.getElementById(id);
  const logo=`<svg class="brand-icon" aria-hidden="true" viewBox="0 0 54 54" fill="none">
 <rect x="1" y="1" width="52" height="52" rx="13" fill="#fff" stroke="#d6e2df"/>
 <g stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 10v14h15M30 31v14h15" stroke="#234443"/>
 <path d="M10 12l5 6 2 3 5-9" stroke="#159185" stroke-dasharray=".7 3"/>
 <path d="M32 42l3-5 4 1 5-8" stroke="#bd4c46" stroke-width="2.3"/></g>
 <g fill="#067b72"><circle cx="12" cy="13" r="2.1"/><circle cx="20" cy="19" r="1.6"/><circle cx="23" cy="10" r="1.8"/><rect x="9" y="34" width="4" height="11" rx="1"/><rect x="15" y="30" width="4" height="15" rx="1" fill="#5397c6"/><rect x="21" y="38" width="4" height="7" rx="1" fill="#edb257"/></g>
 <path fill="#347eb4" d="M30 9h7v7h-7z"/><path fill="#a2ced6" d="M38 9h7v7h-7z"/><path fill="#f5c79d" d="M30 17h7v7h-7z"/><path fill="#d56853" d="M38 17h7v7h-7z"/>
 </svg>`;
  const {version:tag,stage,stable}=document.body.dataset;
  const preview=stage==='preview';
  const count=id=>document.querySelector('[data-count="'+id+'"]').textContent;
  const date=document.querySelector('.omics-footer .preview-btn').textContent.split('更新于 ').pop();
  const version=`<button class="preview-btn" type="button" aria-haspopup="dialog" aria-controls="previewDialog"><i data-icon="history"></i>${tag}${preview?' 预览':''}</button>`;
  $('siteHeader').innerHTML=`
    <div class="site-bar">
      <a class="site-brand" href="index.html" aria-label="组学首页">${logo}<strong lang="en">Omics Figure Gallery</strong><span>生信技能树出品</span></a>
      ${version}
      <div class="site-tools"><button class="btn support-btn" id="support" aria-label="支持作者" aria-haspopup="dialog" aria-controls="supportDialog"><i data-icon="heart"></i>支持作者</button>
 <button class="btn square" id="theme" title="切换深浅色" aria-label="切换深浅色"><i data-icon="moon"></i></button>
 <a class="btn github" href="https://github.com/zhangj1115/bulk-rna-seq-figure-gallery" target="_blank" rel="noopener noreferrer" aria-label="GitHub · 打开 zhangj1115 的组图指南仓库" title="zhangj1115 / bulk-rna-seq-figure-gallery">
 <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.56 11.56 0 0 0-3.66 22.52c.58.11.79-.25.79-.55v-2.15c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.73 0-1.27.45-2.3 1.2-3.11-.12-.3-.52-1.48.12-3.07 0 0 .98-.31 3.19 1.19a11.17 11.17 0 0 1 5.8 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.59.24 2.77.12 3.07.75.81 1.2 1.84 1.2 3.11 0 4.45-2.72 5.43-5.31 5.72.42.36.79 1.07.79 2.15v3.17c0 .31.21.67.8.55A11.56 11.56 0 0 0 12 .7Z"/></svg>GitHub</a></div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend',`<dialog id="supportDialog" aria-labelledby="supportTitle" aria-describedby="supportText">
 <button class="ico x" id="closeSupport" aria-label="关闭支持作者弹窗" autofocus><i data-icon="x"></i></button>
 <div class="support-mark"><i data-icon="heart"></i></div>
 <h2 id="supportTitle">支持作者</h2>
 <a class="maintainer" href="https://github.com/zhangj1115" target="_blank" rel="noopener noreferrer">@zhangj1115</a>
 <p id="supportText">如果这份指南帮你理清了组图思路，欢迎到 GitHub 点一颗 Star，或把它分享给正在写论文的同学。</p>
 <div class="support-actions">
  <a class="btn primary" href="https://github.com/zhangj1115/bulk-rna-seq-figure-gallery" target="_blank" rel="noopener noreferrer"><i data-icon="star"></i>去 GitHub 点 Star <i data-icon="external"></i></a>
  <button class="btn" id="shareGallery"><i data-icon="copy"></i>复制分享链接</button>
 </div>
 <p class="support-note">发现错误，或想推荐一张组图？<a href="https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new" target="_blank" rel="noopener noreferrer">提交反馈 ↗</a></p>
</dialog>

    <dialog id="previewDialog" class="info-dialog" aria-labelledby="previewTitle">
      <form method="dialog"><button class="ico x" aria-label="关闭版本记录" autofocus><i data-icon="x"></i></button></form>
      <h2 id="previewTitle">版本记录</h2>
      <section class="release"><h3>${tag}<small>${preview?'本地预览':'当前版本'}</small><time datetime="${date}">${date}</time></h3>
        <p>常规转录组（Bulk RNA-seq） · ${count('bulk')}<br>空间转录组（Spatial Transcriptomics） · ${count('spatial')}</p>
        <p>同一篇论文在不同分馆分别选图。教学示例单列，空间原图与详细解读仅在配有本机资料时显示。</p>
        ${preview?'<p>线上正式版 '+stable+'</p>':''}
        <a href="https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases" target="_blank" rel="noopener">查看全部发布记录 ↗</a>
      </section>
    </dialog>`);
  document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
  document.querySelectorAll('.preview-btn').forEach(b=>b.onclick=()=>$('previewDialog').showModal());
  $('support').onclick=()=>$('supportDialog').showModal();
  $('closeSupport').onclick=()=>$('supportDialog').close();
  $('supportDialog').onclose=()=>$('shareGallery').innerHTML=icon('copy')+'复制正式版链接';
  $('shareGallery').innerHTML=icon('copy')+'复制正式版链接';
  $('shareGallery').onclick=async()=>{
    const link='https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/';
    try{
      await navigator.clipboard.writeText(link);
      $('shareGallery').innerHTML=icon('check')+'已复制正式版链接';
    }catch{ window.prompt('复制线上正式版网址',link); }
  };
  for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  const key='rnaseq.gallery.dark';
  function apply(dark){
    document.documentElement.classList.toggle('dark',dark);
    $('theme').innerHTML=icon(dark?'sun':'moon');
    $('theme').setAttribute('aria-pressed',String(dark));
    $('theme').title=dark?'使用浅色模式':'使用深色模式';
  }
  function loadTheme(){
    try{apply(localStorage.getItem(key)==='true')}catch{apply(false)}
  }
  loadTheme();
  addEventListener('pageshow',loadTheme);
  addEventListener('storage',e=>{if(e.key===key)loadTheme()});
  $('theme').onclick=()=>{
    const dark=!document.documentElement.classList.contains('dark');
    apply(dark);
    try{localStorage.setItem(key,JSON.stringify(dark))}catch{}
  };
})();
