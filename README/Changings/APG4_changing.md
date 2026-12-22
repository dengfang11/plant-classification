# APG IV 分类修订清单

采用 [APG IV 原文附录，第 15–20 页](https://repository.naturalis.nl/pub/801236/APG-IV-A.pdf#page=15) 的 2016 年口径。逐项比对原库 155 条记录和 49 个目的拉丁名及归属。修订后覆盖其中 49 目、154 科，保留原文编号。完整的本库中拉文对照见 [apg4.tsv](../../data/apg4.tsv)，依次为科中文名、科拉丁名、目中文名、目拉丁名、主类群和分支标签。

| 原记录 | 修订 | 影响 |
|---|---|---|
| 019 浮萍科 Lemnaceae | 作为 018 天南星科 Araceae 的浮萍亚科补充资料 | 泽泻目 4 → 3 科。旧名和 Lemnoideae 可检索，旧条目六字段完整保留 |
| 021 百部科 Stemonaceae | 薯蓣目 Dioscoreales → 露兜树目 Pandanales | 本库两目分别由 2 → 1、1 → 2 科 |
| 014 金粟兰科 Chloranthaceae | 金粟兰目 Chloranthales 从木兰类移出，独立显示为金粟兰类 | 主类群筛选同步调整 |
| 058–063 虎耳草目 | 补充超蔷薇类标签 | 与蔷薇类区分 |
| 107–117 石竹目、130–131 檀香目 | 蔷薇类 → 超菊类 | 不标为菊类内部成员 |
| 118–129、132–155 | 蔷薇类 → 菊类 | 涉及杜鹃花目、山茱萸目、冬青目、菊目、川续断目、伞形目、唇形目、茄目、龙胆目和紫草目 |
| 005、014、047、063 | 移出误入特殊特征的下节导言 | 原文存于 data/data.js 的 sourceNotes，排除出鉴定依据 |

[浮萍归属资料](https://www.syfjxzz.com/rc-pub/front/front-article/download/48573182/lowqualitypdf/Classification%20Changes%20of%20Origin%20Plants%20of%20Traditional%20Chinese%20Medicine%20Based%20on%20APG%20%E2%85%A3%20System.pdf#page=4)亦列出原浮萍科转入天南星科。

APG IV 原文使用拉丁名。中文名另与[中文目科对照表](https://bkso.baidu.com/item/APG%20IV%E7%B3%BB%E7%BB%9F/22074876)交叉核对。Juncaceae 保留[《深圳植物志》采用的灯心草科](https://www.iplant.cn/fsz/info/Juncus)，补充“灯芯草科”检索别名。其余保留科及目的中拉文未发现需要改写的拼写错误。五福花科按原文第 408 科保留 Adoxaceae。

本次检查截至科级。科内形态描述、属种名称及药用文字沿用原资料，未逐条作植物志校订。主类群仅供导航，保留基部群等教学分组。重新提取时 main/scripts/apg4.mjs 自动应用修订。
