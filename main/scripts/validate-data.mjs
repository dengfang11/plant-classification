import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../../data/data.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox);

const data = sandbox.window.BOTANY_DATA;
const errors = [];

if (!data?.families?.length) {
  errors.push("No family data found.");
}

if (data.families.length !== 154) {
  errors.push(`Expected 154 families from the parsed document; found ${data.families.length}.`);
}

const catalog = readFileSync(new URL("../../data/apg4.tsv",import.meta.url),"utf8").trimEnd();
const current = data.families.map(f=>[f.nameCn,f.nameLatin,f.orderCn,f.orderLatin,f.section,f.clade].join("\t").trimEnd()).join("\n").trimEnd();
if (catalog!==current) errors.push("Taxonomy differs from reviewed APG IV subset.");
if (data.meta.familyCount!==154 || data.orders.length!==49 ||
    new Set(data.families.map(f=>f.nameLatin)).size!==154 ||
    new Set(data.orders.map(o=>o.nameLatin)).size!==49) errors.push("Count or uniqueness error.");
for (const o of data.orders) {
  const members=data.families.filter(f=>f.orderLatin===o.nameLatin);
  if (!members.length || members.length!==o.count || members.some(f=>f.orderCn!==o.nameCn||f.section!==o.section))
    errors.push("Invalid order: "+o.nameLatin);
}
if (data.families.find(f=>f.nameLatin==="Araceae")?.supplement?.nameLatin!=="Lemnaceae") errors.push("Missing duckweed profile");
const nonFamilies = data.families.filter((family) => !family.nameCn.endsWith("科"));
if (nonFamilies.length) {
  errors.push(`Non-family headings leaked into data: ${nonFamilies.map((item) => item.nameCn).join(", ")}`);
}

const polluted = data.families.filter((family) =>
  Object.values(family.traits).some((value) => /参考文献|Botanical Journal|Plant Systematics/u.test(value)),
);
if (polluted.length) {
  errors.push(`Reference text leaked into traits: ${polluted.map((item) => item.nameCn).join(", ")}`);
}

const missingCore = data.families.filter((family) =>
  ["植株类型", "叶形", "花序类型", "花部构造", "果实类型"].some((field) => !family.traits[field]),
);
if (missingCore.length) {
  errors.push(`Core trait fields missing: ${missingCore.map((item) => item.nameCn).join(", ")}`);
}

const examples = [
  ["木兰科", "托叶环痕"],
  ["唇形科", "茎常四棱形"],
  ["菊科", "头状花序"],
  ["禾本科", "颖果"],
];

for (const [familyName, term] of examples) {
  const family = data.families.find((item) => item.nameCn === familyName);
  if (!family) {
    errors.push(`Missing expected family: ${familyName}`);
    continue;
  }
  if (!family.searchText.includes(term)) {
    errors.push(`${familyName} does not contain expected identifying term: ${term}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated ${data.families.length} families, ${data.orders.length} orders, ${data.sections.length} sections.`);
