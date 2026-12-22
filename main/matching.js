(() => {
  const {fields,lexicon,parents,groups} = window.Botany;
  const [plant,leaf,inflo,flower,fruit,special] = fields;
  const names = f => [f.nameCn,f.nameLatin,f.orderCn,f.orderLatin,f.section,f.clade,...(f.aliases||[])].filter(Boolean).map(x=>x.toLowerCase());
  const taxa = new Set(window.BOTANY_DATA.families.flatMap(names));
  const pattern = new RegExp([...lexicon.keys()].sort((a,b)=>b.length-a.length)
    .map(k=>/^[a-z]/.test(k) ? "\\b"+k+"\\b" : k).join("|"),"gu");
  const negative = /(?:不具有|未具有|不带|没有了|无|没有|不具|未具|不含|缺少|缺乏|缺|非|不是|不|without |not |no )(?:任何|明显|具|有|被)?$/;
  const suffix = /^(?:缺失|不存在|缺如|缺(?!少)|无(?![\u4e00-\u9fff]))/;
  const scoped = new Set(["毛","柔毛","绒毛","刚毛","腺毛","刺","肉质","革质","线形","披针形","卵形","心形","箭形","盾形","扁平","三棱形","有齿","锯齿","全缘"]);
  function organFor(prefix,field) {
    const organ = prefix.match(/叶片|叶背|叶面|叶柄|叶|茎|枝|花瓣|花萼|花冠|花|果实|果|种子|根/g)?.pop();
    if (organ) return ({叶片:"叶",果实:"果"})[organ] || organ;
    return ({[plant]:"茎",[leaf]:"叶",[flower]:"花",[fruit]:"果"})[field] || "";
  }
  function parse(value,field="",query=false) {
    const result=[];
    const text = value.toLowerCase().normalize("NFKC")
      .replace(/([24二四])\s+强雄蕊/g,"$1强雄蕊")
      .replace(/exstipulate|stipules? absent/g,"无托叶").replace(/glabrous/g,"无毛")
      .replace(/无毛被/g,"无毛").replace(/毛被有或无|有毛或无毛|无毛或有毛/g,"有毛,无毛").replace(/叶边|叶缘/g,"叶")
      .replace(/与叶对生/g,"相对叶着生").replace(/不对称/g,"非对称")
      .replace(/(托叶|花被|毛被|乳汁|叶柄)(?:有或无|可有可无|无或有|有时缺失)/g,"有$1,无$1")
      .replace(/有或无(托叶|花被|乳汁)/g,"有$1,无$1")
      .replace(/(叶|茎|花|果)(无毛)或被毛/g,"$1无毛,$1有毛");
    for (const part of text.split(/[,、。;:|/\n()]+/)) {
      let chunk=part.trim();
      if (query && !field && chunk.includes(" ")) {
        chunk=chunk.split(/\s+/).filter(word=>{
          if (!taxa.has(word)) return true;
          result.push({key:word,taxon:true});
          return false;
        }).join(" ");
      }
      if (!chunk) continue;
      if (query && !field && (taxa.has(chunk)||[...taxa].some(t=>chunk.length>=2&&t.startsWith(chunk)&&!lexicon.has(chunk)))) {
        result.push({key:chunk,taxon:true});
        continue;
      }
      let end=0;
      const start=result.length;
      for (const m of chunk.matchAll(pattern)) {
        const before=chunk.slice(end,m.index).replace(/([一-龥]) +$/,"$1");
        const prefix=chunk.slice(0,m.index);
        end=m.index+m[0].length;
        const after=chunk.slice(end);
        let {key,field:home}=lexicon.get(m[0]);
        if (/(未观察|不详|未知|未描述|未见|不确定)\s*$/.test(before) || /^(未知|不详|未观察|未描述|不确定)/.test(after)) continue;
        if (key==="毛" && (/羽$|睫$|纤$|毫$/.test(prefix)||/^(状|茛|白杨|地黄)/.test(after))) continue;
        if (key==="刺" && /^激|^莲花/.test(after)) continue;
        const organ=scoped.has(key) ? organFor(prefix,field || (["毛","柔毛","绒毛","刚毛","腺毛","刺","肉质","扁平","三棱形"].includes(key)?"":home)) : "";
        if (organ) home = /叶/.test(organ)?leaf:/花/.test(organ)?flower:/果|种子/.test(organ)?fruit:plant;
        if (/^花.*色$/.test(key) && !m[0].includes("花") && (field!==flower && !prefix.includes("花") || /苞|果|叶|种子/.test(prefix))) continue;
        if (["对生","轮生","互生"].includes(key) && /花序|花瓣|花被|雄蕊|萼片|小叶/.test(prefix)) continue;
        const neg=negative.test(before)||suffix.test(after);
        const source=(before.match(negative)?.[0]||"")+m[0]+(after.match(suffix)?.[0]||"");
        result.push({key,neg,organ,home,field:field||home,source});
      }
      if (!query) continue;
      if (start===result.length && !field && !chunk.includes(" ") && !/未观察|不详|未知|未描述|未见|不确定/.test(chunk)) {
        result.push({key:chunk,raw:true,field:special,taxon:[...taxa].some(t=>t.includes(chunk))});
        continue;
      }
      // Keep unrecognised words searchable, including genus names and free notes.
      for (const w of chunk.split(/\s+/)) {
        if (w.length<2 || /未观察|不详|未知|未描述|未见|不确定/.test(w)) continue;
        if (!field && taxa.has(w)) result.push({key:w,taxon:true});
        else if (!end || (!/[a-z]/.test(w) && !w.match(pattern) && !/^(叶片|叶子|植株|具有|没有|呈现)$/.test(w))) {
          result.push({key:w,raw:true,field:field||special,taxon:!field && [...taxa].some(t=>t.includes(w))});
        }
      }
    }
    return result;
  }
  function query(traits,global="") {
    const list=[...parse(global,"",true),...fields.flatMap(f=>parse(traits[f]||"",f,true))];
    return [...new Map(list.map(t=>[[t.key,t.neg,t.organ,t.raw?t.field:"",t.taxon].join("/"),t])).values()];
  }
  const cache=new WeakMap();
  function index(traits) {
    if (!cache.has(traits)) cache.set(traits,fields.flatMap(f=>parse(traits[f]||"",f)));
    return cache.get(traits);
  }
  function ancestors(k) {
    const keys=[k];
    while (parents.has(k)) keys.push(k=parents.get(k));
    return keys;
  }
  function related(a,b) {
    return a===b || a===special || b===special || [inflo,flower].includes(a)&&[inflo,flower].includes(b);
  }
  function compare(t,traits) {
    const unknown={status:"未知"};
    if (t.raw) {
      const f=fields.find(f=>{
        if (t.field!==special && f!==t.field) return false;
        const text=(traits[f]||"").toLowerCase();
        const i=text.indexOf(t.key);
        return i>=0 && !negative.test(text.slice(0,i)) && !suffix.test(text.slice(i+t.key.length));
      });
      return f ? {status:"一致",field:f,source:t.key} : unknown;
    }
    const targets=ancestors(t.key);
    let yes,no,partial;
    for (const r of index(traits)) {
      if (t.organ && r.organ!==t.organ) continue;
      const specific=/托叶|叶舌|叶耳|叶鞘|茎四棱|佛焰苞|冠毛|子房|雄蕊|胎座|花冠|花序|花被|乳汁|芳香油/;
      if (!related(r.field,t.home) && r.field!==t.field && !r.organ && !specific.test(r.key)) continue;
      const keys=ancestors(r.key);
      const same=keys.includes(t.key);
      const broader=targets.includes(r.key);
      const exclusive=targets.some(a=>groups.has(a)&&keys.some(b=>a!==b&&groups.get(a)===groups.get(b)));
      if (same && !r.neg || broader && r.neg) {
        if (r.neg===t.neg) yes=r;
        else no=r;
      } else if (exclusive && !r.neg) {
        if (t.neg) yes=r;
        else no=r;
      } else if (broader && !r.neg && !t.neg) partial=r;
    }
    const hit=yes||partial||no;
    if (!hit) return unknown;
    const mixed=yes && no && (yes.key===no.key || t.neg || yes.neg!==no.neg);
    return {status:mixed || (!yes&&partial)?"兼容":yes?"一致":"冲突",field:hit.field,source:hit.source};
  }
  Object.assign(window.Botany,{query,compare,names});
})();
