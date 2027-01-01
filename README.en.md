<div align="center">

🌐 [简体中文](README.md) · **English**

<a href="https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/"><img src="src/assets/banner.svg" width="920" alt="Open the Omics Figure Gallery. The six panels illustrate a possible layout."></a>

# Omics Figure Gallery

**A gallery of figure ideas to help you tell a compelling scientific story with omics data.**

[**常规转录组（Bulk RNA-seq）**](bulk.html) · 150 figures　·　[**空间转录组（Spatial Transcriptomics）**](spatial.html) · 200 figures

[![Figures 350](https://img.shields.io/badge/Figures-350-0c766d)](docs/figures.html) [![Papers 349](https://img.shields.io/badge/Papers-349-314555)](docs/figures.html) [![Templates 24](https://img.shields.io/badge/Templates-24-366caa)](#templates) [![Journals 34](https://img.shields.io/badge/Journals-34-7652a4)](docs/figures.html) [![Comparisons 9](https://img.shields.io/badge/Comparisons-9-a15a27)](bulk.html#pairs) [![Simulated 3](https://img.shields.io/badge/Simulated-3-6f5395)](spatial.html#pairs) [![GitHub Stars](https://img.shields.io/github/stars/zhangj1115/bulk-rna-seq-figure-gallery?style=social)](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery)

[**🏠 Home**](index.html) · [**🌐 Open the gallery**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) · [**🧩 Choose a template**](#templates) · [**🔍 Compare figures**](#comparisons) · [**📚 Paper index**](docs/figures.html) · [**❤️ Support the author**](#support)

</div>

I think the most valuable thing this gallery does is help researchers answer one question.

> I’ve finished my omics analysis and have dozens of plots. Which ones should I choose, and in what order, to build a convincing figure?

The interactive guide and downloadable outlines are in **Simplified Chinese**. This page includes the Chinese names of key controls so you can find them in the gallery.

## 📊 Inside the collection

Start with **常规转录组（Bulk RNA-seq）** to compare expression across samples. Choose **空间转录组（Spatial Transcriptomics）** to locate changes in tissue and examine which cells are neighbors.

**v0.5.0 local preview** · **350 figures** from **349 papers in 34 journals**, with **24 templates** to choose from.

Papers are deduplicated by DOI. A paper with one figure in each gallery counts as one paper and two figures.

| Gallery | Papers | Years | Journals | Figures | Reading steps | Templates | Comparisons |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [常规转录组（Bulk RNA-seq）](bulk.html) | Included | 2019–2026 | 27 | 150 | 494 | [12](bulk.html#templates) | [9](bulk.html#pairs) |
| [空间转录组（Spatial Transcriptomics）](spatial.html) | Included | 2022–2026 | 24 | 200 | 1620 | [12](spatial.html#templates) | [3](spatial.html#pairs) simulated |

The spatial gallery also includes **4 simulated examples**, excluded from paper and figure counts. Both galleries are indexed. Spatial plates and detailed readings are local only. Revised drafts await human review.

**Figures by journal family**

| Journal family | 常规转录组（Bulk RNA-seq） | 空间转录组（Spatial Transcriptomics） |
| :--- | ---: | ---: |
| Cell | **60** (3 flagship, 57 other) | **57** (25 flagship, 32 other) |
| Nature | **59** (6 flagship, 53 other) | **110** (32 flagship, 78 other) |
| Science | **31** (2 flagship, 29 other) | **33** (15 flagship, 18 other) |

Bulk samples include tissues, sorted cells and cultured cell populations. For studies that combine methods, the index identifies the panels that use bulk RNA-seq. Bulk counts exclude figures based solely on aggregated single-cell measurements.

## 🌐 Open the gallery

**常规转录组（Bulk RNA-seq）**

[**Explore the figures →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) Filter by research question, plot type, journal or publication year. Expand **更多筛选** (more filters) to narrow the results by species, disease context or study design. Open a figure and select a reading step to zoom in on the relevant panels.

**Why put the volcano plot in the middle?**

[![Wang et al., Science, Figure 1. Gene categories, a volcano plot highlighting Snhg9, and qPCR measurements in three groups of mice.](data/figures/10.1126_science.ade0522.jpg)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9)

<sub>Wang et al. · Science (2023) · Fig. 1 · [Paper](https://doi.org/10.1126/science.ade0522) · [Caption](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688608/#F1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · Unmodified</sub>

In [Wang et al., Fig. 1](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9), panel B highlights *Snhg9*. Cover the panels on either side. Which questions does that single point leave unanswered?

| Panel | What does the reader want to know? | What would you lose without it? |
| :--- | :--- | :--- |
| **A · Gene categories** | Why focus on long noncoding RNAs? | The steps that narrowed the full set of differentially expressed genes to a candidate pool. |
| **B · Volcano plot** | Where does *Snhg9* fall among the candidates? | A comparison of its effect size and statistical significance with those of the other candidates. |
| **C · qPCR** | Does another method show the same direction of change? | An independent measurement and a view of the variation among mice within each group. |

Together, these panels support a difference in *Snhg9* expression between groups. A title that makes a claim about its function would need evidence from functional experiments.

**空间转录组（Spatial Transcriptomics）**

[**Explore the figures →**](spatial.html) Filter by tissue, research question or spatial platform. Open a figure and select a reading step to see how each panel connects cell identity to tissue location.

**Why map the clusters back onto the tissue after showing a UMAP?**

[![Eichin et al., Figure 3. Lymph node overview, endothelial subclusters on UMAP, tissue locations and marker genes. Open the panel guide.](https://media.springernature.com/full/springer-static/image/art%3A10.1038%2Fs41467-025-64981-z/MediaObjects/41467_2025_64981_Fig3_HTML.png)](spatial.html#fig-10.1038/s41467-025-64981-z)

<sub>Eichin et al. · Nature Communications (2025) · Fig. 3 · [Paper](https://doi.org/10.1038/s41467-025-64981-z) · [Caption](https://pmc.ncbi.nlm.nih.gov/articles/PMC12623973/figure/Fig3/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · Unmodified</sub>

[Eichin et al., Fig. 3](spatial.html#fig-10.1038/s41467-025-64981-z) shows Visium HD data from two patients with breast cancer, each with one metastatic and one nonmetastatic lymph node. Cover **c** and look at the blue points in **b**. You can see a difference between groups. Can you tell which part of the node it affects?

| Panel | What does the reader want to know? | What would you lose without it? |
| :--- | :--- | :--- |
| **a · Tissue overview** | In patient 5, where are the cancer cells in orange relative to the dotted capsule outline? | The anatomical landmarks needed to relate endothelial patterns to the tumor. |
| **b · Subclustering** | After joint clustering of PROX1-positive lymphatic endothelial cells from all four samples, which subsets appear in each patient and condition? | A common classification for comparing the colors across sections. |
| **c · Spatial mapping** | Follow the blue subcapsular sinus floor cells along the capsule and the orange medullary sinus cells deeper in the node. Which regions remain in each metastatic node? | UMAP distances reflect expression similarity. Panel b alone cannot locate the change beneath the capsule or in the medulla. |
| **d · Marker genes** | How do TNFRSF9, NTS and CLEC4M support the floor, ceiling and medullary sinus labels, respectively? | A way to check the molecular evidence behind the labels. |

**Check the legends.** Orange marks cancer cells in a and medullary sinus endothelial cells in b and c. Track a given subset between b and c.

**How far can the title go?** Both metastatic nodes showed less subcapsular sinus floor signal. Patient 5 retained some medullary sinus signal. Comparing different nodes within each patient cannot establish which subset disappeared first.

**For your own figure**, keep a tissue map like c in the main figure when the claim concerns a boundary. Mark the boundary and match the cluster colors to the UMAP. To claim a shift toward the boundary, compare distances across independent samples. Try the [cell localization template](spatial.html#templates/margin).

<details>
<summary>Keyboard shortcuts, color palettes and offline use</summary>

- Press `/` to search. Separate keywords with spaces. Use `←` and `→` to browse figures and `Esc` to close the viewer.
- Select a color swatch to copy its HEX value or select `R` to copy the palette as an R vector. Colors are estimates sampled from the image.
- [Download the project ZIP](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/archive/refs/heads/main.zip), extract it and open `index.html`. Links to original papers require an internet connection.
- See the [release history](CHANGELOG.md) or download a version from [GitHub Releases](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases). To build a standalone HTML file, install Node.js and run `node scripts/package-offline.mjs` from the repository root.

</details>

<a id="templates"></a>

## 🧩 Choose a figure template

[**Start with a research question →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates) Try the **four-panel layout** (核心版, A–D) for the main conclusion. Switch to **six panels** (扩展版, A–F) to add independent validation or explain divergent results. Select any panel to see its question, the data it needs and when you could leave it out.

### 常规转录组（Bulk RNA-seq）

| Research question | Template | Suggested order | Examples |
| :--- | :--- | :--- | ---: |
| Which functions differ between groups? | [From differential expression to pathways](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/pathway) | Define the contrast → identify changes → interpret function | 15 |
| Why focus on one gene? | [Candidate selection](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/candidate) | Define the pool → narrow the list → check the candidate | 15 |
| Which changes recur across contrasts? | [Shared and distinct responses](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/shared) | Align directions → compare overlaps → inspect effect sizes | 13 |
| Does the treatment effect depend on context? | [Two factors and interactions](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/context) | Fix the reference → compare within groups → test the difference in effects | 15 |
| How far does expression return toward baseline? | [Intervention and recovery](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/rescue) | Define the abnormality → look for reversal → measure recovery | 6 |
| When does a response start and how long does it last? | [Time courses](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/time) | Order time points → separate trajectories → identify turning points | 11 |
| Which expression changes might explain a phenotype? | [From phenotype to function](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/phenotype) | Measure the phenotype → look for an explanation → revisit function | 11 |
| Which genes or modules are associated with a trait? | [Trait associations](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/trait) | Match individuals → measure associations → examine individual features | 13 |
| Which cell types might contribute to a tissue signal? | [Cellular origin](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/origin) | Locate the tissue signal → propose a cell type → check within groups | 15 |
| How closely does a model resemble a reference tissue? | [Identity and maturity](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/identity) | Choose a reference → compare overall profiles → identify gaps | 10 |
| Does another measurement support the RNA result? | [Connecting molecular layers](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/omics) | Follow the RNA signal → match measurements → compare directions | 13 |
| Does a result hold in other samples? | [Replication across cohorts](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/replicate) | Define the finding → check another cohort → describe where it holds | 13 |

Each figure belongs to one template according to the step that readers can learn most from. The counts reflect the selection of examples in this gallery.

### 空间转录组（Spatial Transcriptomics）

[Browse spatial templates](spatial.html#templates) · [Compare simulated examples](spatial.html#pairs) · [Open the spatial workspace](spatial.html#studio). For the full list of spatial templates and case counts, see the [Chinese guide](README.md#空间转录组).

**Plan a figure with your own results in Bulk.** Open [我要组图 (Plan a figure)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#design). Use **一句话填入** to describe your design and results in one sentence in Chinese. Check the suggested panels for the main figure and supplement, then review the draft title.

Try moving the GSEA panel to the supplement in the default example. Watch the title change, then open **证据检查** (evidence check) to see which evidence could support the pathway claim. The tool uses your selections. It does not analyze expression matrices or assess statistical significance.

Select **带入工作台** to edit the title and panel order in [我的工作台 (My workspace)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#studio). Export a Markdown outline or an SVG sketch. Your browser stores your plans and favorites locally.

<details>
<summary>Example prompt for reviewing a figure with AI</summary>

Attach your exported outline and a summary of results you can share.

```text
My research question is [question]. My results are [findings and direction of each comparison].
For each panel, identify the claim it supports and what evidence I would lose by removing it.
If two panels answer the same question, which should I keep and why?
Flag any claims in the title that need more evidence. Do not invent experiments, values or statistical significance.
```

</details>

<a id="comparisons"></a>

## 🔍 Compare the same plot type across papers

[**Compare two volcano plots →**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs) Ask what each volcano plot needs to establish. Then look at the authors’ choice of the next panel.

| Paper | Role of the volcano plot | What comes next? |
| :--- | :--- | :--- |
| [Wang et al., Science 2023, Fig. 1](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9) | Highlight *Snhg9* among candidate long noncoding RNAs. | **qPCR** checks the expression change for this candidate. |
| [Hoagland et al., Science 2025, Fig. 4](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-osm) | Compare expression changes after OSM loss and restoration. | A **clustered heatmap** distinguishes genes that return to baseline from those that increase only after OSM is restored. |

Explore [how authors choose heatmap rows](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/heatmap), [when enrichment plots reveal or test a pathway](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/enrichment), or [why two WGCNA analyses lead to different next steps](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/wgcna).

## 📚 Paper index

[**Search both galleries →**](docs/figures.html) by DOI, title, author, journal, template or year. Open a figure to visit its gallery.

[**Open the full paper and figure index →**](docs/figures.md) The index groups papers by template. Use `Ctrl + F` or `⌘ + F` to search for a DOI, author or journal.

- Select a **research question** to return to the panel guide.
- Select the **DOI** to open the paper or the **figure number** to read the original caption.
- Check the **Bulk panels** and **license and credits** columns to identify the RNA-seq results and any separate terms for the images.

For example, the index lists only **A–B** as bulk panels in Wang et al., Fig. 1. Panel C uses qPCR to check the finding.

<a id="support"></a>

## ❤️ Support the author

- **Star and share.** [Star the repository](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery) or use **支持作者** in the gallery to copy a link for your lab.
- **Recommend a paper.** [Suggest a figure](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20suggestion) with the DOI, figure number and two panels you would like us to explain. Journal suggestions are welcome too.
- **Report a correction.** [Flag an issue](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Figure%20correction) with the paper, figure number and panel letters.
- **Sponsor the project.** [Contact the author through GitHub Issues](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new?title=Resource%20support) and briefly describe what you can offer. Issues are public. Please keep API keys, payment details and private contact information out of your post.

## 📌 Citation, copyright and acknowledgments

When referring to an original figure or research finding, cite the paper and specify the figure number and panel letters. When citing the gallery’s panel guides or templates, include the version and access date.

> [zhangj1115](https://github.com/zhangj1115). *Omics Figure Gallery*. Version [version], accessed [date]. [Online gallery](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/)

**Copyright and licensing.** Original figures remain the property of their respective rights holders. The gallery displays unmodified figures with optional panel highlights. Check the [figure licenses and third-party credits](docs/figures.md) before reuse. The panel guides, layout suggestions and discussions of what the evidence supports are intended for noncommercial learning.

**Acknowledgments.** Thanks to the paper authors, [PubMed Central](https://pmc.ncbi.nlm.nih.gov/), [Europe PMC](https://europepmc.org/) and [daydayup-xq’s CNS Paper Figure Gallery](https://github.com/daydayup-xq/cns-paper-figure-gallery), which inspired the interface and README layout.
