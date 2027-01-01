import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

import {runInNewContext} from 'node:vm';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {catalog,publicEdition} from './spatial-edition.mjs';
import {parseReleases} from './versions.mjs';

const bulkName='常规转录组（Bulk RNA-seq）';
const spatialName='空间转录组（Spatial Transcriptomics）';
const file=name=>new URL('../'+name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const load=(files,names)=>runInNewContext(files.map(read).join('\n')+';['+names+']');

// Reuse the generated panel sketches so the README and the template viewer agree.
function banner(sketch){
 const context={window:{},document:{querySelectorAll:()=>[]}};
 runInNewContext(read('src/js/figure-art.js'),context);
 const panels=['design','volcano','heat'].map(kind=>sketch(kind))
  .concat(['edges','adjacent','effect'].map(kind=>context.window.spatialSketch(kind)));
 const grid=panels.map((svg,i)=>{
  const chart=svg.replace('<svg ','<svg x="15" y="28" width="166" height="92" ');
  return `<g transform="translate(${576+i%3*211} ${27+Math.floor(i/3)*143})">
    <rect width="196" height="128" rx="12" fill="#fff" stroke="#cedeDB" stroke-width="1.5"/>
    <text x="13" y="24" font-size="18" font-weight="bold" fill="#213c41">${'ABCDEF'[i]}</text>
    <text x="34" y="22" font-size="${i===3?8.5:10.5}" fill="#08756a" font-weight="bold">${i===0?bulkName:i===3?spatialName:''}</text>
    ${chart}
  </g>`;
 }).join('\n');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 325" width="1240" height="325" font-family="Arial, Helvetica, sans-serif">
  <title>Omics Figure Gallery</title>
  <desc>Bulk RNA-seq and spatial transcriptomics. Both rows use simulated examples.</desc>
  <defs>
    <linearGradient id="paper"><stop stop-color="#faf9f4"/><stop offset="1" stop-color="#dff2ee"/></linearGradient>
    <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#89bcb3" opacity=".48"/></pattern>
  </defs>
  <rect width="1240" height="325" rx="20" fill="url(#paper)"/>
  <rect x="502" width="733" height="325" fill="url(#grid)"/>
  <g transform="translate(54 48)">
    <rect width="22" height="5" y="-8" rx="2" fill="#13887a"/>
    <rect x="26" width="10" height="5" y="-8" rx="2" fill="#dd795d"/>
    <text x="49" font-size="16" fill="#3d625d" font-weight="bold" letter-spacing="2.6">CELL · NATURE · SCIENCE</text>
    <g font-family="Georgia, 'Times New Roman', serif" font-size="72" font-weight="bold" letter-spacing="-2.1">
      <text x="-3" y="88" fill="#172c35">Omics</text>
      <text x="-3" y="162" fill="#08756a">Figure Gallery</text>
    </g>
    <g fill="#37545b" font-size="21" font-weight="500">
      <text y="224">Question</text><text x="155" y="224">Evidence</text><text x="310" y="224">Figure</text>
      <path d="M106 217h28l-6-6m6 6-6 6 M260 217h28l-6-6m6 6-6 6" stroke="#168b7e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>
  </g>
  ${grid}
</svg>\n`;
}

const doi=value=>value.trim().toLowerCase().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/,'');
const families=['Cell','Nature','Science'];
const journals=rows=>new Set(rows.map(r=>r.journal.trim())).size;

export function summarize(rows,plans){
 const cases=new Map(plans.map(p=>[p.id,0]));
 const ids=new Set();
 for(const r of rows){
  const id=doi(r.doi);
  assert.ok(/^10\.\d+\/\S+$/.test(id)&&!ids.has(id),'馆内 DOI 缺失或重复');
  ids.add(id);
  assert.ok(families.includes(r.family||r.journal),'未识别的出版系列');
  assert.ok(r.journal?.trim()&&/^\d{4}$/.test(r.year)&&r.steps>0,'期刊、年份或解读缺失');
  if(r.plan){
   assert.ok(cases.has(r.plan),'未知组图模板');
   cases.set(r.plan,cases.get(r.plan)+1);
  }
 }
 const years=rows.map(r=>Number(r.year));
 return {cases,figures:rows.length,journals:journals(rows),steps:rows.reduce((n,r)=>n+r.steps,0),
  years:years.length?[...new Set([Math.min(...years),Math.max(...years)])].join('–'):'—'};
}

export function totals(rows){
 return {papers:new Set(rows.map(r=>doi(r.doi))).size,figures:rows.length,journals:journals(rows)};
}

function statistics({bulk,spatial,rows,catalogRows},en){
 const t=(zh,eng)=>en?eng:zh;
 const summary=[];
 const {papers,figures,journals}=totals([...rows,...catalogRows]);
 const n=bulk.plans.length+spatial.plans.length;
 summary.push(t(
   `**${figures} 张组图**，来自 **${papers} 篇论文、${journals} 本期刊**，可按研究问题选择 **${n} 套模板**。`,
   `**${figures} figures** from **${papers} papers in ${journals} journals**, with **${n} templates** to choose from.`),'',
   t('论文按 DOI 跨馆去重。同一篇论文在两个馆各选一张图时，计为一篇论文、两张组图。','Papers are deduplicated by DOI. A paper with one figure in each gallery counts as one paper and two figures.'),'');
 const row=(name,path,status,g,simulated)=>`| [${name}](${path}) | ${status} | ${g.stats?.years??'—'} | ${g.stats?.journals??'—'} | ${g.stats?.figures??'—'} | ${g.stats?.steps??'—'} | [${g.plans.length}](${path}#templates) | [${g.pairs.length}](${path}#pairs)${simulated?t(' 模拟',' simulated'):''} |`;
 summary.push(t('| 分馆 | 论文状态 | 发表年份 | 期刊 | 组图 | 解读步骤 | 模板 | 对读 |','| Gallery | Papers | Years | Journals | Figures | Reading steps | Templates | Comparisons |'),
  '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |',
  row(bulkName,'bulk.html',t('正式收录','Included'),bulk,false),
  row(spatialName,'spatial.html',t('正式收录','Included'),spatial,true),'',
  t(`另有 **${spatial.demos.length} 个模拟教学示例**，不计入论文和组图。双馆索引包含全部收录记录。点击任一组图即可逐格阅读。空间馆有 ${catalogRows.filter(p=>p.license).length} 张原图可直接查看，其余可对照面板示意和原文图页。`,
    `The spatial gallery also includes **${spatial.demos.length} simulated examples**, excluded from paper and figure counts. Both galleries are indexed. Every figure has a panel guide. The spatial gallery displays ${catalogRows.filter(p=>p.license).length} figures directly. The others include interactive panel maps and links to the published figures.`),'',
  t('**分出版系列看组图**','**Figures by journal family**'),'',
  `| ${t('出版系列','Journal family')} | ${bulkName} | ${spatialName} |`,
  '| :--- | ---: | ---: |');
 for(const family of families){
  const breakdown=list=>{
   if(!list)return '—';
   const group=list.filter(r=>(r.family||r.journal)===family);
   const main=group.filter(r=>r.journal===family).length;
   return t(`**${group.length}** 张（正刊 ${main}，子刊 ${group.length-main}）`,
    `**${group.length}** (${main} flagship, ${group.length-main} other)`);
  };
  summary.push(`| ${family} | ${breakdown(rows)} | ${breakdown(catalogRows)} |`);
 }
 return summary.join('\n');
}

function badges({bulk,spatial,site,tag,preview,rows,catalogRows}){
 const {figures,papers,journals}=totals([...rows,...catalogRows]);
 const index=preview?'docs/figures.html':site+'docs/figures.html';
 const badge=(label,value,color,href=index)=>`[![${label} ${value}](https://img.shields.io/badge/${label}-${value}-${color})](${href})`;
 return [
  ...(preview?[]:[badge('Release',tag,'314555','https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases/tag/'+tag)]),
  badge('Figures',figures,'0c766d'),
  badge('Papers',papers,'314555'),
  badge('Templates',bulk.plans.length+spatial.plans.length,'366caa','#templates'),
  badge('Journals',journals,'7652a4'),
  badge('Comparisons',bulk.pairs.length,'a15a27',preview?'bulk.html#pairs':site+'bulk.html#pairs'),
  badge('Simulated',spatial.pairs.length,'6f5395',preview?'spatial.html#pairs':site+'spatial.html#pairs'),
  '[![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)'
 ].join(' ');
}

function render(data,en){
 const {bulk,spatial,site,preview}=data;
 let intro=read('scripts/readme-intro'+(en?'.en':'')+'.md.in');
 const page=key=>(preview?'':site)+key+'.html';
 intro=intro.replace(/\]\((bulk|spatial)\.html(?=[#)])/g,(_,key)=>']('+page(key));
 const total=g=>en?g.stats.figures+' figures':g.stats.figures+' 张';
 const gallery=(name,key,g)=>`[**${name}**](${page(key)}) · ${total(g)}`;
 const slots={
  galleries:[gallery(bulkName,'bulk',bulk),gallery(spatialName,'spatial',spatial)].join('　·　'),
  badges:badges(data),stats:statistics(data,en)
 };
 if(en){
  const galleries={bulk,spatial};
  const translated={bulk:[],spatial:[]};
  intro=intro.replace(/<!-- cases:(bulk|spatial):([\w-]+) -->/g,(_,key,id)=>{
   translated[key].push(id);
   return galleries[key].stats.cases.get(id);
  });
  for(const [key,g] of Object.entries(galleries)){
   assert.deepEqual(translated[key].sort(),[...g.stats.cases.keys()].sort(),'英文模板与分馆不一致 '+key);
  }
 }else{
  const table=(g,href)=>g.plans.map(p=>`| ${p.ask} | [${p.name}](${href}#templates/${p.id}) | ${p.route} | ${g.stats?.cases.get(p.id)??'—'} |`).join('\n');
  slots.plans=table(bulk,page('bulk'));
  slots.spatialPlans=table(spatial,page('spatial'));
 }
 for(const [slot,text] of Object.entries(slots)){
  const mark=`<!-- ${slot} -->`;
  assert.equal(intro.split(mark).length,2,'README slot '+slot);
  intro=intro.replace(mark,()=>text);
 }
 return intro.replaceAll('{{bulkName}}',bulkName).replaceAll('{{spatialName}}',spatialName);
}

export function generateReadmes(){
 const [records,stories,pairs,plans,examples,sketch]=load(['data/papers/papers.js','data/stories/stories.js',
  'data/comparisons/comparisons.js','data/templates/templates.js','src/js/sketches.js'],'PAPERS,STORIES,PAIRS,PLANS,PLAN_CASES,panelSketch');
 const [spatialPlans,comparisons,demos]=load(['src/js/spatial-examples.js','data/templates/spatial.js'],'PLANS,PAIRS,spatialExamples');
 const tag=parseReleases(read('CHANGELOG.md'))[0].tag;
 const site=read('index.html').match(/<link rel="canonical" href="(https:[^"]+)">/)[1];
 const preview=read('bulk.html').match(/class="release preview-note"><h3>(v[0-9.]+)</)?.[1];
 const assigned=new Map();
 for(const p of plans)for(const [id] of examples[p.id]){
  assert.ok(!assigned.has(id),'Bulk 模板案例重复');
  assigned.set(id,p.id);
 }
 const rows=stories.map(s=>({...records[s.id],steps:s.steps.length,plan:assigned.get(s.id)}));
 assert.ok(rows.every(r=>r.plan)&&rows.length===assigned.size&&rows.length===Object.keys(records).length,'Bulk 案例与论文不一致');
 const {guides}=publicEdition();
 const catalogRows=catalog().map(p=>({...p,source:guides[p.doi].source,license:guides[p.doi].license}));
 const bulk={plans,pairs,stats:summarize(rows,plans)};
 const spatial={plans:spatialPlans,pairs:comparisons,demos,stats:summarize(catalogRows,spatialPlans)};
 const data={bulk,spatial,rows,catalogRows,tag,preview,site};
 return {'README.md':render(data,false),'README.en.md':render(data,true),'src/assets/banner.svg':banner(sketch),
  ...indexes({records,stories,plans,examples,site,spatial,catalogRows,rows,preview})};
}

export function buildReadme(options={}){
 const outputs=generateReadmes(options);
 for(const [name,content] of Object.entries(outputs)){
  if(options.check)assert.equal(read(name)===content,true,name+' 需要重新生成');
  else writeFileSync(file(name),content);
 }
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const flags=process.argv.slice(2);
 assert.ok(flags.every(f=>['--public','--check'].includes(f)),'node scripts/build-readme.mjs [--public] [--check]');
 buildReadme({check:flags.includes('--check')});
}
function indexes({records,stories,plans,examples,site,spatial,catalogRows,rows,preview}){
 const bulkURL=preview?'../bulk.html':site+'bulk.html';
 const spaceURL=preview?'../spatial.html':site+'spatial.html';
 const nameOf=(list,id)=>list.find(p=>p.id===id).name;
 const paper=({doi,author,journal,title,year})=>({doi,author,journal,title,year});
 const index=[
  ...rows.map(r=>({...paper(r),plan:nameOf(plans,r.plan),gallery:'bulk',fig:'Fig. '+r.fig,extra:'面板 · '+stories.find(s=>s.id===r.doi).bulk,
    source:r.caption||`https://pmc.ncbi.nlm.nih.gov/articles/${r.pmc}/#${r.anchor}`})),
  ...catalogRows.map(r=>({...paper(r),plan:nameOf(spatial.plans,r.plan),gallery:'spatial',fig:r.fig,extra:r.platform+' · '+r.panel,source:r.source}))
 ].sort((a,b)=>b.year-a.year||a.doi.localeCompare(b.doi,'en'));
 const summary=totals(index);
 const html=read('scripts/figure-index.html.in').replaceAll('{{bulkName}}',bulkName).replaceAll('{{spatialName}}',spatialName).replace('/* records */',()=>JSON.stringify(index).replaceAll('<','\\u003c'));
 const sections=spatial.plans.map(plan=>{
  const group=catalogRows.filter(p=>p.plan===plan.id);
  return [`### ${plan.name} · ${group.length} 张\n`,
   '| 论文与 DOI | 组图 | 空转技术 | 重点面板 | 原文 |','| --- | --- | --- | --- | --- |',
   ...group.map(p=>`| ${p.author} et al. · ${p.journal} (${p.year})<br>[${p.doi}](https://doi.org/${p.doi}) | [${p.fig}](${spaceURL}#fig-${p.doi}) | ${p.platform} | ${p.panel} | [查阅](${p.source}) |`)].join('\n');
 }).join('\n\n');

 const byId=new Map(stories.map(s=>[s.id,s]));
 const entries=plans.map((p,i)=>{
  const lines=examples[p.id].map(([id])=>{
   const r=records[id],s=byId.get(id);
   const caption=r.caption||`https://pmc.ncbi.nlm.nih.gov/articles/${r.pmc}/#${r.anchor}`;
   const license=r.lic==="pending"?"许可待核":`[CC ${r.lic.toUpperCase()} 4.0](https://creativecommons.org/licenses/${r.lic}/4.0/)`;
   const credit=(s.reviewNote?'<br>核对提示　'+s.reviewNote:'')+(r.reviewPending&&!s.reviewNote?'<br>待核'+r.reviewPending:'')+(s.credit?`<br>[${s.credit}](${s.creditURL})`:'');
   return `| [${s.q}](${bulkURL}#fig-${id})<br>${s.topic} | ${r.author} et al. · ${r.journal} (${r.year})<br>[${r.doi}](https://doi.org/${r.doi}) | [Fig. ${r.fig}](${caption}) | ${s.bulk} | ${license}${credit} |`;
  });
  return [
   `## ${String(i+1).padStart(2,'0')} · ${p.name}\n`,
   `[${p.ask}](${bulkURL}#templates/${p.id}) · ${lines.length} 个案例\n`,
   '| 组图解读与分类 | 论文与 DOI | 图注 | Bulk 面板 | 文章许可与单独署名 |',
   '| :--- | :--- | :--- | :--- | :--- |',...lines
  ].join('\n');
 }).join('\n\n');
 const sources=`# 论文与原图索引 · Figure sources

[返回项目首页](../README.md) · [English](../README.en.md) · [在线画廊](${site}) · [组图模板](${bulkURL}#templates)

[搜索双馆索引](figures.html) · [${bulkName}](#bulk-rna-seq) · [${spatialName}](#空间转录组)

按 DOI 去重共 ${summary.papers} 篇论文、${summary.figures} 张组图、${summary.journals} 本期刊。扩展对照与模拟示例单列。

<a id="bulk-rna-seq"></a>

## ${bulkName}

共 ${stories.length} 篇论文，按 ${plans.length} 套组图模板归类。点研究问题看逐格解读，点图号查原始图注。Bulk 一栏标出相关面板，包括由 bulk RNA-seq 数据派生的结果。原图未改动，第三方素材的使用条件以各图注及权利人说明为准。

Each row links to the gallery entry, article DOI, original figure legend and article license. Figures are unmodified. Check the caption for separate third-party credits and terms.

${entries}\n## 扩展对照\n\n[Wang 等，Fig. 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC13830796/#Fig1) · [组图解读](${bulkURL}#fig-10.1038/s41540-026-00817-w) · [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) · 人肝表达芯片与小鼠单细胞，不计入 bulk RNA-seq。\n`;
 return {'docs/figures.html':html,'docs/figures.md':sources+`
<a id="空间转录组"></a>

## ${spatialName}

正式收录 ${catalogRows.length} 张，按 ${spatial.plans.length} 套模板归类。点图号查看逐格解读，点原文对照原始图注。面板示意只表示位置。

${sections}\n`};
}
