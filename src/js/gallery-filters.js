'use strict';

// Publication rows constrain each other. The topic row only follows study filters.
// Counts describe the collection, even when viewing just the saved results.
function galleryFacets(collection,criteria,studyMatches){
  const {family,journal,year,topic,type}=criteria;
  const main=it=>it.family===it.journal;
  const inFamily=it=>!family||it.family===family;
  const inJournal=it=>inFamily(it)&&(!journal||(journal==='main'?main(it):it.journal===journal));
  const inYear=it=>!year||it.year===year;
  const papers=collection.filter(it=>!it.demo);
  const choices=papers.filter(inFamily);
  const study=collection.filter(studyMatches);
  const published=study.filter(it=>!it.demo);
  const byYear=published.filter(inYear),byJournal=published.filter(inJournal);
  const count=(rows,key)=>value=>value?rows.filter(it=>it[key]===value).length:rows.length;
  return {
    enabled:papers.length>0,
    years:[...new Set(papers.map(it=>it.year))].sort((a,b)=>b-a),
    journals:[...new Set(choices.map(it=>it.journal))].sort(),
    mainCount:choices.filter(main).length,
    journalCount:count(choices,'journal'),familyCount:count(byYear,'family'),
    yearCount:count(byJournal,'year'),topicCount:count(study,'topic'),
    matches:it=>inJournal(it)&&inYear(it)&&(!topic||topic===it.topic)&&(!type||it.tags.includes(type))
  };
}

// Keep the order of user actions across single-choice rows, study chips and typing.
function syncFilterOrder(order,terms){
  const live=new Map(terms.map(t=>[t.key,t]));
  for(const [key,term] of order)if(live.get(key)?.label!==term.label)order.delete(key);
  for(const term of terms)order.set(term.key,term);
  return [...order.values()];
}

// Both galleries add 全部 separately. Only split the ordered tags for the current collection.
const FILTER_TAG_LIMIT=10;
function splitFilterTags(values,order=[]){
  const available=new Set(values);
  const tags=[...new Set([...order.filter(v=>available.has(v)),...available])];
  return {visible:tags.slice(0,FILTER_TAG_LIMIT),more:tags.slice(FILTER_TAG_LIMIT)};
}

// A topic replaces the previous one. Study menus toggle one value at a time in the row's Set.
function createMoreTags(label,choose){
  let menu;
  return function updateMenu(area,values,active){
    if(!values.length){
      menu?.remove();
      return;
    }
    if(!menu){
      menu=document.createElement('select');
      menu.className='facet-more';
      menu.setAttribute('aria-label','更多'+label);
      menu.onchange=()=>{
        choose(menu.value);
        render();
        menu.focus({preventScroll:true});
      };
    }
    const multi=active instanceof Set;
    const selected=values.filter(v=>multi?active.has(v):v===active);
    const prompt=new Option('更多'+label,'');
    if(multi){
      // Reset to a summary so choosing a checked option again removes it.
      prompt.disabled=true;
      if(selected.length===1)prompt.textContent=selected[0];
      if(selected.length>1)prompt.textContent='已选多项';
    }
    menu.replaceChildren(prompt);
    for(const v of values)menu.add(new Option((multi&&active.has(v)?'✓ ':'')+v,v));
    menu.value=multi?'':selected[0]||'';
    menu.title=selected.length?selected.join('、'):'更多'+label;
    menu.classList.toggle('chosen',!!selected.length);
    if(menu.parentElement!==area)area.append(menu);
  };
}

function createGalleryFilters(config){
  const study=createStudyFilters();
  const search=createGallerySearch(config.search);
  const criteria={family:'',journal:'',year:'',topic:'',type:''};
  const chooseTopic=value=>criteria.topic=value;
  const moreTopics=createMoreTags('研究问题',chooseTopic);
  const order=new Map();
  const query=$('search'),edition=$('journal'),extraType=$('otherType'),sort=$('sort');
  const empty=$('empty'),undo=$('undoFilter'),status=$('status');
  const publicationNote=document.querySelector('.publication-note');
  let previousCollection,topics,types;

  function activeTerms(q){
    const {family,journal,year,topic,type}=criteria;
    const terms=[];
    if(onlySaved)terms.push({key:'saved',label:'收藏夹',remove:()=>onlySaved=false});
    const labels={family:family&&family+' 系列',journal:journal==='main'?'仅正刊':journal,year,topic,type};
    for(const [key,label] of Object.entries(labels)){
      if(label)terms.push({key,label,remove:()=>criteria[key]=''});
    }
    if(q)terms.push({key:'query',label:'“'+q+'”',remove:()=>query.value=''});
    return syncFilterOrder(order,terms.concat(study.active()));
  }

  function controls(collection,facets){
    const {enabled,years,journals,mainCount}=facets;
    const {family,journal,year,topic,type}=criteria;
    chips('journals',['','Cell','Nature','Science'],family,
      enabled?v=>{criteria.family=v;criteria.journal=''}:null,facets.familyCount,true);
    chips('years',['',...years],year,enabled?v=>criteria.year=v:null,facets.yearCount);
    edition.disabled=!enabled;
    edition.replaceChildren(new Option(enabled?'全部期刊 · '+journals.length+' 本':'教学示例 · 无期刊',''));
    if(enabled){
      edition.add(new Option('仅正刊 · '+mainCount+' 篇','main'));
      for(const name of journals)edition.add(new Option(name+' · '+facets.journalCount(name),name));
    }
    edition.value=journal;
    edition.title=edition.selectedOptions[0].textContent;
    if(publicationNote)publicationNote.hidden=enabled;

    // Tags are fixed for a collection. Do not rebuild the whole menu on every keystroke.
    if(collection!==previousCollection){
      previousCollection=collection;
      topics=splitFilterTags(collection.map(it=>it.topic),config.topics);
      const tags=[...new Set(collection.flatMap(it=>it.tags))];
      types=config.types||tags.slice(0,11);
      const rest=tags.filter(t=>!types.includes(t)).sort((a,b)=>a.localeCompare(b,'zh-CN'));
      extraType.replaceChildren(new Option('更多图型',''));
      for(const t of rest)extraType.add(new Option(t,t));
      extraType.hidden=!rest.length;
    }
    chips('topics',['',...topics.visible],topic,chooseTopic);
    moreTopics($('topics'),topics.more,topic);
    chips('types',['',...types],type,v=>criteria.type=v);
    extraType.value=types.includes(type)?'':type;
    extraType.classList.toggle('chosen',!!extraType.value);
  }

  function report(collection,results,terms,hasExtra){
    const description=terms.map(t=>t.key==='topic'?'研究问题「'+t.label+'」':t.label).join(' · ');
    const demo=collection[0]?.demo;
    const label=onlySaved?(demo?'收藏夹 · 模拟示例':'收藏夹'):(demo?'教学示例 · 模拟数据':config.title);
    status.innerHTML=label+'　<b>'+results.length+'</b> / '+collection.length+' '+config.unit;
    if(description)status.title=description;else status.removeAttribute('title');
    $('clear').hidden=!terms.length;
    empty.hidden=!!results.length||hasExtra;
    if(empty.hidden)return;
    const noFavorites=onlySaved&&!collection.some(it=>saved.has(it.id));
    empty.querySelector('h2').textContent=noFavorites
      ?(saved.size?'这类组图还没有收藏':'还没有收藏的组图'):'暂无匹配组图';
    empty.querySelector('p').textContent=noFavorites&&terms.length===1
      ?'点击卡片右上角的星标，把组图放进收藏夹。':'当前条件　'+description;
    undo.hidden=!terms.length||(noFavorites&&terms.length===1);
    undo.title=undo.hidden?'':'移除'+terms.at(-1).label;
  }

  function update(){
    const collection=config.collection();
    const q=query.value.trim(),matches=search(q),terms=activeTerms(q);
    const facets=galleryFacets(collection,criteria,study.matches);
    controls(collection,facets);
    const base=collection.filter(it=>(!onlySaved||saved.has(it.id))&&facets.matches(it)&&matches(it));
    const results=study.update(base,collection);
    const compare=config.sorters[sort.value];
    if(compare)results.sort(compare);
    // A Bulk companion is a searchable result. The spatial mode switch never is.
    const hasExtra=config.companion(terms,matches);
    report(collection,results,terms,hasExtra);
    return results;
  }
  function reset(id){
    for(const key in criteria)criteria[key]='';
    study.clear();order.clear();
    query.value='';sort.value='curated';
    config.resetScope?.(id);
  }
  query.oninput=sort.onchange=render;
  edition.onchange=()=>{criteria.journal=edition.value;render()};
  extraType.onchange=()=>{criteria.type=extraType.value;render()};
  $('clearAll').onclick=$('clear').onclick=()=>clearFilters();
  undo.onclick=()=>{
    [...order.values()].at(-1)?.remove();
    render();
    (empty.hidden||undo.hidden?status:undo).focus({preventScroll:true});
  };
  return {update,reset};
}
