import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=['gallery-search','gallery-filters'].map(name=>read('src/js/'+name+'.js')).join('\n');
const {createGallerySearch,galleryFacets,syncFilterOrder,splitFilterTags}=runInNewContext(
  source+';({createGallerySearch,galleryFacets,syncFilterOrder,splitFilterTags})');
const papers=[
  {id:'a',family:'Cell',journal:'Cell',year:2024,topic:'定位',tags:['热图'],steps:[],doi:'10.1234/example.04'},
  {id:'b',family:'Cell',journal:'Cancer Cell',year:2025,topic:'定位',tags:['火山图'],steps:[]},
  {id:'c',family:'Nature',journal:'Nature',year:2025,topic:'分区',tags:['热图'],steps:[]}
];
const demo={id:'d',demo:true,topic:'分区',tags:['热图'],steps:[]};

test('both pages load one search, filter controller and renderer before the gallery starts',()=>{
  for(const [page,entry] of [['bulk','gallery'],['spatial','spatial']]){
    const html=read(page+'.html');
    const scripts=Array.from(html.matchAll(/<script defer src="src\/js\/([\w-]+)\.js/g),m=>m[1]);
    for(const name of ['study-filters','gallery-search','gallery-filters','gallery-core']){
      assert.equal(scripts.filter(s=>s===name).length,1);
      assert.ok(scripts.indexOf(name)<scripts.indexOf(entry));
    }
    assert.doesNotMatch(read('src/js/'+entry+'.js'),/function (render|clearFilters|activeFilters|syncFilterOrder)\(/);
  }
});

test('topics and study rows show ten distinct tags before overflow, respecting collection and priority',()=>{
  const tags=Array.from({length:12},(_,i)=>'标签'+(i+1));
  for(const size of [0,8,10,11,12]){
    const list=tags.slice(0,size);
    const {visible,more}=splitFilterTags([...list,...list]);
    assert.deepEqual([...visible],list.slice(0,10));
    assert.deepEqual([...more],list.slice(10));
  }
  const priority=['其他集合',tags[11],tags[1]];
  const ordered=splitFilterTags(tags,priority);
  assert.deepEqual([...ordered.visible],[tags[11],tags[1],tags[0],...tags.slice(2,9)]);
  assert.deepEqual([...ordered.more],tags.slice(9,11));
});

test('keyword menus keep names without counts for single and multiple selections',()=>{
  const menu={
    classList:{toggle(){}},setAttribute(){},focus(){},
    replaceChildren(prompt){this.options=[prompt]},add(option){this.options.push(option)},
    remove(){this.parentElement=null}
  };
  const area={append(node){node.parentElement=this}};
  const createMore=runInNewContext(source+';createMoreTags',{
    Set,document:{createElement:()=>menu},render:()=>draw(),
    Option:class{constructor(text,value){this.textContent=text;this.value=value}}
  });
  const choose=value=>{menu.value=value;menu.onchange()};
  let active='常用';
  const topics=createMore('研究问题',v=>active=v);
  let draw=()=>topics(area,['甲','乙'],active);
  draw();choose('甲');choose('乙');
  assert.deepEqual(menu.options.map(o=>o.textContent),['更多研究问题','甲','乙']);
  assert.equal(active,'乙');
  assert.equal(menu.value,'乙');
  choose('');
  assert.equal(active,'');

  const selected=new Set(['常用']);
  const study=createMore('组织背景',v=>selected.has(v)?selected.delete(v):selected.add(v));
  draw=()=>study(area,['甲','乙'],selected);
  draw();choose('甲');
  assert.equal(menu.options[0].textContent,'甲');
  choose('乙');
  assert.deepEqual([...selected],['常用','甲','乙']);
  assert.equal(menu.options[0].textContent,'已选多项');
  choose('乙');
  assert.deepEqual([...selected],['常用','甲']);
  assert.equal(menu.options[1].textContent,'✓ 甲');
  assert.equal(menu.value,'');
  selected.clear();draw();
  assert.equal(menu.options[0].textContent,'更多组织背景');
  study(area,[],selected);
  assert.equal(menu.parentElement,null);
});

test('shared renderer keeps 全部 plain and counts only named series and years, including zero',()=>{
  const nodes={};
  const $=id=>nodes[id]??={
    value:'',classList:{toggle(){}},removeAttribute(){},setAttribute(){},addEventListener(){},
    replaceChildren(option){this.selectedOptions=[option];this.labels=[];this.buttons=[]},
    append(button){this.buttons.push(button.innerHTML)},
    add(option){this.labels.push(option.textContent)}
  };
  const document={
    getElementById:$,documentElement:$('html'),createElement:()=>({setAttribute(){}}),
    querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}
  };
  const create=runInNewContext(source+'\n'+read('src/js/gallery-core.js')+';createGalleryFilters',{
    document,window:{addEventListener(){}},addEventListener(){},ResizeObserver:class{observe(){}},
    Option:class{constructor(text){this.textContent=text}},
    createStudyFilters:()=>({matches:()=>true,active:()=>[],update:rows=>rows,clear(){}})
  });
  const rows=[{...papers[0],tags:['热图','3D 重建']}];
  create({collection:()=>rows,types:['热图'],search:{fields:()=>[]},sorters:{},companion:()=>false}).update();
  for(const row of ['journals','years','topics','types'])assert.equal($(row).buttons[0],'全部');
  assert.match($('journals').buttons[1],/Cell.*<b>1<\/b>/);
  assert.match($('journals').buttons[2],/Nature.*<b>0<\/b>/);
  assert.equal($('years').buttons[1],'2024<b>1</b>');
  assert.equal($('topics').buttons[1],'定位');
  assert.equal($('types').buttons[1],'热图');
  assert.deepEqual($('otherType').labels,['3D 重建']);
});

test('aliases, whitespace, AND queries, case and DOI links share one search index',()=>{
  const search=createGallerySearch({fields:it=>[it.id==='c'?'Visium HD':'']});
  for(const q of ['热图',' 热力图 ','HEATMAP'])assert.deepEqual(papers.filter(search(q)),[papers[0],papers[2]]);
  assert.deepEqual(papers.filter(search('  heatmap  visium HD  ')),[papers[2]]);
  assert.deepEqual(papers.filter(search('https://doi.org/10.1234/EXAMPLE.04')),[papers[0]]);
  assert.deepEqual(papers.filter(search('   ')),papers);
  assert.deepEqual(papers.filter(search('volcano-plot')),[papers[1]]);
  assert.deepEqual(papers.filter(search('constructor')),[]);
});

test('topic totals only follow study filters while family and year constrain each other',()=>{
  for(const year of [2025,'2025']){
    const rows=papers.map(it=>({...it,year:typeof year==='string'?String(it.year):it.year}));
    const facets=galleryFacets(rows,{family:'Cell',year},()=>true);
    assert.equal(facets.topicCount(''),3);
    assert.equal(facets.topicCount('定位'),2);
    assert.equal(facets.familyCount(''),2);
    assert.equal(facets.familyCount('Nature'),1);
    assert.equal(facets.yearCount(''),2);
    assert.equal(facets.yearCount(year),1);
    assert.equal(facets.mainCount,1);
    assert.equal(facets.journalCount('Cancer Cell'),1);
    assert.deepEqual(rows.filter(facets.matches),[rows[1]]);
    const subset=galleryFacets(rows,{journal:'main'},it=>it.id!=='c');
    assert.equal(subset.topicCount(''),2);
    assert.equal(subset.yearCount(''),1);
  }
});

test('teaching examples have topics but no publication totals',()=>{
  const facets=galleryFacets([demo],{},()=>true);
  assert.equal(facets.enabled,false);
  assert.equal(facets.familyCount(''),0);
  assert.equal(facets.yearCount(''),0);
  assert.equal(facets.topicCount(''),1);
  assert.equal(facets.years.length,0);
});

test('a changed query becomes newest, removed study tags cannot reappear on undo',()=>{
  const order=new Map(),query={key:'query',label:'a'},study={key:'unit',label:'spots'},year={key:'year',label:2025};
  syncFilterOrder(order,[query]);
  syncFilterOrder(order,[query,study]);
  assert.equal(syncFilterOrder(order,[year,query,study]).at(-1),year);
  const edited={...query,label:'b'};
  assert.equal(syncFilterOrder(order,[year,edited,study]).at(-1),edited);
  syncFilterOrder(order,[year,edited]);
  assert.deepEqual([...order.keys()],['year','query']);
});

test('empty results explain the last condition and undo restores focus, including empty favorites',()=>{
  // Only the elements used by the controller. Real chips and study counts have their own tests.
  const nodes={},saved=new Set();
  let focused,filters,results;
  const $=id=>nodes[id]??={
    value:'',classList:{toggle(){}},querySelector:$,focus(){focused=id},
    removeAttribute(key){delete this[key]},replaceChildren(opt){this.selectedOptions=[opt]},add(){}
  };
  const context={
    $,saved,onlySaved:false,document:{querySelector:()=>null},chips(){},
    Option:class{constructor(text){this.textContent=text}},
    createStudyFilters:()=>({matches:()=>true,active:()=>[],update:rows=>rows,clear(){}}),
    render:()=>results=filters.update(),clearFilters:()=>filters.reset()
  };
  const create=runInNewContext(source+';createGalleryFilters',context);
  filters=create({title:'组图',unit:'张',collection:()=>papers,search:{fields:()=>[]},sorters:{},companion:()=>false});
  $('search').value='   ';context.render();
  assert.equal($('clear').hidden,true);
  $('journal').value='Cell';$('journal').onchange();
  $('search').value='  不存在  ';$('search').oninput();
  assert.equal($('empty').hidden,false);
  assert.equal($('p').textContent,'当前条件　Cell · “不存在”');
  assert.equal($('undoFilter').title,'移除“不存在”');
  $('undoFilter').onclick();
  assert.equal(focused,'status');
  assert.equal($('journal').value,'Cell');
  assert.deepEqual(results,[papers[0]]);
  context.clearFilters();context.onlySaved=true;context.render();
  assert.equal($('h2').textContent,'还没有收藏的组图');
  assert.equal($('undoFilter').hidden,true);
  assert.match($('p').textContent,/星标/);
  $('search').value='missing';$('search').oninput();
  assert.equal($('undoFilter').hidden,false);
  $('undoFilter').onclick();
  assert.equal($('undoFilter').hidden,true);
  assert.equal(focused,'status');
});
