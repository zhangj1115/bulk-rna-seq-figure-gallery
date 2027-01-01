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

const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Only the theme is shared. Each gallery owns its saved figures and drafts.
const galleryKey=k=>(k!=='dark' && document.body.dataset.gallery==='spatial'?'spatial.gallery.':'rnaseq.gallery.')+k;
const storage={read(k,fallback){try{return JSON.parse(localStorage.getItem(galleryKey(k)))??fallback}catch{return fallback}},write(k,v){try{localStorage.setItem(galleryKey(k),JSON.stringify(v));return true}catch{return false}}};

function normalizePaperId(value){
 let id=String(value).trim();
 try{id=decodeURIComponent(id)}catch{}
 return id.replace(/^(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/|doi:\s*)/i,'').toLowerCase();
}
function readFavorites(resolve){
 const values=storage.read('saved',[]);
 const result=new Set();
 if(!Array.isArray(values))return result;
 for(const value of values){
  if(typeof value!=='string')continue;
  const id=resolve(value);
  if(find(id))result.add(id);
 }
 // Do not discard unavailable local previews when visiting a published page.
 if(result.size===values.length&&values.some(value=>!result.has(value)))storage.write('saved',[...result]);
 return result;
}

let filtered=[],current=null,activeStep=-1,sequence=[],lastCols=0,returnFocus=null;
let mode='wall',onlySaved=false,layout='masonry',pairIndex=0,wallFilters;
const pressed=(e,v)=>e.setAttribute('aria-pressed',String(v));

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
addEventListener('pageshow',()=>setTheme(storage.read('dark',false)));
$('theme').onclick=()=>{const d=!document.documentElement.classList.contains('dark');setTheme(d);storage.write('dark',d)};
function chips(id,options,active,choose,count,showDot=false){
 const area=$(id);area.replaceChildren();
 options.forEach(name=>{
  const b=document.createElement('button');b.className='chip'+(showDot?' '+name:'');pressed(b,name===active);
  const label=showDot?'<i class="dot"></i><span>'+name+'<span class="series"> 系列</span></span>':name;
  b.innerHTML=name?label+(count?'<b>'+count(name)+'</b>':''):'全部';
  if(!choose)b.disabled=true;
  else b.onclick=()=>{choose(name);render();const on=area.querySelector('[aria-pressed=true]');on?.focus({preventScroll:true});if(on&&area.scrollWidth>area.clientWidth)area.scrollLeft=on.offsetLeft-area.offsetLeft-10};
  area.append(b)
 })
}

function favorite(it){
 if(it.companion)return '';
 const active=saved.has(it.id),title=active?'取消收藏':'收藏组图';
 return '<button class="ico favorite" data-save="'+it.id+'" aria-pressed="'+active+'" title="'+title+'" aria-label="'+title+' · '+safe(it.demo?it.q:it.author)+'">'+icon('star')+'</button>'
}

const palette=it=>it.originalURL?'':'<div class="palette"><div class="colors">'+it.palette.map(c=>'<button data-color="'+c+'" style="background:'+c+'" title="复制 '+c+'" aria-label="复制 '+c+'"></button>').join('')+'</div><button class="r" data-r="'+it.id+'" title="复制整组 R 色值" aria-label="复制 R 色卡">R</button></div>';
const action=(it,step=-1)=>'data-open="'+it.id+'" data-step="'+step+'"';
function art(it,step=-1){
 return '<button class="art" '+action(it,step)+' aria-label="查看 '+safe(it.demo?it.q:it.author+' 等的 Fig. '+it.fig)+' 组图拆解"><img loading="lazy" decoding="async" src="'+(it.thumb||it.src)+'" width="'+it.width+'" height="'+it.height+'" alt="'+safe(it.demo?it.q:it.title+' · Fig. '+it.fig)+'"><span class="expand">'+icon('fit')+'</span></button>'
}
function card(it){
 return '<article class="card" data-id="'+it.id+'">'+meta(it)+'<div class="topicHead"><button class="question" '+action(it)+'>'+it.q+'</button><p class="route">'+it.route+'</p></div>'+art(it)+'<div class="cardBody"><div class="byline"><span>'+it.topic+'</span>'+it.tags.slice(0,2).map(t=>'<span>'+t+'</span>').join('')+'<button class="jump" '+action(it)+'>'+(it.sourceOnly?'论文索引':'组图拆解')+' →</button></div>'+palette(it)+'</div></article>'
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

$('about').onclick=()=>$('intro').showModal();$('introBack').onclick=$('closeAbout').onclick=()=>$('intro').close();
const versionDialog=$('versionDialog');
$('versions').onclick=()=>{versionDialog.showModal();versionDialog.scrollTop=0};
$('closeVersions').onclick=()=>versionDialog.close();
const supportDialog=$('supportDialog');
$('support').onclick=$('supportFooter').onclick=()=>supportDialog.showModal();
$('closeSupport').onclick=()=>supportDialog.close();
supportDialog.onclose=()=>$('toast').hidden=true;

$('collapse').onclick=()=>{let hide=$('facets').hidden=!$('facets').hidden;$(hide?'wallFilters':'studyBar').append($('studySelected'));$('collapse').setAttribute('aria-expanded',!hide);$('collapse').innerHTML=(hide?'展开筛选':'收起筛选')+icon(hide?'down':'up')};
document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;render()});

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
function focusStep(i,omit=false){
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
 mark.classList.toggle('omitted',omit);
 for(const b of $('article').querySelectorAll('[data-omit]')){
  const hidden=omit&&+b.dataset.omit===i;
  pressed(b,hidden);
  b.textContent=hidden?'恢复面板':'试删这一步';
 }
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
 pointers.delete(e.pointerId);if(!pointers.size){stage.classList.remove('dragging');if(!moved&&e.type==='pointerup'){
   if(current?.clickRegions){
    const bounds=sheet.getBoundingClientRect();
    const u=(e.clientX-bounds.left)*100/bounds.width,v=(e.clientY-bounds.top)*100/bounds.height;
    const hit=current.steps.findIndex(([key])=>REGIONS[current.id][key].some(([l,t,w,h])=>u>=l&&v>=t&&u<=l+w&&v<=t+h));
    if(hit>=0){
     focusStep(hit);
     $('article').querySelector('[data-locate="'+hit+'"]').scrollIntoView({block:'nearest'});
     return;
    }
   }
   const r=stage.getBoundingClientRect();zoom(z>1?1:2.1,e.clientX-r.left,e.clientY-r.top)
  }}
};

let closingToWall=false;
function openDetail(id,step=-1){
 if(!detail.open){
  returnFocus=document.activeElement;sequence=readingSequence();
 }
 const it=current=find(id);
 if(it.companion)sequence=[it];
 const index=sequence.indexOf(it);pointers.clear();
 $('detailHead').innerHTML='<div class="detailbar">'+label(it,true)+figTag(it)+'<span class="bulkTag">'+panelLabel(it)+'</span><div class="detailActions">'+favorite(it)+'<button class="ico" id="prev" aria-label="上一版" title="上一版（←）">'+icon('left')+'</button><span class="counter">'+(index+1)+' / '+sequence.length+'</span><button class="ico" id="next" aria-label="下一版" title="下一版（→）">'+icon('right')+'</button><button class="ico" id="close" aria-label="关闭组图" title="关闭（Esc）">'+icon('x')+'</button></div></div>';
 $('article').innerHTML=article(it);$('article').scrollTop=0;
 plate.src=it.src;plate.alt=it.demo?it.q:it.title+' · Figure '+it.fig;$('original').href=it.originalURL||it.src;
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
  copyLink.onclick=()=>copyText(it.demo||it.localPreview||document.querySelector('.preview-note')||it.basis&&location.protocol==='file:'?directURL.href:publicLink(directURL.hash),'组图链接');
 }
 if($('outline'))$('outline').onclick=copyOutline;
 $('prev').onclick=()=>browse(-1);$('next').onclick=()=>browse(1);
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
 openDetail(next.id,readingStep(next))
}
detail.onclose=()=>{
 if(location.hash.startsWith('#fig-')){
  if(mode==='wall'&&history.state?.fromWall){
   closingToWall=true;
   history.back();
  }else changePath(returnHash());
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
 else if(d.omit!==undefined)focusStep(+d.omit,b.getAttribute('aria-pressed')!=='true');
 else if(d.locate!==undefined)focusStep(+d.locate===activeStep?-1:+d.locate);
 else if(d.color)copyText(d.color,d.color);
 else if(d.r)copyText('c('+find(d.r).palette.map(c=>'"'+c+'"').join(', ')+')','R 配色向量')
 else if(b.closest('#planPage')||b.classList.contains('planFromPaper'))guideAction(b)
});
for(const dlg of [detail,$('intro'),supportDialog,versionDialog,$('studioDialog')].filter(Boolean))dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('intro').open||supportDialog.open||versionDialog.open||$('studioDialog')?.open)return;
 if(detail.open){
  if(e.key==='ArrowLeft')browse(-1);if(e.key==='ArrowRight')browse(1);
  if(e.key==='+'||e.key==='=')zoom(z*1.4);if(e.key==='-')zoom(z/1.4);if(e.key==='0')focusStep(-1)
 }else if(e.key==='/'&&!e.target.closest('textarea,input,select')){
  const target=mode==='wall'?$('search'):mode==='plan'?$('planSearch'):null;
  if(target){e.preventDefault();target.focus()}
 }
});
window.addEventListener('resize',()=>{if(mode==='wall'&&lastCols!==countColumns())drawWall()});
$('toTop').onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});$(navigationButton()).focus({preventScroll:true})};
window.addEventListener('scroll',()=>{$('toTop').hidden=scrollY<650},{passive:true});
new ResizeObserver(()=>{if(detail.open)focusStep(activeStep)}).observe(stage);

// Shared tabs, comparisons, routing and reader navigation.
const readingSequence=()=>studioMode()?studioReferences().map(row=>find(row[0])):mode==='plan'?planCaseIds():mode==='pair'?PAIRS[pairIndex].slice(2,4).map(x=>find(x[0])):[...filtered];
const readingStep=next=>studioMode()?studioReferences().find(row=>row[0]===next.id)[1]:mode==='plan'?planAnchor(next.id):mode==='pair'?PAIRS[pairIndex].slice(2,4).find(a=>a[0]===next.id)[1]:-1;
const returnHash=()=>studioMode()?'#'+mode:mode==='plan'?guideHash():mode==='pair'?pairHash():'';
const navigationButton=()=>studioMode()?mode+'Btn':mode==='plan'?'plansBtn':mode==='pair'?'pairsBtn':'wallBtn';
function viewControls(){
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
}
const pairHash=()=> '#pairs/'+pairSlugs[PAIRS[pairIndex][0]];
function drawPair(){
 const [typeName,q,a,b,lesson]=PAIRS[pairIndex];
 $('gallery').replaceChildren();$('status').textContent='同图型对读　/　0'+(pairIndex+1)+'　'+typeName;
 $('pairPage').innerHTML='<h2 class="pairHeading">'+q+'</h2><div class="pairGrid">'+[a,b].map(([id,step,title,text])=>{
  const it=find(id);
  return '<article class="paircard">'+meta(it)+art(it,step)+'<div class="pairText"><h3><span class="letter">'+it.steps[step][0]+'</span>'+title+'</h3><p>'+text+'</p><button '+action(it,step)+'>定位到这一步 →</button></div></article>'
 }).join('')+'</div><p class="conclusion"><b>用在你的 Figure 里</b>'+lesson+'</p>'
}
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
 const id=hash.startsWith('#fig-')?paperKey(hash.slice(5)):'';
 if(id&&find(id)){
  if(current?.id===id)return;
  if(!filtered.some(x=>x.id===id)||mode!=='wall')clearFilters(id);
  if(detail.open)sequence=[...filtered];
  openDetail(id);return
 }
 if(id){changePath('');toast('没有找到这张组图，已返回画廊')}
 if(detail.open)detail.close();
 if(hash==='#pairs'||hash.startsWith('#pairs/')){
  const slug=hash.split('/')[1]||defaultPair;
  pairIndex=Math.max(0,PAIRS.findIndex(([name])=>pairSlugs[name]===slug));
  mode='pair';
 }else mode='wall';
 render()
}
function render(){
 viewControls();
 $('companion').hidden=$('clear').hidden=$('empty').hidden=true;
 $('gallery').hidden=mode!=='wall';
 if(mode!=='wall'){
  $('gallery').replaceChildren();
  $('status').removeAttribute('title');
 }
 if(!studioMode())$('studioPage').replaceChildren();
 if(mode!=='plan')$('planPage').replaceChildren();
 if(mode!=='pair')$('pairPage').replaceChildren();
 if(mode==='pair')return drawPair();
 if(studioMode())return renderStudio();
 if(mode==='plan')return renderPlans();
 for(const b of document.querySelectorAll('[data-layout]'))pressed(b,b.dataset.layout===layout);
 filtered=wallFilters.update();
 drawWall();
}
function clearFilters(id,savedOnly=false){
 // Keep an incoming deep link while selecting its paper or teaching collection.
 if(!id||location.hash!=='#fig-'+id)changePath('');
 mode='wall';onlySaved=savedOnly;
 wallFilters.reset(id);
 render();
}
function startGallery(config){
 wallFilters=createGalleryFilters(config);
 $('wallBtn').querySelector('b').textContent=config.total;
 $('pairsBtn').querySelector('b').textContent=PAIRS.length;
 $('plansBtn').querySelector('b').textContent=PLANS.length;
 $('wallBtn').onclick=()=>{changePath('',mode!=='wall');mode='wall';onlySaved=false;render()};
 $('pairsBtn').onclick=()=>{changePath(pairHash(),mode!=='pair');mode='pair';render()};
 $('plansBtn').onclick=()=>showPlans();
 $('designBtn').onclick=()=>showStudio('design');
 $('studioBtn').onclick=()=>showStudio('studio');
 $('saved').onclick=()=>clearFilters(null,mode!=='wall'||!onlySaved);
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
 window.addEventListener('hashchange',readRoute);
 readRoute();
}
