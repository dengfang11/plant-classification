// Apply after extraction. Keep the source numbering for citations.
export function correct(data) {
  const find = name => data.families.find(f => f.nameLatin === name);
  const duck = find("Lemnaceae");
  if (duck) {
    const arum = find("Araceae");
    arum.aliases = [duck.nameCn, duck.nameLatin, "浮萍亚科", "Lemnoideae"];
    arum.supplement = duck;
    data.families = data.families.filter(f => f !== duck);
  }
  find("Juncaceae").aliases = ["灯芯草科"];
  const headers = ["木兰类是", "单子叶植物是", "真双子叶植物是", "超蔷薇类是"];
  const superAster = ["Santalales", "Caryophyllales"];
  const asters = "Ericales Cornales Aquifoliales Asterales Dipsacales Apiales Lamiales Solanales Gentianales Boraginales".split(" ");
  for (const f of data.families) {
    if (f.nameLatin === "Stemonaceae") Object.assign(f, {orderCn:"露兜树目", orderLatin:"Pandanales"});
    if (f.orderLatin === "Chloranthales") f.section = "金粟兰类";
    if (f.orderLatin === "Saxifragales") f.clade = "超蔷薇类";
    if (superAster.includes(f.orderLatin)) f.clade = "超菊类";
    if (asters.includes(f.orderLatin)) f.clade = "菊类";
    for (const h of headers) {
      const s = f.traits.特殊特征;
      const i = s.indexOf(" " + h);
      if (i < 0) continue;
      (data.sourceNotes ||= {})[f.id] = s.slice(i);
      f.traits.特殊特征 = s.slice(0,i);
    }
    f.searchText = [f.nameCn,f.nameLatin,f.section,f.clade,f.orderCn,f.orderLatin,...(f.aliases||[]),
      ...Object.values(f.traits), ...Object.values(f.supplement?.traits || {})].filter(Boolean).join(" ");
  }
  data.sections = [...new Set(data.families.map(f=>f.section))];
  for (const o of data.orders) {
    const members = data.families.filter(f=>f.orderLatin===o.nameLatin);
    o.count = members.length;
    o.section = members[0].section;
  }
  data.meta.familyCount = data.families.length;
  return data;
}
