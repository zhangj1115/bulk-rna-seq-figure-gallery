'use strict';
// One species and background per figure. Both primary and secondary designs are searchable.
const STUDY_FACETS = typeof spatialFacets==="undefined" ? {
  species: ['人源','小鼠','其他物种','跨物种比较'],
  background: ['肿瘤','免疫与炎症','神经系统','代谢与心血管','其他疾病','非疾病'],
  design: ['独立两组','配对比较','条件对照','多组比较','多因素','时间序列','表型关联','干预与恢复','独立队列复核','跨数据对照']
} : spatialFacets;
const STUDY_LABELS = typeof spatialLabels==='undefined' ? {species:'物种',background:'疾病背景',design:'实验设计'} : spatialLabels;
const studyKeys = Object.keys(STUDY_FACETS);
function studyValues(study,key){
  if(key==='design')return [study.design,...study.also];
  // A spatial figure can use multiple technologies. Count it once per distinct platform.
  const value=study[key];
  return Array.isArray(value)?[...new Set(value)]:[value];
}
const studySelection = () => Object.fromEntries(studyKeys.map(key=>[key,new Set()]));
function matchesStudy(study,selection,except){
  return studyKeys.every(key=>key===except || !selection[key].size ||
    studyValues(study,key).some(value=>selection[key].has(value)));
}
// Each row counts matching figures after applying every other row and the original filters.
function studyCounts(base,selection,key){
  const counts=new Map(['',...STUDY_FACETS[key]].map(value=>[value,0]));
  for(const {study} of base){
    if(!matchesStudy(study,selection,key))continue;
    for(const value of ['',...studyValues(study,key)])counts.set(value,(counts.get(value)??0)+1);
  }
  return counts;
}
function studySearchText(study){
  if(!study)return '';
  const aliases={'人源':'人类 human','小鼠':'小鼠 mouse mice murine','跨物种比较':'跨物种 cross-species'};
  return [study.species,aliases[study.species],study.material,study.background,study.condition,
          study.design,...study.also,study.contrast].join(' ');
}
function studyDetail(study){
  if(!study)return '';
  const {species,background,design,also,condition,material,contrast}=study;
  const tags=[species,background,design].map(t=>'<span>'+safe(t)+'</span>').join('');
  const secondary=also.length?'<small>另含 '+safe(also.join('、'))+'</small>':'';
  return '<div class="study-detail"><div class="study-tags">'+tags+secondary+'</div>'+
    '<p><b>'+safe(condition)+'</b> · '+safe(material)+'</p><p>'+safe(contrast)+'</p></div>';
}

function createStudyFilters(){
  const selection=studySelection();
  const toggle=$('studyToggle'), panel=$('studyPanel'), selected=$('studySelected');
  const updateRows={};
  const hints={
    '人源':'包括人源细胞、类器官及按人源表达分析的异种移植瘤',
    '跨物种比较':'直接对照多个物种的 bulk 表达数据',
    '非疾病':'发育、衰老、正常生理和基础应答等',
    '独立两组':'有独立来源或生物学重复依据的两个样本组',
    '配对比较':'同一个体或样本单位的前后、左右或多部位比较，含部分配对',
    '条件对照':'比较两种处理或状态，不预设样本独立或成对',
    '时间序列':'含前后两个时点及多时点比较，是否配对单独标注',
    '独立队列复核':'另一个队列检验相同结局或预先选出的特征',
    '跨数据对照':'在不同数据类型、组织或模型之间核对证据'
  };
  toggle.onclick=()=>{
    panel.hidden=!panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
  };
  $('studyResults').onclick=()=>{
    if(!panel.hidden)toggle.click();
    $('status').focus({preventScroll:true});
    $('studyBar').scrollIntoView({block:'start'});
  };
  for(const key of studyKeys){
    const row=document.createElement('div');
    row.className='facet';
    row.setAttribute('role','group');
    row.setAttribute('aria-labelledby',key+'Label');
    row.innerHTML='<span id="'+key+'Label">'+STUDY_LABELS[key]+'</span><div class="chips" id="study-'+key+'"></div>';
    panel.append(row);
    const area=row.lastChild,set=selection[key];
    const choose=value=>{
      if(!value)set.clear();
      else if(set.has(value))set.delete(value);
      else set.add(value);
    };
    const updateMenu=createMoreTags(STUDY_LABELS[key],choose);
    function chip(value){
      const b=document.createElement('button');
      b.type='button';
      b.className='chip';
      b.dataset.value=value;
      b.textContent=value||'全部';
      if(hints[value])b.title=hints[value];
      b.onclick=()=>{choose(value);render()};
      return b;
    }
    let previousCollection,buttons,more;
    updateRows[key]=(base,collection)=>{
      if(collection!==previousCollection){
        // Split after excluding other collections. A zero count never moves a tag.
        const values=collection.flatMap(it=>studyValues(it.study,key));
        const tags=splitFilterTags(values,STUDY_FACETS[key]);
        buttons=['',...tags.visible].map(chip);
        more=tags.more;
        area.replaceChildren(...buttons);
        previousCollection=collection;
      }
      const counts=studyCounts(base,selection,key);
      for(const b of buttons){
        const value=b.dataset.value;
        pressed(b,value?set.has(value):!set.size);
        b.classList.toggle('no-matches',!counts.get(value));
      }
      updateMenu(area,more,set);
    };
  }
  function active(){
    return studyKeys.flatMap(key=>Array.from(selection[key],value=>({
      key:key+'-'+value, label:value, remove:()=>selection[key].delete(value)
    })));
  }
  function update(base,collection){
    for(const key of studyKeys)updateRows[key](base,collection);
    const terms=active();
    selected.hidden=!terms.length;
    selected.replaceChildren();
    terms.forEach(({label,remove},index)=>{
      const b=document.createElement('button');
      b.type='button';
      b.setAttribute('aria-label','移除'+label);
      b.append(label);
      b.insertAdjacentHTML('beforeend',icon('x'));
      b.onclick=()=>{
        remove();
        render();
        const fallback=$('facets').hidden?$('collapse'):toggle;
        (selected.children[index]||selected.lastChild||fallback).focus({preventScroll:true});
      };
      selected.append(b);
    });
    const matches=base.filter(x=>matchesStudy(x.study,selection));
    $('studyResults').firstChild.textContent=matches.length?'查看 '+matches.length+' 张':'暂无匹配';
    return matches;
  }
  return {active,update,matches:x=>matchesStudy(x.study,selection),clear:()=>studyKeys.forEach(key=>selection[key].clear())};
}
