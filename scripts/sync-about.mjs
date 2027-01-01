// Run after Pages publishes. Never read counts from a local preview.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const repo='zhangj1115/bulk-rna-seq-figure-gallery';
const site='https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/';
const api=(...args)=>execFileSync('gh',['api','repos/'+repo+args.shift(),...args],{encoding:'utf8'});
const info=()=>JSON.parse(api(''));

export function publishedDescription(html,readme,galleries){
  if(html.includes('data-stage=')){
    assert.ok(html.includes('data-stage="release"'),'预览不能同步 About');
    const version=html.match(/data-version="(v[0-9.]+)"/)?.[1];
    assert.ok(version&&readme.includes('[Release '+version+']'),'版本不一致');
    const facts={};
    for(const name of ['bulk','spatial']){
      const page=galleries[name];
      assert.doesNotMatch(page,/release preview-note|class="local-version"/);
      assert.ok(page.includes('id="versionTag">'+version+'<'),'分馆版本不一致');
      const count=id=>Number(page.split('id="'+id+'"')[1]?.split('</button>')[0].match(/<b>(\d+)<\/b>/)?.[1]);
      const figures=count('wallBtn'),plans=count('plansBtn'),pairs=count('pairsBtn');
      const row=readme.split('\n').find(line=>line.startsWith('| [')&&line.includes(']('+name+'.html) |'));
      const homeCount=Number(html.split('data-count="'+name+'">')[1]?.match(/^([0-9]+)/)?.[1]);
      assert.ok(figures&&plans&&pairs&&homeCount===figures,'首页数量不一致');
      assert.ok(row&&Number(row.split('|')[5])===figures&&row.includes('['+plans+']('+name+'.html#templates)')&&
        row.includes('['+pairs+']('+name+'.html#pairs)'),'分馆与 README 不一致');
      facts[name]={figures,plans,pairs};
    }
    const {bulk,spatial}=facts;
    const templates=bulk.plans+spatial.plans;
    assert.ok(readme.includes('[Figures '+(bulk.figures+spatial.figures)+']')&&readme.includes('[Templates '+templates+']')&&
      readme.includes('[Comparisons '+bulk.pairs+']')&&readme.includes('[Simulated '+spatial.pairs+']'),'徽章不一致');
    return {version,...facts,description:'Omics Figure Gallery · 用组学数据讲好科研故事 · 常规转录组（Bulk RNA-seq） '+bulk.figures+' 张 · 空间转录组（Spatial Transcriptomics） '+spatial.figures+' 张 · '+templates+' 套组图模板'};
  }
  assert.doesNotMatch(html,/release preview-note|本地预览/,'预览内容不能写入 About');
  const version=html.match(/id="versionTag">(v\d+\.\d+\.\d+)</)?.[1];
  assert.ok(version&&readme.includes('[Release '+version+']'),'页面和 README 版本不一致');
  const tagline=html.match(/class="tagline">\s*<p><strong>([^<]+)<\/strong>/)?.[1];
  assert.ok(tagline,'缺少画廊定位');
  function count(id,badge){
    const button=html.split('id="'+id+'"')[1]?.split('</button>')[0];
    const n=Number(button?.match(/<b>(\d+)<\/b>/)?.[1]);
    assert.ok(n>0&&readme.includes('['+badge+' '+n+']'),badge+' 数量缺失或与 README 不一致');
    return n;
  }
  const figures=count('wallBtn','Figures'),plans=count('plansBtn','Templates'),pairs=count('pairsBtn','Comparisons');
  return {version,description:tagline+' '+figures+' 张 Bulk RNA-seq 论文组图 · '+plans+' 套科研组图模板 · '+pairs+' 组同图型对读'};
}

function run(write){
  const state=info();
  const build=JSON.parse(api('/pages/builds/latest'));
  const head=()=>api('/commits/main','--jq','.sha').trim();
  assert.equal(build.status,'built','Pages 尚未成功构建');
  assert.equal(build.commit,head(),'Pages 尚未发布最新 main');
  const fromCommit=file=>api('/contents/'+file+'?ref='+build.commit,'-H','Accept: application/vnd.github.raw+json');
  const published=file=>execFileSync('curl',['-fsSL','--max-time','30',site+file+'?build='+build.commit],{encoding:'utf8'});
  const live=published('');
  const pages=load=>live.includes('data-stage=')?{bulk:load('bulk.html'),spatial:load('spatial.html')}:null;
  const readme=fromCommit('README.md');
  const desired=publishedDescription(live,readme,pages(published));
  assert.deepEqual(desired,publishedDescription(fromCommit('index.html'),readme,pages(fromCommit)),'Pages 和 main 未对齐');
  const changed=state.description!==desired.description;
  console.log(JSON.stringify({...desired,commit:build.commit,previous:state.description,stars:state.stargazers_count,watch:state.subscribers_count,forks:state.forks_count,changed},null,2));
  if(!changed) return;
  if(!write){process.exitCode=2;return;}
  assert.equal(head(),build.commit,'检查过程中 main 已变动');
  assert.equal(info().description,state.description,'检查过程中 About 已变动');
  const updated=JSON.parse(api('','--method','PATCH','-f','description='+desired.description));
  assert.equal(updated.description,desired.description);
  assert.equal(info().description,desired.description,'重新读取 About 未通过');
  console.log('About 已更新并复核');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  assert.ok(args.length===0||(args.length===1&&args[0]==='--apply'),'仅支持 --apply 或不带参数的只读检查');
  run(args[0]==='--apply');
}
