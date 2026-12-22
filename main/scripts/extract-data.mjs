import { correct } from "./apg4.mjs";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const sourceDoc = path.resolve(root, "..", "被子植物常见科分类特征_副本2.docx");
const outFile = path.join(root, "data", "data.js");

const text = execFileSync("textutil", ["-convert", "txt", "-stdout", sourceDoc], {
  encoding: "utf8",
});

const fieldNames = [
  "植株类型",
  "叶形",
  "花序类型",
  "花部构造",
  "果实类型",
  "特殊特征",
];

const sectionNameByChineseNumber = new Map([
  ["一", "被子植物基部群"],
  ["二", "木兰类"],
  ["三", "单子叶植物"],
  ["四", "金鱼藻类"],
  ["五", "真双子叶植物"],
]);

const parenthesizedHeadingPattern = /^（([一二三四五六七八九十百零〇]+)）\s*([^\s]+)\s+([A-Z][A-Za-z-]+)$/u;
const numberedHeadingPattern = /^(\d+)\.\s*([^\s]+)\s+([A-Z][A-Za-z-]+)$/u;
const familyPattern = /^(\d+)\.\s*([^\s]+)\s+([A-Z][A-Za-z-]+)$/u;
const sectionPattern = /^([一二三四五])、(.+)$/u;

const lines = text
  .replace(/\r/g, "")
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean);

const families = [];
let currentSection = "";
let currentClade = "";
let currentOrder = null;
let current = null;
let currentField = null;

function pushCurrent() {
  if (!current) return;
  for (const field of fieldNames) {
    current.traits[field] = cleanValue(current.traits[field] || "");
  }
  current.searchText = [
    current.nameCn,
    current.nameLatin,
    current.section,
    current.clade,
    current.orderCn,
    current.orderLatin,
    ...fieldNames.map((field) => current.traits[field]),
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  families.push(current);
}

function cleanValue(value) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\s+([，。；：、])/g, "$1")
    .trim();
}

for (const line of lines) {
  const sectionMatch = line.match(sectionPattern);
  if (sectionMatch && sectionNameByChineseNumber.has(sectionMatch[1])) {
    currentSection = sectionMatch[2].trim();
    currentClade = "";
    continue;
  }

  if (line === "参考文献" && (current || families.length > 0)) {
    pushCurrent();
    current = null;
    currentField = null;
    break;
  }

  const parenthesizedHeadingMatch = line.match(parenthesizedHeadingPattern);
  if (parenthesizedHeadingMatch) {
    const headingName = parenthesizedHeadingMatch[2];
    if (headingName.endsWith("目")) {
      currentOrder = {
        key: parenthesizedHeadingMatch[1],
        nameCn: headingName,
        nameLatin: parenthesizedHeadingMatch[3],
        section: currentSection,
        clade: currentClade,
      };
      continue;
    }

    if (headingName.endsWith("类")) {
      currentClade = headingName;
      currentOrder = null;
      continue;
    }
  }

  const numberedHeadingMatch = line.match(numberedHeadingPattern);
  if (numberedHeadingMatch && numberedHeadingMatch[2].endsWith("目")) {
    currentOrder = {
      key: numberedHeadingMatch[1],
      nameCn: numberedHeadingMatch[2],
      nameLatin: numberedHeadingMatch[3],
      section: currentSection,
      clade: currentClade,
    };
    continue;
  }

  const familyMatch = line.match(familyPattern);
  if (familyMatch && familyMatch[2].endsWith("科")) {
    pushCurrent();
    current = {
      id: `family-${familyMatch[1].padStart(3, "0")}`,
      number: Number(familyMatch[1]),
      nameCn: familyMatch[2],
      nameLatin: familyMatch[3],
      section: currentSection || "",
      clade: currentClade,
      orderCn: currentOrder?.nameCn || "",
      orderLatin: currentOrder?.nameLatin || "",
      traits: Object.fromEntries(fieldNames.map((field) => [field, ""])),
    };
    currentField = null;
    continue;
  }

  if (!current) continue;

  const field = fieldNames.find((name) => line.startsWith(`${name}：`));
  if (field) {
    currentField = field;
    current.traits[field] = line.slice(field.length + 1).trim();
    continue;
  }

  if (currentField) {
    current.traits[currentField] = `${current.traits[currentField]} ${line}`;
  }
}

pushCurrent();

const sections = [...new Set(families.map((family) => family.section).filter(Boolean))];
const orders = [
  ...new Map(
    families.map((family) => [
      `${family.orderCn}|${family.orderLatin}`,
      {
        nameCn: family.orderCn,
        nameLatin: family.orderLatin,
        section: family.section,
        count: families.filter((item) => item.orderCn === family.orderCn).length,
      },
    ]),
  ).values(),
].filter((order) => order.nameCn);

const payload = {
  meta: {
    title: "被子植物常见科分类特征",
    system: "APG IV",
    source: "被子植物常见科分类特征_副本2.docx",
    generatedAt: new Date().toISOString(),
    fields: fieldNames,
    familyCount: families.length,
  },
  sections,
  orders,
  families,
};

writeFileSync(
  outFile,
  `window.BOTANY_DATA = ${JSON.stringify(correct(payload), null, 2)};\n`,
  "utf8",
);

console.log(`Extracted ${families.length} families to ${outFile}`);
