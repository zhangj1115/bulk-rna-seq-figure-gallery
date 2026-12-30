// Local figure planning rules. The choices describe results already in hand.
const FIGURE_DESIGNS = {
 two:['两组比较','pathway'],multi:['多组比较','shared'],gene:['敲除 / 过表达','candidate'],
 factor:['双因素设计','context'],rescue:['干预与恢复','rescue'],time:['时间序列','time'],
 cohort:['临床队列','trait'],omics:['多组学联合','omics']
};
const FIGURE_EVIDENCE = {
 pca:'PCA',de:'差异分析表',vol:'火山图',heat:'表达热图',go:'GO / KEGG',gsea:'GSEA',
 expr:'逐样本表达',qpcr:'qPCR',protein:'Western blot',phen:'表型定量',stain:'组织染色',modules:'WGCNA',
 list:'候选名单',effects:'多组效应表',inter:'交互检验',course:'时间趋势',trait:'配对性状',
 markers:'细胞标志',fraction:'去卷积',sorted:'分选细胞表达',ref:'参考表达谱',
 layer:'其他组学结果',mapping:'分子对应表',external:'独立队列',ci:'效应区间',func:'功能读数'
};
const FIGURE_GOALS={
 pathway:'解释转录差异与通路',candidate:'筛选关键候选基因',mechanism:'寻找潜在分子机制',hypothesis:'复核已有科学假设',
 shared:'比较共同与特异变化',context:'判断背景是否影响处理效应',
 rescue:'判断干预后是否恢复',time:'寻找变化的关键阶段',phenotype:'为已知表型寻找解释',trait:'分析表达与性状的关联',
 origin:'定位组织信号的细胞来源',identity:'评估细胞身份与成熟度',omics:'核对多组学证据',replicate:'在独立队列复核发现'
};
const FIGURE_PRESETS=[
 ['两组差异与通路','two','pathway','pca de go gsea heat qpcr'],
 ['多组共同变化','multi','shared','de effects go expr'],
 ['干预前后对照','rescue','rescue','effects heat phen'],
 ['时间序列','time','time','pca course go expr stain'],
 ['候选基因复核','gene','candidate','de list expr qpcr'],
 ['临床性状关联','cohort','trait','trait modules expr']
];
// Each row maps template A–F to required inputs. Space = all, slash = any.
// A design diagram needs only the selected design, never an invented measurement.
const FIGURE_RULES={
 pathway:['','pca','vol/de','go','gsea','heat/expr'],
 candidate:['vol/de','de','list de','expr/heat','qpcr/protein','stain'],
 shared:['','effects','effects','effects','go effects','expr effects'],
 context:['','effects','effects','heat/expr','inter','expr'],
 rescue:['','effects/de/vol','effects','heat/expr','effects ci','phen'],
 time:['','pca','course','go course','course/expr','stain/phen'],
 phenotype:['stain','phen','vol/de','go/gsea','heat/expr','func'],
 trait:['trait','modules/markers','trait modules/markers expr','trait expr','trait heat/expr','ci trait expr'],
 origin:['','vol/de','markers','fraction','sorted','stain'],
 identity:['ref','ref pca','markers heat/expr ref','ref de','ref external','func'],
 omics:['go/gsea/de/vol','mapping','layer/protein','mapping layer/protein de/effects','expr layer mapping','func'],
 replicate:['vol/de','external','external de/effects','external effects','external ci','ref']
};
const FIGURE_GUIDANCE={
 pathway:['先交代比较方向，再把变化从基因归纳到通路。','设计和样本数可放进图注。两种富集若回答同一问题，保留更直接的一格。'],
 candidate:['让读者先看到候选池，再说明筛选依据，最后回到单个样本。','没有第二份名单时，直接写出筛选规则，省去交集图。'],
 shared:['把多个比较放在同一方向，交集计数后再核对效应方向。','比较关系可写入图注，保留能看出方向的效应矩阵。'],
 context:['分开呈现背景与处理，再看两次处理效应的差值。','四组设计可并入热图列注释。不能用两组显著性替代交互检验。'],
 rescue:['保留正常参照，分开判断反向变化和真正回到正常范围。','把比较箭头合并到三组热图上，保留正常组。'],
 time:['沿采样顺序呈现变化，再让读者看到关键阶段和同期证据。','时间点较少时，把取样安排写进趋势图，不勉强分簇。'],
 phenotype:['先量化表型，再用转录组解释，最后核对另一种读数。','有个体定量时，可用它代替一张代表性照片。'],
 trait:['先看性状覆盖范围，再把总体关联还原到每个样本。','只研究一个预设特征时，直接展示逐样本关系。'],
 origin:['先提出细胞来源，再区分细胞比例和群内表达变化。','缺少合适的参照时，停在标志基因线索。'],
 identity:['把模型和备选参照放在一起，解释相似处和残余差距。','样本来源可以写进图注，保留能区分相邻身份的标志。'],
 omics:['先说明两层读数怎样对应，再核对效应方向和不一致的成员。','只有一个目标蛋白时，用同一组别顺序并排展示两层测量。'],
 replicate:['固定候选标准和方向，换一批样本检查结果能否复现。','候选很少时用效应区间图代替两张全景图。']
};
const PANEL_LIBRARY=[
 ['design','分组设计','哪些组在比较，参照组是谁？','交代取材、比较方向和独立样本数。'],
 ['pca','样本 PCA','样本间变异主要集中在哪里？','按组别标色，若有批次信息，用形状区分。'],
 ['volcano','火山图','效应大小与统计证据如何分布？','注明横轴方向、统计量和阈值，标出后面会复查的成员。'],
 ['heat','表达热图','哪些样本支持这个变化？','写清选行规则和标准化方式，保持组别配色一致。'],
 ['enrich','GO / KEGG','差异基因集中在哪些功能？','标清背景集和多重校正方法，区分上调与下调。'],
 ['gsea','GSEA','整套基因偏向排序的哪一端？','标明排序指标、基因集来源和富集方向。'],
 ['points','qPCR','换一种测量方法，表达方向一致吗？','展示每个独立样本与参照组。同批样本复核不能代替独立队列。'],
 ['compare','蛋白定量','对应蛋白也有同向变化吗？','注明归一化参照、材料和样本量，展示定量依据。'],
 ['stain','组织定位','变化主要出现在哪个区域？','说明取景标准、比例尺和组织区域。'],
 ['trend','时间趋势','信号在哪个阶段改变？','按真实时间间隔排布，区分配对测量和分组均值。'],
 ['profiles','趋势分簇','哪些基因呈现相似轨迹？','说明分簇依据与每簇成员数。'],
 ['venn','名单交集','两个筛选条件共同保留了谁？','写明每张名单的定义及可检测范围。'],
 ['upset','UpSet 交集','哪些组合最常出现？','说明集合定义，再核对共同成员的方向。'],
 ['scatter','相关散点图','关系是否由少数样本驱动？','标出每个观测单位，区分组间与组内关系。'],
 ['modules','共表达模块','如何定义表达模块？','注明模块筛选依据和表达摘要的计算方式。'],
 ['forest','效应区间','不同分组的效应和不确定性有多大？','统一比较方向，报告区间定义和样本数。'],
 ['stack','细胞组成','样本间的组成有何变化？','注明比例估计的来源和局限。'],
 ['points','表型定量','组间差异和组内变异有多大？','保留独立样本点，标注单位和配对关系。'],
 ['mapping','跨层映射','两类数据如何一一对应？','写明映射规则和未匹配项。'],
 ['corr','关联矩阵','哪些特征共同变化？','说明相关系数和多重比较校正。'],
 ['interaction','交互效应','不同背景下响应是否一致？','比较效应差及不确定性，说明交互模型。'],
 ['rank','排序图','筛选规则能否解释候选的位置？','列明排序指标和选择阈值。'],
 ['timeline','时间轴','各个样本来自哪些时间点？','标注取样时间和每组独立重复。'],
 ['tissue','取材示意','样本来自哪个解剖区域？','标注边界和组织来源。']
];
// A–F refer to the template's original order, which changes in the editor.
const figurePanel=([kind,label,question,note])=>({kind,label,question,note:note
 .replace('和 D 的名单富集','和名单富集').replace('列沿用 A 的样本顺序','沿用分组设计中的样本顺序')
 .replace('沿用 B 的方向','沿用第一种背景的方向').replace('按 C 的簇编号','按趋势分簇的编号')
 .replace('与 A、B 同条件','与表型测量同条件')});
const figureLetter=i=>String.fromCharCode(65+i);
const figureColumns=n=>n<=2?n:n===4?2:3;
function pickFigurePlan(design,evidence){
 const has=k=>evidence.includes(k);
 const base=FIGURE_DESIGNS[design][1];
 if(['time','rescue','factor'].includes(design))return base;
 if(has('external')&&has('effects'))return 'replicate';
 if(has('layer')&&has('mapping'))return 'omics';
 if(has('ref')&&has('markers'))return 'identity';
 if(has('fraction')||has('sorted'))return 'origin';
 if(has('trait')&&has('expr'))return 'trait';
 if(has('phen')&&base==='pathway')return 'phenotype';
 if(has('list')||has('qpcr')&&!has('go')&&!has('gsea')&&base==='pathway')return 'candidate';
 return base;
}
// A panel's role stays tied to its source template, even after relettering.
const PANEL_LOSS={
 pathway:['读者会失去比较方向。可在图注补上组别、参照和样本数。','读者难以判断分组趋势是否受离群样本或批次影响。','读者看不到单个基因的效应大小和筛选阈值。','缺少按差异名单归纳的功能主题。排序富集可从另一角度补充。','无法判断整套基因是否偏向排序的一端。名单富集只覆盖入选基因。','看不到通路信号来自多数样本还是少数极端值。'],
 candidate:['候选的初始范围不清楚。','缺少按丰度与效应确定优先级的依据。','读者不知道第二份名单排除了哪些候选。','组均值可能掩盖少数样本的影响。','缺少另一种测量对表达方向的复核。','无法确定信号出现在哪个组织区域。'],
 shared:['各次比较的参照可能被混淆。','读者缺少每次比较的效应全貌。','共同与特异集合的大小失去依据。','只有交集数，看不出同一成员是否方向相反。','不能从集合大小推断功能差别。','集合变化无法追溯到具体样本。'],
 context:['处理和背景容易混为一个因素。','缺少第一种背景内的比较。','缺少第二种背景内的比较。','难以区分基线差异与响应差异。','只能分别描述各组效应，不能直接比较响应差。','无法从个体分布判断哪组影响了效应差。'],
 rescue:['读者不知道“恢复”以哪组为参照。','看不到异常相对正常的起点。','看不到同一基因在两次比较中的方向。','难以区分部分回归与越过正常范围。','不能判断干预后与正常参照的剩余差距。','只能讨论表达变化，不能推及表型改善。'],
 time:['时间间隔和可观测窗口不清楚。','看不到全体样本随时间的分布。','无法区分共同变化与不同阶段的轨迹。','各阶段的功能解释失去直接依据。','无法核对关键阶段是否出现在具体成员上。','分子变化与同期组织表现无法对照。'],
 phenotype:['读者缺少表型的直观参照。','代表图不能说明变化在独立样本中有多稳定。','缺少寻找分子解释的起点。','个别候选不能代表整套基因的功能。','不清楚哪个成员在支撑通路信号。','仅凭转录变化无法判断功能是否改变。'],
 trait:['看不到性状的取值范围。','关联分析中特征的来源不清楚。','只看挑出的关系，缺少其余比较的背景。','读者不能判断关联是否由单个极端样本驱动。','不知道哪些成员支撑整体趋势。','难以判断估计值的精度。'],
 origin:['不同取样部位的影响容易被忽视。','不清楚需要解释哪一组组织差异。','候选细胞类型缺少标志依据。','细胞占比变化仍是可能的替代解释。','不能判断固定细胞类型后是否仍有差异。','细胞来源仍停留在表达推断。'],
 identity:['缺少判断相似度的参照范围。','无法比较整体表达位置。','缺少区分相近身份的标志证据。','读者可能忽略模型与目标的差距。','不知道判断是否依赖某一套参照。','表达相似不足以说明功能成熟。'],
 omics:['跨层对照缺少转录层起点。','分子间的对应关系无法复查。','缺少转录以外的测量。','两组结果不能直接说明方向一致。','一致性缺少具体成员示例。','方向一致不能解释实际功能。'],
 replicate:['复核目标的来源不清楚。','看不到跨队列沿用了哪些判定规则。','缺少新队列的直接结果。','无法比较两个队列的效应大小与方向。','读者看不到估计的不确定性。','不清楚结果可以外推到哪些背景。']
};
const EXTRA_LOSS={
 '功能读数':'转录关联缺少功能层面的直接核对。',
 '分组设计':'需要在图注补上参照、比较方向和样本数。','样本 PCA':'看不到组内变异和离群样本。',
 '火山图':'读者看不到效应方向和筛选范围。','表达热图':'逐样本表达差异会被汇总结果掩盖。',
 'qPCR':'缺少另一种 RNA 测量对候选表达的复核。','蛋白定量':'RNA 的变化不能代替蛋白层面的测量。',
 '表型定量':'缺少表型的样本间变异。','GSEA':'缺少基于全基因排序的富集方向。'
};

// Describe the comparison the panels can document. The input has no measured direction.
function draftCaption(id,design,goal,panels,mismatch){
 const has=(...keys)=>panels.some(p=>p.inputs.some(k=>keys.includes(k)));
 const diff=has('vol','de'),path=has('go','gsea'),samples=has('heat','expr');
 const groups={two:'两组间',multi:'多组间',gene:'基因扰动后',factor:'不同背景下',rescue:'正常、异常与干预三组间',time:'不同时间点',cohort:'队列样本中',omics:'跨组学比较中'}[design];
 if(!panels.some(p=>p.inputs.length))return FIGURE_DESIGNS[design][0]+'的分组与比较设计';
 const base=groups+'的'+(diff?'基因表达差异':samples?'样本表达模式':has('pca')?'样本变异概况':panels.filter(p=>p.inputs.length).map(p=>p.label).join('与'));
 if(mismatch)return base;
 const transcript=path?(diff?base+'与功能富集':groups+'的基因集富集特征'):base;
 const titles={
  pathway:diff&&path&&has('qpcr','protein')?groups+'的表达差异、功能富集与'+(has('qpcr')?'候选基因复核':'蛋白水平对照'):
   transcript+((diff||path||samples)&&has('qpcr','protein')?(has('qpcr')?'及候选基因复核':'及蛋白水平对照'):''),
  candidate:diff?groups+'的候选基因筛选'+(has('qpcr','protein')?'与表达复核':samples?'与样本表达分布':''):base,
  shared:has('effects')?'多个比较中的共同与特异表达模式'+(path?'及功能富集':''):base,
  context:has('inter')?'不同背景下处理效应的交互检验':has('effects')?'两种背景下各自的处理响应':base,
  rescue:has('effects')?'干预前后的表达变化方向'+(has('ci')?'及与正常参照的剩余差距':'与正常参照的比较'):base,
  time:has('course','expr')?'不同取样阶段的表达轨迹'+(path?'及阶段相关功能':''):base,
  phenotype:has('phen')&&diff?'表型差异与相关转录特征'+(path?'及功能线索':''):transcript,
  trait:has('trait')&&has('expr')?'样本表达特征与配对性状的关联'+(has('ci')?'及估计区间':''):base,
  origin:has('sorted')?'组织信号与分选细胞表达的对照':has('fraction')?'组织表达特征与细胞组成估计':has('markers')?'组织信号的候选细胞标志':base,
  identity:has('ref')&&has('pca','markers','de')?'模型与参考样本的表达相似性和差异':base,
  omics:has('layer','protein')&&has('mapping')&&has('de','vol','effects','heat','expr','go','gsea')?'转录与其他分子层面的对应关系及变化方向':transcript,
  replicate:has('external')&&has('de','effects')?'发现队列与独立队列中的表达效应对照':base
 };
 const stem=titles[id];
 if(goal==='mechanism')return '机制探索中的'+stem;
 if(goal==='hypothesis')return '预设假设的证据核对 · '+stem;
 return stem;
}

function recommendFigure({design,evidence,goal,placement={}}){
 const has=k=>evidence.includes(k);
 const exploratory=goal==='mechanism',confirming=goal==='hypothesis';
 let id=goal||pickFigurePlan(design,evidence);
 if(exploratory)id=has('phen')?'phenotype':has('layer')||has('protein')&&has('mapping')?'omics':'pathway';
 if(confirming)id=has('external')?'replicate':has('list')||has('qpcr')||has('protein')?'candidate':'pathway';
 const plan=PLANS.find(p=>p.id===id);
 const designGate={
  time:[design==='time','要判断变化时序，需要多个真实取样时间点。'],
  context:[design==='factor','要判断交互，需要两种背景各有处理组和对照组。'],
  rescue:[design==='rescue','要判断恢复，需要正常、异常及干预三组。'],
  shared:[['multi','factor','time','rescue'].includes(design)||has('effects'),'共同变化至少需要两个可比的比较。']
 }[id];
 const mismatch=designGate&&!designGate[0]?designGate[1]:'';
 const candidates=[],extras=[];
 const groups=rule=>rule?rule.split(' '):[];
 const meets=rule=>groups(rule).every(part=>part.split('/').some(has));
 const label=k=>FIGURE_EVIDENCE[k];
 function add(row,rule='',slot=-1,secondary=''){
  const inputs=groups(rule).map(group=>group.split('/').find(has));
  const key=id+'-'+(slot===-1?row[1]:slot);
  const loss=slot===-1?EXTRA_LOSS[row[1]]:PANEL_LOSS[id][slot];
  candidates.push({...figurePanel(row),key,inputs,loss,secondary,basis:inputs.length?inputs.map(label).join('、'):FIGURE_DESIGNS[design][0]});
 }
 function lib(name,rule,slot,secondary){add(PANEL_LIBRARY.find(row=>row[1]===name),rule,slot,secondary)}
 if(mismatch){
  lib('分组设计');
  if(has('pca'))lib('样本 PCA','pca');
  if(meets('vol/de'))lib('火山图','vol/de');
  if(meets('heat/expr'))lib('表达热图','heat/expr');
 }else{
  plan.panels.forEach((row,i)=>{
   const rule=FIGURE_RULES[id][i];
   if(!meets(rule)){
    if(i<4)extras.push(row[1]+'需'+groups(rule).filter(part=>!meets(part)).map(part=>part.split('/').map(label).join('或')).join('和'));
    return;
   }
   if(id==='candidate'&&i===3&&!has('expr'))return lib('表达热图',rule,i);
   if(id==='candidate'&&i===4)return lib(has('qpcr')?'qPCR':'蛋白定量',rule,i);
   if(id==='time'&&i===5&&!has('stain'))return lib('表型定量',rule,i);
   if((id==='phenotype'&&i===3||id==='omics'&&i===0)&&!has('go')&&has('gsea'))return lib('GSEA','gsea',i);
   if(id==='pathway'&&i===3&&has('gsea'))
    return add(row,rule,i,'按差异名单汇总功能，供读者与全基因排序的 GSEA 对照。');
   if(id==='pathway'&&i===4)return lib('GSEA',rule,i);
   if(id==='omics'&&i===0&&!meets('go/gsea'))return lib('火山图',rule,i);
   if(id==='omics'&&i===2&&has('protein')&&!has('layer'))return lib('蛋白定量',rule,i);
   add(row,rule,i);
  });
  if(id==='pathway'&&has('qpcr'))lib('qPCR','qpcr');
  if(id==='pathway'&&exploratory&&has('func'))add(['compare','功能读数','功能测量是否符合预期方向？','对照同一条件下的功能测量，保留与转录结果不一致的观察。'],'func');
  if(id==='pathway'&&has('protein')&&!has('qpcr'))lib('蛋白定量','protein');
  if(id==='candidate'&&has('protein')&&has('qpcr'))lib('蛋白定量','protein');
 }
 if(!candidates.length)lib('分组设计');
 const panels=[],supplements=[];
 for(const panel of candidates){
  const moved=placement[panel.key]==='supplement';
  if(moved||panel.secondary&&placement[panel.key]!=='main'){
   supplements.push({...panel,reason:moved?'已移至补图。'+panel.loss:panel.secondary});
  }else panels.push(panel);
 }
 if(!panels.length)panels.push(supplements.shift());
 if(id==='pathway'&&!panels.some(p=>p.inputs.includes('go')||p.inputs.includes('gsea'))){
  const member=panels.find(p=>p.kind==='heat');
  if(member)Object.assign(member,figurePanel(PANEL_LIBRARY.find(row=>row[1]==='表达热图')));
 }
 const covered=new Set(panels.flatMap(p=>p.inputs));
 const used=new Set(candidates.flatMap(p=>p.inputs));
 // Different representations of the same input do not need duplicate figures.
 if(used.has('de')||used.has('vol')){used.add('de');used.add('vol')}
 const reserved=evidence.filter(k=>!used.has(k)).map(k=>({key:k,label:label(k),reason:
  k==='pca'?'可补充样本分布和离群情况，不直接回答当前问题。':
  k==='qpcr'||k==='protein'?'可单独复核候选的测量方向，注意区分同批样本与独立队列。':
  FIGURE_RULES[id].some(rule=>rule.split(/[ /]/).includes(k))?'配套结果不足或主图已有相近读数。先核对面板需要的输入。':
  '当前问题不依赖这项结果。若它能排除另一种解释，可在补图说明。'}));
 const checks=[];
 function check(rule,missing){
  const keys=rule.split('/'),ok=keys.some(k=>covered.has(k));
  const elsewhere=supplements.filter(p=>p.inputs.some(k=>keys.includes(k)));
  const restore=ok?[]:elsewhere.map(p=>supplements.indexOf(p));
  const text=restore.length?elsewhere.map(p=>p.label).join('、')+'已在补图。'+
   (rule==='go/gsea'?'主图缺少通路层面的证据，图题仅保留表达结果。':elsewhere.at(-1).loss):missing;
  checks.push({keys,label:keys.map(label).join(' 或 '),ok,text,restore});
 }
 if(mismatch)checks.push({label:'实验设计',ok:false,text:mismatch});
 else{
  const required={
   pathway:[['de/vol','缺少差异结果，不能点名显著变化的基因。'],['go/gsea','缺少富集结果，先描述表达变化，暂不解释通路。']],
   candidate:[['de/vol','缺少能说明候选来源的差异结果。'],['list/expr/heat/qpcr/protein','还需要入选依据或逐样本结果，说明为什么选这个候选。']],
   shared:[['effects','请先对齐多个比较的效应方向与基因范围。']],
   context:[['effects','需要两种背景各自的处理效应。'],['inter','没有交互检验时，只能分别描述各组变化。']],
   rescue:[['effects','缺少两个可比的效应方向，暂不能判断逆转。'],['heat/expr/ci','还需要三组表达分布或剩余效应区间，判断离正常参照有多远。']],
   time:[['course/expr','缺少时间趋势或逐样本表达，暂不能确定转折。']],
   phenotype:[['phen','缺少表型定量，不能推断整体表型差异。'],['de/vol','缺少转录差异，暂时无法把表型与分子变化联系起来。']],
   trait:[['trait','需要能与表达数据逐个匹配的性状。'],['expr','需要逐样本表达来检查关联。']],
   origin:[['de/vol','需要明确待定位的组织表达差异。'],['markers/fraction/sorted','缺少支持细胞来源的标志集、组成估计或分选数据。']],
   identity:[['ref','缺少目标和备选参考，不能判断接近哪种身份。'],['markers/pca/de','需要能与参考样本比较的表达特征。']],
   omics:[['de/vol/go/gsea/effects','需要能够跨层核对的转录结果。'],['layer/protein','还缺第二层测量数据。'],['mapping','需要核对两层测量之间的对应关系。']],
   replicate:[['external','缺少独立队列，暂不能说明结果能复现。'],['de/effects','需要核对发现和复核队列中的同一指标。']]
  };
  for(const [rule,text] of required[id])check(rule,text);
  if(exploratory)check('func','缺少功能读数，先提出机制线索，不能写成机制已验证。');
  if(confirming)check('external/qpcr/protein/gsea/list','还需预设目标或独立读数，区分假设复核与事后探索。');
 }
 const gaps=checks.filter(c=>!c.ok).map(c=>c.text);
 if(panels.length===1){
  const text='目前仅有一格，补充结果后再串联证据。';
  checks.push({label:'面板衔接',ok:false,text});gaps.push(text);
 }
 let [reason,trim]=FIGURE_GUIDANCE[id];
 if(exploratory)reason='先提出一条转录线索，再区分哪些观察能解释表型，哪些仍需复核。';
 if(confirming)reason='先写明预期方向和判定标准，再对照实际结果，同时展示不符合预期的证据。';
 if(mismatch)reason='先按当前实验设计描述已有结果。补齐比较条件后再回答目标问题。';
 if(id==='pathway'&&!mismatch&&!exploratory&&!confirming){
  const diff=covered.has('de')||covered.has('vol'),enrich=covered.has('go')||covered.has('gsea');
  if(!enrich)reason=diff?'先呈现组间差异，回到样本核对变化。主图没有富集证据，暂不写通路结论。':'先描述已有读数，保留参照和样本分布。';
  else if(!diff)reason='先展示基因集层面的趋势。缺少基因差异结果时，暂不点名单个显著基因。';
  if(covered.has('go')&&covered.has('gsea'))trim='名单富集说明哪些功能入选，GSEA 检查全部基因的排序趋势。只讲一个问题时，可选一格放到补图。';
 }
 if(panels.length===1)reason='先保留这一格，现有材料还无法串成完整组图。';
 const caption=draftCaption(id,design,goal,panels,mismatch);
 const question=mismatch?'现有设计可以说明哪些变化？':exploratory?'哪些线索值得进一步验证？':confirming?'哪些结果能直接检验原先的假设？':
  id==='pathway'&&design!=='two'?'哪些转录差异集中在同一功能过程？':plan.ask;
 return {plan,question,panels,reason,gaps,extras,trim,mismatch,limit:plan.limit,caption,checks,supplements,reserved};
}


// Offline keyword matching. Never assume the output of an analysis was positive.
function parseFigureBrief(text){
 const words=text.normalize('NFKC').toLowerCase();
 const designRules=[
  ['factor',/双因素|两因素|2\s*[x×*]\s*2/],['time',/时间序列|时间点|时序|纵向取样/],
  ['rescue',/干预与恢复|正常.{0,12}(疾病|模型|异常).{0,12}(干预|治疗|给药)/],
  ['two',/两组|二组|2组|对照组?(和|与|、|vs\.?)处理/],['multi',/多组|[三四五六3-6]组/],
  ['gene',/敲除|过表达|\bko\b/],['cohort',/临床队列|患者队列/],['omics',/多组学|联合组学/]
 ];
 const goals=[
  ['rescue',/恢复|逆转|回到正常/],['context',/交互作用|背景.*处理/],['shared',/共同|共有|特异变化/],
  ['replicate',/复现|独立队列复核/],['trait',/性状关联|与性状|表达与表型/],['time',/关键阶段|时间变化|转折/],
  ['origin',/细胞来源/],['identity',/细胞身份|成熟度/],['hypothesis',/假设/],['mechanism',/机制/],
  ['candidate',/候选|关键基因/],['phenotype',/解释表型|表型解释/],['pathway',/通路|功能变化/],['omics',/跨组学|多组学/]
 ];
 const terms={
  pca:/\bpca\b|主成分/,de:/差异(基因|分析|表达|表|结果)|\bdegs?\b/,vol:/火山图|volcano/,heat:/热图|heatmap/,
  go:/\bgo\b|kegg/,gsea:/gsea/,expr:/逐样本表达|每个样本的表达/,qpcr:/qpcr|定量pcr/,protein:/western\s*blot|\bwb\b/,
  phen:/表型定量|定量表型/,stain:/组织染色|免疫染色/,list:/候选名单|候选基因列表/,effects:/多组效应|两组效应表|两次比较的效应/,
  inter:/交互检验/,course:/时间趋势|时序趋势/,trait:/配对性状/,markers:/细胞标志/,fraction:/去卷积/,sorted:/分选细胞表达/,
  ref:/参考表达谱/,layer:/其他组学结果|蛋白组结果/,mapping:/分子对应表/,external:/独立队列/,ci:/效应区间|置信区间/,func:/功能读数/
 };
 const requested=words.split(/希望|想要?|目的是|用来|目标是?/);
 const find=(rules,input)=>rules.find(([,test])=>test.test(input))?.[0]||'';
 const design=find(designRules,requested[0].replace(/(?:没有|缺少|无)正常组/g,''));
 const goal=find(goals,requested.at(-1));
 const selected=new Set();
 for(const clause of requested[0].split(/[，,。；;！!\n]|但是|不过|但/)){
  const chunks=clause.split(/(还没有|没有|暂无|缺少|没做|未做|未提供|未测|无|缺|不含|已有|还有|有了|只有|做了|有)/);
  let negative=false;
  chunks.forEach((part,i)=>{
   if(i%2){negative=/没|无|缺|未|不含/.test(part);return}
   for(const [key,re] of Object.entries(terms)){
    if(re.test(part)){if(negative)selected.delete(key);else selected.add(key)}
   }
  })
 }
 return {design,goal,evidence:[...selected]};
}
