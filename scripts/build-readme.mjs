import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Reuse the generated panel sketches so the README and the template viewer agree.
function banner(plan,sketch){
 const grid=plan.panels.map(([kind],i)=>{
  const chart=sketch(kind).replace('<svg ','<svg x="17" y="18" width="166" height="98" ');
  return `<g transform="translate(${576+i%3*211} ${27+Math.floor(i/3)*143})">
    <rect width="196" height="128" rx="12" fill="#fff" stroke="#cedeDB" stroke-width="1.5"/>
    <text x="13" y="24" font-size="18" font-weight="bold" fill="#213c41">${'ABCDEF'[i]}</text>
    ${chart}
  </g>`;
 }).join('\n');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 325" width="1240" height="325" font-family="Arial, Helvetica, sans-serif">
  <title>Bulk RNA-seq Figure Gallery</title>
  <desc>Illustrative six-panel figure layout with a study design, PCA, volcano plot, enrichment plots and a heatmap. No experimental values.</desc>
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
      <text x="-3" y="88" fill="#172c35">Bulk RNA-seq</text>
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

export function buildReadme({records,stories,pairs,plans,examples,sketch,steps,site,preview=false,tag}){
 const all=Object.values(records);
 const years=all.map(r=>r.year);
 const family=r=>r.family||r.journal;
 const flagship=r=>family(r)===r.journal;
 const journalCount=rows=>new Set(rows.map(r=>r.journal)).size;
 const summary=(name,rows)=>{
  const main=rows.filter(flagship).length;
  return `| ${name} | ${journalCount(rows)} | ${main} | ${rows.length-main} | ${rows.length} |`;
 };
 const families=[['Cell','Cell Press（含 iScience）'],['Nature','Nature Portfolio'],['Science','Science 系列']];
 const stats=[
  `论文发表于 ${Math.min(...years)}–${Math.max(...years)} 年，每篇选一张正文组图，共整理出 **${steps} 步面板解读**。\n`,
  '| 出版系列 | 期刊数 | 正刊组图 | 系列期刊组图 | 合计 |',
  '| :--- | ---: | ---: | ---: | ---: |',
  ...families.map(([key,name])=>summary(name,all.filter(r=>family(r)===key))),
  summary('**合计**',all)
 ].join('\n');
 const badge=(label,value,color,href)=>`[![${label} ${value}](https://img.shields.io/badge/${label}-${value}-${color})](${href})`;
 const badges=[
  badge('Release',tag,'314555','https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases/tag/'+tag),
  badge('Figures',stories.length,'0c766d',site),
  badge('Templates',plans.length,'366caa',site+'#templates'),
  badge('Comparisons',pairs.length,'a15a27',site+'#pairs'),
  badge('Journals',journalCount(all),'7652a4','docs/figures.md'),
  '[![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)'
 ].join(' ');
 const guideList=plans.map(p=>`| ${p.ask} | [${p.name}](${site}#templates/${p.id}) | ${p.route} | ${examples[p.id].length} |`).join('\n');
 let intro=readFileSync('scripts/readme-intro.md.in','utf8');
 for(const [slot,text] of Object.entries({plans:guideList,stats,badges})){
  const mark=`<!-- ${slot} -->`;
  assert.equal(intro.split(mark).length,2,'README slot '+slot);
  intro=intro.replace(mark,()=>text);
 }
 const indexSite=preview?'../index.html':site;
 const byId=new Map(stories.map(s=>[s.id,s]));
 const entries=plans.map((p,i)=>{
  const lines=examples[p.id].map(([id])=>{
   const r=records[id],s=byId.get(id);
   const caption=r.caption||`https://pmc.ncbi.nlm.nih.gov/articles/${r.pmc}/#${r.anchor}`;
   const license=r.lic==="pending"?"许可待核":`[CC ${r.lic.toUpperCase()} 4.0](https://creativecommons.org/licenses/${r.lic}/4.0/)`;
   const credit=(s.reviewNote?'<br>核对提示　'+s.reviewNote:'')+(r.reviewPending&&!s.reviewNote?'<br>待核'+r.reviewPending:'')+(s.credit?`<br>[${s.credit}](${s.creditURL})`:'');
   return `| [${s.q}](${indexSite}#fig-${id})<br>${s.topic} | ${r.author} et al. · ${r.journal} (${r.year})<br>[${r.doi}](https://doi.org/${r.doi}) | [Fig. ${r.fig}](${caption}) | ${s.bulk} | ${license}${credit} |`;
  });
  return [
   `## ${String(i+1).padStart(2,'0')} · ${p.name}\n`,
   `[${p.ask}](${indexSite}#templates/${p.id}) · ${lines.length} 个案例\n`,
   '| 组图解读与分类 | 论文与 DOI | 图注 | Bulk 面板 | 文章许可与单独署名 |',
   '| :--- | :--- | :--- | :--- | :--- |',...lines
  ].join('\n');
 }).join('\n\n');
 const sources=`# 论文与原图索引 · Figure sources

[返回项目首页](../README.md) · [English](../README.en.md) · [在线画廊](${site}) · [组图模板](${indexSite}#templates)

共 ${stories.length} 篇 bulk RNA-seq 论文，按 ${plans.length} 套组图模板归类。点研究问题看逐格解读，点图号查原始图注。Bulk 一栏标出相关面板，包括由 bulk RNA-seq 数据派生的结果。原图未改动，第三方素材的使用条件以各图注及权利人说明为准。

Each row links to the gallery entry, article DOI, original figure legend and article license. Figures are unmodified. Check the caption for separate third-party credits and terms.

${entries}\n## 扩展对照\n\n[Wang 等，Fig. 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC13830796/#Fig1) · [组图解读](${indexSite}#fig-pmc13830796) · [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) · 人肝表达芯片与小鼠单细胞，不计入 bulk RNA-seq。\n`;
 writeFileSync('src/assets/banner.svg',banner(plans.find(p=>p.id==='pathway'),sketch));
 writeFileSync('docs/figures.md',sources);
 writeFileSync('README.md',intro);
}
