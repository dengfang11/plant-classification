import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../../data/data.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox);

const data = sandbox.window.BOTANY_DATA;
for (const file of ["vocabulary","matching","scoring"]) {
  vm.runInNewContext(readFileSync(new URL("../"+file+".js", import.meta.url),"utf8"),sandbox);
}
const {query,scoreFamily,rank}=sandbox.window.Botany;
function top(input) {
  const tokens=query(input);
  return data.families.map(f=>scoreFamily(f,tokens)).sort(rank).slice(0,5)
    .map(item=>item.family.nameCn+":"+item.score);
}

const cases = [
  ["木兰科", {
    "叶形": "单叶 互生 托叶环痕",
    "花序类型": "花大 单生",
    "花部构造": "雄蕊多数 心皮多数 螺旋排列 子房上位",
    "果实类型": "聚合蓇葖果",
  }],
  ["唇形科", {
    "植株类型": "草本 茎常四棱形 芳香油",
    "叶形": "单叶 对生 无托叶",
    "花部构造": "唇形花冠 2强雄蕊 子房上位",
    "果实类型": "4枚小坚果",
  }],
  ["菊科", {
    "花序类型": "头状花序 总苞",
    "花部构造": "聚药雄蕊 冠毛 子房下位",
    "果实类型": "瘦果 冠毛",
  }],
  ["禾本科", {
    "植株类型": "草本 茎圆柱形 中空有节",
    "叶形": "互生 叶舌 叶耳 平行脉",
    "花序类型": "小穗 穗状花序 圆锥花序",
    "果实类型": "颖果",
  }],
];

let failures = 0;
for (const [expected, query] of cases) {
  const results = top(query);
  console.log(`${expected}: ${results.join(" | ")}`);
  if (!results[0].startsWith(`${expected}:`)) failures += 1;
}

if (failures) {
  console.error(`${failures} smoke search case(s) failed.`);
  process.exit(1);
}
