# 被子植物科级判别典藏

一个完全离线可用的静态植物科级判别工具，数据来自上级目录中的 `被子植物常见科分类特征_副本2.docx`。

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
