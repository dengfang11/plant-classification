# 被子植物科级判别典藏

一个完全离线可用的静态植物科级判别工具，数据来自上级目录中的 `被子植物常见科分类特征_副本2.docx`

## 使用

直接用浏览器打开 "https://dengfang11.github.io/plant-classification/"

输入观察到的六类特征：

- 植株类型
- 叶形
- 花序类型
- 花部构造
- 果实类型
- 特殊特征

系统会按本地文章内容排序候选科，并显示命中的判别证据。

## 数据更新

如果原始 docx 更新，可以在本目录运行：

```bash
node scripts/extract-data.mjs
```

脚本会重新生成 `data.js`。

## 本地使用与维护

直接打开 index.html 即可离线使用。原文 155 条资料整理为 49 目 154 科，浮萍资料收在天南星科。可在全文框输入“叶对生，无托叶，茎四棱”，也可分字段填写。取消“仅显示命中”可查看缺少证据的科。

- [分类核对](APG4_changing.md)
- [性状判断](Algorithm-changing.md)
- [评分规则](Scoring-changing.md)
- [词表和跨字段规则](Synonym-changing.md)

修改后运行以下检查。重新导入原文时若分类有变化，请依据原始文献核查 scripts/apg4.tsv 的差异。

```sh
node scripts/validate-data.mjs
node scripts/test-traits.mjs
node scripts/smoke-search.mjs
```
