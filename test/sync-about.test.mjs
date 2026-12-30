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
