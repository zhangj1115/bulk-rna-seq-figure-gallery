'use strict';
// Catalog entries, local readings and simulated examples share the viewer, never the counts.
const REGIONS={};
const examples=spatialExamples.map((e,i)=>{
  const {width,height,boxes,src}=spatialPlate(e.panels);
  const steps=e.panels.map(([, ,title,text],j)=>['ABCDEF'[j],title,text,boxes[j]]);
  return {...e,demo:true,width,height,src,steps,number:i+1,n:steps.length};
});
const journalShort={'Nature Communications':'Nat. Commun.','Science Advances':'Sci. Adv.','Nature Genetics':'Nat. Genet.','Nature Cell Biology':'Nat. Cell Biol.','Nature Neuroscience':'Nat. Neurosci.'};
let previousBookmarks=[];
function paperKey(value){
 const key=normalizePaperId(value);
 return /^sp\d{3}$/.test(key)?previousBookmarks[Number(key.slice(2))-1]:key;
}
// Reading order only. Each selected panel must be checked against the published paper.
function readingDiagram(d){
 const lines=d.steps.map(({label,task},i)=>`<g transform="translate(52 ${133+i*128})">
  <rect width="736" height="102" rx="14" fill="#fff" stroke="#dce9e4"/>
  <rect x="18" y="16" width="145" height="70" rx="11" fill="${['#e0f1ed','#e5eef9','#f8eddc'][i]}"/>
  <text x="90" y="61" font-size="29" text-anchor="middle" fill="#163f44">${safe(label)}</text>
  <text x="192" y="61" font-size="32" font-weight="600" fill="#1a263b">${safe(task)}</text>
  <text x="680" y="61" font-size="23" fill="#758497">0${i+1}</text></g>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 575" width="840" height="575">
  <rect width="840" height="575" fill="#f3f8f7"/><g font-family="system-ui,sans-serif">
  <text x="56" y="61" font-size="25" font-weight="600" fill="#00786c">图注导读　/　${safe(d.fig)}</text>
  <text x="56" y="102" font-size="23" fill="#5d6d7d">阅读顺序示意 · 原图请查看原文</text>${lines}
  <text x="56" y="550" font-size="22" fill="#4c6268">${safe(d.doi)}</text></g></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
const plateURL=(name,published)=>window.spatialImages?.[name]||(published?'data/figures/spatial/':spatialAssets)+name;
// Same coordinate space as the paper. A layout diagram contains no scientific image data.
function panelMap(d){
 const [x,y,r,b]=d.crop,w=r-x,h=b-y;
 const gap=Math.min(w,h)*.006;
 const cells=d.steps.map(({label,rects},i)=>rects.map(([l,t,u,v])=>{
  const width=u-l,height=v-t,g=Math.min(gap,width/6,height/6);
  const size=Math.min(w*.065,height*.55,width/(label.length+1));
  return '<rect x="'+(l+g)+'" y="'+(t+g)+'" width="'+(width-2*g)+'" height="'+(height-2*g)+'" rx="'+g+'" fill="'+
    ['#dcefeb','#e7edf7','#f8ecd8','#ece8f6'][i%4]+'"/><text x="'+(l+width/2)+'" y="'+(t+height/2+size*.34)+'" font-size="'+size+'">'+safe(label)+'</text>';
 }).join('')).join('');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+
  '" viewBox="'+[x,y,w,h].join(' ')+'" font-family="sans-serif" font-weight="600" text-anchor="middle" fill="#234a50">'+cells+'</svg>');
}
// A source card uses bibliographic facts only. Never substitute a simulated tissue image.
function sourceCard(p){
 const plan=PLANS.find(t=>t.id===p.plan);
 const lines=[p.fig+'   /   '+p.category,p.platform,p.study.tissue+' · '+p.study.comparison,'重点面板 '+p.panel+'    ↗  原图见论文'];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="330" viewBox="0 0 640 330">'+
  '<rect width="640" height="330" fill="#f0f7f5"/><path stroke="#138379" stroke-width="5" d="M42 36h58"/>'+
  lines.map((v,i)=>'<text x="42" y="'+(87+65*i)+'" fill="'+(i===1?'#0a786e':'#213947')+'" font-size="'+
   Math.min(i===1?38:28,Math.floor(546/v.length))+'" font-family="system-ui,sans-serif">'+safe(v)+'</text>').join('')+'</svg>';
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 return {...p,id:p.doi,sourceOnly:true,originalURL:p.source,src:url,thumb:url,width:640,height:330,
  fig:p.fig.replace(/^Fig\.\s*/,''),topic:p.category,short:journalShort[p.journal]||p.journal,q:plan.ask,
  units:p.platform,route:safe(p.author+' · '+p.fig+' · '+p.study.tissue),study:spatialStudy(p.study),n:p.steps,
  steps:[[p.panel,plan.name,plan.ask]],clickRegions:false,templateCase:{plan:p.plan,label:p.panel,rank:0,note:'对照原文 '+p.fig+' '+p.panel}};
}
function sourceArticle(it){
 $('original').removeAttribute('download');
 $('original').innerHTML='查看原文 '+icon('external');
 return '<div class="eyebrow">论文索引 · Fig. '+safe(it.fig)+'</div><h2 id="q">'+safe(it.title)+'</h2>'+
  '<p>'+safe(it.author)+' et al. · '+safe(it.journal)+' · '+it.year+'</p>'+linkFromPaper(it)+
  '<p class="answer">'+safe(it.platform)+' · '+safe(it.study.tissue)+' · '+safe(it.study.comparison)+'</p>'+
  '<p>对照论文 Fig. '+safe(it.fig)+' 的 '+safe(it.panel)+' 面板。'+safe(it.q)+'</p>'+
  '<p>左侧为题录卡。逐格解读加载失败，请刷新页面或打开论文。</p>'+
  '<a class="btn primary" href="'+safe(it.source)+'" target="_blank" rel="noopener">查阅原文 ↗</a> '+
  '<a href="https://doi.org/'+it.doi+'" target="_blank" rel="noopener">'+it.doi+'</a>';
}
function spatialPaper(d){
 d={...d,id:d.doi};
 const [x,y,r,b]=d.crop,width=r-x,height=b-y;
 const fromLegend=d.how==='图注导读';
 const layout=d.published&&!d.hashes;
 const diagram=layout?panelMap(d):fromLegend?readingDiagram(d):null;
 const regions=REGIONS[d.id]={};
 const steps=d.steps.map(step=>{
  const boxes=(step.rects||[]).map(([l,t,u,v])=>[100*(l-x)/width,100*(t-y)/height,100*(u-l)/width,100*(v-t)/height]);
  regions[step.label]=boxes;
  return [step.label,step.task,step.read,boxes[0],step.loss,step.why,step.alternative];
 });
 return {...d,steps,width,height,localPreview:true,clickRegions:!d.how,originalURL:layout||fromLegend?d.source:null,
  q:d.question,topic:d.category,subject:d.topic,finding:d.answer,fig:d.fig.replace(/^Fig\.\s*/,''),
  units:d.units.replace(/Slide-seqV([12])\b/gi,'Slide-seq V$1'),
  short:journalShort[d.journal]||d.journal,unit:d.study.unit,study:spatialStudy(d.study),
  src:diagram||plateURL(d.fileStem+'.jpg',d.published),thumb:diagram||plateURL(d.fileStem+'-thumb.jpg',d.published)};
}
const papers=[],items=[...examples];
const find=id=>items.find(it=>it.id===id);
const saved=new Set();
let showDemos=false;
const panelLabel=it=>it.sourceOnly?'论文索引 · 重点面板 '+it.panel:it.demo?'教学示例 · 模拟数据':
 (it.originalURL?'面板示意':'逐格解读')+' · '+it.n+' 格';
function label(it,full=false){
 if(it.demo)return '<span class="jname"><span>教学示例</span></span><span class="date">0'+it.number+'</span>';
 return '<span class="jname '+it.family+'" title="'+safe(it.journal)+'"><span>'+safe(full?it.journal:it.short)+'</span></span><span class="date">'+it.year+'</span>';
}
const figTag=it=>'<span class="figTag">'+(it.demo?'A–'+it.steps.at(-1)[0]:'Fig. '+it.fig)+'</span>';
function meta(it){
 const note=it.demo?it.unit+' · '+it.tissue:panelLabel(it);
 return '<div class="meta">'+label(it)+'<span class="bulkTag right" title="'+safe(it.author||note)+'">'+safe(note)+'</span>'+figTag(it)+favorite(it)+'</div>';
}
function paperStep([key,title,read,,loss,why,alternative],i,guided){
 const body='<span class="letter">'+safe(key)+'</span><span><strong>'+safe(title)+'</strong><span class="stepText">'+safe(read)+'</span>';
 if(guided)return '<div class="paper-step"><div class="step guided-read">'+body+'</span></div>'+
  '<details class="cut"><summary>删掉这一步会怎样？</summary><p>'+safe(loss)+'</p></details></div>';
 const extra=(why?'<span class="if-removed"><b>接着想</b>'+safe(why)+'</span>':'')+
  '<span class="if-removed"><b>删掉会怎样？</b>'+safe(loss)+'</span>'+
  (alternative?'<span class="if-removed"><b>可替代的证据</b>'+safe(alternative)+'</span>':'');
 return '<div class="paper-step"><button class="step" data-locate="'+i+'" aria-pressed="false">'+body+extra+'</span></button>'+
  '<div class="cut"><button data-omit="'+i+'" aria-pressed="false">试删这一步</button></div></div>';
}
function paperArticle(it){
 $('original').removeAttribute('download');
 const sourceLabel=it.published?'原文图页':it.sourceKind==='article'?'论文原文':'原文图页';
 $('original').innerHTML=(it.originalURL?'打开'+sourceLabel+' ':'查看原图 ')+icon('external');
 const steps=it.steps.map((step,i)=>paperStep(step,i,it.how)).join('');
 const reading=it.reading;
 const title=reading?'<h3>建议图题</h3><p>'+safe(reading.title)+'</p>':'';
 const guide=it.overview?'<details class="explain cut"><summary>串起来读 · '+safe(it.route)+'</summary>'+
  it.overview.map(s=>'<p><strong>'+safe(s.label)+' · '+safe(s.task)+'</strong><br>'+safe(s.read)+'<br><strong>删去这组证据</strong>　'+safe(s.loss)+'</p>').join('')+
  '</details>':'';
 const link=(href,text)=>'<a href="'+safe(href)+'" rel="noopener noreferrer" target="_blank">'+safe(text)+' ↗</a>';
 const note=it.originalURL?'<p class="sample">图中仅标出面板位置。'+link(it.source,'对照论文原图 Fig. '+it.fig)+'</p>':'';
 const credit=it.credit==='BioRender'?' · 面板 I 由 '+link('https://www.biorender.com/','BioRender')+' 绘制，适用 '+link('https://creativecommons.org/licenses/by-nc-nd/4.0/','CC BY-NC-ND 4.0'):
  it.credit==='Servier'?' · 含 '+link('https://smart.servier.com/','Servier Medical Art')+' 素材，适用 '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'):it.credit?' · '+safe(it.credit):'';
 const rights=it.published&&it.license?'<p>文章许可 · '+link('https://creativecommons.org/licenses/'+it.license+'/','CC '+it.license.toUpperCase().replace('/',' '))+credit+'</p>':it.published?'<p>图片版权归原作者及相应权利人所有，转载条件见原文及图注。</p>':'';
 const archive=it.pmcFigure?' · '+link(it.pmcFigure,'PMC 图页'):'';
 const pdf='literature/spatial/pdfs/'+it.fileStem+'.pdf#page=';
 const continued=it.captionEnd>it.captionPage;
 const {species,background,omics}=it.study;
 const studyInfo=species.length?'<div class="study-detail"><div class="study-tags">'+
   [...species,...background].map(value=>'<span>'+safe(value)+'</span>').join('')+
   '</div><p>论文联合组学 · '+safe(omics.join('、'))+'</p></div>':'';
 const local=it.source?' · '+link(it.source,sourceLabel)+
  (it.pdfPage&&!window.spatialImages&&location.protocol==='file:'?' · '+link(pdf+it.pdfPage,'PDF 原图')+(it.captionPage!==it.pdfPage?' · '+link(pdf+it.captionPage,'PDF 图注'):'')+(continued?' · '+link(pdf+it.captionEnd,'图注续页'):''):''):!window.spatialImages&&location.protocol==='file:'?' · '+link(pdf+it.page,'PDF 原图')+' · '+link(pdf+it.captionEnd,'图注'+(it.captionEnd!==it.caption?'续页':'')):'';
 return '<div class="eyebrow">'+safe(it.subject)+'　/　'+safe(reading?.direction||it.topic)+'</div><h2 id="q">'+safe(it.q)+'</h2>'+
  '<p class="sample">'+safe(it.units)+'</p>'+studyInfo+linkFromPaper(it)+'<p class="answer">'+safe(it.finding)+'</p>'+note+guide+
  '<h3 class="sectionTitle">组图拆解 <small>'+it.steps.length+' 步 · '+(it.how?(it.originalURL?'按原文图注选读，左侧为示意':'按面板字母对照原图，可放大'):it.originalURL?'点击示意图或步骤定位':'点击原图或步骤定位')+'</small></h3>'+steps+
  '<div class="explain">'+title+'<h3>可以借鉴的排法</h3><p>'+safe(it.borrow)+'</p><h3>主图与补图怎么选</h3><p>'+safe(it.trim)+'</p>'+
  '<h3>结论边界</h3><p>'+safe(it.limit)+'</p><button id="outline" class="btn primary">'+icon('copy')+'复制组图提纲</button><button id="copyLink" class="btn">复制组图链接</button></div>'+
  (it.originalURL?'':'<div class="explain"><h3>原图参考色</h3>'+palette(it)+'</div>')+
  '<div class="source paper-source explain"><h3>文献与原图</h3><div class="paperTitle">'+safe(it.title)+'</div>'+safe(it.author)+' 等 · '+safe(it.journal)+' ('+it.year+') · Fig. '+it.fig+
  '<p>'+link('https://doi.org/'+it.doi,it.doi)+' · '+link('https://pubmed.ncbi.nlm.nih.gov/'+it.pmid+'/','PubMed')+local+archive+'</p>'+
  (it.published?rights:'<p>'+safe(it.figureTitle||'')+'</p>')+'</div>';
}
function article(it){
  if(it.sourceOnly)return sourceArticle(it);
  if(!it.demo)return paperArticle(it);
  $('original').download='空间转录组-教学示例.svg';
  $('original').innerHTML='整版示例 '+icon('download');
  const buttons=it.steps.map(([part,title,text],i)=>
    '<button class="step" data-locate="'+i+'" aria-pressed="false"><span class="letter">'+part+'</span><span><strong>'+title+'</strong><span class="stepText">'+text+'</span><span class="if-removed"><b>删掉会怎样？</b>'+it.panels[i][4]+'</span></span></button>').join('');
  return '<div class="eyebrow">'+it.topic+'　/　教学示例 · 模拟数据</div><h2 id="q">'+it.q+'</h2>'+
    '<p class="sample">'+[it.tissue,it.unit,it.study.comparison,it.study.validation].join(' · ')+'</p>'+
    linkFromPaper(it)+'<p class="answer">'+it.finding+'</p><h3 class="sectionTitle">组图拆解 <small>点击步骤，查看对应区域</small></h3>'+buttons+
    '<div class="explain"><h3>结论边界</h3><p>'+it.limit+'</p><button id="outline" class="btn primary">'+icon('copy')+'复制组图提纲</button>'+
    '<button id="copyLink" class="btn">复制组图链接</button></div><div class="explain"><h3>示例参考色</h3>'+palette(it)+'</div>';
}
function copyOutline(){
  if(!current.demo){
   const it=current;
   return copyText([it.q,it.units,it.finding,...(it.reading?.title?[it.reading.title]:[]),it.route,
    ...it.steps.map(([k,t,d,,loss,why,alt])=>[k+' · '+t,d,why,'删掉会怎样？'+loss,alt&&'可替代的证据　'+alt].filter(Boolean).join('\n')),
    it.borrow,it.trim,it.limit,it.title+' · Fig. '+it.fig+' · https://doi.org/'+it.doi].join('\n\n'),'组图提纲');
  }
  copyText(['教学示例 · 模拟数据',current.q,current.route,...current.steps.map(([k,t,d],i)=>k+' · '+t+'\n'+d+'\n删掉会怎样？'+current.panels[i][4]),current.limit].join('\n\n'),'组图提纲');
}
$('companion').onclick=()=>clearFilters((showDemos?papers:examples)[0].id,onlySaved);
$('shareGallery').textContent='复制线上正式版链接';
$('shareGallery').onclick=()=>copyText(new URL('.',document.querySelector('link[rel=canonical]').href).href,'线上正式版链接');

// Templates and design exercises use the same panel descriptions.
const panelSketch=window.spatialSketch;
const figureLetter=guideLetter;
const figureColumns=n=>n<=2?n:n===4?2:3;
const figurePanel=([kind,label,question,note,loss])=>({kind,label,question,note,loss});
const practice={index:0,omitted:new Set()};
function useSpatialPlan(p,omitted){
  createFigureDoc({title:p.name,question:p.ask,plan:p.id,limit:p.limit,
    context:'空间转录组（Spatial Transcriptomics） · 按已有结果组图，示意不含实验数据。',
    panels:p.panels.filter(([kind])=>!omitted.has(kind)).map(figurePanel),
    gaps:p.panels.filter(([kind])=>omitted.has(kind)).map(([,name,,,loss])=>name+' · '+loss)});
}
function chooseExercise(index){
  practice.index=index; practice.omitted.clear();
  $('preset').value=String(index);
}
function setupExercises(){
  $('preset').innerHTML=PLANS.map((p,i)=>studioOption(i,p.name,0)).join('');
  $('preset').onchange=e=>{chooseExercise(+e.target.value);drawExercise()};
  $('toggleDesign').onclick=()=>{
    const hide=$('designFilters').hidden=!$('designFilters').hidden;
    $('toggleDesign').setAttribute('aria-expanded',String(!hide));
    $('toggleDesign').innerHTML=hide?'展开筛选'+icon('down'):'收起筛选'+icon('up');
  };
}
function drawExercise(){
  const p=PLANS[practice.index],skip=practice.omitted;
  const host=$('studioPage');
  host.classList.remove('design-page');
  $('designFilters').innerHTML='<div class="facet"><span>研究问题</span><div id="goals" class="chips"></div></div>'+
    '<div class="facet"><span>已有结果</span><div id="results" class="chips evidence"></div></div>';
  chips('goals',PLANS.map(t=>t.name),p.name,v=>chooseExercise(PLANS.findIndex(t=>t.name===v)));
  for(const [kind,name] of p.panels){
    const button=document.createElement('button');
    button.className='chip';button.innerHTML=icon('check')+name;
    pressed(button,!skip.has(kind));
    button.onclick=()=>{
      if(skip.has(kind))skip.delete(kind);else skip.add(kind);
      pressed(button,!skip.has(kind));drawSelection();
    };
    $('results').append(button);
  }
  function drawSelection(){
    const selected=p.panels.filter(([kind])=>!skip.has(kind));
    const missing=p.panels.filter(([kind])=>skip.has(kind));
    host.innerHTML=`<div class="st-heading"><div><h2 id="studioHeading">${p.ask}</h2><p>排版示意 · 取消勾选一项结果，检查少了哪条证据。</p></div>
      <button id="useSelection" class="btn primary" ${selected.length?'':'disabled'}>${icon('desk')} 带入工作台</button></div>
      <div class="work-layout"><section class="st-card"><div class="st-line"><h3>建议顺序 · ${selected.length} 格</h3><button class="st-link planFromPaper" data-plan="${p.id}">查看完整模板 →</button></div>
      <div class="figure-pad">${selected.length?'<div class="figure-grid" style="--grid-cols:'+figureColumns(selected.length)+'">'+selected.map(([kind,name,q],i)=>
      `<div class="figure-cell"><span class="cell-heading"><b>${figureLetter(i)}</b><strong>${name}</strong></span><span class="figure-drawing">${panelSketch(kind)}</span><span class="cell-q">${q}</span></div>`).join('')+'</div>':'请选择已有结果。'}</div></section>
      <aside class="st-card takeaway"><h3>证据检查</h3>${missing.map(([,name,,,loss])=>`<div class="guideFact"><b>少了${name}</b>${loss}</div>`).join('')||'<p class="flowLine">'+p.route+'</p>'}
      <div class="guideFact caution"><b>结论边界</b>${p.limit}</div></aside></div>`;
    $('useSelection').onclick=()=>useSpatialPlan(p,skip);
  }
  drawSelection();
}
startStudio({
  name:'空间转录组（Spatial Transcriptomics）',setup:setupExercises,design:drawExercise,
  cases:()=>PLAN_CASES[mode==='design'?PLANS[practice.index].id:currentDoc()?.plan]||[],
  references:d=>d.plan?`<button class="planFromPaper" data-plan="${safe(d.plan)}">查看组图模板 →</button>`:''
});

function pendingList(rows,doi=''){
 const box=document.createElement('dialog');
 box.className='pending-spatial';
 box.setAttribute('aria-label','待核对原文');
 box.innerHTML='<form method="dialog"><b>待核对原文</b><button class="btn">关闭</button></form>'+
  '<p>下方是按研究问题拟的组图草案。正式版主图和面板尚未核对齐全，暂不计入画廊。</p>'+
  '<input aria-label="查找待核论文" placeholder="检索主题、题名或 DOI"><div class="pending-rows"></div>';
 const list=box.querySelector('.pending-rows'),field=box.querySelector('input');
 field.value=doi;
 function proposal(r){
  const img=r.candidateImage,stem=spatialAssets+r.doi.replace('/','_');
  const preview=img?'<p><b>'+safe(img.fig)+' · 候选原图，图注待核</b>　<a href="'+safe(stem)+'.jpg" target="_blank" rel="noopener">查看大图 ↗</a></p>'+
   '<a href="'+safe(stem)+'.jpg" target="_blank" rel="noopener"><img loading="lazy" style="display:block;width:100%;max-height:420px;object-fit:contain" src="'+safe(stem)+'-thumb.jpg" alt="'+safe(img.fig)+' 候选原图"></a>':'';
  const ref=r.leadURL?.startsWith('https://')?'<a href="'+safe(r.leadURL)+'" target="_blank" rel="noopener noreferrer">'+safe(r.leadTitle)+' ↗</a>':'';
  const steps=r.draft?.map((step,i)=>'<p><b>'+(i+1)+' · '+safe(step.task)+'</b><br>'+safe(step.read)+'<br>删去这步，'+safe(step.loss)+'</p>').join('');
  return preview+(r.lead?'<p><b>已查线索</b>　'+safe(r.lead)+' '+ref+'</p>':'')+
   (steps||'<p><b>建议选图顺序</b>　'+safe(r.plan)+'</p><p><b>容易漏掉的证据</b>　'+safe(r.loss)+'</p>');
 }
 function draw(){
  const q=normalizePaperId(field.value);
  list.innerHTML=rows.filter(r=>[r.title,r.doi,r.topic,r.journal,r.question,r.plan,r.lead,r.check,...(r.draft||[]).map(s=>s.read)].join(' ').toLowerCase().includes(q)).map(r=>
   '<details'+(r.doi===q?' open':'')+'><summary>'+safe(r.question)+'</summary><p>'+safe(r.topic)+' · '+safe(r.title)+'</p><p>'+safe(r.journal)+' · '+safe(r.year)+'</p>'+
   proposal(r)+'<p><b>回到正文核对</b>　'+safe(r.check)+'</p><a href="https://doi.org/'+safe(r.doi)+'" target="_blank" rel="noopener">'+safe(r.doi)+' ↗</a></details>').join('')||'<p>未匹配到待核论文。</p>';
 }
 field.oninput=draw;draw();box.onclose=()=>box.remove();
 document.body.append(box);box.showModal();
}
// The original papers also back the extraction audit. Apply reviewed panels only in this view.
function spatialCollection({papers,readings={}}){
 return papers.map(paper=>{
  const extra=readings[paper.doi];
  const matched=extra&&extra.fig===paper.fig&&paper.how!=='图注导读';
  return spatialPaper(matched?{...paper,...extra,fromGuide:paper.how==='原图导读',
   overview:extra.reading?.draft?(extra.overview||paper.steps):null,how:null}:paper);
 }).sort((a,b)=>(a.reading?.number??papers.length+1)-(b.reading?.number??papers.length+1));
}
function readingScopes(papers){
 const sets={all:papers,classic:papers.filter(p=>!p.how&&!p.reading?.draft),
  recent:papers.filter(p=>p.reading?.draft),guides:papers.filter(p=>p.how==='原图导读'),
  recheck:papers.filter(p=>p.recheck),originals:papers.filter(p=>!p.originalURL),captions:papers.filter(p=>p.originalURL)};
 sets.added=sets.classic.filter(p=>p.fromGuide);
 const names={all:'全部组图',classic:'首批精读',added:'首批补入',recent:'本轮精读稿'};
 sets.refined=sets.recent.filter(p=>p.reading.refined&&!p.reading.round);
 sets.followup=sets.recent.filter(p=>p.reading.round);
 if(sets.refined.length||sets.followup.length){
  sets.remaining=sets.recent.filter(p=>!p.reading.refined);
  if(!sets.remaining.length)names.recent='全部精修稿';
  Object.assign(names,{refined:'优先精修',followup:'分批精修',remaining:'待精修'});
  for(const round of [...new Set(sets.followup.map(p=>p.reading.round))].sort((a,b)=>a-b)){
   sets['round'+round]=sets.followup.filter(p=>p.reading.round===round);
   names['round'+round]='精修第 '+round+' 批';
  }
 }
 for(const batch of [...new Set(sets.recent.map(p=>p.reading.batch))].sort((a,b)=>a-b)){
  sets['batch'+batch]=sets.recent.filter(p=>p.reading.batch===batch);
  names['batch'+batch]='原精读稿 第 '+batch+' 批';
 }
 // Keep the older scope=recent link usable for libraries with no follow-up yet.
 if(!sets.recent.length){sets.recent=sets.guides;sets.guides=[];names.recent='原图导读'}
 Object.assign(names,{guides:'原图导读',recheck:'原补读批次',captions:'图注导读'});
 if(sets.captions.length)names.originals='全部原图';
 return {sets,names};
}
// Resolve publisher panel labels after the local readings have replaced the summaries.
function connectSpatialPlans(rows){
 const byId=new Map(PLANS.map(p=>[p.id,p]));
 for(const p of PLANS)PLAN_CASES[p.id].length=0;
 guideForPaper.clear();
 for(const e of examples)guideForPaper.set(e.id,byId.get(e.id.slice(8)));
 for(const it of rows.filter(p=>p.templateCase).sort((a,b)=>a.templateCase.rank-b.templateCase.rank)){
  const {plan,label,note}=it.templateCase;
  const index=it.steps.findIndex(s=>s[0]===label);
  if(index<0||!byId.has(plan))continue;
  PLAN_CASES[plan].push([it.id,index,note]);
  guideForPaper.set(it.id,byId.get(plan));
 }
}
function startSpatial(records){
 previousBookmarks=records?.bookmarks||[];
 const catalogOnly=!!records?.catalog&&!records.guides;
 if(records?.guides){
  for(const p of records.catalog){
   const g=records.guides[p.doi];
   if(!g||g.fig!==p.fig||g.steps.length!==p.steps){papers.push(sourceCard(p));continue}
   const pmcFigure=p.source.startsWith('https://pmc.ncbi.nlm.nih.gov/')&&p.source!==g.source?p.source:null;
   papers.push(spatialPaper({...p,...g,published:true,pmcFigure,fileStem:p.doi.replace('/','_'),n:p.steps}));
  }
  papers.sort((a,b)=>Number(!!a.originalURL)-Number(!!b.originalURL));
 }
 if(catalogOnly)papers.push(...records.catalog.map(sourceCard));
 if(Array.isArray(records?.papers))papers.push(...spatialCollection(records));
 items.unshift(...papers);
 connectSpatialPlans(papers);
 showDemos=!papers.length;
 for(const id of readFavorites(paperKey))saved.add(id);
 for(const key of studyKeys){
  const available=new Set(items.flatMap(it=>studyValues(it.study,key)));
  const first=(spatialOrder[key]||[]).filter(value=>available.has(value));
  spatialFacets[key]=[...new Set([...first,...available])];
 }
 const {sets,names}=readingScopes(papers);
 const {recent,captions}=sets;
 const initialScope=records?.guides?'all':new URLSearchParams(location.search).get('scope');
 let section=Object.hasOwn(sets,initialScope)&&sets[initialScope].length?initialScope:'all';
 if(initialScope==='remaining'&&!sets.remaining?.length&&sets.followup?.length)section='followup';
 if(section==='originals'&&!captions.length)section='all';
 let select,pendingButton;
 function chooseSection(next){
  section=next;
  const url=new URL(location.href);
  if(next==='all')url.searchParams.delete('scope');else url.searchParams.set('scope',next);
  if(url.href!==location.href)try{history.replaceState(history.state,'',url.href)}catch{}
 }
 if(papers.length){
  const summary='正式收录 '+papers.length+' 张组图 · 教学示例 '+examples.length+' 个';
  $('spatialTotals').textContent='空间转录组（Spatial Transcriptomics）　·　'+summary;
  if($('spatialVersion'))$('spatialVersion').textContent='空间转录组（Spatial Transcriptomics） · '+summary+'。';
  $('spatialSummary').textContent=summary+'。'+(catalogOnly?'当前为题录模式。查看原图请打开论文。':
   '共 '+papers.reduce((n,p)=>n+p.steps.length,0)+' 步解读。点击原图或解读步骤，可定位对应面板。')+'教学示例及对读均为模拟。';
  $('scopeTitle').textContent='论文怎么选？';
  $('scopeText').textContent='按 DOI 核对正文、图号和空间面板。物种按所选组图的样本标注，研究背景可多选。联合组学按论文使用的数据标注，包含复用的参考数据，并不要求同一切片共测。未见明确联合表示暂未找到明确证据。';
  if(initialScope&&!records.guides&&(recent.length||captions.length||sets.added.length)){
   $('sort').querySelector('[value=short]').textContent='选读面板从少到多';
   $('sort').querySelector('[value=long]').textContent='选读面板从多到少';
   select=document.createElement('select');
   select.className='reading-filter';select.setAttribute('aria-label','选择阅读范围');
   for(const [id,title] of Object.entries(names)){
    if(!sets[id].length)continue;
    const text=title+' · '+sets[id].length;
    select.add(new Option(text,id));
   }
   select.onchange=()=>{
    chooseSection(select.value);
    clearFilters(sets[section][0].id,onlySaved);
   };
   $('companion').before(select);
   if(records.pending?.length){
    pendingButton=document.createElement('button');pendingButton.className='extra-case';
    pendingButton.textContent='待核对 '+records.pending.length+' 篇';
    pendingButton.onclick=()=>pendingList(records.pending);
    $('guide').before(pendingButton);
   }
  }
 }
 startGallery({
  total:papers.length||examples.length,title:'精选组图',unit:'张',
  collection(){
   const rows=showDemos?examples:sets[section];
   // Keep object identity for the shared reader, while using the seven teaching
   // directions only in the curated collection. Full-library facets stay intact.
   for(const p of sets.classic)p.topic=(section==='classic'||section==='added')&&p.reading?p.reading.direction:p.category;
   if(records?.guides)$('guide').textContent=showDemos?'模拟数据':'点击组图查看逐格解读';
   if(catalogOnly)$('guide').textContent=showDemos?'模拟数据':'题录模式 · 原图见论文';
   if(select){
    select.value=section;select.hidden=showDemos;
    const legendsOnly=rows.length>0&&rows.every(it=>it.originalURL);
    $('guide').textContent=showDemos?'模拟数据':legendsOnly?'阅读顺序示意 · 原图见原文':'点击卡片查看科研逻辑';
   }
   if(pendingButton)pendingButton.hidden=showDemos;
   for(const key of Object.keys(spatialOrder)){
    $('study-'+key).parentElement.hidden=!rows.some(it=>it.study[key].length);
   }
   const tagged=rows.some(it=>it.study.species.length);
   $('studyTechnologyHint').hidden=showDemos;
   $('studyTechnologyHint').textContent='多标签组图只计一次。';
   $('studyToggle').querySelector('span').textContent=tagged?'物种 / 研究背景 / 联合组学等':'组织 / 单位 / 比较';
   return rows;
  },
  resetScope(id){
   if(id&&!find(id)?.demo&&!sets[section].some(p=>p.id===id))chooseSection('all');
   if(!id&&onlySaved&&!sets[section].some(p=>saved.has(p.id)))chooseSection('all');
   // Favorites use the same scopes and denominators as the regular wall.
   if(onlySaved&&!id){
    const hasExamples=examples.some(it=>saved.has(it.id));
    showDemos=!papers.length||(hasExamples&&(showDemos||!papers.some(it=>saved.has(it.id))));
   }else showDemos=!papers.length||!!find(id)?.demo;
  },
  search:{
   aliases:{visiumhd:'visium hd',scrnaseq:'scrna-seq',snrnaseq:'snrna-seq',human:'人源',mouse:'小鼠',mice:'小鼠'},
   fields:it=>[it.subject,it.units,it.unit,it.platform,it.borrow,it.trim,it.panels,it.figureTitle,it.limit,
     it.category,it.reading&&'逐格精读',it.reading?.direction,it.reading?.title,it.reading?.flag,
     ...it.steps.flatMap(s=>[s[0],s[4],s[5],s[6]]),...Object.values(it.study)]
  },
  sorters:{short:(a,b)=>a.n-b.n,long:(a,b)=>b.n-a.n},
  companion(){
   const other=showDemos?papers:examples;
   const n=onlySaved?other.filter(it=>saved.has(it.id)).length:other.length;
   $('companion').hidden=!papers.length||!n;
   $('companion').textContent=(showDemos?'论文组图':'教学示例')+(onlySaved?'收藏 ':' ')+n+' →';
   return false;
  }
 });
 if(!location.hash&&initialScope==='pending'&&pendingButton){
  pendingList(records.pending,new URLSearchParams(location.search).get('doi')||'');
 }
}
spatialPreview.then(startSpatial);
