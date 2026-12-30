<div align="center">

🌐 [简体中文](README.md) · **English**

<a href="https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/"><img src="src/assets/banner.svg" width="920" alt="Open the Bulk RNA-seq Figure Gallery. The six panels illustrate a possible layout."></a>

# 🧬 Bulk RNA-seq Figure Gallery

**You have a volcano plot, a heatmap and an enrichment plot. What question can they answer together?**

[**🌐 Open gallery**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/) · [**🧩 Choose a template**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates) · [**🔍 Compare figures**](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs) · [**📚 Figure sources**](docs/figures.md) · [**Release history**](CHANGELOG.md)

</div>

Explore **150 figures from 150 papers** in Cell, Nature, Science and their journal families. The gallery includes 494 reading steps, 12 figure templates and 9 side-by-side comparisons. The interactive guide and its downloadable outlines are in **Simplified Chinese**. This page links directly to each template and the original papers.

## 🔬 Why put the volcano plot in the middle?

[![Wang et al., Science, Figure 1. Transcript categories, a volcano plot highlighting Snhg9, and qPCR measurements.](data/figures/snhg9.jpg)](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-snhg9)

<sub>Wang et al. · Science (2023) · Fig. 1 · [Paper](https://doi.org/10.1126/science.ade0522) · [Caption](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688608/#F1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · Unmodified</sub>

- **A · Define the candidate pool.** Of 1,471 differentially expressed genes, 60 were classified as non-protein-coding. The largest category contained 42 lncRNA genes.
- **B · Locate the candidate.** The highlighted point places *Snhg9* on the side with lower expression in conventional mice than in germ-free mice.
- **C · Check the direction.** qPCR measures the same two groups and adds antibiotic-treated mice. Each point represents one animal. These panels support an expression difference. Establishing the function of *Snhg9* takes additional evidence.

Now [compare two uses of a volcano plot](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs). [Hoagland et al., Science, Fig. 4](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#fig-osm) follow parallel contrasts with a clustered heatmap. Their question concerns patterns across genes, so readers need to see how groups of genes behave together.

[Compare two WGCNA figures](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#pairs/wgcna) to see how one paper returns to individual samples while another narrows a gene list.

## 🧩 Start with a question

| Research question | Template |
| --- | --- |
| Which functions differ between groups? | [01 · From differential expression to pathways](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/pathway) |
| Why focus on one gene? | [02 · Candidate selection](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/candidate) |
| Which changes recur across contrasts? | [03 · Shared and distinct responses](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/shared) |
| Does the treatment effect depend on context? | [04 · Two factors and interactions](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/context) |
| How far does expression return toward baseline? | [05 · Intervention and recovery](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/rescue) |
| When does a response start and how long does it last? | [06 · Time courses](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/time) |
| Which expression changes might explain a phenotype? | [07 · From phenotype to function](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/phenotype) |
| Which genes or modules are associated with a trait? | [08 · Trait associations](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/trait) |
| Which cell types might contribute to a tissue signal? | [09 · Cellular origin](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/origin) |
| How closely does a model resemble a reference tissue? | [10 · Identity and maturity](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/identity) |
| Does another measurement support the RNA result? | [11 · Connecting molecular layers](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/omics) |
| Does a result hold in other samples? | [12 · Replication across cohorts](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#templates/replicate) |

Start with **核心版** (four panels). Switch to **扩展版** (six panels) when you have the additional evidence. Select a panel to see what it contributes. The sketches illustrate layouts and contain no experimental data. Edit **试写图题** to draft a title, then select **下载提纲** to save the Markdown outline before leaving the page.

## 🧭 Using the gallery

Filter figures by journal family, publication year, research question or chart type. In [我要组图](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#design), select your study design, results and research goal, or describe them in Chinese with **一句话填入** and check the suggested selections.

Try moving the GSEA panel to the supplement in the default example. Watch the draft title change, then open **证据检查** to see which evidence could support the pathway claim. The tool uses your selections and does not analyze an expression matrix or assess statistical significance.

Select **带入工作台** to edit the title and panel order in [我的工作台](https://zhangj1115.github.io/bulk-rna-seq-figure-gallery/#studio). Plans are saved in the current browser. Export a Markdown outline with the reasoning behind panel choices or an SVG sketch with the figure title.

Press `/` to search. Open a figure and select a reading step to locate its panels. Use the arrow keys to browse, and `Esc` to close. Select a swatch to copy its approximate HEX value, or `R` to copy a palette vector. Favorites are stored in the current browser.

To use a specific version offline, choose a [GitHub release](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/releases), download its source ZIP, extract it and open `index.html`. To generate a standalone HTML file with Node.js, run `node scripts/package-offline.mjs` from the repository root. The script saves the file under `output/releases/` in a folder named after the version.

## 📚 Sources and credits

The collection covers 27 journals, with one main-text figure per paper. The [source index](docs/figures.md) identifies bulk RNA-seq panels in mixed-method figures and links to DOIs, captions, article licenses and additional credits. Figures based only on aggregated single-cell measurements are excluded.

Please cite the original article and figure number when referring to published results. Original figures are unmodified and remain with the respective rights holders. Check the article license and any separate third-party terms before reuse. This guide is for noncommercial education.

Thanks to the authors, [PubMed Central](https://pmc.ncbi.nlm.nih.gov/), [Europe PMC](https://europepmc.org/) and [daydayup-xq’s CNS Paper Figure Gallery](https://github.com/daydayup-xq/cns-paper-figure-gallery), which inspired the interface and README layout.

## ♡ Support the project

[Star the repository](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery), share a figure link with a colleague, or [suggest a paper or correction](https://github.com/zhangj1115/bulk-rna-seq-figure-gallery/issues/new). Please include the DOI, figure number and relevant panels.
