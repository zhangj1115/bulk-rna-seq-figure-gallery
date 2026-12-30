<div align="center">

🌐 **简体中文** · [English](README.en.md)

<a href="https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/"><img src="src/assets/banner.svg" alt="Bulk RNA-seq Figure Gallery，点击进入在线画廊。右侧为六格组图示意。" width="920"></a>

# Bulk RNA-seq Figure Gallery

**一个专门教你如何用转录组数据讲好科研故事的组图灵感库。**

</div>

我认为这个网站最有价值的地方，在于帮助用户解决一个问题

> 我已经做完了转录组分析，手里有几十张结果图，到底应该选哪几张，按照什么顺序，组成一张有说服力的 Figure？

<div align="center">

[![Release v0.4.0](https://img.shields.io/badge/Release-v0.4.0-314555)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases/tag/v0.4.0) [![Figures 150](https://img.shields.io/badge/Figures-150-0c766d)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) [![Templates 12](https://img.shields.io/badge/Templates-12-366caa)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates) [![Comparisons 9](https://img.shields.io/badge/Comparisons-9-a15a27)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs) [![Journals 27](https://img.shields.io/badge/Journals-27-7652a4)](docs/figures.md) [![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)

[**🌐 打开在线画廊**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)　·　[**🧩 选组图模板**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates)　·　[**🔍 同图型对读**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs)　·　[**📚 论文索引**](docs/figures.md)　·　[**♡ 支持作者**](#support)

</div>

从 **Cell、Nature、Science 及其系列期刊**中选出 150 篇研究论文，每篇精读一张正文组图。打开原图，跟着面板逐步看作者如何提出问题、挑出关键证据，再用另一种数据复核。轮到自己组图时，可以按研究问题选一套排法，改写图题，导出提纲。

> **第一次来？** 有差异分析结果，先看 [从差异到通路](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/pathway)。想解释为什么选某个基因，先读下面这张图。网页无需登录，手机和电脑都能打开。

## 🔬 读一张真图，火山图为什么放在中间？

[![Wang 等的 Science 图 1。A 为差异基因分类，B 为标出 Snhg9 的火山图，C 为三组小鼠的 qPCR 结果。点击查看逐格解读。](data/figures/snhg9.jpg)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9)

<sub>Wang et al. · Science (2023) · Fig. 1 · [论文](https://doi.org/10.1126/science.ade0522) · [图注](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688608/#F1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · 原图未修改</sub>

只看中间那颗红点，读者会问两件事。**为什么看这个基因？换种方法还能看到同样的变化吗？** 左右两格正好接住了这两个问题。

| 面板 | 读者想知道什么 | 这一步怎样接到下一步 |
| :--- | :--- | :--- |
| **A · 分类** | 候选来自哪里？ | 1,471 个差异基因中有 60 个非蛋白编码基因，其中 42 个归入 lncRNA gene 类。读者知道了为什么接下来聚焦长非编码 RNA。 |
| **B · 火山图** | *Snhg9* 在哪一侧？ | 横轴标明常规饲养组相对无菌组的变化方向。*Snhg9* 位于左侧，下一格就能核对常规组的表达量是否更低。 |
| **C · qPCR** | 换一种测量方法，方向还一致吗？ | 保留原来两组，加入抗生素处理组，每个点代表一只小鼠。读者既能看组间方向，也能看组内差异。 |

**移到自己的论文里**，先写下候选的筛选依据，再决定标哪个点。这里的 qPCR 支持表达变化，单凭这三格还解释不了基因的功能。

同样是火山图，[Hoagland 等的 Science 图 4](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-osm)要回答的是哪些变化能在补回 OSM 后恢复。作者把两列火山图并排放，接着用分簇热图比较多组表达模式。**下一格接 qPCR 还是热图，取决于你想复核一个候选，还是追踪一批基因。** [并排对读这两篇 →](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs)

## 🧬 WGCNA 选出模块后，下一格放什么？

[并排看这两张图](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/wgcna) · 两篇都从 C 图选出相关模块，后续排法取决于你要解释的对象。

- **解释模块与症状的关系**　[Hoffmann 等，Fig. 4](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-pmc13818257) 把一个模块拆回 13 份肌腱样本，分别观察肩和髋的组内差异。
- **解释候选基因的来源**　[Song 等，Fig. 1](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-pmc13893719) 用三份名单的交集得到 103 个候选，再用不同筛选条件逐步缩小到 3 个。

## 🧩 按研究问题选一套排法

点开模板名，先看 **核心版 A–D**。如果确实有额外证据，再切到 **扩展版 A–F**。点任一面板能看到它要回答的问题，点下方的论文案例能直接定位到原图。示意图只展示排版，字母沿用模板自己的顺序。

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

每个案例按最值得借鉴的一步归入一套模板。案例数反映本项目的选例分布，不能推断某种排法在全部论文中的使用频率。

## 🧭 从哪里开始

| 手头有什么 | 从哪里开始 | 能带走什么 |
| :--- | :--- | :--- |
| 一个研究问题 | [组图模板](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates) | 数据需求、每格的任务、删减建议和可改写的图题。可复制提纲或下载 Markdown。 |
| 一张想读懂的论文图 | [组图画廊](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) | 按出版系列、年份、期刊、问题或图型筛选。点解读步骤定位原图，再点一次回到整版。可复制中文提纲和单图链接。 |
| 几张待排版的图 | [同图型对读](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs) | 对照两篇论文，比较同类图如何承担不同任务。共 9 组，涵盖 WGCNA、火山图、热图、PCA、富集分析等。 |
| 已有实验设计和分析结果 | [我要组图](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#design) | 用「一句话填入」或手动选择实验条件，核对主图、补图建议和图题草稿。 |
| 一份想继续修改的方案 | [我的工作台](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#studio) | 带入推荐方案或模板，调整面板、编辑图题，导出含取舍理由的 Markdown 提纲和 SVG 草图。 |

**试一试**　打开「我要组图」的默认示例，把 GSEA 面板移到补图，看看图题还保留哪些结论。再打开「证据检查」，把富集结果放回主图，比较两次的图题。工具根据你选中的结果给出建议，不读取表达矩阵，也不判断显著性。

**读图快捷键**　按 `/` 搜索，多个关键词用空格隔开。打开原图后，按 `←`、`→` 切换，按 `Esc` 关闭。也可拖动、滚轮或双指缩放。

**🎨 取色与保存**　点色块复制 HEX，点 `R` 复制整组配色向量。颜色从原图像素近似提取。收藏和工作台方案保存在当前浏览器。要保留模板页的图题草稿，可点击「带入工作台」或直接导出提纲。

## 🤖 请 AI 帮你检查组图逻辑

选好模板，下载 Markdown 提纲，附上自己的研究问题和可分享的结果摘要。下面这段话可以直接复制。

```text
我要回答的问题是【填写问题】。我已有的结果是【列出结果和比较方向】。
请对照我提供的组图提纲，为每个面板写一句它能支持的结论。
如果删掉这一格，读者会缺少什么证据？如果两格回答同一个问题，建议保留哪一格？
最后列出目前证据无法支持的结论。不要补造实验、数值或显著性。
```

## 📊 收录范围

论文发表于 2019–2026 年，每篇选一张正文组图，共整理出 **494 步面板解读**。

| 出版系列 | 期刊数 | 正刊组图 | 系列期刊组图 | 合计 |
| :--- | ---: | ---: | ---: | ---: |
| Cell Press（含 iScience） | 11 | 3 | 57 | 60 |
| Nature Portfolio | 12 | 6 | 53 | 59 |
| Science 系列 | 4 | 2 | 29 | 31 |
| **合计** | 27 | 11 | 139 | 150 |

收录组织、分选细胞、培养细胞群体等样本的 bulk RNA-seq 结果。仅由单细胞数据汇总得到的组图不计入。混合技术的 Figure 会标出 bulk 面板，包含由这些结果得到的富集分析等。

[**查看 150 篇论文的完整索引 →**](docs/figures.md) 每条都能查到组图解读、论文 DOI、图号、PMC 图注、bulk 面板及文章许可。

## 🚀 在线和离线使用

- **直接浏览**　打开 [在线画廊](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)，无需安装软件。
- **离线看图**　[下载项目 ZIP](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/archive/refs/heads/main.zip)，解压后双击 `index.html`。查看论文原文需要联网。
- **查找旧版**　点击网页标题下的版本号，或查看[更新记录](CHANGELOG.md)。在 [GitHub Releases](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases) 选择对应版本的 ZIP，可以保留组会或论文引用时用过的那一版。

<details>
<summary>维护项目或生成单文件离线版</summary>

安装 Node.js 后，在项目根目录执行以下命令，无需安装 npm 依赖。

```bash
node scripts/package-offline.mjs
```

脚本检查图片、面板和模板对应关系，更新 README、横幅与来源索引，并在 `output/releases/` 下按版本生成 `Bulk-RNA-seq-组图指南.html`。

| 文件 | 用途 |
| --- | --- |
| `data/papers/`、`data/stories/`、`data/comparisons/`、`data/figures/`、`data/tags/` | 论文元数据、原图、中文解读、定位区域、对读案例及研究背景 |
| `data/templates/templates.js`、`src/js/sketches.js`、`src/js/planner.js` | 模板、面板示意与提纲导出 |
| `src/js/figure-design.js`、`src/js/studio.js`、`src/css/studio.css` | 组图推荐、工作台编辑与浏览器本地保存 |
| `index.html`、`src/js/gallery.js`、`src/css/gallery.css`、`src/css/templates.css` | 静态网页与交互 |
| `scripts/readme-intro.md.in`、`scripts/build-readme.mjs` | 中文 README 文案和自动生成的表格、横幅、索引 |
| `CHANGELOG.md`、`scripts/versions.mjs` | 版本号、发布日期、更新说明和校验规则 |

</details>

<details>
<summary>发布下一个版本</summary>

1. 在 `CHANGELOG.md` 最上方的版本条目前增加新记录，标题格式为 `## vX.Y.Z (YYYY-MM-DD)`，下方用 `- ` 逐条列出改动。保留旧版记录。
2. 运行 `node scripts/package-offline.mjs` 和 `node --test test/*.test.mjs`，检查网页、离线版、工作台与 README 中的版本信息。
3. 将改动提交到 `main`，为同一提交创建同名 Git 标签并推送。在 GitHub Releases 选择该标签，将这一版的更新说明作为发布内容。已发布的标签保持不变，修正另发新版本。

</details>

<a id="support"></a>

## ♡ 支持作者

如果你在这里找到了一张值得带去组会的图，欢迎在 [GitHub 仓库](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery) 右上角点 **Star**，也可以通过网页的「支持作者」复制链接分享给同学。

[推荐一张好图](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20suggestion) 时，请附上 **DOI、图号，以及你觉得哪两格衔接得好**。[反馈解读或标注问题](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20correction) 时，注明对应面板，方便逐格核对。

## 📌 引用、版权与致谢

引用论文结果或图片时，请引用原论文并注明图号。引用本项目整理的模板或中文解读时，可使用下面的格式，并补上访问日期。

> [zhangj1115](https://github.com/zhangj1115). *Bulk RNA-seq Figure Gallery · 转录组论文组图指南*. [https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)

原图版权归原作者及相应权利人所有。项目供非商业学习交流，图片文件保持原样，定位框是可以关闭的网页标记。请查阅[逐图许可及第三方素材说明](docs/figures.md)。组图顺序、取舍建议和证据边界是本项目的解读。

感谢原论文作者、[PubMed Central](https://pmc.ncbi.nlm.nih.gov/) 和 [Europe PMC](https://europepmc.org/)。画廊界面及本页编排参考了 [daydayup-xq 的 CNS Paper Figure Gallery](https://github.com/daydayup-xq/cns-paper-figure-gallery)。
