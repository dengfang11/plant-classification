import assert from "node:assert/strict";
globalThis.window={};
await import("../../data/data.js");
for (const file of ["vocabulary","matching","scoring"]) await import("../"+file+".js");
const {query,compare,scoreFamily,fieldConfig}=window.Botany;
const cases=[
  ["2 强雄蕊","二强雄蕊","一致","花部构造"],
  ["叶有刺","茎有刺","未知"],["叶无毛","毛茛属","未知"],
  ["无托叶","有托叶","冲突"],["有托叶","无托叶","冲突"],["无托叶","托叶缺失","一致"],
  ["无托叶","托叶有或无","兼容"],["无托叶","未描述托叶","未知"],["无托叶","单叶","未知"],
  ["无毛","疏被短柔毛","冲突"],["有毛","密被柔毛","一致"],["无毛","毛被缺失","一致"],
  ["叶非对生","叶互生","一致"],["叶非对生","叶轮生","一致"],["叶非对生","对生叶","冲突"],
  ["花白色","花白色或淡黄色","一致","花部构造"],["无花被","花被片6枚","冲突","花部构造"],
  ["子房下位","子房半下位","冲突","花部构造"],["无乳汁","常具乳汁","冲突","植株类型"],
  ["叶边没有锯齿","全缘","一致"],["全缘","叶边没有锯齿","未知"],
  ["叶无毛","茎无毛","未知"],["叶无毛","茎无毛，叶有毛","冲突"],
  ["叶对生","花序与叶对生","未知"],["opposite leaves","对生叶","一致"],
  ["exstipulate","具托叶","冲突"],["without stipules","缺少托叶","一致"],
  ["glabrous","具柔毛","冲突"],["羽状复叶","复叶","兼容"],["复叶","羽状复叶","一致"],
  ["头状花序","花头状排列","一致","花序类型"],["茎四棱","茎常四棱形","一致","特殊特征"],
  ["二强雄蕊","2强雄蕊","一致","花部构造"],["无托叶","托叶环痕","冲突"],
];
for(const [value,description,status,field="叶形"] of cases){
  const ts=query({[field]:value});
  assert.equal(ts.length,1,value);
  assert.equal(compare(ts[0],{[field]:description}).status,status,value+" / "+description);
}
const f={traits:{叶形:"无托叶",花部构造:"花两性",特殊特征:"花序与叶对生"}};
const run=input=>scoreFamily(f,query(input));
assert.equal(run({花序类型:"花两性"}).rate,"100%");
assert.equal(run({叶形:"对生"}).rate,"—");
const sample=run({叶形:"无托叶 exstipulate 没有托叶"});
assert.equal(sample.metrics.已输入性状,"1 项");
assert.equal(sample.metrics.未观察字段,"5 项");
assert.equal(sample.metrics.证据充分程度,"有限");
assert.equal(run({叶形:"无托叶 互生"}).score,sample.score);
assert.equal(run({叶形:"无托叶 互生"}).rate,"100%");
assert.equal(run({叶形:"托叶"}).rate,"0%");
assert.equal(scoreFamily({traits:{叶形:"托叶有或无"}},query({叶形:"无托叶"})).rate,"50%");
for(const {key,chips} of fieldConfig) for(const chip of chips) {
  const ts=query({[key]:chip});
  assert.equal(ts.length,1,chip);
  assert.ok(window.BOTANY_DATA.families.some(f=>scoreFamily(f,ts).directMatches),chip);
}
console.log(cases.length+" semantic cases, scoring checks and all chips passed.");
