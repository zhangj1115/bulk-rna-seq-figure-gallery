// Two views share the same editable panel records. No samples leave the browser.
const studioMode=()=>mode==='design'||mode==='studio';
const figureState={preset:0,design:'two',goal:'',evidence:[],expanded:false,selected:0,active:0,docs:[],history:[],stored:true};
const figureStorageKey='workbench.v1';
const figureId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const currentDoc=()=>figureState.docs[figureState.active];
const studioButton=(key,text,symbol='',cls='',disabled=false)=>`<button class="btn ${cls}" data-fn="${key}" ${disabled?'disabled':''}>${symbol?icon(symbol):''}${text}</button>`;
const studioOption=(id,label,current)=>`<option value="${id}" ${String(current)===String(id)?'selected':''}>${safe(label)}</option>`;
const tinyBtn=(key,title,symbol,disabled=false)=>`<button class="ico" data-fn="${key}" aria-label="${title}" title="${title}" ${disabled?'disabled':''}>${icon(symbol)}</button>`;
function applyPreset(i){
 const [,design,,data]=FIGURE_PRESETS[i];
 Object.assign(figureState,{preset:i,design,goal:'',evidence:data.split(' '),expanded:false});
}
function startStudio(){
 const preview=document.querySelector('.preview-note');
 if(preview){
  $('versionTag').textContent=preview.querySelector('h3').firstChild.textContent+' 预览';
  $('versionDialog').querySelector('.release:not(.preview-note) small').textContent='已发布'
 }
 applyPreset(0);
 restoreFigures();
 window.addEventListener('storage',e=>{
  if(e.key!=='rnaseq.gallery.'+figureStorageKey||!figureState.stored)return;
  if(!restoreFigures())return;
  if(mode==='studio'){
   if($('studioDialog').open)$('studioDialog').close();
   if(detail.open)detail.close();
   renderStudio();toast('已同步另一个标签页中的方案')
  }
 });
 setupDesignFilters();
 const host=$('studioPage');
 host.addEventListener('click',studioClick);
 $('studioDialog').addEventListener('click',studioClick);
 host.addEventListener('change',studioChange);
 host.addEventListener('input',studioInput);
 host.addEventListener('focusin',e=>{if(e.target.dataset.field)rememberDoc()});
 setupPanelDrag(host);
}
function restoreFigures(){
 const data=storage.read(figureStorageKey,null);
 if(data&&Array.isArray(data.docs)){
  figureState.docs=data.docs.filter(d=>d&&typeof d.title==='string'&&typeof d.question==='string'&&
   Array.isArray(d.panels)&&d.panels.length<=26&&d.panels.every(p=>p&&['kind','label','question','note'].every(k=>typeof p[k]==='string')));
  figureState.active=Math.max(0,figureState.docs.findIndex(d=>d.id===data.current));
  figureState.selected=0;figureState.history=[];
  return true
 }
}
function showStudio(view,push=true){
 if(detail.open){returnFocus=null;detail.close()}
 mode=view;changePath('#'+view,push);render();
 window.scrollTo({top:0,behavior:'instant'});
 if(push)$(view==='design'?'designBtn':'studioHeading').focus({preventScroll:true});
}
function renderStudio(){
 $('studioPage').classList.toggle('design-page',mode==='design');
 $('studioPage').innerHTML=mode==='design'?'<div id="proposal"></div><aside id="proposalRefs" aria-label="参考组图"></aside>':workbenchView();
 if(mode==='design')paintRecommendation();
}
function studioReferences(){
 const id=mode==='design'?recommendFigure(figureState).plan.id:currentDoc()?.plan;
 return (PLAN_CASES[id]||[]).slice(0,3);
}
function studioCases(){
 const rows=studioReferences();
 if(!rows.length)return '';
 return `<section class="studio-refs">
 <div class="st-line"><h3>对照论文原图</h3><span>点击查看对应面板</span></div>
 <div class="refList">${rows.map(([id,index,note])=>{
  const it=find(id);
  return `<button class="planRef" ${action(it,index)}><span class="refThumb"><img loading="lazy" src="${it.src}" alt=""></span>
   <span class="refInfo"><span class="refSource"><span class="jname ${it.family}">${safe(it.journal)}</span> · Fig. ${it.fig}</span>
   <strong>${safe(it.q)}</strong><span class="refNote"><b>${it.steps[index][0]}</b> ${safe(note)}</span></span></button>`
 }).join('')}</div></section>`;
}
// The same filters stay in place when a reader returns from a paper or the workbench.
const commonGoals={'':'自动推荐',pathway:'通路发现',candidate:'候选筛选',mechanism:'机制探索',hypothesis:'假设复核',shared:'共同与特异变化',time:'时间变化',phenotype:'表型解释'};
function setupDesignFilters(){
 const filters=$('designFilters'),toggle=$('toggleDesign');
 $('preset').innerHTML=studioOption(-1,'自定义方案',-1)+FIGURE_PRESETS.map(([name],i)=>studioOption(i,name)).join('');
 filters.innerHTML=`<div class="facet" role="group" aria-label="实验设计"><span>实验设计</span>
  <div class="chips designs">${Object.entries(FIGURE_DESIGNS).map(([key,[name]])=>`<button class="chip" data-design="${key}">${name}</button>`).join('')}</div></div>
 <div class="facet" role="group" aria-label="已有结果，可多选"><span>已有结果</span>
  <div class="chips evidence">${Object.entries(FIGURE_EVIDENCE).map(([key,name])=>`<button class="chip" data-evidence="${key}">${icon('check')}${name}</button>`).join('')}
   <button class="chip" data-fn="more"></button><button class="st-link" data-fn="clearEvidence">清空</button></div></div>
 <div class="facet" role="group" aria-label="研究目标"><span>研究目标</span>
  <div class="chips goals">${Object.entries(commonGoals).map(([key,name])=>`<button class="chip" data-goal="${key}" title="${safe(FIGURE_GOALS[key]||'根据实验设计和已有结果推荐')}">${name}</button>`).join('')}
   <select id="figureGoal" aria-label="研究目标"></select></div></div>`;
 const screen=matchMedia('(max-width: 665px)');
 function setGoalOptions(){
  const goals=Object.entries(FIGURE_GOALS).filter(([k])=>screen.matches||!(k in commonGoals));
  $('figureGoal').innerHTML=studioOption('',screen.matches?'自动推荐':'更多目标','')+goals.map(([k,v])=>studioOption(k,v)).join('');
  if(mode==='design')syncDesignFilters();
 }
 setGoalOptions();
 screen.addEventListener('change',setGoalOptions);
 toggle.onclick=()=>{
  filters.hidden=!filters.hidden;
  toggle.setAttribute('aria-expanded',!filters.hidden);
  toggle.innerHTML=filters.hidden?'展开筛选'+icon('down'):'收起筛选'+icon('up');
 };
 filters.addEventListener('click',studioClick);
 filters.addEventListener('change',studioChange);
 $('preset').addEventListener('change',studioChange);
}
function designReferences(){
 const rows=studioReferences();
 return `<section class="studio-refs">
  <div class="status"><h2>参考组图</h2><span><b>${rows.length}</b> 版</span><span class="guide">点击查看对应面板</span></div>
  <div class="paper-list">${rows.map(([id,index,note])=>{
   const it=find(id);
   return `<article class="card">${meta(it)}
    <div class="paper-content">
     ${art(it,index)}
     <div class="paper-text"><button class="question planRef" ${action(it,index)}>${safe(it.q)}</button>
     <p class="refNote"><b>${safe(it.steps[index][0])}</b> ${safe(note)}</p>
     <div class="paper-foot">${palette(it)}<button class="st-link" ${action(it,index)}>组图拆解 →</button></div></div>
    </div></article>`;
  }).join('')}</div></section>`;
}
function studioGrid(panels,edit=false,cols=0){
 const n=panels.length,design=edit?currentDoc().design:figureState.design;
 return `<div class="figure-grid ${edit?'editor-grid':''}" style="--grid-cols:${cols||figureColumns(n)||1}">
 ${panels.map((p,i)=>{
  const attributes=edit?`draggable="true" data-tile="${i}" aria-pressed="${i===figureState.selected}"`:`data-preview-panel="${i}" aria-expanded="false" aria-controls="previewNote"`;
  return `<button class="figure-cell" ${attributes}>
    <span class="cell-heading"><b>${figureLetter(i)}</b><strong>${safe(p.label||'未命名面板')}</strong>${edit?icon('drag'):''}</span>
    <span class="figure-drawing">${panelSketch(p.kind,design)}</span>
    <span class="cell-q">${safe(p.question||'填写面板问题')}</span>
   </button>`;
 }).join('')}</div>`;
}
function syncDesignFilters(plan=recommendFigure(figureState).plan){
 const state=figureState,narrow=matchMedia('(max-width: 665px)').matches;
 const relevant=FIGURE_RULES[plan.id].join(' ').split(/[ /]/);
 document.querySelectorAll('[data-goal]').forEach(b=>pressed(b,b.dataset.goal===state.goal));
 $('figureGoal').classList.toggle('chosen',!(state.goal in commonGoals));
 $('preset').value=state.preset;
 $('figureGoal').value=!narrow&&state.goal in commonGoals?'':state.goal;
 document.querySelectorAll('[data-design]').forEach(b=>pressed(b,b.dataset.design===state.design));
 document.querySelectorAll('[data-evidence]').forEach((b,i)=>{
  const picked=state.evidence.includes(b.dataset.evidence);
  pressed(b,picked);b.hidden=i>=(narrow?8:12)&&!picked&&!relevant.includes(b.dataset.evidence)&&!state.expanded
 });
 const more=document.querySelector('[data-fn="more"]');
 more.innerHTML=(state.expanded?'收起未选项':'更多结果')+icon(state.expanded?'up':'down');
 more.setAttribute('aria-expanded',state.expanded);
}
function paintRecommendation(){
 const state=figureState;
 const sel=state.evidence;
 const {plan,panels,reason,gaps,extras,trim,mismatch}=recommendFigure(state);
 syncDesignFilters(plan);
 const title=mismatch?'先描述已有比较':plan.ask;
 const gapBox=gaps.length?`<div class="evidence-gap"><b>证据还缺什么</b> ${gaps.map(safe).join(' ')}</div>`:'';
 $('proposal').innerHTML=`<div class="status"><h2>推荐方案</h2><span>已选 <b>${sel.length}</b> 项结果</span><span>共 <b>${panels.length}</b> 个面板</span><span class="guide">点击面板查看排法</span></div>
 <article class="st-card proposal-card">
  <div class="proposal-head">
   <div><div class="st-overline">${icon('plan')}${plan.name}</div>
    <h3 aria-live="polite">${title}</h3>
    <div class="st-route">${mismatch?'当前目标 · '+plan.ask:panels.length===1?'目前仅有一格，待补充结果':plan.route}</div></div>
   ${studioButton('use','带入工作台 '+icon('right'),'','primary use-plan')}
  </div>
  ${gapBox}
  ${studioGrid(panels)}
  <div class="st-line proposal-caption"><button class="st-link" data-fn="recipe">${icon('plan')} 查看完整模板 ${icon('right')}</button><span>排版示意 · 不含实验数据</span></div>
  <div id="previewNote" aria-live="polite" hidden></div>
  <div class="why-lines"><div><b>为什么这样排</b><span>${reason}</span></div>
  <div><b>如何精简</b><span>${mismatch?'仅展示现有组别，说明参照和比较方向。':trim}</span></div>
  <div><b>结论边界</b><span>${safe(plan.limit)}</span></div></div>
  ${extras.length&&!mismatch?`<details class="omissions"><summary>已省略的核心面板 · ${extras.length} 项</summary><p>${extras.join('。')}。</p></details>`:''}
 </article>`;
 const refs=$('proposalRefs');
 if(refs.dataset.plan!==plan.id){
  refs.dataset.plan=plan.id;
  refs.innerHTML=designReferences();
 }
}
function storeDocs(){
 const state=figureState;
 const ok=storage.write(figureStorageKey,{docs:state.docs,current:currentDoc()?.id});
 state.stored=ok;
 if($('storeStatus'))$('storeStatus').textContent=storageLabel();
 return ok;
}
const storageLabel=()=>figureState.stored?'已自动保存到此浏览器':'未能保存到本机，请先导出提纲';
function rememberDoc(){
 if(!currentDoc())return;
 const stack=figureState.history, before=JSON.stringify(currentDoc());
 if(stack.at(-1)?.before!==before)stack.push({before,index:figureState.selected});
 if(stack.length>40)stack.shift();
}
function activateDoc(i){
 figureState.active=i;figureState.selected=0;figureState.history=[];
 storeDocs();
}
function createFigureDoc(source){
 const d={title:'未命名方案',question:'',panels:[],columns:0,plan:'',context:'',limit:'',gaps:[],...source,id:figureId()};
 const existing=new Set(figureState.docs.map(x=>x.title));
 let num=2,base=d.title;
 while(existing.has(d.title))d.title=base+' · '+num++;
 figureState.docs.unshift(d);
 activateDoc(0);
 showStudio('studio');
 if(!figureState.stored)toast(storageLabel());
}
function importTemplate(p,full,title){
 createFigureDoc({title:p.name,question:p.ask,caption:title,plan:p.id,panels:p.panels.slice(0,full?6:4).map(figurePanel),
  context:'来自组图模板 · '+(full?'扩展版':'核心版')+'，请自行核对数据需求。',limit:p.limit});
}
function importProposal(){
 const {evidence,design}=figureState;
 const {plan,panels,limit,gaps,mismatch}=recommendFigure(figureState);
 createFigureDoc({design,title:mismatch?'已有比较 · '+plan.name:plan.name,question:plan.ask,plan:plan.id,panels,limit,gaps,
  context:FIGURE_DESIGNS[design][0]+' · '+(evidence.map(x=>FIGURE_EVIDENCE[x]).join('、')||'未选择结果')});
}
function workbenchView(){
 const d=currentDoc();
 const intro=`<div class="st-heading"><div><h2 id="studioHeading" tabindex="-1">我的工作台</h2><p role="status" id="storeStatus">${d?storageLabel():'把推荐排法或模板带进来，也可以从一张空白画布开始。'}</p></div>
 <div class="st-actions">${d?`<select id="documentList" aria-label="切换已存方案">${figureState.docs.map((doc,i)=>studioOption(i,doc.title||'未命名方案',figureState.active)).join('')}</select>`:''}
 ${studioButton('new','新建','plus')}${d?studioButton('copyDoc','另存为','copy')+studioButton('save','保存方案','save','primary')+tinyBtn('deleteDoc','删除当前方案','trash'):''}</div></div>`;
 if(!d)return intro+`<div class="st-card studio-empty">
  <div class="empty-sketch">${planBoard(PLANS[0],true)}</div><h3>准备设计第一张 Figure？</h3>
  <p>选好研究问题后，带着建议的面板一起进入工作台。</p>
  <div class="st-actions">${studioButton('design','我要组图','compass','primary')}${studioButton('templates','从模板开始','plan')}${studioButton('new','空白画布','plus')}</div></div>`;
 const empty=!d.panels.length;
 const state=figureState;
 const p=d.panels[state.selected];
 const exportBtn=(action,text,symbol)=>studioButton(action,text,symbol,'',empty);
 return intro+`<div class="work-layout">
 <div class="work-main">
 <div class="st-card work-sheet">
  <div class="st-line"><input data-field="title" class="doc-title" aria-label="方案名称" maxlength="65" placeholder="为方案命名" value="${safe(d.title)}">
   <div class="st-actions">${tinyBtn('undo','撤销上一步','undo',!state.history.length)}
   <select id="columnSelect" aria-label="画布列数">${[0,1,2,3,4].map(n=>studioOption(n,n?n+' 列':'自动排版',d.columns)).join('')}</select>
   ${studioButton('add','添加面板','plus','primary',d.panels.length>=26)}</div>
  </div>
  <label class="question-line">研究问题<input data-field="question" maxlength="160" value="${safe(d.question)}" placeholder="你想用这张图回答什么问题？"></label>
  ${d.context?`<p class="doc-context">${safe(d.context)}</p>`:''}
  <div class="figure-pad">${empty?`<button class="empty-add" data-fn="add">${icon('plus')}选择第一张图</button>`:studioGrid(d.panels,true,d.columns)}</div>
  <div class="st-line work-hint"><span>${d.panels.length} 个面板 · 点击编辑，可拖动或用箭头排序</span><span>排版示意 · 不含实验数据</span></div>
  <div id="docRoute">${docRoute(d)}</div>
 </div>
 <div class="st-card export-line"><strong>导出方案</strong><div class="st-actions">${exportBtn('clipboard','复制提纲','copy')}${exportBtn('md','Markdown 提纲','download')}${exportBtn('svg','SVG 草图','download')}</div></div>
 </div>
 <aside class="st-card inspector">
 ${p?panelInspector(p,state.selected,d.panels.length):'<h3>面板编辑</h3><p class="st-tip">添加一个面板后，就能在这里填写它的科研任务。</p>'}
 <label>整图图题草稿<textarea rows="2" data-field="caption" maxlength="500" placeholder="用一句话描述证据能支持的结论">${safe(d.caption||'')}</textarea></label>
 ${d.gaps?.length?`<div class="evidence-gap"><b>导入时缺少的证据</b> ${safe(d.gaps.join(' '))}</div>`:''}
 ${d.limit?`<div class="doc-limit"><b>原模板的结论边界</b><p>${safe(d.limit)}</p></div>`:''}
 </aside></div>${studioCases()}`;
}
function docRoute(d){
 return d.panels.map((p,i)=>`<span><b>${figureLetter(i)}</b>${safe(p.label||'未命名')}</span>`).join(icon('right'));
}
function panelInspector(p,i,n){
 return `<div class="st-line"><h3><b>${figureLetter(i)}</b> 面板编辑</h3>
 <div class="st-actions">${tinyBtn('prevPanel','前移面板','left',i===0)}${tinyBtn('nextPanel','后移面板','right',i===n-1)}${tinyBtn('remove','移除面板','trash')}</div></div>
 <button class="change-chart" data-fn="replace"><span>${panelSketch(p.kind,currentDoc().design)}</span>替换图型 ${icon('swap')}</button>
 ${p.basis?`<div class="panel-basis">依据　${safe(p.basis)}</div>`:''}
 <label>面板名称<input data-field="label" value="${safe(p.label)}" maxlength="38" placeholder="例如，差异基因"></label>
 <label>这一格回答什么问题？<textarea data-field="panelQ" rows="2" maxlength="250">${safe(p.question)}</textarea></label>
 <label>证据与排版备注<textarea data-field="note" rows="3" maxlength="800">${safe(p.note)}</textarea></label>`;
}

function studioChange(e){
 const {id,value}=e.target;
 if(id==='preset'){
  if(+value===-1){figureState.preset=-1;return}
  applyPreset(+value);paintRecommendation()
 }else if(id==='figureGoal'){
  figureState.goal=value;figureState.preset=-1;paintRecommendation()
 }else if(id==='documentList'){
  activateDoc(+value);renderStudio()
 }else if(id==='columnSelect'){
  rememberDoc();currentDoc().columns=+value;saveAndDraw()
 }
}
function studioInput(e){
 const key=e.target.dataset.field;
 if(!key)return;
 const d=currentDoc(),i=figureState.selected,value=e.target.value;
 if(['title','question','caption'].includes(key)){
  d[key]=value;
  if(key==='title')$('documentList').selectedOptions[0].textContent=value||'未命名方案'
 }else{
  const field=key==='panelQ'?'question':key;
  d.panels[i][field]=value;
  const tile=document.querySelector('[data-tile="'+i+'"]');
  if(key==='panelQ')tile.querySelector('.cell-q').textContent=value||'填写面板问题';
  if(key==='label'){
   tile.querySelector('strong').textContent=value||'未命名面板';
   $('docRoute').innerHTML=docRoute(d)
  }
 }
 document.querySelector('[data-fn="undo"]').disabled=false;
 storeDocs();
}
function saveAndDraw(){
 storeDocs();renderStudio()
}
function editPanels(index,deleteCount,...insert){
 const d=currentDoc();rememberDoc();
 d.panels.splice(index,deleteCount,...insert);
 figureState.selected=Math.max(0,Math.min(index,d.panels.length-1));
 saveAndDraw();
}
function movePanel(from,to){
 const d=currentDoc();
 if(!d||from===to||!d.panels[from]||!d.panels[to])return;
 rememberDoc();
 d.panels.splice(to,0,d.panels.splice(from,1)[0]);
 figureState.selected=to;saveAndDraw()
}
function setupPanelDrag(root){
 let from=null;
 const end=()=>{
  from=null;
  for(const node of root.querySelectorAll('.moving,.drop-to'))node.classList.remove('moving','drop-to')
 };
 root.addEventListener('dragstart',e=>{
  const tile=e.target.closest('[data-tile]');if(!tile)return;
  from=Number(tile.dataset.tile);
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(from));
  tile.classList.add('moving');
 });
 root.addEventListener('dragover',e=>{
  if(from==null)return;
  const tile=e.target.closest('[data-tile]');
  if(!tile)return;
  e.preventDefault();e.dataTransfer.dropEffect='move';
  root.querySelector('.drop-to')?.classList.remove('drop-to');tile.classList.add('drop-to');
 });
 root.addEventListener('drop',e=>{
  const tile=e.target.closest('[data-tile]');
  if(!tile||from==null)return;
  e.preventDefault();const index=from;end();movePanel(index,+tile.dataset.tile)
 });
 root.addEventListener('dragend',end);
}
function studioModal(title,body){
 const modal=$('studioDialog');
 modal.innerHTML=`<div class="st-line"><h2 id="studioModalTitle">${title}</h2>${tinyBtn('close','关闭','x')}</div>${body}`;
 modal.showModal();modal.scrollTop=0
}
function choosePanel(replace){
 studioModal(replace?'替换图型':'添加面板',`<p class="st-tip">${replace?'将替换这一格的名称、问题和备注，可撤销。':'选择图型，添加后可修改名称和问题。'}</p>
 <div class="chart-picker">${PANEL_LIBRARY.map(([kind,label],i)=>`<button data-chart="${i}" data-replace="${+replace}">${panelSketch(kind,currentDoc().design)}<span>${safe(label)}</span></button>`).join('')}</div>`)
}
function studioClick(e){
 const button=e.target.closest('button');if(!button)return;
 const data=button.dataset,state=figureState,d=currentDoc(),i=state.selected,modal=$('studioDialog');
 if(data.design||data.evidence||'goal' in data){
  if('goal' in data)state.goal=data.goal;
  if(data.design){state.design=data.design}
  if(data.evidence){
   const k=data.evidence;
   state.evidence=state.evidence.includes(k)?state.evidence.filter(x=>x!==k):[...state.evidence,k]
  }
  state.preset=-1;paintRecommendation();return
 }
 if('previewPanel' in data){
  const note=$('previewNote'),open=button.getAttribute('aria-expanded')!=='true';
  for(const b of $('proposal').querySelectorAll('[data-preview-panel]'))b.setAttribute('aria-expanded',open&&b===button);
  const index=+data.previewPanel,p=recommendFigure(state).panels[index];
  note.hidden=!open;
  note.innerHTML=open?`<b>${figureLetter(index)} · ${safe(p.label)}</b>${safe(p.note)}<div>依据　${safe(p.basis)}</div>`:'';
  if(open&&matchMedia('(max-width: 850px)').matches)note.scrollIntoView({block:'nearest'});
  return
 }
 if('tile' in data){
  state.selected=+data.tile;renderStudio();
  document.querySelector('[data-tile="'+data.tile+'"]').focus({preventScroll:true});
  if(matchMedia('(max-width: 850px)').matches)document.querySelector('.inspector').scrollIntoView({block:'start'});
  return
 }
 if('chart' in data){
  modal.close();
  const replace=Boolean(+data.replace);
  editPanels(replace?i:d.panels.length,+replace,figurePanel(PANEL_LIBRARY[+data.chart]));return
 }
 switch(data.fn){
  case 'clearEvidence':state.preset=-1;state.evidence=[];paintRecommendation();break;
  case 'more':state.expanded=!state.expanded;syncDesignFilters();break;
  case 'recipe':showPlans(recommendFigure(state).plan.id);break;
  case 'use':importProposal();break;
  case 'design':showStudio('design');break;
  case 'templates':showPlans();break;
  case 'new':createFigureDoc({});$('studioPage').querySelector('[data-field="title"]').select();break;
  case 'copyDoc':createFigureDoc({...JSON.parse(JSON.stringify(d)),title:(d.title||'方案')+' · 副本'});$('studioPage').querySelector('[data-field="title"]').select();if(state.stored)toast('已创建副本，可直接改名');break;
  case 'save':toast(storeDocs()?'方案已保存到此浏览器':storageLabel());break;
  case 'deleteDoc':studioModal('删除这套方案？',`<p class="st-tip">将从此浏览器删除「${safe(d.title||'未命名方案')}」，此操作无法撤销。</p><div class="st-actions confirm-actions">${studioButton('close','取消')}${studioButton('confirmDelete','确认删除','trash','delete-confirm')}</div>`);break;
  case 'confirmDelete':modal.close();state.docs.splice(state.active,1);activateDoc(0);renderStudio();break;
  case 'close':modal.close();break;
  case 'undo':{
   const last=state.history.pop();if(!last)return;
   state.docs[state.active]=JSON.parse(last.before);state.selected=last.index;saveAndDraw();break
  }
  case 'add':choosePanel(false);break;
  case 'replace':choosePanel(true);break;
  case 'remove':editPanels(i,1);break;
  case 'prevPanel':movePanel(i,i-1);break;
  case 'nextPanel':movePanel(i,i+1);break;
  case 'clipboard':copyText(figureMarkdown(d),'工作台提纲');break;
  case 'md':case 'svg':saveStudioFile(d,data.fn);break
 }
}
function figureMarkdown(d){
 const refs=(PLAN_CASES[d.plan]||[]).slice(0,3).map(([id,i])=>{
  const x=find(id);return '- '+x.author+' et al. · '+x.journal+' ('+x.year+') Fig. '+x.fig+' '+x.steps[i][0]+' · https://doi.org/'+x.doi
 });
 return ['# '+(d.title||'未命名方案'),d.question&&'研究问题　'+d.question,d.caption&&'图题草稿　'+d.caption,
  d.context&&'导入信息　'+d.context,'## 阅读顺序',d.panels.map((p,i)=>figureLetter(i)+' '+p.label).join(' → '),
  ...d.panels.flatMap((p,i)=>['### '+figureLetter(i)+' · '+(p.label||'未命名面板'),p.question,p.basis&&'依据　'+p.basis,p.note]),
  d.gaps?.length&&'## 导入时的证据缺口',...(d.gaps||[]),d.limit&&'## 原模板的结论边界',d.limit,
  refs.length&&'## 参考组图',refs.join('\n'),'Bulk RNA-seq Figure Gallery · 排版示意，未使用实验数据。'
 ].filter(Boolean).join('\n\n')
}
function studioSVG(d){
 const cols=d.columns||figureColumns(d.panels.length),w=cols*330+42;
 const xml=s=>safe(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
 const wrap=(text,units)=>{
  const lines=[''];let n=0;
  for(const ch of text){
   const charWidth=ch.charCodeAt(0)>255?2:1.15;
   if(n+charWidth>units||ch==='\n'){lines.push('');n=0}
   if(ch!=='\n'){lines[lines.length-1]+=ch;n+=charWidth}
  }
  return lines
 };
 const lines=(arr,x,y,size,color,weight=400)=>arr.map((v,i)=>`<text x="${x}" y="${y+i*(size+7)}" fill="${color}" font-size="${size}" font-weight="${weight}">${xml(v)}</text>`).join('');
 const title=wrap(d.title||'未命名方案',(w-66)/13),question=wrap(d.question,(w-64)/8);
 let y=44;
 let body=lines(title,27,y,23,'#152f39',700);y+=title.length*30;
 body+=lines(question,27,y,15,'#405560');y+=question.length*22;
 for(let j=0;j<d.panels.length;j+=cols){
  const row=d.panels.slice(j,j+cols);
  const labels=row.map(p=>wrap(p.label||'未命名面板',29)),qs=row.map(p=>wrap(p.question,37));
  const imageY=18+Math.max(...labels.map(v=>v.length))*23;
  const height=imageY+159+Math.max(...qs.map(v=>v.length))*20;
  row.forEach((p,i)=>{
   const chart=panelSketch(p.kind,d.design).replace('<svg ','<svg x="35" y="'+imageY+'" width="247" height="142" ');
   body+=`<g transform="translate(${27+i*330},${y})"><rect width="317" height="${height}" rx="9" fill="white" stroke="#d8e2e1"/>
    <title>${xml(p.note)}</title><text x="14" y="28" font-weight="700" font-size="19" fill="#08746b">${figureLetter(j+i)}</text>
    ${lines(labels[i],42,28,16,'#182937',600)}${chart}${lines(qs[i],16,imageY+161,13,'#405560')}</g>`
  });
  y+=height+13;
 }
 if(d.caption){
  const captions=wrap(d.caption,(w-64)/8);
  body+=lines(captions,27,y+14,14,'#22383d');y+=captions.length*21+6
 }
 body+=lines(['排版示意 · 非实验数据'],27,y+18,13,'#637781');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${y+38}" viewBox="0 0 ${w} ${y+38}" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif"><rect width="100%" height="100%" fill="white"/>${body}</svg>`
}
function saveStudioFile(d,ext){
 const isSvg=ext==='svg',a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([isSvg?studioSVG(d):figureMarkdown(d)],{type:isSvg?'image/svg+xml;charset=utf-8':'text/markdown;charset=utf-8'}));
 a.download=(d.title||'我的组图').replace(/[\\/:*?"<>|]/g,'-')+'.'+ext;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
