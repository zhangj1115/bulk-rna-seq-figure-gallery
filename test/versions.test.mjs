import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseReleases,applyReleases,synchronizePages} from '../scripts/versions.mjs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const log=(tag,date='2026-01-01')=>'## '+tag+' ('+date+')\n\n- 更新示例\n\n';

test('published files agree with the changelog',()=>{
 const releases=parseReleases(read('CHANGELOG.md'));
 const html=read('bulk.html');
 const previewDate=html.match(/class="release preview-note">.*?<time datetime="([\d-]+)"/)?.[1];
 assert.equal(applyReleases(html,releases,previewDate),html);
 const readme=read('README.md');
 assert.match(readme,/^\*\*\d+ 张组图\*\*，来自 /m);
 assert.match(read('README.en.md'),/^\*\*\d+ figures\*\* from /m);
 const preview=html.match(/class="release preview-note"><h3>(v[0-9.]+)</)?.[1];
 if(preview){
  assert.doesNotMatch(readme.split('</div>')[0],/releases\/tag\//);
 }else assert.ok(readme.includes('/releases/tag/'+releases[0].tag+')'));
 for(const {tag} of releases)assert.ok(html.includes('/archive/refs/tags/'+tag+'.zip'));
});

test('header follows the latest release date without duplicating it',()=>{
 const versions=parseReleases(log('v0.1.1','2026-02-03')+log('v0.1.0','2026-01-01'));
 const html=applyReleases(read('bulk.html'),versions);
 const header=html.split('</header>')[0];
 assert.ok(header.includes('<span id="versionTag">v0.1.1</span><time id="versionDate" datetime="2026-02-03">更新于 2026-02-03</time>'));
 assert.equal(header.match(/id="versionDate"/g).length,1);
 assert.equal(applyReleases(html,versions),html);
});

test('feature and patch releases keep earlier 0.x snapshots',()=>{
 const versions=parseReleases(log('v0.2.0')+log('v0.1.1')+log('v0.1.0'));
 const html=applyReleases(read('bulk.html'),versions);
 assert.ok(html.includes('data/papers/papers.js?v=0.2.0'));
 assert.ok(html.includes('src/js/gallery.js?v=0.2.0'));
 assert.ok(html.includes('src/css/gallery.css?v=0.2.0'));
 assert.ok(html.includes('tags/v0.1.1.zip'));
 assert.ok(html.includes('tags/v0.1.0.zip'));
 assert.equal(html.match(/<small>当前版本<\/small>/g).length,1);
 assert.equal(applyReleases(html,versions),html);
});

test('minor version numbers sort numerically',()=>{
 assert.equal(parseReleases(log('v0.10.0')+log('v0.9.0'))[0].tag,'v0.10.0');
});

test('reject malformed, undated, duplicate or out-of-order releases',()=>{
 for(const text of ['',log('1.0.0'),log('v01.0.0'),log('v1.0.0','2026-02-30'),
  log('v1.0.0').split('- 更新')[0],log('v1.0.0')+log('v1.0.0'),log('v1.0.0')+log('v1.1.0'),
  log('v2.0.0')+log('v1.0.0','2026-02-01')])assert.throws(()=>parseReleases(text));
});

test('本地预览按打包当天同步三页与弹窗，历史发布日期不变',()=>{
 const pages=Object.fromEntries(['index','bulk','spatial'].map(k=>[k,read(k+'.html')]));
 const fixture='<section class="release preview-note"><h3>v9.0.0<small>本地预览</small><time datetime="2026-12-30">2026-12-30</time></h3></section>';
 for(const name of ['bulk','spatial']){
  pages[name]=pages[name].replace(/<section class="release preview-note">[\s\S]*?<\/section>/,'')
   .replace('<!-- releases:start -->',fixture+'<!-- releases:start -->');
 }
 const releases=parseReleases(log('v0.4.0','2026-12-30'));
 const counts={bulk:{figures:150,plans:12,pairs:9},spatial:{figures:200,plans:12,pairs:3,journals:24}};
 const result=synchronizePages(pages,releases,counts,new Date(2027,0,2,0,5));
 assert.match(result.index,/更新于 2027-01-02/);
 for(const page of [result.bulk,result.spatial]){
  assert.match(page,/id="versionDate" datetime="2027-01-02">更新于 2027-01-02/);
  assert.match(page,/本地预览<\/small><time datetime="2027-01-02">2027-01-02/);
  assert.match(page,/v0.4.0<small>当前版本<\/small><time datetime="2026-12-30">2026-12-30/);
 }
});

test('新正式记录同步两馆与入口，保留旧版本并移除预览标记',()=>{
 const pages=Object.fromEntries(['index','bulk','spatial'].map(k=>[k,read(k+'.html')]));
 const tag=pages.bulk.match(/release preview-note"><h3>(v[0-9.]+)</)?.[1]||parseReleases(read('CHANGELOG.md'))[0].tag;
 const released=parseReleases(log(tag,'2030-01-01')+log('v0.1.0'));
 const counts={bulk:{figures:151,plans:12,pairs:9},spatial:{figures:201,plans:12,pairs:3,journals:25}};
 const result=synchronizePages(pages,released,counts);
 assert.equal(result.preview,null);
 assert.match(result.index,/更新于 2030-01-01/);
 assert.match(result.index,/data-stage="release"/);
 assert.match(result.index,/data-count="spatial">201 张/);
 for(const name of ['bulk','spatial']){
  assert.doesNotMatch(result[name],/local-version|release preview-note/);
  assert.ok(result[name].includes('id="versionTag">'+tag+'<'));
  assert.match(result[name],/更新于 2030-01-01/);
 }
 assert.deepEqual(synchronizePages(result,released,counts),result);
});
