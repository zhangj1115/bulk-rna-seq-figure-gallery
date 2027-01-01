// Two views share the same editable panel records. No samples leave the browser.
const studioMode=()=>mode==='design'||mode==='studio';
const figureState={review:'main',placement:{},preset:0,design:'two',goal:'',evidence:[],expanded:false,selected:0,active:0,docs:[],history:[],stored:true};
const figureStorageKey='workbench.v1';
const figureId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const currentDoc=()=>figureState.docs[figureState.active];
const studioButton=(key,text,symbol='',cls='',disabled=false)=>`<button class="btn ${cls}" data-fn="${key}" ${disabled?'disabled':''}>${symbol?icon(symbol):''}${text}</button>`;
const studioOption=(id,label,current)=>`<option value="${id}" ${String(current)===String(id)?'selected':''}>${safe(label)}</option>`;
const tinyBtn=(key,title,symbol,disabled=false)=>`<button class="ico" data-fn="${key}" aria-label="${title}" title="${title}" ${disabled?'disabled':''}>${icon(symbol)}</button>`;
function applyPreset(i){
 const [,design,,data]=FIGURE_PRESETS[i];
 Object.assign(figureState,{preset:i,review:'main',placement:{},design,goal:'',evidence:data.split(' '),expanded:false});
}
// A gallery may supply its own design exercise and use the same editing tools.
let studioAdapter=null;
function startStudio(adapter=null){
 studioAdapter=adapter;
 const preview=document.querySelector('.preview-note');
 if(preview){
  $('versionTag').textContent=preview.querySelector('h3').firstChild.textContent+' 预览';
  $('versionDialog').querySelector('.release:not(.preview-note) small').textContent='已发布'
 }
 if(!adapter)applyPreset(0);
 restoreFigures();
 window.addEventListener('storage',e=>{
  if(e.key!==galleryKey(figureStorageKey)||!figureState.stored)return;
  if(!restoreFigures())return;
  if(mode==='studio'){
   if($('studioDialog').open)$('studioDialog').close();
   if(detail.open)detail.close();
   renderStudio();toast('已同步另一个标签页中的方案')
  }
 });
 if(adapter)adapter.setup();else setupDesignFilters();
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
 if(studioAdapter&&mode==='design')return studioAdapter.design();
 $('studioPage').classList.toggle('design-page',mode==='design');
 $('studioPage').innerHTML=mode==='design'?'<div id="proposal"></div><aside id="proposalRefs" aria-label="参考组图"></aside>':workbenchView();
 if(mode==='design')paintRecommendation();
}
function studioReferences(){
 if(studioAdapter)return studioAdapter.cases();
 const id=mode==='design'?recommendFigure(figureState).plan.id:currentDoc()?.plan;
 return (PLAN_CASES[id]||[]).slice(0,3);
}
function studioCases(){
 if(studioAdapter)return studioAdapter.references(currentDoc());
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
   <select id="figureGoal" aria-label="研究目标"></select>
   <button class="st-link brief-open" data-fn="brief">${icon('compass')}一句话填入</button></div></div>`;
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
function proposalList(result){
 const {panels,supplements,reserved,checks,extras,gaps}=result;
 const view=figureState.review;
 const tabs=[['main','主图',panels.length],['supplement','补图建议',supplements.length+reserved.length],['check','证据检查',gaps.length]];
 const controls=`<div class="proposal-tools"><div role="group" aria-label="查看组图建议" class="review-switch">${tabs.map(([key,label,n])=>`<button data-review="${key}" aria-pressed="${view===key}">${label} <b>${key==='check'&&!n?icon('check'):n}</b></button>`).join('')}</div>
  ${Object.keys(figureState.placement).length?studioButton('resetPlacement','恢复推荐','undo','st-link'):''}</div>`;
 if(view==='main')return controls+studioGrid(panels)+'<div id="previewNote" aria-live="polite" hidden></div>';
 if(view==='check')return controls+`<div class="review-body">
  <h4>这张主图能回答研究问题吗？</h4>
  ${checks.map(c=>`<div class="review-item ${c.ok?'':'needs'}"><b>${icon(c.ok?'check':'info')}${c.ok?'已选':'待补'}</b>
    <div><strong>${safe(c.label)}</strong><p>${safe(c.ok?'主图 '+panels.map((p,i)=>p.inputs.some(k=>c.keys.includes(k))?figureLetter(i)+' · '+p.label:'').filter(Boolean).join('、'):c.text)}</p>
    ${c.restore?.length?`<div class="st-actions check-restore">${c.restore.map(i=>`<button class="st-link" data-restore="${i}">${icon('plus')}放回${safe(supplements[i].label)}</button>`).join('')}</div>`:''}</div></div>`).join('')}
  ${extras.length?`<details class="omissions"><summary>完整模板还用到哪些结果？</summary>${extras.map(t=>`<p>${safe(t)}</p>`).join('')}</details>`:''}
  <p class="st-tip">只核对已选结果与主图的对应关系。效应方向、统计检验和数据质量仍需你确认。</p></div>`;
 return controls+`<div class="review-body">
  ${supplements.length?'<h4>可放在补图的面板</h4>':''}
  ${supplements.map((p,i)=>`<div class="review-item"><span class="review-thumb">${panelSketch(p.kind,figureState.design)}</span>
   <div><strong>${safe(p.label)}</strong><p>${safe(p.reason)}</p></div>
   <button class="btn" data-restore="${i}">${icon('plus')}放回主图</button></div>`).join('')}
  ${reserved.length?'<h4>其他已选结果</h4>':''}
  ${reserved.map(p=>`<div class="review-item reserved"><strong>${safe(p.label)}</strong><p>${safe(p.reason)}</p></div>`).join('')}
  ${!supplements.length&&!reserved.length?'<p class="st-tip">暂时没有额外结果。回到主图，点击任意面板可查看移到补图的影响。</p>':''}
  </div>`;
}
function paintRecommendation(){
 const state=figureState,result=recommendFigure(state);
 const {plan,panels,reason,gaps,trim,mismatch,caption,supplements}=result;
 syncDesignFilters(plan);
 const task=FIGURE_GOALS[state.goal]||plan.name;
 const question=result.question;
 const info=gaps.length?gaps[0]+(gaps.length>1?' 另有 '+(gaps.length-1)+' 项待核对。':''):'';
 const moved=supplements.filter(p=>state.placement[p.key]==='supplement');
 const reduced=moved.length?moved.map(p=>p.label).join('、')+'已移到补图。'+moved.at(-1).loss:
  supplements.length?supplements[0].label+'　'+supplements[0].reason:trim;
 $('proposal').innerHTML=`<div class="status"><h2>推荐方案</h2><span>已选 <b>${state.evidence.length}</b> 项结果</span><span class="guide">点击面板，查看保留或移出的理由</span></div>
 <article class="st-card proposal-card">
  <div class="proposal-head">
   <div><div class="st-overline">${icon('plan')}${safe(task)}</div>
    <h3>${safe(question)}</h3></div>
   ${studioButton('use','带入工作台 '+icon('right'),'','primary use-plan')}
  </div>
  <div class="claim-box" aria-live="polite">
   <div class="claim-line"><b>图题草稿</b><span id="captionDraft">${safe(caption)}</span>${tinyBtn('copyCaption','复制图题','copy')}</div>
   ${info?`<div class="claim-line caution"><b>证据缺口</b><span>${safe(info)}</span><button data-review="check" class="st-link" aria-label="查看证据缺口">${icon('right')}</button></div>`:''}
  </div>
  ${proposalList(result)}
  <div class="st-line proposal-caption"><button class="st-link" data-fn="recipe">${icon('plan')} 查看完整模板 ${icon('right')}</button><span>排版示意 · 不含实验数据</span></div>
  <div class="why-lines"><div><b>为什么这样排</b><span>${safe(reason)}</span></div>
  <div><b>如何精简</b><span>${safe(mismatch?'仅展示现有组别，说明参照和比较方向。':reduced)}</span></div>
  <div><b>结论边界</b><span>${safe(plan.limit)}</span></div></div>
 </article>`;
 const refs=$('proposalRefs');
 if(refs.dataset.plan!==plan.id){
  refs.dataset.plan=plan.id;
  refs.innerHTML=designReferences();
 }
}
function reviewView(view){
 figureState.review=view;
 paintRecommendation();
 const target=document.querySelector('.review-switch [data-review="'+view+'"]');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'nearest'});
}
function changeInputs(){
 figureState.placement={};
 figureState.review='main';
 figureState.preset=-1;
 paintRecommendation();
}
function previewDecision(button){
 const note=$('previewNote'),open=button.getAttribute('aria-expanded')!=='true';
 for(const b of $('proposal').querySelectorAll('[data-preview-panel]'))b.setAttribute('aria-expanded',open&&b===button);
 note.hidden=true;
 if(!open)return;
 const index=+button.dataset.previewPanel,panels=recommendFigure(figureState).panels,p=panels[index];
 note.innerHTML=`<div class="note-top"><strong>${figureLetter(index)} · ${safe(p.label)}</strong><span>依据　${safe(p.basis)}</span>
  ${panels.length>1?`<button class="btn" data-move="${index}">${icon('swap')}移到补图</button>`:''}</div>
  <p><b>如何读图</b>${safe(p.note)}</p><p><b>移出后</b>${safe(p.loss)}</p>`;
 const tiles=[...$('proposal').querySelectorAll('[data-preview-panel]')];
 const last=tiles.filter(t=>t.offsetTop===button.offsetTop).at(-1);
 last.after(note);note.hidden=false;
 note.scrollIntoView({block:'nearest'});
}
function proposalNotes(d){
 if(!d.suggestions?.length)return '';
 return `<details class="omissions imported-notes"><summary>补图与备选结果 · ${d.suggestions.length} 项</summary>${d.suggestions.map(p=>`<p><b>${safe(p.label)}</b>　${safe(p.reason)}</p>`).join('')}</details>`;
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
 const {plan,panels,limit,gaps,mismatch,caption,supplements,reserved,question}=recommendFigure(figureState);
 const suggestions=[...supplements,...reserved].map(({label,reason})=>({label,reason}));
 createFigureDoc({design,title:mismatch?'已有比较 · '+plan.name:plan.name,question,plan:plan.id,panels,limit,gaps,caption,suggestions,autoCaption:caption,goal:figureState.goal,mismatch,
  context:FIGURE_DESIGNS[design][0]+' · '+(FIGURE_GOALS[figureState.goal]||plan.name)+' · '+(evidence.map(x=>FIGURE_EVIDENCE[x]).join('、')||'未选择结果')});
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
  <div id="docRoute">${docRoute(d)}</div>${proposalNotes(d)}
 </div>
 <div class="st-card export-line"><strong>导出方案</strong><div class="st-actions">${exportBtn('clipboard','复制提纲','copy')}${exportBtn('md','Markdown 提纲','download')}${exportBtn('svg','SVG 草图','download')}</div></div>
 </div>
 <aside class="st-card inspector">
 ${p?panelInspector(p,state.selected,d.panels.length):'<h3>面板编辑</h3><p class="st-tip">添加一个面板后，就能在这里填写它的科研任务。</p>'}
 <label>整图图题草稿<textarea rows="2" data-field="caption" maxlength="500" placeholder="用一句话描述证据能支持的结论">${safe(d.caption||'')}</textarea></label>
 ${d.recheck?`<div class="evidence-gap"><b>重新核对</b>${safe(d.recheck)}</div>`:''}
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
 ${p.loss?`<p class="st-tip"><b>移出后　</b>${safe(p.loss)}</p>`:''}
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
  figureState.goal=value;changeInputs()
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
 const removed=d.panels[index];
 d.panels.splice(index,deleteCount,...insert);
 if(deleteCount&&removed?.inputs&&d.plan){
  // An edited title belongs to the reader. Only refresh an untouched draft.
  const kept=d.panels.filter(p=>Array.isArray(p.inputs));
  const draft=kept.length?draftCaption(d.plan,d.design,d.goal,kept,d.mismatch):'';
  if(d.caption===d.autoCaption)d.caption=draft;
  d.autoCaption=draft;
  d.recheck='已移出「'+removed.label+'」。'+removed.loss+' 请核对当前图题。';
 }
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
const briefExamples=[
 '两组比较，有 PCA、差异分析表、热图和 GSEA，没有 qPCR，想解释通路变化。',
 '正常组、疾病组和干预组，已有多组效应表、表达热图和表型定量，想判断是否恢复。',
 '两组比较，有火山图、逐样本表达和 qPCR，想筛选候选基因。'
];
function showBrief(){
 studioModal('用一句话描述实验',`<div class="study-brief">
  <p class="st-tip">先写分组和手里的结果，再写想回答的问题。只在本机按关键词匹配，应用前可以修改。</p>
  <textarea id="briefText" rows="3" maxlength="500" aria-label="实验描述" placeholder="${safe(briefExamples[0])}"></textarea>
  <div class="st-actions"><span>试试示例</span>${['两组比较','干预与恢复','候选筛选'].map((s,i)=>`<button class="chip" data-example="${i}">${s}</button>`).join('')}</div>
  <div class="brief-fields">
   <label>实验设计<select id="briefDesign">${studioOption('','请选择','')+Object.entries(FIGURE_DESIGNS).map(([k,[v]])=>studioOption(k,v)).join('')}</select></label>
   <label>研究目标<select id="briefGoal">${studioOption('','自动推荐','')+Object.entries(FIGURE_GOALS).map(([k,v])=>studioOption(k,v)).join('')}</select></label>
  </div>
  <div class="st-line"><b>核对已有结果</b><span id="briefCount" role="status"></span></div>
  <div class="chips evidence">${Object.entries(FIGURE_EVIDENCE).map(([k,v])=>`<button class="chip" data-brief="${k}" aria-pressed="false">${icon('check')}${v}</button>`).join('')}</div>
  <div class="st-actions confirm-actions">${studioButton('close','取消')}${studioButton('applyBrief','应用到推荐','check','primary',true)}</div>
 </div>`);
 const input=$('briefText');
 function refresh(){
  const count=document.querySelectorAll('[data-brief][aria-pressed=true]').length;
  $('briefCount').textContent='已选 '+count+' 项';
  $('studioDialog').querySelector('[data-fn="applyBrief"]').disabled=!$('briefDesign').value||!count;
 }
 input.oninput=()=>{
  const {design,goal,evidence}=parseFigureBrief(input.value);
  $('briefDesign').value=design;
  $('briefGoal').value=goal;
  document.querySelectorAll('[data-brief]').forEach(b=>pressed(b,evidence.includes(b.dataset.brief)));
  refresh();
 };
 $('briefDesign').onchange=refresh;
 for(const btn of document.querySelectorAll('[data-brief]'))btn.onclick=()=>{pressed(btn,btn.getAttribute('aria-pressed')!=='true');refresh()};
 for(const btn of document.querySelectorAll('[data-example]'))btn.onclick=()=>{input.value=briefExamples[+btn.dataset.example];input.oninput()};
 refresh();input.focus()
}
function useBrief(){
 figureState.design=$('briefDesign').value;
 figureState.goal=$('briefGoal').value;
 figureState.evidence=Array.from(document.querySelectorAll('[data-brief][aria-pressed=true]'),b=>b.dataset.brief);
 $('studioDialog').close();changeInputs();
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
  changeInputs();return
 }
 if('review' in data)return reviewView(data.review);
 if('move' in data||'restore' in data){
  const result=recommendFigure(state),move='move' in data;
  const panel=move?result.panels[+data.move]:result.supplements[+data.restore];
  state.placement[panel.key]=move?'supplement':'main';
  reviewView('main');
  toast(panel.label+(move?' 已移到补图':' 已放回主图'));
  return
 }
 if('previewPanel' in data)return previewDecision(button);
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
  case 'brief':showBrief();break;
  case 'applyBrief':useBrief();break;
  case 'copyCaption':copyText(recommendFigure(state).caption,'图题草稿');break;
  case 'resetPlacement':state.placement={};reviewView('main');break;
  case 'clearEvidence':state.evidence=[];changeInputs();break;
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
 const refs=studioAdapter?[]:(PLAN_CASES[d.plan]||[]).slice(0,3).map(([id,i])=>{
  const x=find(id);return '- '+x.author+' et al. · '+x.journal+' ('+x.year+') Fig. '+x.fig+' '+x.steps[i][0]+' · https://doi.org/'+x.doi
 });
 return ['# '+(d.title||'未命名方案'),d.question&&'研究问题　'+d.question,d.caption&&'图题草稿　'+d.caption,
  d.context&&'导入信息　'+d.context,'## 阅读顺序',d.panels.map((p,i)=>figureLetter(i)+' '+p.label).join(' → '),
  ...d.panels.flatMap((p,i)=>['### '+figureLetter(i)+' · '+(p.label||'未命名面板'),p.question,p.basis&&'依据　'+p.basis,p.note,p.loss&&'移出后　'+p.loss]),
  d.suggestions?.length&&'## 补图与备选结果',...(d.suggestions||[]).map(p=>'- '+p.label+'　'+p.reason),
  d.recheck&&'编辑提示　'+d.recheck,d.gaps?.length&&'## 导入时的证据缺口',...(d.gaps||[]),d.limit&&'## 原模板的结论边界',d.limit,
  refs.length&&'## 参考组图',refs.join('\n'),(studioAdapter?.name||'Bulk RNA-seq Figure Gallery')+' · 排版示意，未使用实验数据。'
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
