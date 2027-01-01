'use strict';
// Handwritten examples. No DOI, authors or publication dates are attached.
const edgeSteps=[
    {
      question:'研究的是哪一块组织？',
      role:'先看切片的轮廓和组织形态。后面两格沿用相同的朝向与比例，方便把表达信号放回原来的位置。',
      loss:'读者只看到一团彩色信号，难以判断它落在肿瘤、间质还是组织空隙。',
      next:'切片给了位置参照。接下来，侵袭边缘画在哪里？'
    },{
      question:'边缘和核心区是怎么划分的？',
      role:'红色带表示沿病理边界划定的边缘，紫色区域表示肿瘤内部。先交代分区依据与带宽，再叠加免疫信号。',
      loss:'读者无法判断区域是否按同一标准划分，或是否为了突出差异才选择这片区域。',
      next:'边界确定后，再看免疫细胞的位置是否与边缘重合。'
    },{
      question:'免疫信号集中在哪里？',
      role:'对照 B 中的边界，观察玫红色标记的空间分布。这里示意逐细胞定位。若只有混合点位的推断结果，图题应写「估计丰度」。',
      loss:'区域均值无法展示细胞聚集的位置，也看不出差异是否集中在少数局部区域。',
      next:'点多还可能因为面积大。怎样让两个区域可比？'
    },{
      question:'同一张切片中，两个区域差多少？',
      role:'按有效组织面积计算密度。这份模拟样本中，核心区每平方毫米有 17 个目标细胞，边缘有 51 个。比较前要统一计数规则。',
      loss:'只凭颜色深浅，无法判断组织面积和细胞密度各自对视觉差异的影响。',
      next:'一张切片的差异，在其他供体中还能看到吗？'
    },{
      question:'换一位供体，方向还一致吗？',
      role:'每条连线代表一位供体。6 位模拟供体中，5 位的边缘密度更高，1 位方向相反。同一张切片上的多个点不能当作多位供体。',
      loss:'读者只能判断代表性切片上的差异，无法知道结果在不同人之间是否一致。',
      next:'定位和数量都有了，还可以用哪一种读数复核细胞身份？'
    },{
      question:'换一种方法，还能定位到这些细胞吗？',
      role:'用多重染色复核细胞身份与位置。示意中蓝色标记细胞核，绿色和红色代表不同标志物。实际读图要核对通道和对应组织区域。',
      loss:'主要依据仍是转录信号。若身份来自模型推断，图题就要保留这一限定。',
      next:'六格共同描述的是空间分布差异。仅凭邻近关系，还不能断言细胞之间存在信号传递。'
    }
  ];
const spatialExamples=[
  {
    id:'example-margin',tissue:'肿瘤',unit:'细胞',topic:'细胞定位',tags:['组织切片','空间分区图','细胞分布图','配对图','多重染色'],
    study:{comparison:'区域对照',validation:'染色复核'},
    q:'肿瘤侵袭边缘的免疫细胞更密集吗？',route:'界定边缘 → 定位细胞 → 逐例复核',
    finding:'先在同一切片上界定边缘，再比较单位面积的细胞数。最后回到每位供体，看差异方向是否一致。',
    limit:'这套排法描述细胞的空间分布。仅凭空间邻近，无法判断细胞之间是否存在信号传递。',
    palette:['#9785ce','#ed7965','#a2d8cf','#bb3066','#158a81'],
    panels:[['histology','Histology'],['edges','Regions'],['cells','Immune cells'],['regions','Regional density'],['paired','Paired samples'],['stain','Co-staining']].map(([kind,title],i)=>[kind,title,edgeSteps[i].question,edgeSteps[i].role,edgeSteps[i].loss])
  },
  {
    id:'example-layers',tissue:'脑组织',unit:'点位',topic:'组织分区',tags:['空间分区图','空间表达图','热图'],
    study:{comparison:'区域对照',validation:'切片复核'},
    q:'哪些表达模式能够区分相邻的皮层分区？',route:'标出分层 → 对照标志基因 → 跨切片检查',
    finding:'从分区位置开始，回到原始点位检查标志表达，再把多组标志放在一起比较。',
    limit:'点位层面的表达差异可能包含细胞组成的影响。相邻切片上重复的图案也不能代表跨个体复现。',
    palette:['#795ca9','#e7a579','#499d8e','#81b7dd','#b02f70'],
    panels:[
     ['layers','Spatial domains','分区位于哪里？','先给出组织方向和分层参照。相邻颜色代表不同区域。','失去相邻区域的定位依据。'],
     ['marker','Marker signal','代表基因对应哪一层？','沿用 A 的坐标，比较玫红色信号与区域边界。','平均值会掩盖边界上的混合点位。'],
     ['matrix','Marker profiles','分区由几组标志支持？','按区域汇总表达，逐行比较标志组合。说明所用基因是否参与过分区。','读者只能依据一个基因判断。'],
     ['layersCheck','Across sections','另一张切片能看到类似位置吗？','将方向一致的两张切片并排，检查相同标志的位置。','无法评估图案是否依赖所选切面。']
    ]
  },
  {
    id:'example-vessel',tissue:'肝脏',unit:'点位',topic:'空间梯度',tags:['空间分区图','空间表达图','距离曲线'],
    study:{comparison:'距离分层',validation:'逐例复核'},
    q:'基因表达会随到血管的距离而变化吗？',route:'设定参照 → 展示表达 → 检查连续趋势',
    finding:'用血管作为空间参照，先检查组织中的分布，再把每个点的位置转换为距离，比较不同样本的趋势。',
    limit:'距离与表达之间的关系不能单独说明血管驱动了表达变化。',
    palette:['#28366a','#4eabb0','#c3db82','#ffc55c','#de6845'],
    panels:[
     ['vessel','Distance bands','距离从哪里算起？','标明作为参照的血管和分层。真实图中应说明采用血管中心还是边界。','横轴缺少可核对的空间起点。'],
     ['gradient','Spatial signal','高表达点集中在哪里？','沿同一张切片观察暖色信号相对血管的位置。','无法排除少数局部高表达区域主导均值。'],
     ['distance','Expression by distance','变化连续还是只发生在近端？','把点位和趋势线放在一起，比较近端与远端的变化幅度。','只能比较选定区域，难以支持连续梯度。'],
     ['repeat','Individual trends','换个样本是否还能看到趋势？','每个独立样本画一条曲线，保持坐标尺度一致。','汇总趋势可能由某个样本主导。']
    ]
  },
  {
    id:'example-neighbours',tissue:'淋巴组织',unit:'细胞',topic:'细胞邻域',tags:['细胞分布图','邻域网络','分布图','柱状图'],
    study:{comparison:'邻近比较',validation:'参数复核'},
    q:'两类细胞相邻的频率超过随机预期吗？',route:'展示位置 → 定义邻接 → 对照随机分布',
    finding:'从细胞坐标出发，明确相邻的判定方式，再比较实际相邻数量和打乱标签后的分布。',
    limit:'观察到富集邻接只支持空间关联。是否存在功能互作，需要另外的证据。',
    palette:['#5382b4','#dc644d','#158a81','#91b4db','#9daac3'],
    panels:[
     ['map','Cell identities','哪些细胞位于同一区域？','颜色区分三类细胞。先看分布范围及局部密度。','无法判断两个群体是否有机会相遇。'],
     ['adjacent','Neighbour pairs','怎样定义相邻？','用连线表示距离阈值内的异类细胞对，沿用 A 的坐标。','邻接频率缺少明确的计数规则。'],
     ['null','Random baseline','相邻数量超出预期吗？','示意在保留坐标及各类数量时打乱标签，红线表示观测值。读图时检查置换范围。','高丰度细胞自然拥有更多邻居，缺少随机参照时容易误读。'],
     ['robust','Radius sensitivity','换一个半径，结果稳定吗？','由小到大改变邻域半径，比较相同定义的富集程度。','无法说明观察结果对阈值有多敏感。']
    ]
  }
];
const spatialLabels={species:'物种',background:'研究背景',omics:'联合组学',
  tissue:'组织背景',unit:'分析单位',comparison:'比较方式',technology:'空转技术'};
const spatialOrder={
  species:['人源','小鼠','非人灵长类','斑马鱼','美西螈','其他鱼类','植物','跨物种'],
  background:['肿瘤','免疫与炎症','发育与分化','损伤与修复','衰老','正常生理','神经系统疾病','心血管疾病','代谢疾病','纤维化','技术开发','其他疾病'],
  omics:['scRNA-seq','snRNA-seq','Bulk RNA-seq','表观组','蛋白组','代谢组','基因组','免疫组库','未见明确联合'],
  technology:['Visium','Visium HD','Xenium']
};
const spatialUnits={'点位':'spots(点)','细胞':'cells(细胞)','网格':'bins(网格)','区域':'regions(区域)','微珠':'beads(微珠)'};
function spatialStudy(study){
  // Group versions only for the filter. Paper metadata retains the reported platform.
  const technology=(study.technology||[]).map(name=>
    /^slide[- ]?seq(?:[- ]?v[12])?$/i.test(name)?'Slide-seq':name);
  return {species:[],background:[],omics:[],...study,unit:spatialUnits[study.unit]||study.unit,technology:[...new Set(technology)]};
}
// Simulated examples have no study metadata or acquisition platform.
for(const e of spatialExamples)e.study=spatialStudy({...e.study,tissue:e.tissue,unit:e.unit});
const spatialFacets=Object.fromEntries(Object.keys(spatialLabels).map(key=>
  [key,[...new Set(spatialExamples.flatMap(e=>e.study[key]))]]));

const PAIRS=[
 ['空间分区图','同样是划分区域，边界和分层各为哪一步提供依据？',
  ['example-margin',1,'先界定计数范围','把边缘与核心区分开，后面的细胞密度才有明确的面积分母。'],
  ['example-layers',0,'先给出分层参照','标出相邻层的位置，读者才能核对标志表达是否沿着层次变化。'],
  '先说明分区依据。比较区域密度时要交代面积，验证分层时要让读者能在同一坐标上复核标志信号。'],
 ['空间表达图','同样的表达点位图，下一格该接热图还是距离曲线？',
  ['example-layers',1,'检查区域对应关系','观察代表基因的信号对应哪一层，再用热图汇总多组标志。'],
  ['example-vessel',1,'寻找连续变化','先把信号放回血管周围的原始位置，再按距离展示连续趋势。'],
  '比较离散分区时可按区汇总。研究连续梯度时保留每个点到参照物的距离。'],
 ['细胞分布图','看到细胞聚集后，应该按区域计数还是按细胞对计数？',
  ['example-margin',2,'把细胞放回边界','定位后按区域面积比较目标细胞密度，最后检查个体差异。'],
  ['example-neighbours',0,'保留两类细胞的位置','明确邻接规则后数细胞对，再比较打乱标签时的相邻数量。'],
  '先想清楚结论中的比较单位。某一区域细胞多，不能直接说明两类细胞更倾向于相邻。']
];
const pairSlugs={'空间分区图':'domains','空间表达图':'expression','细胞分布图':'cells'};
const defaultPair='domains';
