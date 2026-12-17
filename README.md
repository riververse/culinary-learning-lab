# 烟火厨房

《烟火厨房》是 RIVER 的家庭烹饪站，收录七道菜。[冰箱选菜](https://riververse.github.io/culinary-learning-lab/#fridge)按主料、可用时间和一至六人份推荐菜谱，缺少的调料也能按量补买。

| 菜谱 | 这次观察什么 | 练习 |
| --- | --- | --- |
| [可乐鸡翅](https://riververse.github.io/culinary-learning-lab/#wings) | 糖汁变稠时泡壁和流速的变化 | 铲背划过锅底，观察多久合拢 |
| [土豆炖排骨](https://riververse.github.io/culinary-learning-lab/#ribs) | 软化速度不同的食材 | 根据骨边阻力决定土豆下锅时机 |
| [口水鸡](https://riververse.github.io/culinary-learning-lab/#chicken) | 微沸和肉片厚度 | 用中心温度确认熟度，生熟刀板分开 |
| [葱爆羊肉](https://riververse.github.io/culinary-learning-lab/#lamb) | 锅面大小对出水的影响 | 称量每一批，分开煸葱和炒肉 |
| [番茄炒蛋](https://riververse.github.io/culinary-learning-lab/#tomato) | 番茄汁如何裹住鸡蛋 | 看汁量决定何时合锅 |
| [青椒土豆丝](https://riververse.github.io/culinary-learning-lab/#potato) | 土豆丝为什么粘成团 | 洗掉表面淀粉并沥干 |
| [葱油拌面](https://riververse.github.io/culinary-learning-lab/#noodles) | 葱段为什么容易变苦 | 葱白葱绿分时下锅 |

## 怎么使用

- **今日推荐**按北京时间和菜单轮换。点击箭头、在大图上横划，或聚焦大图后用方向键换菜。点小图或在小图上按左右键，依次查看成品和四步过程图，下方会显示相应的火力和观察要点。
- **灶边怎么摆**按取用顺序把原料分成三组。调整人数后，每组用量与备料、步骤同时更新。
- **家常菜谱**可组合搜索食材、菜名、制作总时长、难度、口味和做法。分类仅展示已有菜谱的类别。
- **冰箱选菜**在当前页面临时保留选择。优先显示主料缺得少、所需补买项少的做法。时间按两人份估算。点选一种食材表示够做这道菜，多道菜用到同一种食材时要重新核对合计数量。备料逻辑见 `pantry.js`。
- **备料**以两人份为基准，可改为一至六人。正文、逐步跟做和采购清单同步用量。做的人多时按锅面分批，时间不可简单成倍增加。
- **分次下料**按步骤直接显示份量。三人份番茄炒蛋共用油 18 毫升，先用 12 毫升炒蛋，再用 6 毫升炒番茄。三人份羊肉共 360 克，按每批最多 120 克算，至少分三批。
- **锅里现在怎样？** 每道菜在关键步骤列出三种情况。比如鸡翅收汁时划过锅底，选「马上合拢」「约一秒合拢」或「露底不回流」，对照铲痕动画查看此时的操作。再次点选可以重播，系统减弱动态效果时只显示静态图。选项不计分，也不判断食物是否安全。
- **采购清单**按食材名称和单位合并，省去家中用水。用量改变会重置该项勾选。份量和采购状态只保存在浏览器的 `river.kitchen.v1`。禁用本地存储仍可临时使用，支持复制未备项。
- **逐步跟做**可以点击任一过程图进入，用上一步、下一步或方向键浏览，按 Esc 关闭。计时根据结束时刻计算，只在页面上提示，保持页面在前台，刷新或关闭页面会清除计时。它只提醒下一次检查，不能保证食材已熟。
- **学习反馈**在跟做最后一步点「记实践」，参照菜谱的复盘问题填入锅况和实际口感。点保存后，同源部署的总首页可读取本机记录。采购、看图、跟做和火候小测都不计入完成状态。

## 食品安全与图像

配方按普通家庭灶具设计，制作时长是参考值。未逐道下厨实测，厚度、锅具和火力会改变实际所需时间。按最厚处实测温度决定是否继续烹调。食品安全说明采用香港食物安全中心的[烹煮与复热指南](https://www.cfs.gov.hk/sc_chi/trade_zone/safe_kitchen/Cooking_and_reheating.html)、[防止交叉污染指引](https://www.cfs.gov.hk/tc_chi/trade_zone/safe_kitchen/Prevention_of_cross_contamination.html)和[剩余食物处理建议](https://www.cfs.gov.hk/tc_chi/consumer_zone/safefood_all/five_keys_apply_leftovers.html)。

成品和步骤图片均是随站点保存的生成示意图。查看[图片来源和使用说明](./IMAGES.md)。图中颗数、颜色和探针角度仅供理解步骤。

## 内容维护

每道菜用 `bite` 描述一口吃到的印象，用 `flavor` 解释味道和口感分别来自哪种食材，`nutrition` 简述主要营养来源，`pairing` 推荐一个搭配。搭配菜不计入采购清单。营养资料在每道菜末尾可查。录入新菜时核对这些说明是否适用于实际使用的食材，避免把带骨生重和酱汁总量直接算成人均摄入量。

`recipes.js` 存放配方和小测。新增菜谱时使用唯一小写标识，准备两人份数量、食材名与单位，将随人数变化的用量用大括号包住对应食材名。四步各自包含标题、火力、预估时间、操作、判断、计时秒数与到点提示。没有计时的步骤填 0。配套图片放入 `assets`，同步更新 `IMAGES.md`、`updates.json` 的题目、关键词与核验日期。

`kitchen.js` 管理页面路由、换菜、备料和逐步跟做。调整人数时只更新变化的用量。减弱动态效果后，换菜、清单划线和进度条直接显示结果。

每道菜的 `lesson` 包含备料提醒、四步的计时起点、关键步骤的序号（从 0 开始）、操作解释、三条锅况建议和复盘问题。用量模板由 `pantry.js` 统一处理，`{食用油:2/3}` 表示取总量的三分之二。羊肉的 `{分批}` 根据人数给出最少批次，锅太小时还需继续分小份。

## 本地预览与检查

本仓库可以单独运行。使用 Python 3 提供本地 HTTP 服务，Node.js 22 用于检查，无需安装前端依赖。在仓库根目录运行以下命令。

```sh
node test.cjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Windows 已安装 Python 启动器时，将 `python3` 换成 `py -3`。两种预览方式任选其一，切换前用 Ctrl+C 停止当前服务。

| 启动服务的位置 | 首页 | 可直接刷新验证的内容 |
| --- | --- | --- |
| 仓库根目录 | [独立首页](http://127.0.0.1:8080/) | [可乐鸡翅](http://127.0.0.1:8080/#wings) |
| 仓库的上一级，文件夹名为 `culinary-learning-lab` | [模拟 Pages 路径](http://127.0.0.1:8080/culinary-learning-lab/) | [可乐鸡翅](http://127.0.0.1:8080/culinary-learning-lab/#wings) |

自动检查核对 7 道菜的入口、35 张本地配图、1 至 6 人份折算、步骤引用、火候小测和冰箱筛选。预览时可把两道菜加入清单，勾选共有食材后调整人数，检查总量变化的食材是否需要重新确认。

导航和学习记录脚本及样式都在本仓的 [assets/river/](assets/river/)。不需要另起总首页。学习记录只写入当前浏览器的本地存储，域名、协议或端口变化后使用各自的记录。清除站点数据会删除这些记录。

## 独立部署到 GitHub Pages

1. 在本仓库的 **Settings → Pages → Build and deployment** 中把 **Source** 设为 **GitHub Actions**。详见 [GitHub 自定义发布工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。
2. 推送 `main` 或手动运行 [pages.yml](.github/workflows/pages.yml) 后，先运行测试并检查脚本和更新清单。检查通过才会部署 `_site/`，其中包含首页、错误页、站点脚本与样式、图标、`updates.json`、`assets/` 和 [图片说明](IMAGES.md)。各仓库独立触发。
3. 从工作流的部署结果打开 [项目站预期地址](https://riververse.github.io/culinary-learning-lab/)，核对上表的直达页面。在站点地址末尾加 `missing/example.html`，检查 [404 页面](404.html) 能回到本站。Python 自带静态服务器不会自动套用自定义错误页，本地可直接打开 `404.html`。详见 [GitHub 的 404 配置](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)。
