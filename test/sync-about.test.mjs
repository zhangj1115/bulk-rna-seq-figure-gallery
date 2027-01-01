import test from 'node:test';
import assert from 'node:assert/strict';
import {publishedDescription} from '../scripts/sync-about.mjs';

const html='<div class="tagline"><p><strong>组图灵感库。</strong></p></div><span id="versionTag">v0.2.1</span>'+
  ['wallBtn','plansBtn','pairsBtn'].map((id,i)=>'<button id="'+id+'"><b>'+[105,12,9][i]+'</b></button>').join('');
const badge='[Release v0.2.1] [Figures 105] [Templates 12] [Comparisons 9]';

test('About uses the live tagline and all three matching badge counts',()=>{
  assert.equal(publishedDescription(html,badge).description,'组图灵感库。 105 张 Bulk RNA-seq 论文组图 · 12 套科研组图模板 · 9 组同图型对读');
  const changed=publishedDescription(html.replace('105','120'),badge.replace('105','120'));
  assert.match(changed.description,/120 张/);
});
test('About rejects previews, missing fields and mismatched releases',()=>{
  assert.throws(()=>publishedDescription(html+'本地预览',badge));
  assert.throws(()=>publishedDescription(html.replace('pairsBtn',''),badge));
  for(const value of ['v0.2.1','105','12','9']){
    assert.throws(()=>publishedDescription(html,badge.replace(value,'other')));
  }
});

test('双馆 About 只接受已发布且与首页和 README 一致的数量',()=>{
 const home='<body data-stage="release" data-version="v0.5.0"><b data-count="bulk">150</b><span data-count="spatial">200 张</span>';
 const gallery=(n,pairs)=>html.replace('v0.2.1','v0.5.0').replace('105',n).replace('>9<','>'+pairs+'<');
 const pages={bulk:gallery(150,9),spatial:gallery(200,3)};
 const row=(id,n,pairs)=>'| ['+id+']('+id+'.html) | Included | 2025 | 10 | '+n+' | 60 | [12]('+id+'.html#templates) | ['+pairs+']('+id+'.html#pairs) |';
 const md=['[Release v0.5.0] [Figures 350] [Templates 24] [Comparisons 9] [Simulated 3]',row('bulk',150,9),row('spatial',200,3)].join('\n');
 assert.match(publishedDescription(home,md,pages).description,/150 张.*200 张.*24 套/);
 assert.throws(()=>publishedDescription(home.replace('release','preview'),md,pages));
 assert.throws(()=>publishedDescription(home,md.replace('200','199'),pages));
 assert.throws(()=>publishedDescription(home.replace('150','149'),md,pages));
 assert.throws(()=>publishedDescription(home,md,{...pages,spatial:pages.bulk}));
});
