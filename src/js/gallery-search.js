'use strict';
// Keep gallery-specific vocabulary separate from common plot names.
function createGallerySearch({fields,aliases={}}){
  const synonyms={
    volcano:'火山图',volcanoplot:'火山图','volcano-plot':'火山图','火山':'火山图',
    heatmap:'热图','热力图':'热图','热力':'热图',venn:'韦恩图','韦恩':'韦恩图',
    'k-means':'聚类','主成分分析':'pca','主成分':'pca','富集分析':'通路富集',
    enrichment:'通路富集',...aliases
  };
  const index=new WeakMap();
  function text(it){
    if(!index.has(it)){
      const parts=[
        it.id,it.title,it.author,it.journal,it.short,it.family,it.year,it.doi,it.pmc,it.pmid,
        it.fig&&'Fig. '+it.fig,it.fig&&'Figure '+it.fig,it.topic,it.q,it.route,it.finding,
        it.tags.join(' '),it.limit,...it.steps.flatMap(step=>step.slice(1,3)),...fields(it)
      ];
      index.set(it,parts.join(' ').toLowerCase());
    }
    return index.get(it);
  }
  // A DOI resolver link and its bare DOI identify the same paper.
  return query=>{
    const terms=query.trim().toLowerCase().replace(/^(?:(?:https?:\/\/)?(?:dx\.)?doi\.org\/|doi:\s*)/,'').split(/\s+/)
      .map(word=>Object.hasOwn(synonyms,word)?synonyms[word]:word).filter(Boolean);
    const tests=terms.map(word=>/^10\.\d+\//.test(word)
      ? it=>it.doi?.toLowerCase()===word
      : it=>text(it).includes(word));
    return it=>tests.every(test=>test(it));
  };
}
