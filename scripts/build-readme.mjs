import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';

import {runInNewContext} from 'node:vm';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseReleases} from './versions.mjs';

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
    <text x="39" y="23" font-size="13" fill="#08756a" font-weight="bold">${i===0?'Bulk RNA-seq':i===3?'Spatial':''}</text>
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

// Match the gallery's selection of a reading by DOI and figure. Only aggregate
// fields are returned. Local paper data is JSON, never executable input.
export function spatialRows(source){
 const {papers,readings={}}=JSON.parse(source.trim().replace(/^window\.spatialPreviewData\s*=\s*/,'').replace(/;$/,''));
 return papers.map(p=>{
  const extra=readings[p.doi];
  const guide=extra&&extra.fig===p.fig&&p.how!=='图注导读'?extra:p;
  return {doi:p.doi,journal:p.journal,year:p.year,family:p.family,steps:guide.steps.length,plan:guide.templateCase?.plan};
 });
}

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

function statistics({bulk,spatial,rows,local,tag,preview},en){
 const t=(zh,eng)=>en?eng:zh;
 const summary=[];
 if(local){
  const {papers,figures,journals}=totals([...rows,...local]);
  const n=bulk.plans.length+spatial.plans.length;
  summary.push(t(
   `**${preview} 本地预览** · **${figures} 张组图**，来自 **${papers} 篇论文、${journals} 本期刊**，可按研究问题选择 **${n} 套模板**。`,
   `**${preview} local preview** · **${figures} figures** from **${papers} papers in ${journals} journals**, with **${n} templates** to choose from.`),'',
   t('论文按 DOI 跨馆去重。同一篇论文在两个馆各选一张图时，计为一篇论文、两张组图。','Papers are deduplicated by DOI. A paper with one figure in each gallery counts as one paper and two figures.'),'');
 }
 const row=(name,path,status,g,simulated)=>`| [${name}](${path}) | ${status} | ${g.stats?.years??'—'} | ${g.stats?.journals??'—'} | ${g.stats?.figures??'—'} | ${g.stats?.steps??'—'} | [${g.plans.length}](${path}#templates) | [${g.pairs.length}](${path}#pairs)${simulated?t(' 模拟',' simulated'):''} |`;
 summary.push(t('| 分馆 | 论文状态 | 发表年份 | 期刊 | 组图 | 解读步骤 | 模板 | 对读 |','| Gallery | Papers | Years | Journals | Figures | Reading steps | Templates | Comparisons |'),
  '| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |',
  row('Bulk RNA-seq','bulk.html',tag+t(' 已上线',' released'),bulk,false),
  row(t('空间转录组','Spatial transcriptomics'),'spatial.html',local?t('本机候选','Local candidates'):t('未加载本机资料','Local data unavailable'),spatial,true),'',
  t(`空间馆另有 **${spatial.demos.length} 个模拟教学示例**，不计入论文和组图。在线画廊、徽章和论文索引目前只统计 Bulk。空转候选原图与解读仅在本机加载。`,
    `The spatial gallery also includes **${spatial.demos.length} simulated examples**, excluded from paper and figure counts. The online gallery, badges and paper index cover Bulk only. Spatial candidate figures and readings are local.`),'',
  t('**分出版系列看组图**','**Figures by journal family**'),'',
  t('| 出版系列 | Bulk RNA-seq | 空间转录组 |','| Journal family | Bulk RNA-seq | Spatial transcriptomics |'),
  '| :--- | ---: | ---: |');
 for(const family of families){
  const breakdown=list=>{
   if(!list)return '—';
   const group=list.filter(r=>(r.family||r.journal)===family);
   const main=group.filter(r=>r.journal===family).length;
   return t(`**${group.length}** 张（正刊 ${main}，子刊 ${group.length-main}）`,
    `**${group.length}** (${main} flagship, ${group.length-main} other)`);
  };
  summary.push(`| ${family} | ${breakdown(rows)} | ${breakdown(local)} |`);
 }
 return summary.join('\n');
}

function badges({bulk,site,tag}){
 const badge=(label,value,color,href)=>`[![${label} ${value}](https://img.shields.io/badge/${label}-${value}-${color})](${href})`;
 return [
  badge('Release',tag,'314555','https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases/tag/'+tag),
  badge('Figures',bulk.stats.figures,'0c766d',site),
  badge('Templates',bulk.plans.length,'366caa',site+'#templates'),
  badge('Comparisons',bulk.pairs.length,'a15a27',site+'#pairs'),
  badge('Journals',bulk.stats.journals,'7652a4','docs/figures.md'),
  '[![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)'
 ].join(' ');
}

function render(data,en){
 const {bulk,spatial,site}=data;
 let intro=read('scripts/readme-intro'+(en?'.en':'')+'.md.in');
 const slots={badges:badges(data),stats:statistics(data,en)};
 if(en){
  const translated=[];
  intro=intro.replace(/<!-- cases:([\w-]+) -->/g,(_,id)=>{
   translated.push(id);
   return bulk.stats.cases.get(id);
  });
  assert.deepEqual(translated.sort(),[...bulk.stats.cases.keys()].sort(),'英文模板与 Bulk 不一致');
 }else{
  const table=(g,href)=>g.plans.map(p=>`| ${p.ask} | [${p.name}](${href}#templates/${p.id}) | ${p.route} | ${g.stats?.cases.get(p.id)??'—'} |`).join('\n');
  slots.plans=table(bulk,site);
  slots.spatialPlans=table(spatial,'spatial.html');
 }
 for(const [slot,text] of Object.entries(slots)){
  const mark=`<!-- ${slot} -->`;
  assert.equal(intro.split(mark).length,2,'README slot '+slot);
  intro=intro.replace(mark,()=>text);
 }
 return intro;
}

export function generateReadmes({publicOnly=false}={}){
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
 let local=null;
 if(!publicOnly&&preview){
  const assets=read('src/js/spatial-preview.js').match(/const spatialAssets='([^']+)'/)[1];
  assert.equal(assets,`output/releases/${preview}/spatial/`,'预览版本不一致');
  if(existsSync(file(assets+'papers.js')))local=spatialRows(read(assets+'papers.js'));
 }
 const bulk={plans,pairs,stats:summarize(rows,plans)};
 const spatial={plans:spatialPlans,pairs:comparisons,demos,stats:local&&summarize(local,spatialPlans)};
 const data={bulk,spatial,rows,local,tag,preview,site};
 return {'README.md':render(data,false),'README.en.md':render(data,true),'src/assets/banner.svg':banner(sketch)};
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
 buildReadme({publicOnly:flags.includes('--public'),check:flags.includes('--check')});
}
export function writeIndex({records,stories,plans,examples,site}){
 const byId=new Map(stories.map(s=>[s.id,s]));
 const entries=plans.map((p,i)=>{
  const lines=examples[p.id].map(([id])=>{
   const r=records[id],s=byId.get(id);
   const caption=r.caption||`https://pmc.ncbi.nlm.nih.gov/articles/${r.pmc}/#${r.anchor}`;
   const license=r.lic==="pending"?"许可待核":`[CC ${r.lic.toUpperCase()} 4.0](https://creativecommons.org/licenses/${r.lic}/4.0/)`;
   const credit=(s.reviewNote?'<br>核对提示　'+s.reviewNote:'')+(r.reviewPending&&!s.reviewNote?'<br>待核'+r.reviewPending:'')+(s.credit?`<br>[${s.credit}](${s.creditURL})`:'');
   return `| [${s.q}](${site}#fig-${id})<br>${s.topic} | ${r.author} et al. · ${r.journal} (${r.year})<br>[${r.doi}](https://doi.org/${r.doi}) | [Fig. ${r.fig}](${caption}) | ${s.bulk} | ${license}${credit} |`;
  });
  return [
   `## ${String(i+1).padStart(2,'0')} · ${p.name}\n`,
   `[${p.ask}](${site}#templates/${p.id}) · ${lines.length} 个案例\n`,
   '| 组图解读与分类 | 论文与 DOI | 图注 | Bulk 面板 | 文章许可与单独署名 |',
   '| :--- | :--- | :--- | :--- | :--- |',...lines
  ].join('\n');
 }).join('\n\n');
 const sources=`# 论文与原图索引 · Figure sources

[返回项目首页](../README.md) · [English](../README.en.md) · [在线画廊](${site}) · [组图模板](${site}#templates)

共 ${stories.length} 篇 bulk RNA-seq 论文，按 ${plans.length} 套组图模板归类。点研究问题看逐格解读，点图号查原始图注。Bulk 一栏标出相关面板，包括由 bulk RNA-seq 数据派生的结果。原图未改动，第三方素材的使用条件以各图注及权利人说明为准。

Each row links to the gallery entry, article DOI, original figure legend and article license. Figures are unmodified. Check the caption for separate third-party credits and terms.

${entries}\n## 扩展对照\n\n[Wang 等，Fig. 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC13830796/#Fig1) · [组图解读](${site}#fig-10.1038/s41540-026-00817-w) · [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) · 人肝表达芯片与小鼠单细胞，不计入 bulk RNA-seq。\n`;
 writeFileSync(file('docs/figures.md'),sources);
}
