'use strict';
const $=id=>document.getElementById(id);
const paths={
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-3 6-6 3 3-6z',
 desk:'M3 4h18v14H3zM8 21h8M12 18v3M7 8h5v6H7zM15 8h3M15 11h3',
 check:'M4 12l5 5L20 6',drag:'M9 5v.3M15 5v.3M9 12v.3M15 12v.3M9 19v.3M15 19v.3',
 swap:'M3 8h17l-4-4m5 12H4l4 4',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 save:'M4 3h12l5 5v13H3V3zM8 3v6h8V3M7 21v-8h10v8',
 undo:'M9 5l-6 6 6 6M3 11h11a7 7 0 0 1 7 7',

 history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2',
 heart:'M20.6 5.4a5.6 5.6 0 0 0-7.9 0L12 6.1l-.7-.7a5.6 5.6 0 0 0-7.9 7.9L12 21l8.6-7.7a5.6 5.6 0 0 0 0-7.9Z',
 plan:'M4 3h16v18H4zM4 10h16M13 10v11M7 6.5h7M7 14h3M7 17h3',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 star:'M12 2l3 6.5 7 1-5.1 5 1.2 7-6.1-3.4-6.1 3.4 1.2-7-5.1-5 7-1z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 wall:'M3 3h7v10H3zM3 17h7v4H3zM14 3h7v5h-7zM14 12h7v9h-7z',pair:'M2 4h8v16H2zM14 4h8v16h-8zM5 9h2m10 0h2M5 13h2m10 0h2',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',compact:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M7.5 7.5h.2M16.5 16.5h.2M12 12h.2M7.5 16.5h.2M16.5 7.5h.2',
 fit:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',external:'M14 3h7v7M21 3L10 14M10 5H4v15h15v-6',x:'M6 6l12 12M6 18 18 6',copy:'M8 8h12v13H8zM4 15H3V3h12v1'
};
const icon=name=>'<svg class="ic icon-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const items=STORIES.map(x=>({family:PAPERS[x.id].journal,...PAPERS[x.id],...x,study:STUDIES[x.id]}));
const orderIds=['pmc12765840','pmc8111681','pmc11648249','pmc13486859','pmc12727815','pmc12375241','pmc8357784','pmc8060402','pmc6598981','pmc12663429','pmc12857411','pmc7411074','pmc12800341','pmc13883538','pmc12828385','pmc11252308','pmc8326195','pmc13573676','pmc10545679','pmc6978526','pmc12513425','pmc12223067','pmc12756580','pmc13826996','pmc13882990','pmc13039344','pmc9065075','pmc7968847','pmc12396305','pmc11063075','pmc13855906','pmc13882068','pmc13855890','pmc13874436','pmc13820704','pmc13832515','pmc13834705','pmc13814807','pmc13869781','pmc13808878','pmid43138045','pmid43187718','pmc13817767','pmc13848867','pmc13818946','pmc13818257','pmc13893719','pmc13841537','pmc13848813','pmc13889730','pmc13251834','pmc13658770','pmc12270473','osm','pmc13863461','pmc12710707','pmc13443197','pmc11708880','foxo1','pmc13789866','pmc12490218','syk','pmc9097776','pmc7284308','kupffer','pmc12152180','pmc12710716','diapause','pmc13588199','skin','pmc13851623','pmc7618356','snhg9','neurons','arginine','cilia'];
const rank=id=>orderIds.includes(id)?orderIds.indexOf(id):orderIds.length;
items.sort((a,b)=>rank(a.id)-rank(b.id));
const find=id=>items.find(x=>x.id===id) || (Object.hasOwn(COMPANIONS,id)?COMPANIONS[id]:undefined);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const storage={read(k,fallback){try{return JSON.parse(localStorage.getItem('rnaseq.gallery.'+k))??fallback}catch{return fallback}},write(k,v){try{localStorage.setItem('rnaseq.gallery.'+k,JSON.stringify(v));return true}catch{return false}}};
const saved=new Set(storage.read('saved',[]).filter(find));
let mode='wall',family='',journal='',year='',topic='',type='',onlySaved=false,layout='masonry',pairIndex=0;
let filtered=[],current=null,activeStep=-1,sequence=[],lastCols=0,returnFocus=null;
const pressed=(e,v)=>e.setAttribute('aria-pressed',String(v));
const themes=['多组比较','通路发现','候选筛选','时间变化','表型关联','跨数据验证','细胞来源'];
const types=['PCA','火山图','热图','通路富集','GSEA','WGCNA','韦恩图','相关性','时间曲线','去卷积','qPCR'];
const otherTags=[...new Set(items.flatMap(x=>x.tags))].filter(t=>!types.includes(t)).sort((a,b)=>a.localeCompare(b,'zh-CN'));
const extraType=$('otherType'),edition=$('journal');
extraType.add(new Option('更多图型',''));
for(const t of otherTags)extraType.add(new Option(t+' · '+items.filter(x=>x.tags.includes(t)).length,t));
extraType.onchange=()=>{type=extraType.value;render()};
const mainIssue=x=>x.family===x.journal;
const publicationYears=[...new Set(items.map(x=>x.year))].sort((a,b)=>b-a);
const matchesJournal=x=>(!family||x.family===family)&&(!journal||(journal==='main'?mainIssue(x):x.journal===journal));
const matchesYear=x=>!year||x.year===year;
function journalOptions(){
 const choices=items.filter(x=>!family||x.family===family);
 const names=[...new Set(choices.map(x=>x.journal))].sort();
 edition.replaceChildren(new Option('全部期刊 · '+names.length+' 本',''),new Option('仅正刊 · '+choices.filter(mainIssue).length+' 篇','main'));
 for(const name of names)edition.add(new Option(name+' · '+choices.filter(x=>x.journal===name).length,name));
 edition.value=journal;edition.title=edition.selectedOptions[0].textContent;
}
edition.onchange=()=>{journal=edition.value;render()};
$('wallBtn').querySelector('b').textContent=items.length;
$('pairsBtn').querySelector('b').textContent=PAIRS.length;
$('plansBtn').querySelector('b').textContent=PLANS.length;
const publicSite=document.querySelector('link[rel="canonical"]').href;
const publicLink=hash=>new URL(hash,publicSite).href;
const activeLayer=()=>document.querySelector('dialog[open]')||document.body;
let timer;
function toast(msg){
 const box=$('toast');activeLayer().append(box);
 box.innerText=msg;box.hidden=false;clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,1900);
}
async function copyText(s,label){
 try{await navigator.clipboard.writeText(s)}
 catch{
  const input=document.createElement('textarea');input.value=s;input.style.cssText='position:fixed;top:0;left:0;opacity:0';
  activeLayer().append(input);input.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}input.remove();
  if(!ok){window.prompt('请手动复制',s);return}
 }
 toast('已复制 '+label);
}
function setTheme(isDark){
 document.documentElement.classList.toggle('dark',isDark);
 $('theme').innerHTML=icon(isDark?'sun':'moon');pressed($('theme'),isDark)
}
setTheme(storage.read('dark',false));
$('theme').onclick=()=>{const d=!document.documentElement.classList.contains('dark');setTheme(d);storage.write('dark',d)};
function chips(id,options,active,choose,count,showDot=false){
 const area=$(id);area.replaceChildren();
 options.forEach(name=>{
  const b=document.createElement('button');b.className='chip'+(showDot?' '+name:'');pressed(b,name===active);
  b.innerHTML=(showDot&&name?'<i class="dot"></i>':'')+(name?(showDot?'<span>'+name+'<span class="series"> 系列</span></span>':name):'全部')+(count?'<b>'+count(name)+'</b>':'');
  b.onclick=()=>{choose(name);render();const on=area.querySelector('[aria-pressed=true]');on?.focus({preventScroll:true});if(on&&area.scrollWidth>area.clientWidth)area.scrollLeft=on.offsetLeft-area.offsetLeft-10};area.append(b)
 })
}
function controls(){
 const pair=mode==='pair',plan=mode==='plan',wall=mode==='wall';
 pressed($('wallBtn'),wall);pressed($('pairsBtn'),pair);pressed($('plansBtn'),plan);pressed($('saved'),onlySaved&&wall);
 $('nSaved').textContent=saved.size;
 $('wallFilters').hidden=!wall;$('pairFilters').hidden=!pair;$('pairPage').hidden=!pair;
 const designing=studioMode();
 $('planPage').hidden=!plan;$('status').parentElement.hidden=plan||designing;
 $('studioPage').hidden=!designing;$('random').hidden=designing;
 pressed($('designBtn'),mode==='design');pressed($('studioBtn'),mode==='studio');
 $('designTools').hidden=mode!=='design';
 $('designFilters').hidden=mode!=='design'||$('toggleDesign').getAttribute('aria-expanded')==='false';
 $('random').title=plan?'随机选一套模板':'随机灵感';
 $('random').setAttribute('aria-label',$('random').title);
 $('toTop').lastChild.textContent=plan||designing?'顶部':'筛选';
 $('toTop').title=plan||designing?'返回顶部':'返回筛选区';
 $('toTop').setAttribute('aria-label',$('toTop').title);
 if(plan||designing)return;
 $('guide').textContent=pair?'点击下方图片，在原图中定位':'点击整版图查看面板拆解';
 if(pair){
  chips('pairChoices',PAIRS.map(a=>a[0]),PAIRS[pairIndex][0],s=>{pairIndex=PAIRS.findIndex(a=>a[0]===s);changePath(pairHash())});return
 }
 const inStudy=items.filter(studyFilters.matches);
 const byYear=inStudy.filter(matchesYear),byJournal=inStudy.filter(matchesJournal);
 chips('journals',['','Cell','Nature','Science'],family,v=>{family=v;journal=''},n=>byYear.filter(x=>!n||x.family===n).length,true);
 chips('years',['',...publicationYears],year,v=>year=v,n=>byJournal.filter(x=>!n||x.year===n).length);
 journalOptions();extraType.value=otherTags.includes(type)?type:'';extraType.classList.toggle('chosen',!!extraType.value);
 chips('topics',['',...themes],topic,v=>topic=v,n=>inStudy.filter(x=>!n||n===x.topic).length);
 chips('types',['',...types],type,v=>type=v);
 document.querySelectorAll('[data-layout]').forEach(b=>pressed(b,b.dataset.layout===layout))
}
function favorite(it){
 if(it.companion)return '';
 const active=saved.has(it.id),title=active?'取消收藏':'收藏组图';
 return '<button class="ico favorite" data-save="'+it.id+'" aria-pressed="'+active+'" title="'+title+'" aria-label="'+title+' · '+safe(it.author)+'">'+icon('star')+'</button>'
}
function label(it,full=false){
 const name=full||it.journal.length<=15?it.journal:it.short;
 return '<span class="jname '+it.family+'" title="'+it.journal+'"><span>'+name+'</span></span><span class="date">'+it.date.slice(0,7)+'</span>'
}
const figTag=it=>'<span class="figTag">Fig. '+it.fig+'</span>';
const bulkTag=it=>'<span class="bulkTag right" title="Bulk RNA-seq · '+it.bulk+'">Bulk '+it.bulk+'</span>';
const meta=it=>'<div class="meta">'+label(it)+bulkTag(it)+figTag(it)+favorite(it)+'</div>';
const palette=it=>'<div class="palette"><div class="colors">'+it.palette.map(c=>'<button data-color="'+c+'" style="background:'+c+'" title="复制 '+c+'" aria-label="复制 '+c+'"></button>').join('')+'</div><button class="r" data-r="'+it.id+'" title="复制整组 R 色值" aria-label="复制 R 色卡">R</button></div>';
const action=(it,step=-1)=>'data-open="'+it.id+'" data-step="'+step+'"';
function art(it,step=-1){
 return '<button class="art" '+action(it,step)+' aria-label="查看 '+safe(it.author)+' 等的 Fig. '+it.fig+' 组图拆解"><img loading="lazy" decoding="async" src="'+it.src+'" width="'+it.width+'" height="'+it.height+'" alt="'+safe(it.title)+' · Fig. '+it.fig+'"><span class="expand">'+icon('fit')+'</span></button>'
}
function card(it){
 return '<article class="card" data-id="'+it.id+'">'+meta(it)+'<div class="topicHead"><button class="question" '+action(it)+'>'+it.q+'</button><p class="route">'+it.route+'</p></div>'+art(it)+'<div class="cardBody"><div class="byline"><span>'+it.topic+'</span>'+it.tags.slice(0,2).map(t=>'<span>'+t+'</span>').join('')+'<button class="jump" '+action(it)+'>组图拆解 →</button></div>'+palette(it)+'</div></article>'
}
function countColumns(){
 let w=innerWidth;
 return layout==='compact'?(w<=750?2:w<=970?3:w<=1240?4:w<=1490?5:6):(w<=580?1:w<=920?2:w<=1320?3:4)
}
function drawWall(){
 const g=$('gallery'),cols=countColumns();lastCols=cols;
 g.style.setProperty('--cols',cols);g.className=layout;
 if(layout!=='masonry'){g.innerHTML=filtered.map(x=>card(x)).join('');return}
 const colHTML=Array(cols).fill(''),heights=Array(cols).fill(0);
 const width=(g.clientWidth-(cols-1)*18)/cols;
 filtered.forEach(it=>{
  const n=heights.indexOf(Math.min(...heights));
  colHTML[n]+=card(it);heights[n]+=width*it.height/it.width+206
 });
 g.innerHTML=colHTML.map(str=>'<div class="column">'+str+'</div>').join('')
}
const pairSlugs={WGCNA:'wgcna','火山图':'volcano','热图':'heatmap',PCA:'pca','富集分析':'enrichment','交集图':'overlap','双重参照':'reference','时间轨迹':'time','验证队列':'validation'};
const pairHash=()=> '#pairs/'+pairSlugs[PAIRS[pairIndex][0]];
function drawPair(){
 const [typeName,q,a,b,lesson]=PAIRS[pairIndex];
 $('gallery').replaceChildren();$('status').textContent='同图型对读　/　0'+(pairIndex+1)+'　'+typeName;
 $('pairPage').innerHTML='<h2 class="pairHeading">'+q+'</h2><div class="pairGrid">'+[a,b].map(([id,step,title,text])=>{
  const it=find(id);
  return '<article class="paircard">'+meta(it)+art(it,step)+'<div class="pairText"><h3><span class="letter">'+it.steps[step][0]+'</span>'+title+'</h3><p>'+text+'</p><button '+action(it,step)+'>定位到这一步 →</button></div></article>'
 }).join('')+'</div><p class="conclusion"><b>用在你的 Figure 里</b>'+lesson+'</p>'
}
function matches(x,q){
 const aliases={'volcano':'火山图','volcanoplot':'火山图','火山':'火山图','k-means':'聚类','主成分分析':'PCA','heatmap':'热图','venn':'韦恩图','韦恩':'韦恩图','散点图':'相关性','volcano-plot':'火山图','主成分':'PCA','富集分析':'通路富集','enrichment':'通路富集','热力图':'热图','go':'go','kegg':'kegg','热力':'热图','rna-seq':'','rnaseq':'','bulk':''};
 const str=[x.title,x.id,studySearchText(x.study),x.batchId,x.shortTitle,x.reviewNote&&"核对提示 "+x.reviewNote,x.topic,x.q,x.sample,x.route,x.finding,x.tags.join(' '),x.doi,x.pmc,x.pmid,x.author,x.journal,x.short,x.family,x.lesson,x.limit,x.need,x.year,'Fig. '+x.fig,'Figure '+x.fig,x.steps.map(s=>s.slice(1,3).join(' ')).join(' ')].join(' ').toLowerCase();
 return q.toLowerCase().trim().split(/\s+/).every(w=>/^r\d+-\d*$/.test(w)?!!x.batchId?.toLowerCase().startsWith(w):str.includes((Object.hasOwn(aliases,w)?aliases[w]:w).toLowerCase()))
}
const studyFilters=createStudyFilters();
// Preserve selection order across the original single-choice filters and the new multi-select rows.
const filterOrder=new Map();
function syncFilterOrder(q){
 const terms=[
  ['saved',onlySaved?'收藏夹':'',()=>onlySaved=false],
  ['family',family? family+' 系列':'',()=>family=''],
  ['journal',journal==='main'?'仅正刊':journal,()=>journal=''],
  ['year',year,()=>year=''],['topic',topic,()=>topic=''],['type',type,()=>type=''],
  ['query',q?'“'+q+'”':'',()=>$('search').value='']
 ].filter(([,label])=>label).map(([key,label,remove])=>({key,label,remove})).concat(studyFilters.active());
 const live=new Map(terms.map(t=>[t.key,t]));
 for(const [key,t] of filterOrder)if(live.get(key)?.label!==t.label)filterOrder.delete(key);
 for(const t of terms)filterOrder.set(t.key,t);
 return Array.from(filterOrder.values());
}
$('undoFilter').onclick=()=>{
 const last=Array.from(filterOrder.values()).at(-1);
 if(last)last.remove();
 render();
 ($('empty').hidden?$('status'):$('undoFilter')).focus({preventScroll:true});
};
function render(){
 controls();
 const extra=$('companion');
 extra.hidden=mode!=='wall'||onlySaved||studyFilters.active().length>0||!!(journal||topic||type||family||year)||!matches(COMPANIONS[extra.dataset.open],$('search').value.trim());
 if(studioMode()){
  $('gallery').hidden=true;$('empty').hidden=true;
  for(const id of ['gallery','pairPage','planPage'])$(id).replaceChildren();
  renderStudio();return
 }
 $('studioPage').replaceChildren();
 if(mode==='plan'){
  $('gallery').hidden=true;$('empty').hidden=true;
  $('gallery').replaceChildren();$('pairPage').replaceChildren();renderPlans();return
 }
 $('planPage').replaceChildren();
 const pair=mode==='pair',q=$('search').value.trim();
 $('gallery').hidden=pair;$('empty').hidden=true;$('clear').hidden=pair;
 if(pair){$('status').removeAttribute('title');drawPair();return}
 $('pairPage').replaceChildren();
 const terms=syncFilterOrder(q);
 $('clear').hidden=!terms.length;
 const base=items.filter(x=>(!onlySaved||saved.has(x.id))&&matchesJournal(x)&&matchesYear(x)&&(!topic||topic===x.topic)&&(!type||x.tags.includes(type))&&(!q||matches(x,q)));
 filtered=studyFilters.update(base);
 const order=$('sort').value;if(order!=='curated')filtered.sort((a,b)=>(order==='new'?-1:1)*a.date.localeCompare(b.date));
 $('status').innerHTML=(onlySaved?'收藏夹':'精选组图')+'　<b>'+filtered.length+'</b> / '+items.length+' 版';
 const description=terms.map(t=>t.key==='topic'?'研究问题「'+t.label+'」':t.label).join(' · ');
 if(description)$('status').title=description;else $('status').removeAttribute('title');
 if(!filtered.length&&extra.hidden){
  $('empty').hidden=false;$('empty').querySelector('h2').textContent=onlySaved&&!saved.size?'还没有收藏的组图':'暂无匹配组图';
  const noFavorites=onlySaved&&!saved.size&&terms.length===1;
  $('empty').querySelector('p').textContent=noFavorites?'点击卡片右上角的星标，把组图放进收藏夹。':'当前条件　'+description;
  $('undoFilter').hidden=noFavorites;
  $('undoFilter').title='移除'+terms.at(-1).label;
 }
 drawWall()
}
function clearFilters(){changePath('');mode='wall';onlySaved=false;studyFilters.clear();topic=type=family=journal=year='';$('search').value='';$('sort').value='curated';render()}
$('clear').onclick=$('clearAll').onclick=clearFilters;
$('search').oninput=render;$('sort').onchange=render;
$('wallBtn').onclick=()=>{changePath('',mode!=='wall');mode='wall';onlySaved=false;render()};
$('pairsBtn').onclick=()=>{changePath(pairHash(),mode!=='pair');mode='pair';render()};
$('plansBtn').onclick=()=>showPlans();
$('designBtn').onclick=()=>showStudio('design');
$('studioBtn').onclick=()=>showStudio('studio');
$('saved').onclick=()=>{const on=mode!=='wall'||!onlySaved;clearFilters();onlySaved=on;render()};
$('about').onclick=()=>$('intro').showModal();$('introBack').onclick=$('closeAbout').onclick=()=>$('intro').close();
const versionDialog=$('versionDialog');
$('versions').onclick=()=>{versionDialog.showModal();versionDialog.scrollTop=0};
$('closeVersions').onclick=()=>versionDialog.close();
const supportDialog=$('supportDialog');
$('support').onclick=$('supportFooter').onclick=()=>supportDialog.showModal();
$('closeSupport').onclick=()=>supportDialog.close();
supportDialog.onclose=()=>$('toast').hidden=true;
$('shareGallery').onclick=()=>{
 const hash=mode==='plan'?guideHash():mode==='pair'?pairHash():'';
 copyText(publicLink(hash),'分享链接');
};
$('collapse').onclick=()=>{let hide=$('facets').hidden=!$('facets').hidden;$(hide?'wallFilters':'studyBar').append($('studySelected'));$('collapse').setAttribute('aria-expanded',!hide);$('collapse').innerHTML=(hide?'展开筛选':'收起筛选')+icon(hide?'down':'up')};
document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;render()});
let lastPick='';
$('random').onclick=()=>{
 if(mode==='plan'){
  const options=PLANS.filter(t=>t!==guideState.plan);
  showPlans(options[Math.floor(Math.random()*options.length)].id);return
 }
 if(mode==='pair'){pairIndex=(pairIndex+1+Math.floor(Math.random()*(PAIRS.length-1)))%PAIRS.length;changePath(pairHash());render();return}
 if(!filtered.length){toast('当前没有匹配组图，请先清空筛选');return}
 const pool=filtered.length>1?filtered.filter(x=>x.id!==lastPick):filtered;
 lastPick=pool[Math.floor(Math.random()*pool.length)].id;openDetail(lastPick)
};
function toggleSaved(id){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 const persisted=storage.write('saved',[...saved]);
 $('nSaved').textContent=saved.size;
 document.querySelectorAll('[data-save="'+id+'"]').forEach(b=>b.outerHTML=favorite(find(id)));
 if(onlySaved&&mode==='wall')render();
 toast((saved.has(id)?'已加入收藏夹':'已取消收藏')+(persisted?'':'（仅本次浏览）'))
}
const detail=$('detail'),stage=$('stage'),sheet=$('sheet'),mark=$('mark'),plate=$('plate');
let boxW,boxH,baseW,baseH,z=1,x=0,y=0;
function position(){
 const w=z*baseW,h=z*baseH;
 const limit=(n,size,max)=>size<max?(max-size)/2:Math.max(max-size-6,Math.min(6,n));
 x=limit(x,w,boxW);y=limit(y,h,boxH);
 sheet.style.width=w+'px';sheet.style.height=h+'px';sheet.style.left=x+'px';sheet.style.top=y+'px';
 $('scale').textContent=Math.round(z*100)+'%';stage.classList.toggle('panned',z>1);
 $('minus').disabled=z<=1;$('plus').disabled=z>=7
}
function focusStep(i){
 if(!current||!detail.open)return;
 activeStep=i;
 boxW=stage.clientWidth;boxH=stage.clientHeight;
 const fit=Math.min((boxW-28)/current.width,(boxH-28)/current.height);
 baseW=fit*current.width;baseH=fit*current.height;
 const step=current.steps[i];
 const regions=i<0?[[0,0,100,100]]:(REGIONS[current.id]?.[step[0]]||[step[3]]);
 const left=Math.min(...regions.map(r=>r[0])),top=Math.min(...regions.map(r=>r[1]));
 const width=Math.max(...regions.map(r=>r[0]+r[2]))-left,height=Math.max(...regions.map(r=>r[1]+r[3]))-top;
 mark.hidden=i<0;
 if(i>=0){
  const path=regions.map(([l,t,w,h])=>'M'+l+' '+t+'h'+w+'v'+h+'h-'+w+'Z').join(' ');
  mark.innerHTML='<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" fill="#0f242a24" d="M0 0H100V100H0Z '+path+'"/><path d="'+path+'" fill="none" vector-effect="non-scaling-stroke" stroke="#158778" stroke-width="2" stroke-linejoin="round"/></svg>';
 }
 z=Math.max(1,Math.min(4,(boxW-34)/(baseW*width/100),(boxH-34)/(baseH*height/100)));
 x=boxW/2-(left+width/2)/100*baseW*z;y=boxH/2-(top+height/2)/100*baseH*z;
 document.querySelectorAll('.step').forEach(b=>pressed(b,+b.dataset.locate===i));position()
}
function zoom(target,cx=boxW/2,cy=boxH/2){
 const next=Math.max(1,Math.min(target,7));if(next===1){focusStep(-1);return}
 x=cx-(cx-x)*next/z;y=cy-(cy-y)*next/z;z=next;position()
}
$('fit').onclick=$('scale').onclick=()=>focusStep(-1);
$('minus').onclick=()=>zoom(z/1.4);$('plus').onclick=()=>zoom(z*1.4);
stage.onwheel=e=>{e.preventDefault();let rect=stage.getBoundingClientRect();zoom(z*Math.exp(-e.deltaY*.0022),e.clientX-rect.left,e.clientY-rect.top)};
const pointers=new Map();let moved=false;
const dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
stage.onpointerdown=e=>{if(e.button!==0)return;stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointers.size>1;stage.classList.add('dragging')};
stage.onpointermove=e=>{
 const a=pointers.get(e.pointerId);if(!a)return;
 const dx=e.clientX-a.x,dy=e.clientY-a.y;if(!moved&&Math.abs(dx)+Math.abs(dy)<3)return;
 const old=pointers.size===2?dist():null;moved=true;a.x=e.clientX;a.y=e.clientY;
 if(old){const r=stage.getBoundingClientRect(),[u,v]=pointers.values();zoom(z*dist()/old,(u.x+v.x)/2-r.left,(u.y+v.y)/2-r.top)}
 else{x+=dx;y+=dy;position()}
};
stage.onpointerup=stage.onpointercancel=e=>{
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);if(!pointers.size){stage.classList.remove('dragging');if(!moved&&e.type==='pointerup'){const r=stage.getBoundingClientRect();zoom(z>1?1:2.1,e.clientX-r.left,e.clientY-r.top)}}
};
const scopeLabel=it=>it.companion?'人肝表达芯片与小鼠单细胞':'Bulk RNA-seq · '+it.bulk;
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
 const paired=peer?'<button class="btn peerLink" data-peer="'+peer.id+'">对照阅读　'+peer.batchId+' · '+safe(peer.shortTitle)+' →</button>':'';
 const note=it.reviewNote?'<p class="reviewNote"><strong>核对提示</strong>　'+safe(it.reviewNote)+'</p>':'';
 return '<div class="eyebrow">'+(it.batchId?it.batchId+' · ':'')+it.topic+'　/　'+scopeLabel(it)+'</div><h2 id="q">'+it.q+'</h2>'+(it.study?studyDetail(it.study):'<p class="sample">'+it.sample+'</p>')+(it.companion?'':linkFromPaper(it))+'<p class="answer">'+it.finding+'</p>'+note+
 '<h3 class="sectionTitle">组图拆解 <small>点击步骤，查看对应区域</small></h3>'+it.steps.map(([part,heading,text],i)=>'<button class="step" data-locate="'+i+'" aria-pressed="false"><span class="letter">'+part+'</span><span><strong>'+heading+'</strong><span class="stepText">'+text+'</span>'+(it.omissions?'<span class="if-removed"><b>删掉会怎样？</b>'+safe(it.omissions[i])+'</span>':'')+'</span></button>').join('')+
 '<div class="explain"><h3>如何借鉴</h3><p>'+it.lesson+'</p><h3>需要的数据</h3><p>'+it.need+'</p><h3>结论边界</h3><p>'+it.limit+'</p>'+paired+'<button id="outline" class="btn primary">'+icon('copy')+'复制组图提纲</button><button id="copyLink" class="btn">复制本页链接</button></div><div class="explain"><h3>原图参考色</h3>'+palette(it)+'</div>'+source(it)
}
function copyOutline(){
 const it=current;
 copyText([it.q,it.sample,...(it.study?[[it.study.species,it.study.background,it.study.condition,it.study.design,...it.study.also].join(' · '),it.study.contrast]:[]),scopeLabel(it),'',it.finding,...(it.reviewNote?['核对提示　'+it.reviewNote]:[]),'',it.route,'',...it.steps.map(([panel,title,t])=>panel+' · '+title+'\n'+t),'','可借鉴的做法　'+it.lesson,'需要的数据　'+it.need,'结论边界　'+it.limit,'',it.author+' et al. '+it.journal+' ('+it.year+') Fig. '+it.fig,'https://doi.org/'+it.doi].join('\n'),'组图提纲')
}
let closingToWall=false;
function openDetail(id,step=-1){
 if(!detail.open){
  returnFocus=document.activeElement;sequence=studioMode()?studioReferences().map(row=>find(row[0])):mode==='plan'?planCaseIds():mode==='pair'?PAIRS[pairIndex].slice(2,4).map(x=>find(x[0])):[...filtered]
 }
 const it=current=find(id);
 if(it.companion)sequence=[it];
 const index=sequence.indexOf(it);pointers.clear();
 $('detailHead').innerHTML='<div class="detailbar">'+label(it,true)+figTag(it)+'<span class="bulkTag">'+(it.companion?'芯片与单细胞':'Bulk '+it.bulk)+'</span><div class="detailActions">'+favorite(it)+'<button class="ico" id="prev" aria-label="上一版" title="上一版（←）">'+icon('left')+'</button><span class="counter">'+(index+1)+' / '+sequence.length+'</span><button class="ico" id="next" aria-label="下一版" title="下一版（→）">'+icon('right')+'</button><button class="ico" id="close" aria-label="关闭组图" title="关闭（Esc）">'+icon('x')+'</button></div></div>';
 $('article').innerHTML=article(it);$('article').scrollTop=0;
 plate.src=it.src;plate.alt=it.title+' · Figure '+it.fig;$('original').href=it.src;
 const directURL=new URL(location.href);directURL.hash='fig-'+it.id;
 // Entering a figure from the wall adds a single Back destination. Stepping between
 // figures replaces that entry, leaving the underlying filters and scroll position alone.
 if(location.hash!==directURL.hash)try{
  if(!detail.open&&mode==='wall'&&!location.hash)history.pushState({fromWall:true},'',directURL.href);
  else history.replaceState(history.state,'',directURL.href);
 }catch{}
 const copyLink=$('copyLink');
 if(copyLink){
  copyLink.title='复制当前组图链接';
  copyLink.onclick=()=>copyText(it.basis&&location.protocol==='file:'?directURL.href:publicLink(directURL.hash),'组图链接');
 }
 $('outline').onclick=copyOutline;$('prev').onclick=()=>browse(-1);$('next').onclick=()=>browse(1);
 $('prev').disabled=$('next').disabled=sequence.length===1;
 $('close').onclick=()=>detail.close();if(!detail.open)detail.showModal();
 $('close').focus({preventScroll:true});focusStep(step);
 if(step>=0){
  const chosen=$('article').querySelector('[aria-pressed=true]');
  if(chosen&&chosen.getBoundingClientRect().bottom>$('article').getBoundingClientRect().bottom)$('article').scrollTop+=chosen.getBoundingClientRect().top-$('article').getBoundingClientRect().top-44
 }
}
function browse(dir){
 if(sequence.length<=1)return;
 const next=sequence[(sequence.indexOf(current)+dir+sequence.length)%sequence.length];
 openDetail(next.id,studioMode()?studioReferences().find(row=>row[0]===next.id)[1]:mode==='plan'?planAnchor(next.id):mode==='pair'?PAIRS[pairIndex].slice(2,4).find(a=>a[0]===next.id)[1]:-1)
}
detail.onclose=()=>{
 if(location.hash.startsWith('#fig-')){
  if(mode==='wall'&&history.state?.fromWall){
   closingToWall=true;
   history.back();
  }else changePath(studioMode()?'#'+mode:mode==='plan'?guideHash():mode==='pair'?pairHash():'');
 }
 current=null;activeStep=-1;$('toast').hidden=true;
 if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.open)openDetail(d.open,+d.step);
 else if(d.peer){
  const target=find(d.peer);
  if(!sequence.includes(target))sequence=[current,target];
  openDetail(target.id)
 }
 else if(d.save)toggleSaved(d.save);
 else if(d.locate!==undefined)focusStep(+d.locate===activeStep?-1:+d.locate);
 else if(d.color)copyText(d.color,d.color);
 else if(d.r)copyText('c('+find(d.r).palette.map(c=>'"'+c+'"').join(', ')+')','R 配色向量')
 else if(b.closest('#planPage')||b.classList.contains('planFromPaper'))guideAction(b)
});
for(const dlg of [detail,$('intro'),supportDialog,versionDialog,$('studioDialog')])dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('intro').open||supportDialog.open||versionDialog.open||$('studioDialog').open)return;
 if(detail.open){
  if(e.key==='ArrowLeft')browse(-1);if(e.key==='ArrowRight')browse(1);
  if(e.key==='+'||e.key==='=')zoom(z*1.4);if(e.key==='-')zoom(z/1.4);if(e.key==='0')focusStep(-1)
 }else if(e.key==='/'&&!e.target.closest('textarea,input,select')){
  const target=mode==='wall'?$('search'):mode==='plan'?$('planSearch'):null;
  if(target){e.preventDefault();target.focus()}
 }
});
window.addEventListener('resize',()=>{if(mode==='wall'&&lastCols!==countColumns())drawWall()});
$('toTop').onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$(studioMode()?mode+'Btn':mode==='plan'?'plansBtn':mode==='pair'?'pairsBtn':'wallBtn').focus({preventScroll:true})};
window.addEventListener('scroll',()=>{$('toTop').hidden=scrollY<650},{passive:true});
new ResizeObserver(()=>{if(detail.open)focusStep(activeStep)}).observe(stage);
function readRoute(){
 const hash=location.hash;
 if(!hash&&mode==='wall'&&(detail.open||closingToWall)){
  closingToWall=false;
  if(detail.open)detail.close();
  return;
 }
 if($('studioDialog').open)$('studioDialog').close();
 if(hash==='#design'||hash==='#studio'){showStudio(hash.slice(1),false);return}
 if(hash==='#templates'||hash.startsWith('#templates/')){
  showPlans(hash.split('/')[1],false);return
 }
 const id=hash.startsWith('#fig-')?hash.slice(5):'';
 if(id&&find(id)){
  if(current?.id===id)return;
  if(!filtered.some(x=>x.id===id)||mode!=='wall')clearFilters();
  if(detail.open)sequence=[...filtered];
  openDetail(id);return
 }
 if(detail.open)detail.close();
 if(hash==='#pairs'||hash.startsWith('#pairs/')){
  const slug=hash.split('/')[1]||'volcano';
  pairIndex=Math.max(0,PAIRS.findIndex(([name])=>pairSlugs[name]===slug));
  mode='pair';
 }else mode='wall';
 render()
}
startStudio();
window.addEventListener('hashchange',readRoute);
readRoute();
