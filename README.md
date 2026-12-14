# 烟火厨房

《烟火厨房》是 RIVER 的家庭烹饪站。首期选了四道菜。看一遍图片，再动手做一道，记住一个能在下一顿饭里复用的判断。

| 菜谱 | 这次观察什么 | 练习 |
| --- | --- | --- |
| [可乐鸡翅](https://riververse.github.io/culinary-learning-lab/#wings) | 糖汁变稠时泡壁和流速的变化 | 铲背划过锅底，观察多久合拢 |
| [土豆炖排骨](https://riververse.github.io/culinary-learning-lab/#ribs) | 软化速度不同的食材 | 根据骨边阻力决定土豆下锅时机 |
| [口水鸡](https://riververse.github.io/culinary-learning-lab/#chicken) | 微沸和肉片厚度 | 用中心温度确认熟度，生熟刀板分开 |
| [葱爆羊肉](https://riververse.github.io/culinary-learning-lab/#lamb) | 锅面大小对出水的影响 | 称量每一批，分开煸葱和炒肉 |

## 怎么使用

- **今日推荐**按北京时间和菜单轮换。点击箭头、在大图上横划，或聚焦图片后用方向键换菜。首页的技法与食材栏目也可按想练的技巧选菜。
- **家常菜谱**可组合搜索食材、菜名、制作总时长、难度、口味和做法。分类仅展示已有菜谱的类别。后续加入新品类时，在 `kitchen.js` 中扩展分组筛选项。
- **备料**以两人份为基准，可改为一至六人。正文、逐步跟做和采购清单同步用量。做的人多时按锅面分批，时间不可简单成倍增加。
- **采购清单**按食材名称和单位合并，省去家中用水。用量改变会重置该项勾选。份量和采购状态只保存在浏览器的 `river.kitchen.v1`。禁用本地存储仍可临时使用，支持复制未备项。
- **逐步跟做**可以点击任一过程图进入，用上一步、下一步或方向键浏览，按 Esc 关闭。计时根据结束时刻计算，只在页面上提示，保持页面在前台，刷新或关闭页面会清除计时。它只提醒下一次检查，不能保证食材已熟。
- **学习反馈**和总首页共享同源自评脚本。只有主动提交的自评才会影响每日规划，采购、看图、跟做和火候小测都不计入完成状态。

## 食品安全与图像

配方按普通家庭灶具设计，制作时长是参考值。未逐道下厨实测，厚度、锅具和火力会改变实际所需时间。按最厚处实测温度决定是否继续烹调。食品安全说明采用香港食物安全中心的[烹煮与复热指南](https://www.cfs.gov.hk/sc_chi/trade_zone/safe_kitchen/Cooking_and_reheating.html)、[防止交叉污染指引](https://www.cfs.gov.hk/tc_chi/trade_zone/safe_kitchen/Prevention_of_cross_contamination.html)和[剩余食物处理建议](https://www.cfs.gov.hk/tc_chi/consumer_zone/safefood_all/five_keys_apply_leftovers.html)。

成品和步骤图片均是随站点保存的生成示意图。查看[图片来源和使用说明](./IMAGES.md)。图中颗数、颜色和探针角度仅供理解步骤。

## 维护与验证

每道菜用 `bite` 描述一口吃到的印象，用 `flavor` 解释味道和口感分别来自哪种食材，`nutrition` 简述主要营养来源，`pairing` 推荐一个搭配。搭配菜不计入采购清单。营养资料在每道菜末尾可查。录入新菜时核对这些说明是否适用于实际使用的食材，避免把带骨生重和酱汁总量直接算成人均摄入量。

这是静态站。储存库根目录的 `index.html` 即入口，不需要安装依赖或打包。用本地静态服务器从父目录提供 `/culinary-learning-lab/`，可与 `/signal-learning-lab/start/` 联调。若只启动本仓，烹饪功能可独立使用，依赖总首页的反馈与返回链接需要相应站点。

```sh
node --check kitchen.js
node test.cjs
```

`recipes.js` 存放配方和小测。新增菜谱时使用唯一小写标识，准备两人份数量、食材名与单位，将随人数变化的用量用大括号包住对应食材名。四步各自包含标题、火力、预估时间、操作、判断、计时秒数与到点提示。没有计时的步骤填 0。配套图片放入 `assets`，同步更新 `IMAGES.md`、`updates.json` 的题目、关键词与核验日期。

`kitchen.js` 管理页面路由、查找、换菜、备料和逐步跟做。海报切换借鉴八窗动效 A 窗约 1.6–2.0 秒的横向换景，按实际换菜方向裁切上张图片。切步骤时，进度、图片与计时器使用同一个步骤编号。减弱动态模式关闭切换动画、热气和盖章反馈。

`.github/workflows/pages.yml` 负责 GitHub Pages 发布。仓库的 Pages 来源选择 GitHub Actions。推送主分支后检查工作流结果，再打开四条菜谱链接和清单验证。
