// Template browser: shared across the static site and the offline HTML.
const spatialPlans=typeof spatialExamples!=='undefined';
const planCaseCount=()=>PLANS.reduce((sum,p)=>sum+PLAN_CASES[p.id].length,0);
const guideState={plan:null,group:'',search:'',full:false,step:0,titles:{},showSteps:false};
const guideForPaper=new Map(PLANS.flatMap(p=>PLAN_CASES[p.id].map(([id])=>[id,p])));
const guideNum=p=>String(PLANS.indexOf(p)+1).padStart(2,'0');
const guideLetter=i=>'ABCDEF'[i];
const guideHash=()=>guideState.plan?'#templates/'+guideState.plan.id:'#templates';
const planCaseIds=()=>PLAN_CASES[guideState.plan.id].map(([id])=>find(id));
const planAnchor=id=>PLAN_CASES[guideState.plan.id].find(([key])=>key===id)?.[1]??-1;
function changePath(hash,add=false){
 const url=new URL(location.href);url.hash=hash;
 if(url.href===location.href)return;
 try{history[add?'pushState':'replaceState'](null,'',url.href)}catch{}
}
function showPlans(id='',push=true){
 const prev=guideState.plan;
 guideState.plan=PLANS.find(p=>p.id===id)||null;
 mode='plan';
 if(prev!==guideState.plan){
  guideState.full=false;guideState.step=0;guideState.showSteps=false;
 }
 if(detail.open){returnFocus=null;detail.close()}
 changePath(guideHash(),push);
 render();window.scrollTo({top:0,behavior:'instant'});
 if(push)$('planHeading').focus({preventScroll:true});
}
function linkFromPaper(it){
 const p=guideForPaper.get(it.id);
 if(studioMode())return '<button class="planFromPaper" data-return-plan>← 返回'+(mode==='design'?'推荐方案':'我的工作台')+'</button>';
 if(!p)return '';
 if(mode==='plan')return '<button class="planFromPaper" data-return-plan>← 返回模板 · '+p.name+'</button>';
 return '<button class="planFromPaper" data-plan="'+p.id+'">'+icon('plan')+'查看组图模板 · '+p.name+' →</button>';
}
function planBoard(p,preview){
 const list=p.panels.slice(0,(preview||guideState.full)?6:4);
 const tag=preview?'span':'button';
 return '<span class="board '+(preview?'miniBoard':'liveBoard')+' shape-'+p.id+' n'+list.length+'">'+list.map(([kind,label,question],i)=>{
  const attr=preview?'':' data-panel="'+i+'" aria-pressed="'+(guideState.step===i)+'" aria-label="'+guideLetter(i)+' '+label+' · '+question+'"';
  return '<'+tag+' class="tile"'+attr+'><span class="tileName"><b>'+guideLetter(i)+'</b>'+label+'</span>'+panelSketch(kind)+'</'+tag+'>'
 }).join('')+'</span>'
}
function planCard(p){
 return '<button class="planCard" data-plan="'+p.id+'"><span class="planLabel"><b>'+guideNum(p)+'</b>'+p.name+'<small>'+(PLAN_CASES[p.id].length?PLAN_CASES[p.id].length+' 个案例':'4 / 6 格')+'</small></span>'+
 '<strong>'+p.ask+'</strong><span class="planRoute">'+p.route+'</span>'+
 planBoard(p,true)+'<span class="planFoot"><span>'+p.fit+'</span><span class="planGo">查看排法 '+icon('right')+'</span></span></button>'
}
function drawPlanCards(){
 const terms=guideState.search.toLowerCase().trim().split(/\s+/);
 const pool=PLANS.filter(p=>{
  if(guideState.group&&p.group!==guideState.group)return false;
  const termsInPlan=[p.name,p.ask,p.group,p.fit,p.need,p.route,p.keywords,p.plus,...p.panels.flat()].join(' ').toLowerCase();
  return terms.every(t=>termsInPlan.includes(t))
 });
 const n=pool.reduce((v,p)=>v+PLAN_CASES[p.id].length,0);
 $('planCounts').textContent=pool.length+' 套模板 · '+n+' 个原图案例';
 $('planReset').hidden=!guideState.group&&!guideState.search;
 $('planCards').innerHTML=pool.length?pool.map(planCard).join(''):'<div class="noPlan"><strong>没有匹配的模板</strong><p>'+(spatialPlans?'试试「分区」或「邻域」，也可以先清除筛选。':'试试「时间」「候选」或「回补」，也可以先清除筛选。')+'</p><button class="btn primary" data-reset-plan>查看全部模板</button></div>';
}
function drawDirectory(){
 $('planPage').innerHTML='<div class="directoryIntro"><div><h2 id="planHeading" tabindex="-1">你想用这张 Figure 回答什么问题？</h2><p>'+(planCaseCount()?'从 '+planCaseCount()+' 张论文组图中提炼。按研究问题选一套排法，再对照原图看作者如何取舍。':'按研究问题选一套排法，查看四格核心版与六格扩展版。')+'</p></div>'+
 '<label class="search">'+icon('search')+'<input id="planSearch" type="search" aria-label="搜索组图模板" placeholder="'+(spatialPlans?'搜索分区、邻域、梯度…':'搜索回补、时间、候选、交互…')+'" autocomplete="off" value="'+safe(guideState.search)+'"><kbd>/</kbd></label></div>'+
 '<div id="planGroups" class="chips" aria-label="按研究问题选择模板">'+['',...new Set(PLANS.map(p=>p.group))].map(g=>'<button class="chip" data-group="'+g+'" aria-pressed="'+(g===guideState.group)+'">'+(g||'全部模板')+'</button>').join('')+'</div>'+
 '<div class="planTally"><span id="planCounts" role="status"></span><button id="planReset" data-reset-plan>清空筛选</button><span>排版示意 · 非实验数据</span></div><div id="planCards"></div>'+
 '<p class="planMethod">'+(!planCaseCount()?'当前没有加载论文原图。图中的位置和数值均为模拟数据。':'每张原图按最值得借鉴的一步归到一套模板。案例数仅表示本站选例数量，不代表文献中各类排法的使用频率。')+'</p>';
 $('planSearch').oninput=e=>{guideState.search=e.target.value;drawPlanCards()};
 drawPlanCards()
}
function planRefs(p){
 return PLAN_CASES[p.id].map(([id,idx,note])=>{
  const it=find(id),s=it.steps[idx];
  return '<button class="planRef" '+action(it,idx)+'><span class="refThumb"><img loading="lazy" src="'+(it.thumb||it.src)+'" alt="" width="'+it.width+'" height="'+it.height+'"></span><span class="refInfo"><span class="refSource"><span class="jname '+it.family+'"><span>'+it.journal+'</span></span> · Fig. '+it.fig+'</span><strong>'+safe(it.q)+'</strong><span class="refNote"><b>'+s[0]+'</b> '+safe(note)+'</span><span class="refGo">定位原图 '+icon('right')+'</span></span></button>'
 }).join('')
}
const guideTitle=p=>guideState.titles[p.id+Number(guideState.full)]??p.titles[Number(guideState.full)];
function planExport(p){
 const seq=p.panels.slice(0,guideState.full?6:4);
 return ['# '+(guideTitle(p).trim()||p.ask),'','## '+p.name+' · '+(guideState.full?'扩展版':'核心版'),p.ask,p.route,'','## 数据准备',p.need,guideState.full?p.plus:'','', '## 排版与读图顺序',p.layout,'',
 ...seq.flatMap(([,name,q,body,loss],i)=>['### '+guideLetter(i)+' · '+name+'　'+q,body,...(loss?['删掉会怎样？'+loss]:[]),'']),
 '## 如何精简',PLAN_TRIM[p.id],'','## 结论边界',p.limit,'',PLAN_CASES[p.id].length?'## 可借鉴的论文面板':'',
 ...PLAN_CASES[p.id].map(([id,idx,note])=>{const x=find(id);return '- '+x.author+' et al. · '+x.journal+' ('+x.year+') Fig. '+x.fig+' '+x.steps[idx][0]+'　'+note+' https://doi.org/'+x.doi}),
 '','本提纲是根据多个原图案例整理的排版建议。请按自己的结果填写图题，示意图没有实验数值。'].join('\n')
}
function downloadPlan(p){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([planExport(p)],{type:'text/markdown;charset=utf-8'}));
 a.download=(spatialPlans?'Spatial-Transcriptomics-':'Bulk-RNA-seq-')+guideNum(p)+'-'+p.name+(guideState.full?'扩展版':'核心版')+'.md';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const planExplanation=(text,loss)=>'<p>'+text+'</p>'+(loss?'<p><b>删掉会怎样？</b>'+loss+'</p>':'');
function planStep(p){
 const i=guideState.step,count=guideState.full?6:4;
 const [,label,q,explain,loss]=p.panels[i];
 $('panelNote').innerHTML='<div class="noteBar"><span class="letter">'+guideLetter(i)+'</span><b>'+label+'</b><span class="notePager"><button class="ico" data-walk="-1" aria-label="上一格" '+(i===0?'disabled':'')+'>'+icon('left')+'</button>'+(i+1)+' / '+count+'<button class="ico" data-walk="1" aria-label="下一格" '+(i===count-1?'disabled':'')+'>'+icon('right')+'</button></span></div><h3>'+q+'</h3>'+planExplanation(explain,loss);
 $('planPage').querySelectorAll('[data-panel]').forEach(el=>pressed(el,+el.dataset.panel===i))
}
function drawPlanVariant(p,focusToggle=false){
 const full=guideState.full;
 $('corePlan').setAttribute('aria-pressed',!full);$('fullPlan').setAttribute('aria-pressed',full);
 $('plateLayout').innerHTML=planBoard(p,false);
 $('variantText').innerHTML='<b>'+(full?'扩展条件':'需要的数据')+'</b>'+ (full?p.need+' '+p.plus:p.need);
 $('titleDraft').value=guideTitle(p);
 $('titleDraft').oninput=e=>{guideState.titles[p.id+Number(guideState.full)]=e.target.value};
 $('allPanelText').innerHTML=p.panels.slice(0,full?6:4).map(([,label,q,body,loss],i)=>'<div><b>'+guideLetter(i)+' · '+label+'　'+q+'</b>'+planExplanation(body,loss)+'</div>').join('');
 planStep(p);
 if(focusToggle)$(full?'fullPlan':'corePlan').focus({preventScroll:true})
}
function drawPlan(p){
 const other=PLANS.find(t=>t.id===p.alternate),n=PLAN_CASES[p.id].length;
 $('planPage').innerHTML='<div class="planNav"><button data-plan="">'+icon('left')+' 模板目录</button><span>/</span>'+p.group+'<span class="planSwitch"><button class="ico" data-swap="-1" aria-label="上一套模板">'+icon('left')+'</button>'+guideNum(p)+' / '+PLANS.length+'<button class="ico" data-swap="1" aria-label="下一套模板">'+icon('right')+'</button></span></div>'+
 '<div class="planHead"><div><div class="planLabel"><b>'+guideNum(p)+'</b>'+p.name+'</div><h2 tabindex="-1" id="planHeading">'+p.ask+'</h2><p>'+p.fit+'</p></div><button class="btn" data-cases '+(n?'':'hidden')+'>'+icon('wall')+' 看 '+n+' 个原图案例</button></div>'+
 '<div class="guideLayout"><section class="arrangement"><div class="arrangeTop"><div class="tabs" aria-label="切换模板版本"><button id="corePlan" data-variant="0">核心版 · 4 格</button><button id="fullPlan" data-variant="1">扩展版 · 6 格</button></div><span>示意图 · 点面板看解读</span></div>'+
 '<div id="plateLayout"></div><div id="panelNote" aria-live="polite"></div><details id="allSteps"><summary>展开全部面板解读</summary><div id="allPanelText"></div></details></section>'+
 '<section class="takeaway"><h3>这张图怎么讲</h3><p class="flowLine">'+p.route+'</p><p>'+p.layout+'</p><div class="guideFact" id="variantText"></div><div class="guideFact trimGuide"><b>怎么精简</b>'+PLAN_TRIM[p.id]+'</div><div class="guideFact caution"><b>结论边界</b>'+p.limit+'</div>'+
 '<label class="draftLabel" for="titleDraft">试写图题 <small>可直接改写，随提纲一起导出</small></label><textarea id="titleDraft" rows="2" spellcheck="false" maxlength="500"></textarea>'+
 '<button class="btn primary toStudio" data-import-plan>'+icon('desk')+'带入工作台</button><div class="guideActions"><button class="btn primary" data-guide-copy>'+icon('copy')+'复制组图提纲</button><button class="btn" data-guide-save>'+icon('download')+'下载提纲</button></div></section></div>'+
 '<div class="otherPlan">'+p.fork+' <button data-plan="'+other.id+'">看看「'+other.name+'」 →</button></div>'+
 '<section class="refSection" '+(n?'':'hidden')+'><h3 tabindex="-1" id="caseHead">对照论文原图 <small>'+n+' 个案例</small></h3><p>下列字母对应论文原图。点击案例直接看值得借鉴的那一步。</p><div class="refList">'+planRefs(p)+'</div></section>';
 drawPlanVariant(p);
 $('allSteps').open=guideState.showSteps;
 $('allSteps').ontoggle=e=>guideState.showSteps=e.target.open;
}
function renderPlans(){
 if(guideState.plan)drawPlan(guideState.plan);else drawDirectory()
}
function guideAction(b){
 const d=b.dataset,p=guideState.plan;
 if('plan' in d)showPlans(d.plan);
 else if('returnPlan' in d)detail.close();
 else if('group' in d){
  guideState.group=d.group;
  $('planGroups').querySelectorAll('button').forEach(t=>pressed(t,t===b));drawPlanCards()
 }
 else if('resetPlan' in d){guideState.group='';guideState.search='';drawDirectory();$('planSearch').focus({preventScroll:true})}
 else if(p&&d.swap)showPlans(PLANS[(PLANS.indexOf(p)+PLANS.length+Number(d.swap))%PLANS.length].id);
 else if(p&&'variant' in d){
  if(guideState.full===Boolean(Number(d.variant)))return;
  guideState.full=d.variant==='1';guideState.step=guideState.full?4:0;drawPlanVariant(p,true)
 }
 else if(p&&('panel' in d||'walk' in d)){
  guideState.step='panel' in d?+d.panel:guideState.step+Number(d.walk);planStep(p);
  if('walk' in d)$('plateLayout').querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 else if(p&&'cases' in d){$('caseHead').focus({preventScroll:true});$('caseHead').scrollIntoView({block:'start'})}
 else if(p&&'importPlan' in d)importTemplate(p,guideState.full,guideTitle(p));
 else if(p&&'guideCopy' in d)copyText(planExport(p),'模板提纲');
 else if(p&&'guideSave' in d)downloadPlan(p)
}
