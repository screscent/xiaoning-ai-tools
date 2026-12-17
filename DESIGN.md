# DESIGN.md — 小凝 AI 工具集 设计宪法 v2

> version: 2.3 ｜ updated: 2026-12-17 ｜ owner: 小凝（月绡凝）
> 性质：全站视觉语言单一真相源（SSOT）。页面实现 MUST 引用 token，禁止新增裸色值/裸字号。

## 1. 设计原则

1. **信息先行**：一屏一个主焦点；入口、计数、下一步动作必须在首屏可见。
2. **克制有层次**：1 主色 + 2 辅助色 + 中性阶；装饰只服务内容。
3. **可读可点**：正文 16px/1.75；目标尺寸 ≥40（主按钮 44）；对比度 ≥4.5。
4. **一致可预期**：同类组件跨页同形同态；只有页面级样式隔离，不改全局语义。

## 2. 品牌与气质

- 关键词：清晰、可靠、轻快、专业工具感。
- 反面词：花哨、玩具感、彩虹色、堆阴影、装饰喧宾夺主。
- 视觉锚：浅蓝底色 + 白卡 + 蓝/青/金三色语义分区 + 圆角卡片 + 轻投影。

## 3. Design Tokens

### 3.1 颜色（Global → Alias → Component）

| 层 | Token | 值 | 用途 |
|---|---|---|---|
| Global | `--blue-600` | `#2f6bff` | 品牌主色 |
| Global | `--blue-700` | `#1d4ed8` | 文本链接/高对比 |
| Global | `--indigo-600` | `#4338ca` | 搜索/强调 |
| Global | `--teal-600` | `#0ea5a3` | 免费/本地工具线 |
| Global | `--amber-600` | `#c8921a` | 博客/阅读线 |
| Global | `--ink-900` | `#1c1c1e` | 主文本 |
| Global | `--ink-700` | `#3a3a3e` | 次文本 |
| Global | `--ink-500` | `#6b6b70` | 辅助文本 |
| Global | `--line-200` | `#e6e6ea` | 分隔线 |
| Global | `--bg-050` | `#fafafa` | 页脚/底色 |
| Alias | `--color-action` | `var(--blue-600)` | 主操作 |
| Alias | `--color-link` | `var(--blue-700)` | 文本链接 |
| Alias | `--color-free` | `var(--teal-600)` | 免费工具语义 |
| Alias | `--color-blog` | `var(--amber-600)` | 博客语义 |
| Component | `--btn-primary-bg` | `linear-gradient(135deg,#2f6bff,#6d95ff)` | 主按钮 |
| Component | `--card-hover-border` | `#cfdcff` | 卡片 hover |
| Component | `--grad-hero` | 三段径向 + 线性渐变 | 主门户头图底色 |
| Component | `--grad-card` / `--grad-card-ai` / `--grad-card-agent` / `--grad-card-post` | 160deg 白→浅色 | 四类语义卡片底色 |
| Component | `--grad-hook` / `--grad-example` / `--grad-who` / `--grad-step` | 落地页 4 类渐变 | hook / 案例 / 人群 / 步骤序号 |
| Component | `--ink-hook` / `--ink-example` / `--line-amber` / `--bg-table` / `--bg-glass` | 落地页语义色 | hook / 案例 / 表格 / 底部条 |
| Component | `--field-h` | `44px` | 工具表单控件高度（移动 48） |
| Component | `--radius-14` | `14px` | 工具 Hero / 大面板圆角 |
| Component | `--blue-050` | `#eef4ff` | 预设/表单浅蓝底 |
| Component | `--teal-050` | `#ecfdfb` | 成功结果卡底 |
| Component | `--amber-050` | `#fff8e8` | 错误结果卡底 |
| Component | `--ink-400` | `#8b8b92` | 弱提示文本 |
| Component | `--segment-active-bg` | `var(--blue-050)` | 分段控件选中底 |
| Component | `--segment-active-line` | `var(--line-blue)` | 分段控件选中边 |

### 3.2 字体

- 字体栈：`-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif`
- 字号阶梯：12 / 13 / 14 / 16 / 18 / 20 / 24 / 28 / 32（相邻主要档 ≥1.25）
- 行高：正文 1.75，标题 1.35–1.45
- 字重：400 正文 / 600 强调 / 700 标题

### 3.3 间距（8pt 基准）

`4 / 8 / 12 / 16 / 24 / 32 / 40`；区块间距 40，组内 12–16，卡片内边距 14–18。

### 3.4 圆角 / 阴影 / 边框

- 圆角：8（小控件）/ 10（按钮/输入）/ 12（卡片）/ 14–16（面板/头图）/ 999（胶囊）
- 阴影：sm `0 1px 2px rgba(28,28,30,.04)`；md `0 8px 20px rgba(47,107,255,.12)`；lg `0 10px 24px rgba(47,107,255,.16)`
- 边框：1px `var(--line-200)`；语义卡顶边 3px（蓝/青/金）

### 3.5 动效

- 时长 120–220ms，`ease`；hover 上浮 1–2px；`:active` 归零。
- `@media (prefers-reduced-motion: reduce)` 关闭位移与进度过渡。

## 4. 组件约定

| 组件 | 规格 | 状态 |
|---|---|---|
| 主按钮 | min-h 44，渐变蓝，圆角 10，阴影 md | hover 提亮 +1px / active 归零 / focus 2px |
| 次按钮（ghost） | 白底蓝字 1px 边框，min-h 44 | hover 边框加深 |
| 图标按钮（回顶） | 44×44 圆形 | 滚动 >700/900 显示 |
| 标签 chips | min-h 40（移动 44），胶囊 | hover 蓝边 / active 归零 / focus |
| 卡片 | 白底，1px 边，圆角 12，内边距 14–18 | hover 边框蓝 + 浮起 2px |
| 输入/搜索 | 高 44–48，圆角 10 | focus 2px 蓝环 |
| 下拉 | 高 44（移动 42+） | 原生 select，focus 蓝边 |
| FAQ | 卡片式 details，＋/－ | open 投影 |
| 进度条 | 3px 渐变（金→蓝） | 仅文章页 |
| sticky 栏 | top 64（移动 0），白底 + 轻投影 | 与 `scroll-margin-top` 配套 |
| 首屏动作层 | 主按钮 48 + 次按钮 48 并排，仅以填充/描边分层 | 移动端各占 1/2，单行不换行 |
| STEP 标签 | 12px 蓝底胶囊，置于章节 h2 前置 | 编号连续（01→05），搜索过滤时随 h2 隐藏 |
| 数据条 | 3 栏统计，数字 20px + 蓝/青/金语义色 | hover 边框变浅蓝 |
| 文章条 | 3 卡，min-h 150，日期胶囊金色 | hover 金边 + 上浮 2px |
| 落地页 CTA | 主按钮 44+ 渐变 + 次按钮 ghost 44+（锚点 `#peers`） | 移动端底部固定条复用主 CTA |
| 落地页表格/步骤 | io 表圆角 12；步骤卡圆角 12 + 序号 22 方 | 移动端单列 |
| 工具 Hero | 圆角 14，双层浅径向（蓝/青）+ 浅线底；h1 34/26；信任徽标胶囊 | 全页仅此一处渐变；正文不加渐变 |
| 工具表单卡 | 白卡 + 表单网格（桌面 3 列 / 移动 1 列）；控件高 44/48 | label 13/600；focus 2px 蓝环 |
| 预设胶囊 | 高 40（移动 44），白底，hover 浅蓝底 | 点击即填入并计算 |
| 结果卡 | 四态：空（虚线）/加载/成功（浅青）/错误（琥珀左边框 4） | 成功主值 20/700，明细 14/1.7 |
| 高级输入 | `<details>` 折叠，保留 textarea + 原始运行/复制 | 不作为主输入 |
| 分段控件 | 高 44，圆角 10，active 蓝底蓝边；`role=radiogroup` + `aria-checked` | 仅 2~4 个互斥选项使用 |
| OSS 入口大卡 | 复用 `.card`，标题 20、定位 14、计数 13、进入链接 44；位于 Hero 之后、工具分类与博客之前；桌面双栏紧凑布局，移动纵向且不重复同名 H2 | preview 默认 `hidden`；`?oss_preview=1`/Phase5 显示；390 分类两列须通过无裁切/≥128px 验证，≤360 单列 |
| OSS 文档组件 | 面包屑、属性卡、证据/注意块、安装命令、相关库、TOC、空态；样式集中 `assets/oss.css` | 仅 `.oss-*` 作用域；复用 token；详情 12 段顺序见 docs/33 |
| 搜索范围 chips | 复用 `.chip`，44px；全部/工具/开源库与工具分类 chips 分行 | preview/scope=oss 可见；`aria-pressed` 同步；空态给分类出口 |

## 5. 布局与栅格

- 容器 880px，页面左右 20px；移动断点 640px；门户双列断点 900px。
- 卡片网格：桌面 2 列、移动 1 列；门户分类卡 2/1 列。
- 首屏必须出现：主标题、搜索或主入口、至少一条下一步动作。

## 6. 可访问性底线

- 对比度：正文/按钮文字 ≥4.5:1。
- 目标尺寸：≥40×40（主按钮 44），满足并超过 WCAG 2.2 AA 24×24。
- 焦点：`:focus` 2px `#2f6bff` + offset 2，禁止 `outline:none` 无替代。
- 焦点不被遮挡：sticky 头部存在时，锚点目标加 `scroll-margin-top:80px`。
- 语义：图标按钮必须有 `aria-label`；导航用真实链接；输入有 label/aria-label。

## 7. 作者与信任信息

- **统一组件**：作者块 = 人类作者 + Agent 作者两行；人类作者含联系、邮箱、微信公众号。
- **统一位置**：所有新页面（门户/分类/工具集/工具）页脚放完整作者块；工具页在标题下方额外放一行紧凑作者行。
- **文案固定**：
  - 人类作者：月牙寂（龚浩华）｜联系：15980989344｜邮箱：29185807@qq.com｜微信公众号：月牙寂
  - Agent 作者：月绡凝（小凝）
- **样式**：作者块 13px，颜色 `--ink-700`；工具页作者行 13px、`--ink-500`；不抢主内容视觉权重。
- **隐私边界**：以上信息为对外公开信息；新增联系方式必须先经主人确认。

## 8. 反模式（禁止）

- 新增裸色值/裸字号（应引用 token）。
- 全站同一套蓝、无主次；或紫蓝渐变滥用。
- 卡片全部同形同色、无 hover/焦点反馈。
- 关键动作藏在页面底部或折叠内。
- 触控目标 <40，焦点不可见，sticky 头遮挡锚点。
