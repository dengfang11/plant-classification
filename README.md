# 被子植物科级判别典藏

按 APG IV（2016）整理了 49 目、154 科的常见性状，供植物学学习和野外初步鉴定使用。

[在线体验](https://dengfang11.github.io/plant-classification/) · 下载仓库后用浏览器打开 `index.html` 即可离线使用。

## 快速上手

输入“叶对生，无托叶，茎四棱”，或按字段填写观察结果。选择候选科，查看一致、兼容、冲突和未知的性状。即使匹配率为 100%，也要结合证据充分程度判断。

[分类核对](README/Changings/APG4_changing.md) · [性状判断](README/Changings/Algorithm-changing.md) · [评分规则](README/Changings/Scoring-changing.md) · [同义词与跨字段匹配](README/Changings/Synonym-changing.md)

## 数据与维护

`data/` 存放数据，`main/` 包含功能代码和脚本，`style/` 存放样式与插图，[README/](README/) 收录项目文档。

仓库已包含 `data/data.js`。如需从《被子植物常见科分类特征》重新生成数据，请自行准备原始 Word 文档（仓库未附），在 [提取脚本](main/scripts/extract-data.mjs) 中设置 `sourceDoc` 路径，再运行 `node main/scripts/extract-data.mjs`。

修改后用 Node.js 运行检查。

```sh
node main/scripts/validate-data.mjs
node main/scripts/test-traits.mjs
node main/scripts/smoke-search.mjs
```
