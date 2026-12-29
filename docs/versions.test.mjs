import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseReleases,applyReleases} from './versions.mjs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const log=(tag,date='2026-01-01')=>'## '+tag+' ('+date+')\n\n- 更新示例\n\n';

test('published files agree with the changelog',()=>{
 const releases=parseReleases(read('CHANGELOG.md'));
 const html=read('index.html');
 assert.equal(applyReleases(html,releases),html);
 assert.ok(read('README.md').includes('/releases/tag/'+releases[0].tag+')'));
 for(const {tag} of releases)assert.ok(html.includes('/archive/refs/tags/'+tag+'.zip'));
});

test('a new release keeps old snapshots and advances the asset version',()=>{
 const versions=parseReleases(log('v1.10.0')+log('v1.9.0'));
 const html=applyReleases(read('index.html'),versions);
 assert.ok(html.includes('gallery.js?v=1.10.0'));
 assert.ok(html.includes('gallery.css?v=1.10.0'));
 assert.ok(html.includes('tags/v1.9.0.zip'));
 assert.equal(html.match(/<small>当前版本<\/small>/g).length,1);
 assert.equal(applyReleases(html,versions),html);
});

test('reject malformed, undated, duplicate or out-of-order releases',()=>{
 for(const text of ['',log('1.0.0'),log('v01.0.0'),log('v1.0.0','2026-02-30'),
  log('v1.0.0').split('- 更新')[0],log('v1.0.0')+log('v1.0.0'),log('v1.0.0')+log('v1.1.0'),
  log('v2.0.0')+log('v1.0.0','2026-02-01')])assert.throws(()=>parseReleases(text));
});
