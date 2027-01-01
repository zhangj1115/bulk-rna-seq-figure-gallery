'use strict';
const panelLabel=it=>it.companion?'芯片与单细胞':'Bulk '+it.bulk;
const items=STORIES.map(x=>({family:PAPERS[x.id].journal,...PAPERS[x.id],...x,study:STUDIES[x.id]}));
const orderIds=['10.1016/j.xcrm.2025.102461','10.1016/j.isci.2021.102451','10.1016/j.isci.2024.111423','10.1016/j.isci.2026.117038','10.1038/s41467-025-66366-8','10.1016/j.isci.2025.112804','10.1038/s41467-021-24981-1','10.1038/s42003-021-02000-9','10.1038/s41467-019-10769-x','10.1038/s41467-025-66504-2','10.1016/j.isci.2026.114639','10.1038/s41467-020-17704-5','10.1038/s41467-025-67134-4','10.1016/j.isci.2026.118396','10.1016/j.isci.2025.114542','10.1038/s41467-024-47000-5','10.1016/j.isci.2021.102831','10.1016/j.isci.2026.117408','10.1038/s41467-023-41857-8','10.1038/s41467-019-14266-z','10.1126/sciadv.ads2905','10.1038/s41467-025-60987-9','10.1016/j.isci.2025.114119','10.1126/sciadv.aeg6821','10.1016/j.isci.2026.118455','10.1038/s42003-026-09818-1','10.1038/s42003-022-03339-3','10.1126/sciadv.abf2283','10.1016/j.isci.2025.113272','10.1038/s41467-024-45966-w','10.1038/s41698-026-01680-y','10.1038/s43856-026-01879-x','10.1038/s42003-026-11333-2','10.1038/s41698-026-01672-y','10.1038/s41467-026-79439-z','10.1016/j.isci.2026.118286','10.1016/j.isci.2026.118307','10.1038/s41598-026-68270-7','10.1038/s41467-026-80155-x','10.1038/s41598-026-76299-x','10.1016/j.celrep.2026.118447','10.1038/s41564-026-02532-y','10.1016/j.isci.2026.118310','10.1038/s41540-026-00820-1','10.1016/j.isci.2026.117858','10.1016/j.isci.2026.118280','10.1038/s41698-026-01703-8','10.1016/j.isci.2026.118291','10.1038/s43856-026-01880-4','10.1038/s43856-026-01887-x','10.1126/sciadv.aeb4265','10.1038/s41467-026-77609-7','10.1016/j.ccell.2025.04.007','10.1126/science.adi8828','10.1038/s41591-026-04721-y','10.1126/sciadv.aea2960','10.1038/s41467-026-74389-y','10.1126/sciadv.ado6705','10.1038/s41586-024-07300-8','10.1038/s41467-026-78656-w','10.1016/j.xcrm.2025.102316','10.1016/j.cell.2022.09.030','10.1016/j.stem.2022.04.001','10.1016/j.stem.2020.05.004','10.1038/s41586-025-09190-w','10.1038/s41467-025-59596-3','10.1126/sciadv.aea2419','10.1016/j.cell.2024.04.048','10.1126/sciadv.aef7756','10.1038/s41586-026-11159-2','10.1038/s41586-026-11270-4','10.1016/j.stem.2025.09.007','10.1126/science.ade0522','10.1038/s41586-023-06984-8','10.1016/j.cell.2023.09.011','10.1038/s41586-026-10874-0'];
const rank=id=>orderIds.includes(id)?orderIds.indexOf(id):orderIds.length;
items.sort((a,b)=>rank(a.id)-rank(b.id));
const find=id=>items.find(x=>x.id===id) || (Object.hasOwn(COMPANIONS,id)?COMPANIONS[id]:undefined);
// Accept pre-DOI bookmarks once. Only DOIs ever go into new links and favorites.
const oldLinks=new Map(Object.entries({
  "foxo1": "10.1038/s41586-024-07300-8",
  "syk": "10.1016/j.cell.2022.09.030",
  "osm": "10.1126/science.adi8828",
  "kupffer": "10.1038/s41586-025-09190-w",
  "snhg9": "10.1126/science.ade0522",
  "diapause": "10.1016/j.cell.2024.04.048",
  "neurons": "10.1038/s41586-023-06984-8",
  "skin": "10.1038/s41586-026-11159-2",
  "arginine": "10.1016/j.cell.2023.09.011",
  "cilia": "10.1038/s41586-026-10874-0"
}));
for(const p of [...items,...Object.values(COMPANIONS)]){
 if(p.pmc)oldLinks.set(p.pmc.toLowerCase(),p.doi);
 if(p.pmid)oldLinks.set('pmid'+p.pmid,p.doi);
}
const paperKey=value=>oldLinks.get(value.toLowerCase())||normalizePaperId(value);
const saved=readFavorites(paperKey);
const themes=['多组比较','通路发现','候选筛选','时间变化','表型关联','跨数据验证','细胞来源'];
const types=['PCA','火山图','热图','通路富集','GSEA','WGCNA','韦恩图','相关性','时间曲线','去卷积','qPCR'];
const publicSite=document.querySelector('link[rel="canonical"]').href;
// Share only the released Bulk address until the preview has been published.
const publicLink=hash=>new URL(hash,document.querySelector('.preview-note')?new URL('.',publicSite):publicSite).href;
function label(it,full=false){
 const name=full||it.journal.length<=15?it.journal:it.short;
 return '<span class="jname '+it.family+'" title="'+it.journal+'"><span>'+name+'</span></span><span class="date">'+it.date.slice(0,7)+'</span>'
}
const figTag=it=>'<span class="figTag">Fig. '+it.fig+'</span>';
const bulkTag=it=>'<span class="bulkTag right" title="常规转录组（Bulk RNA-seq） · '+it.bulk+'">Bulk '+it.bulk+'</span>';
const meta=it=>'<div class="meta">'+label(it)+bulkTag(it)+figTag(it)+favorite(it)+'</div>';
const defaultPair='volcano';
const pairSlugs={WGCNA:'wgcna','火山图':'volcano','热图':'heatmap',PCA:'pca','富集分析':'enrichment','交集图':'overlap','双重参照':'reference','时间轨迹':'time','验证队列':'validation'};
$('shareGallery').onclick=()=>{
 const hash=mode==='plan'?guideHash():mode==='pair'?pairHash():'';
 copyText(publicLink(hash),'分享链接');
};
const scopeLabel=it=>it.companion?'人肝表达芯片与小鼠单细胞':'常规转录组（Bulk RNA-seq） · '+it.bulk;
function source(it){
 const link=(label,href)=>'<a target="_blank" rel="noopener" href="'+safe(href)+'">'+safe(label)+' ↗</a>';
 const caption=it.caption||'https://pmc.ncbi.nlm.nih.gov/articles/'+it.pmc+'/#'+it.anchor;
 const lic=it.lic==='pending'?'原图许可待核':link('论文许可 CC '+it.lic.toUpperCase()+' 4.0','https://creativecommons.org/licenses/'+it.lic+'/4.0/');
 const refs=it.refs?.map(([title,url])=>link(title,url)).join('')||'';
 const credit=it.credit&&!it.refs?link(it.credit,it.creditURL):'';
 return '<div class="source explain"><h3>文献与原图</h3><div class="paperTitle">'+safe(it.title)+'</div>'+safe(it.author)+' et al. · '+it.journal+' ('+it.year+') · Fig. '+it.fig+'<br>'+link(it.doi,'https://doi.org/'+it.doi)+
 (it.study?'<p class="sample">'+safe(it.sample)+'</p>':'')+'<div class="sources">'+link(it.pmc?'PMC 图注':'期刊原文',caption)+link('原图来源',it.source)+lic+refs+'</div>'+
 (it.basis?'<p>'+safe(it.basis)+'</p>':'')+'<p>原图未改动。中文解读及定位框由本站提供。第三方材料请核对原图注。'+credit+'</p></div>'
}
function article(it){
 const peer=it.peerId&&mode==='wall'?find(it.peerId):null;
 const paired=peer?'<button class="btn peerLink" data-peer="'+peer.id+'">对照阅读　'+safe(peer.shortTitle)+' →</button>':'';
 const note=it.reviewNote?'<p class="reviewNote"><strong>核对提示</strong>　'+safe(it.reviewNote)+'</p>':'';
 return '<div class="eyebrow">'+it.topic+'　/　'+scopeLabel(it)+'</div><h2 id="q">'+it.q+'</h2>'+(it.study?studyDetail(it.study):'<p class="sample">'+it.sample+'</p>')+(it.companion?'':linkFromPaper(it))+'<p class="answer">'+it.finding+'</p>'+note+
 '<h3 class="sectionTitle">组图拆解 <small>点击步骤，查看对应区域</small></h3>'+it.steps.map(([part,heading,text],i)=>'<button class="step" data-locate="'+i+'" aria-pressed="false"><span class="letter">'+part+'</span><span><strong>'+heading+'</strong><span class="stepText">'+text+'</span>'+(it.omissions?'<span class="if-removed"><b>删掉会怎样？</b>'+safe(it.omissions[i])+'</span>':'')+'</span></button>').join('')+
 '<div class="explain"><h3>如何借鉴</h3><p>'+it.lesson+'</p><h3>需要的数据</h3><p>'+it.need+'</p><h3>结论边界</h3><p>'+it.limit+'</p>'+paired+'<button id="outline" class="btn primary">'+icon('copy')+'复制组图提纲</button><button id="copyLink" class="btn">复制本页链接</button></div><div class="explain"><h3>原图参考色</h3>'+palette(it)+'</div>'+source(it)
}
function copyOutline(){
 const it=current;
 copyText([it.q,it.sample,...(it.study?[[it.study.species,it.study.background,it.study.condition,it.study.design,...it.study.also].join(' · '),it.study.contrast]:[]),scopeLabel(it),'',it.finding,...(it.reviewNote?['核对提示　'+it.reviewNote]:[]),'',it.route,'',...it.steps.map(([panel,title,t])=>panel+' · '+title+'\n'+t),'','可借鉴的做法　'+it.lesson,'需要的数据　'+it.need,'结论边界　'+it.limit,'',it.author+' et al. '+it.journal+' ('+it.year+') Fig. '+it.fig,'https://doi.org/'+it.doi].join('\n'),'组图提纲')
}
startStudio();
startGallery({
 total:items.length,title:'精选组图',unit:'版',collection:()=>items,topics:themes,types,
 search:{
  aliases:{'散点图':'相关性','rna-seq':'',rnaseq:'',bulk:''},
  fields:it=>[studySearchText(it.study),it.shortTitle,it.reviewNote&&'核对提示 '+it.reviewNote,
    it.sample,it.lesson,it.need]
 },
 sorters:{new:(a,b)=>b.date.localeCompare(a.date),old:(a,b)=>a.date.localeCompare(b.date)},
 companion(terms,matches){
  const extra=$('companion');
  extra.hidden=terms.some(t=>t.key!=='query')||!matches(COMPANIONS[extra.dataset.open]);
  return !extra.hidden;
 }
});
