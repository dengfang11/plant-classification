(() => {
  const {fields,names,compare}=window.Botany;
  function weight(t) {
    if (/子房|胎座|雄蕊|心皮|合蕊柱|花冠|花粉块/.test(t.key)) return 3;
    if (/色$/.test(t.key)||t.raw) return 1;
    return [1,1.5,2,2,2.5,1][fields.indexOf(t.home)] || 1;
  }
  function assess(family,tokens,profile) {
    const evidence={}, highlights={}, details=[];
    let score=0, earned=0, possible=0, directMatches=0;
    const counts={一致:0,兼容:0,冲突:0,未知:0};
    const observed=new Set(),supported=new Set();
    for (const t of tokens) {
      if (t.taxon) {
        if (names(family).some(n=>n.includes(t.key))) {
          score+=20;
          directMatches++;
          (evidence.分类 ||= new Set()).add(t.key);
        }
        continue;
      }
      const prefix=t.neg?(/^(互生|对生|轮生|全缘|单叶|复叶|子房)/.test(t.key)?"非":"无"):"";
      const label=(t.organ||"")+prefix+t.key;
      const {status,field,source}=compare(t,profile.traits);
      observed.add(t.field);
      counts[status]++;
      details.push(label+" · "+status+(field?"（"+field+"）":""));
      if (status==="未知") continue;
      const w=weight(t);
      const credit={一致:1,兼容:0.5,冲突:0}[status];
      possible+=w;
      earned+=w*credit;
      score+=w*(credit||-1.25);
      if (credit) {
        supported.add(t.home||t.field);
        directMatches++;
        (evidence[field] ||= new Set()).add(label);
        (highlights[field] ||= new Set()).add(source);
      }
    }
    const rate=possible?Math.round(100*earned/possible)+"%":"—";
    const level=earned===0?"不足":earned>=8&&supported.size>=3?"较充分":earned>=4&&supported.size>=2?"中等":"有限";
    const advice=counts.冲突?"优先复核冲突性状":level==="较充分"?"对照检索表复核":"继续观察其他特征";
    const metrics={"已输入性状":details.length+" 项",...Object.fromEntries(Object.entries(counts).map(([k,v])=>[k+"性状",v+" 项"])),
      未观察字段:(fields.length-observed.size)+" 项",性状匹配率:rate,证据充分程度:level,建议:advice};
    return {family,profile,score,rate,directMatches,evidence,details,metrics,highlights};
  }
  function scoreFamily(f,tokens) {
    const main=assess(f,tokens,f);
    if (!f.supplement) return main;
    const alt=assess(f,tokens,f.supplement);
    return alt.score>main.score || (alt.score===main.score && tokens.some(t=>t.taxon&&f.aliases.some(a=>a.toLowerCase().includes(t.key)))) ? alt : main;
  }
  Object.assign(window.Botany,{scoreFamily,rank:(a,b)=>b.score-a.score||b.directMatches-a.directMatches||a.family.number-b.family.number});
})();
