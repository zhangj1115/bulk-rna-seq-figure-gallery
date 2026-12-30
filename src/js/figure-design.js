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
function recommendFigure({design,evidence,goal}){
 const has=k=>evidence.includes(k);
 const exploratory=goal==='mechanism',confirming=goal==='hypothesis';
 let id=goal||pickFigurePlan(design,evidence);
 if(exploratory)id=has('phen')?'phenotype':has('layer')||has('protein')&&has('mapping')?'omics':'pathway';
 if(confirming)id=has('external')?'replicate':has('list')||has('qpcr')||has('protein')?'candidate':'pathway';
 const plan=PLANS.find(p=>p.id===id);
 const panels=[],gaps=[],extras=[];
 const designGate={
  time:[design==='time','要判断变化时序，需要多个真实取样时间点。'],
  context:[design==='factor','要判断交互，需要两种背景各有处理组和对照组。'],
  rescue:[design==='rescue','要判断恢复，需要正常、异常及干预三组。'],
  shared:[['multi','factor','time','rescue'].includes(design)||has('effects'),'共同变化至少需要两个可比的比较。']
 }[id];
 const mismatch=designGate&&!designGate[0]?designGate[1]:'';
 if(mismatch)gaps.push(mismatch);
 const required={
  pathway:[['go/gsea','功能解释还需要通路富集结果。']],
  candidate:[['de/vol','缺少能说明候选来源的差异结果。']],
  shared:[['effects','请先对齐多个比较的效应方向与基因范围。']],
  context:[['inter','没有交互检验时，只能分别描述各组变化。']],
  rescue:[['effects','缺少两个共用参照的效应表，暂不能判断逆转。']],
  time:[['course/expr','缺少时间趋势或逐样本表达，暂不能确定转折。']],
  phenotype:[['phen','缺少表型定量时，不能推断整体表型差异。']],
  trait:[['trait','需要能与表达数据逐个匹配的性状。'],['expr','需要逐样本表达来检查关联。']],
  origin:[['markers/fraction/sorted','还缺少支持细胞来源的标志集、组成估计或分选数据。']],
  identity:[['ref','缺少目标和备选参考，不能判断接近哪种身份。']],
  omics:[['layer/protein','还缺第二层测量数据。'],['mapping','需要核对两层测量之间的对应关系。']],
  replicate:[['external','缺少独立队列，暂不能说明结果能复现。']]
 };
 const meets=rule=>!rule||rule.split(' ').every(group=>group.split('/').some(has));
 if(!mismatch)for(const [rule,text] of required[id])if(!meets(rule))gaps.push(text);
 if(exploratory&&!has('func'))gaps.push('现有结果可提出机制线索。缺少功能读数时，不把关联写成机制已得到验证。');
 if(confirming&&!meets('external/qpcr/protein/gsea/list'))gaps.push('还需预先定义的目标或独立读数，才能区分假设复核和事后探索。');
 const evidenceLabel=key=>FIGURE_EVIDENCE[key];
 function add(row,rule=''){
  const inputs=rule?rule.split(' ').map(group=>group.split('/').find(has)).filter(Boolean):[];
  panels.push({...figurePanel(row),basis:inputs.length?inputs.map(evidenceLabel).join('、'):FIGURE_DESIGNS[design][0]});
 }
 function lib(name,rule){add(PANEL_LIBRARY.find(row=>row[1]===name),rule)}
 if(mismatch){
  lib('分组设计');
  if(has('pca'))lib('样本 PCA','pca');
  if(meets('vol/de'))lib('火山图','vol/de');
  if(has('heat'))lib('表达热图','heat');
 }else{
  plan.panels.forEach((row,i)=>{
   const rule=FIGURE_RULES[id][i];
   if(!meets(rule)){
    if(i<4)extras.push(row[1]+'需'+rule.split(' ').filter(part=>!meets(part)).map(part=>part.split('/').map(k=>FIGURE_EVIDENCE[k]).join('或')).join('和'));
    return;
   }
   if(id==='candidate'&&i===3&&!has('expr'))return lib('表达热图',rule);
   if(id==='candidate'&&i===4)return lib(has('qpcr')?'qPCR':'蛋白定量',rule);
   if(id==='time'&&i===5&&!has('stain'))return lib('表型定量',rule);
   if((id==='phenotype'&&i===3||id==='omics'&&i===0)&&!has('go')&&has('gsea'))return lib('GSEA','gsea');
   if(id==='pathway'&&i===3&&has('gsea')&&meets('qpcr/protein'))return;
   if(id==='pathway'&&i===4)return lib('GSEA',rule);
   if(id==='pathway'&&i===5&&!meets('go/gsea'))return lib('表达热图',rule);
   if(id==='omics'&&i===0&&!meets('go/gsea'))return lib('火山图',rule);
   if(id==='omics'&&i===2&&has('protein')&&!has('layer'))return lib('蛋白定量',rule);
   add(row,rule);
  });
  if(id==='pathway'&&has('qpcr'))lib('qPCR','qpcr');
  if(id==='pathway'&&has('protein')&&!has('qpcr'))lib('蛋白定量','protein');
  if(id==='candidate'&&has('protein')&&has('qpcr'))lib('蛋白定量','protein');
 }
 if(!panels.length)lib('分组设计');
 if(panels.length===1)gaps.push('当前只有一格可用。可先保留草图，补充数据后再组织完整证据。');
 if(!mismatch&&['pathway','phenotype','origin','omics'].includes(id)&&!meets('de/vol/effects'))gaps.push('缺少差异结果，不能据此确定哪些基因有显著变化。');
 let [reason,trim]=FIGURE_GUIDANCE[id];
 if(id==='pathway'&&meets('qpcr/protein')&&has('gsea')&&has('go'))
  trim='这版保留 GSEA 展示整体偏向，把 GO / KEGG 放到补充材料，给'+(has('qpcr')?' qPCR ':'蛋白定量')+'留出复核位置。';
 if(exploratory)reason='先提出一条可检验的转录线索，再区分哪些观察能解释表型，哪些仍需复核。';
 if(confirming)reason='先写明预期方向和判定标准，再对照实际结果，同时展示不符合预期的证据。';
 if(mismatch)reason='先按当前实验设计描述已有结果。补齐比较条件后再回答目标问题。';
 if(panels.length===1){reason='先把现有证据放在这一格。暂时无法串成完整组图。';trim='把已知条件写在图注里，缺少的结果暂时留空。'}
 return {plan,panels,reason,gaps,extras,trim,mismatch,limit:plan.limit};
}
