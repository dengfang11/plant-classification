import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../data.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox);

const data = sandbox.window.BOTANY_DATA;
const fields = data.meta.fields;

const terms = [
  "草本", "木本", "乔木", "灌木", "藤本", "水生", "肉质", "寄生", "单叶", "复叶", "互生", "对生", "轮生",
  "全缘", "托叶", "无托叶", "托叶环痕", "总状花序", "穗状花序", "头状花序", "肉穗花序", "佛焰苞",
  "花两性", "两侧对称", "雄蕊多数", "四强雄蕊", "2强雄蕊", "聚药雄蕊", "子房上位", "子房下位",
  "蒴果", "浆果", "核果", "瘦果", "小坚果", "颖果", "荚果", "双悬果", "冠毛", "四棱形", "茎常四棱形",
  "唇形花冠", "小穗", "叶舌", "叶耳", "花粉块",
];

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[()（）［］\[\]【】「」『』]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function tokenize(value) {
  const source = normalize(value);
  const tokens = new Set();
  for (const fragment of source.split(/[\s,，、。；;：:|/]+/u).filter(Boolean)) {
    for (const term of terms.map(normalize).sort((a, b) => b.length - a.length)) {
      if (fragment.includes(term)) tokens.add(term);
    }
    if (fragment.length >= 2 && fragment.length <= 18) tokens.add(fragment);
  }
  return unique([...tokens]).sort((a, b) => b.length - a.length);
}

function scoreFamily(family, query) {
  let score = 0;
  const allTokens = [];
  for (const field of fields) {
    const tokens = tokenize(query[field] || "");
    allTokens.push(...tokens);
    const text = normalize(family.traits[field]);
    const searchText = normalize(family.searchText);
    for (const token of tokens) {
      if (text.includes(token)) score += 12 + Math.min(6, token.length * 0.6);
      else if (searchText.includes(token)) score += 4;
    }
  }
  return { family, score, tokens: allTokens };
}

function top(query) {
  return data.families
    .map((family) => scoreFamily(family, query))
    .sort((a, b) => b.score - a.score || a.family.number - b.family.number)
    .slice(0, 5)
    .map((item) => `${item.family.nameCn}:${item.score.toFixed(1)}`);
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
