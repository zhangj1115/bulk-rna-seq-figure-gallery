<div align="center">

🌐 **简体中文** · [English](README.en.md)

<a href="https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/"><img src="src/assets/banner.svg" alt="Bulk RNA-seq Figure Gallery，点击进入在线画廊。右侧为六格组图示意。" width="920"></a>

# Bulk RNA-seq Figure Gallery

**一个专门教你如何用转录组数据讲好科研故事的组图灵感库。**

[**打开 v0.5.0 本地预览**](index.html)　·　[常规转录组](bulk.html)　·　[空间转录组](spatial.html)

### 💖 寻求赞助与资源支持

**让论文组图、逐格解读和组图模板持续免费开放。**

欢迎个人和机构提供 **资金赞助、AI 模型或 API 额度、云算力**，帮助我们每月检索新论文、补充逐图解读，持续改进组图和配色工具。也欢迎点亮 Star、推荐好图，或把画廊分享给课题组同伴。

[♡ 了解支持方式](#support)　·　[联系作者提供资源](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Resource%20support)

[![Release v0.4.0](https://img.shields.io/badge/Release-v0.4.0-314555)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases/tag/v0.4.0) [![Figures 150](https://img.shields.io/badge/Figures-150-0c766d)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) [![Templates 12](https://img.shields.io/badge/Templates-12-366caa)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates) [![Comparisons 9](https://img.shields.io/badge/Comparisons-9-a15a27)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs) [![Journals 27](https://img.shields.io/badge/Journals-27-7652a4)](docs/figures.md) [![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)

[**🌐 打开在线画廊**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)　·　[**🧩 选组图模板**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates)　·　[**🔍 同图型对读**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs)　·　[**📚 论文索引**](docs/figures.md)　·　[**❤️ 支持作者**](#support)

</div>

我认为这个网站最有价值的地方，在于帮助用户解决一个问题

> 我已经做完了转录组分析，手里有几十张结果图，到底应该选哪几张，按照什么顺序，组成一张有说服力的 Figure？

## 🧭 本地预览 · v0.5.0

在项目根目录双击 `index.html`，按研究问题选择画廊。想看不同样本之间的表达差异，从 **Bulk** 开始。想知道变化发生在组织的哪里、附近有哪些细胞，从**空间转录组**开始。

| 画廊 | 论文组图 | 组图模板 | 同图型对读 |
| :--- | :--- | :--- | :--- |
| [常规转录组 · Bulk RNA-seq](bulk.html) | 150 张已发布 | [12 套](bulk.html#templates) | [9 组](bulk.html#pairs) |
| [空间转录组 · Spatial Transcriptomics](spatial.html) | 200 张本机候选 | [12 套](spatial.html#templates) | [3 组模拟对读](spatial.html#pairs) |

**两类细胞都变多了，就能说它们更常相邻吗？** 打开[细胞邻域模板](spatial.html#templates/neighbours)，先看四格核心版。A 标出两类细胞的位置，B 说明多近才算相邻，C 对照随机分布，D 比较邻近富集的程度。删掉 C，就很难判断相邻的细胞对多，是因为两类细胞本来就多，还是因为它们更倾向于靠在一起。

有多个独立样本时，切换到六格扩展版，检查不同样本和邻域半径下的结果。把选好的面板带入[空间馆工作台](spatial.html#studio)，调整顺序、改写图题，再导出组图提纲。

> **版本与数据范围**　`dev/v0.5.0` 是本地 Git 开发分支，页面直接放在项目根目录。空间馆的 200 张原图和逐格解读仅在配有本机资料的工作区中显示。单独检出代码仍可浏览模板和 4 个模拟教学示例。模拟示例单独计数。

## 📊 收录规模 · 线上正式版 v0.4.0

以下统计、论文索引和在线示例均对应已发布的 Bulk 画廊。空间馆仍在本地预览，尚未计入线上收录量。

画廊收录来自 **Cell 系列、Nature 系列和 Science 系列**的研究论文，每篇精读一张含 bulk RNA-seq 结果的正文组图。你可以沿着原图的面板字母，逐步看作者怎样提出问题、选择证据、核对结论。

论文发表于 2019–2026 年，每篇选一张正文组图，共整理出 **494 步面板解读**。

| 出版系列 | 期刊数 | 正刊组图 | 系列期刊组图 | 合计 |
| :--- | ---: | ---: | ---: | ---: |
| Cell 系列 | 11 | 3 | 57 | 60 |
| Nature 系列 | 12 | 6 | 53 | 59 |
| Science 系列 | 4 | 2 | 29 | 31 |
| **合计** | 27 | 11 | 139 | 150 |

样本包括组织、分选细胞和培养细胞群体。多组学论文只要有符合条件的 bulk RNA-seq 面板即可收录，索引会标明具体位置。仅由单细胞数据汇总得到的结果不计入上表。

## 🌐 打开在线画廊

[**进入组图画廊 →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)　按研究问题、图形类型、期刊或年份筛选。展开「更多筛选」可以限定物种、疾病背景和实验设计。点击整张图，再点解读步骤，原图会放大到对应面板。

**为什么这张图把火山图放在中间？**

[![Wang 等的 Science 图 1。A 为差异基因分类，B 为标出 Snhg9 的火山图，C 为三组小鼠的 qPCR 结果。点击查看逐格解读。](https://raw.githubusercontent.com/zhangj1115/bulk-rna-seq-figure-gallery/v0.4.0/data/figures/snhg9.jpg)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9)

<sub>Wang et al. · Science (2023) · Fig. 1 · [论文](https://doi.org/10.1126/science.ade0522) · [图注](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688608/#F1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · 原图未修改</sub>

在 [Wang 等的 Fig. 1](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9) 里，B 图标出了 *Snhg9*。试着遮住左右两格，看看单靠这个点还回答不了哪些问题。

| 面板 | 读者会问什么 | 删掉这一格会少什么 |
| :--- | :--- | :--- |
| **A · 基因分类** | 为什么聚焦长非编码 RNA？ | 看不到作者如何从全部差异基因逐步缩小候选范围。 |
| **B · 火山图** | *Snhg9* 在这批候选中处于什么位置？ | 无法比较它与其他候选的变化幅度和统计显著性。 |
| **C · qPCR** | 换一种测量方法，表达变化方向还一致吗？ | 少了另一种方法的核对，也看不到每组小鼠之间的差异。 |

这三格支持 *Snhg9* 在两组间存在表达差异。若图题还要解释它的功能，就需要补充功能实验的证据。

<details>
<summary>读图快捷键、配色与离线使用</summary>

- 按 `/` 搜索，多个关键词用空格隔开。打开组图后，按 `←`、`→` 切换，按 `Esc` 关闭。
- 点击色块复制 HEX，点击 `R` 复制整组配色向量。色值从原图像素近似提取。
- [下载项目 ZIP](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/archive/refs/heads/main.zip)，解压后打开 `index.html` 即可离线浏览。查看原文需要联网。
- 需要保留特定版本时，可查阅[更新记录](CHANGELOG.md)，从 [GitHub Releases](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases) 下载对应版本。要生成单文件离线版，安装 Node.js 后在项目根目录运行 `node scripts/package-offline.mjs`。

</details>

## 🧩 选组图模板

[**按研究问题选模板 →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates)　先用 **A–D 四格**讲清主要结论。需要补充独立验证或解释不同结果时，再看 **A–F 六格**。点开任一格，可以查看这一步需要的数据、要回答的问题和删减建议。

| 你的研究问题 | 打开模板 | 组图顺序 | 案例 |
| :--- | :--- | :--- | ---: |
| 两组之间，哪些功能发生了变化？ | [从差异到通路](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/pathway) | 定义比较 → 找出差异 → 解释功能 | 15 |
| 几百个差异基因，为什么选这一个？ | [筛选候选基因](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/candidate) | 圈定范围 → 逐层筛选 → 核对候选 | 15 |
| 多个比较里，哪些变化反复出现？ | [共同与特异变化](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/shared) | 对齐方向 → 比较交集 → 还原效应 | 13 |
| 同一种处理，在两种背景下作用一样吗？ | [双因素与交互](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/context) | 固定对照 → 分层比较 → 核对效应差 | 15 |
| 干预后，异常表达真的恢复了吗？ | [干预与恢复](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/rescue) | 定义异常 → 判断逆转 → 检查恢复程度 | 6 |
| 变化从什么时候开始，又持续了多久？ | [时间轨迹与转折](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/time) | 排好时间 → 区分轨迹 → 解释关键阶段 | 11 |
| 已经看到表型变化，转录组该怎样接上？ | [从表型寻找解释](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/phenotype) | 量化现象 → 寻找解释 → 回到功能 | 11 |
| 哪些基因或模块与表型相关？ | [性状与表达关联](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/trait) | 对齐个体 → 衡量关联 → 拆开特征 | 13 |
| 组织里的差异，可能来自哪类细胞？ | [组织信号的来源](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/origin) | 定位组织差异 → 提出细胞来源 → 分层核对 | 15 |
| 我的模型有多像目标细胞或组织？ | [细胞身份与成熟度](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/identity) | 选定参照 → 比较整体 → 检查缺口 | 10 |
| 转录组提出的线索，能在另一层看到吗？ | [跨层证据衔接](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/omics) | 提出线索 → 配对证据 → 对照方向 | 13 |
| 换一批样本，原来的结论还成立吗？ | [跨队列复核](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/replicate) | 固定发现 → 换数据复查 → 界定适用范围 | 13 |

每张组图按最值得借鉴的一步归入一套模板。表中案例数仅反映画廊的选例分布。

**把模板换成自己的结果。** 打开[我要组图](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#design)，用一句话写下实验设计和已有结果，核对推荐的主图、补图和图题。带入[我的工作台](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#studio)后，可以调整顺序、改写图题，导出 Markdown 提纲和 SVG 草图。收藏与方案保存在当前浏览器。

<details>
<summary>用 AI 检查组图逻辑的提问示例</summary>

附上导出的提纲和可分享的结果摘要，再提出下面的问题。

```text
我要回答的问题是【研究问题】，已有结果是【结果和比较方向】。
请逐格说明每个面板支持哪一句结论，删掉它会少什么证据。
如果两格回答同一个问题，建议保留哪一格？为什么？
最后指出图题中哪些判断还缺少证据。不要补造实验、数值或显著性。
```

</details>

## 🔍 同图型对读

[**并排看两篇论文的火山图 →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs)　先看两张火山图各自要回答什么问题，再看作者为什么给它们接上不同的下一格。

| 论文 | 火山图承担的任务 | 下一格怎么接 |
| :--- | :--- | :--- |
| [Wang 等，Science 2023，Fig. 1](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9) | 在一批长非编码 RNA 中标出 *Snhg9*。 | 接 **qPCR**，核对这个候选基因的表达变化。 |
| [Hoagland 等，Science 2025，Fig. 4](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-osm) | 并排比较 OSM 缺失和补回后的表达变化。 | 接**分簇热图**，区分哪些基因恢复了表达，哪些只在补回后升高。 |

你也可以换一个问题读两篇论文。比如[热图里的每一行怎么选](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/heatmap)，或[富集图用来发现通路，还是检验已有线索](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/enrichment)？

## 📚 论文索引

[**打开完整论文与原图索引 →**](docs/figures.md)　索引按组图模板归类。知道 DOI、作者或期刊时，用浏览器的 `Ctrl + F` 或 `⌘ + F` 搜索即可。

- 点**研究问题**回到画廊，查看这张图的逐格解读。
- 点 **DOI** 打开论文，点**图号**查阅原始图注。
- 看 **Bulk 面板**和**文章许可与单独署名**两列，核对哪些结果来自转录组，以及图片的使用条件。

例如，Wang 等的 Fig. 1 有三格，索引里只标 **A–B**，因为 C 用 qPCR 验证了前两格的发现。

<a id="support"></a>

## ❤️ 支持作者

- **收藏与分享**　到 [GitHub 仓库](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery) 点亮 **Star**，或用画廊里的「支持作者」复制链接，分享给课题组。
- **推荐论文**　[推荐一张好图](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20suggestion)，附上 DOI、图号和你最想让大家看懂的两格图。也欢迎推荐值得长期关注的期刊。
- **反馈纠错**　[指出解读或标注问题](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20correction)，请注明论文、图号和面板字母，方便逐格核对。
- **赞助与资源合作**　个人或机构可通过 [GitHub Issues 联系作者](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Resource%20support)，简要说明愿意提供的支持。Issue 公开可见，请勿填写 API 密钥、支付信息或私人联系方式。

## 📌 引用、版权与致谢

**引用原图或研究结论**时，请引用原论文并注明图号及面板字母。引用本项目的中文解读或组图模板时，可按下面的格式填写实际使用的版本和访问日期。

> [zhangj1115](https://github.com/zhangj1115). *Bulk RNA-seq Figure Gallery · 转录组论文组图指南*. 版本号，访问日期。[在线画廊](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)

**版权与许可**　原图版权归原作者及相应权利人所有。画廊保留原图，定位框是网页上的可关闭标记。使用图片前，请核对[逐图许可及第三方素材说明](docs/figures.md)。组图顺序、取舍建议和证据边界由本项目整理，供非商业学习交流。

**致谢**　感谢原论文作者、[PubMed Central](https://pmc.ncbi.nlm.nih.gov/) 和 [Europe PMC](https://europepmc.org/)。画廊界面及本页编排参考了 [daydayup-xq 的 CNS Paper Figure Gallery](https://github.com/daydayup-xq/cns-paper-figure-gallery)。
