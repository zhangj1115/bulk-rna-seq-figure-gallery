// Run after Pages publishes. Never read counts from a local preview.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const repo='zhangj1115/bulk-rna-seq-figure-gallery';
const site='https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/';
const api=(...args)=>execFileSync('gh',['api','repos/'+repo+args.shift(),...args],{encoding:'utf8'});
const info=()=>JSON.parse(api(''));

export function publishedDescription(html,readme){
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
  const live=execFileSync('curl',['-fsSL','--max-time','30',site+'?build='+build.commit],{encoding:'utf8'});
  const readme=fromCommit('README.md');
  const desired=publishedDescription(live,readme);
  assert.deepEqual(desired,publishedDescription(fromCommit('index.html'),readme),'Pages 和 main 未对齐');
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
