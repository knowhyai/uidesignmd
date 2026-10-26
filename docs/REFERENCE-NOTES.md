# 参照要点（REFERENCE NOTES）

> 2026-10-26 · design.knowhy.net 母版改造前的外部参照研究。
> 每条要点必须可执行（数值级），改造项在《DELIVERY-2026-10-26.md》中逐条引用编号（A1/A2…、L1/L2…、S1…）。

研究对象：Apple（HIG 字阶 + 产品页导航/页脚信息架构）、Linear（卡片/边框/深色模式/动效）、Stripe（文档页排版密度）。三者均为「克制、精确、少装饰」路线，与 knowhy「深蓝 + 白卡 + 橙强调」的既有基调兼容。

关键数值已于 2026-10-26 复核：A 组对照 Apple 官方 HIG Typography（developer.apple.com/design/human-interface-guidelines/typography）与 learnui.design 的 iOS 17 字号拆解（Large Title 34/41、Body 17/22、Caption1 12/16 均一致）；L 组对照 shadcn.io/design/linear 与 designmd.co/d/linear.app 的 token 提取（#0f1011 Carbon 面板、发丝线边框、卡片 12px 圆角、深色不用阴影做层级均一致）。

---

## K. knowhy 家族自有参照（组件原型）

- **K1 语言下拉（原型：lab.knowhy.net 页眉）**：按钮形「🌐 当前语言 ▾」放页眉右侧；点击展开（非 hover），列表 8–10 项，当前项高亮；机翻语言名后缀「AI」小角标（如 日本語 AI），人工语言不加；点击列表外/Esc/选中即收起。本站 LangSwitch.astro 按此交互用原生 button+ul 重写，不复制对方代码。
- **K2 站群互链口径**：页脚「旗下站点」列 Lab / News / Design / knowhy.net 四项，外链加 `target="_blank" rel="noopener"`；当前站（Design）不在列表中重复出现，以「本站导航」列表达站内结构。

## A. Apple（HIG Typography + apple.com 产品页）

来源：Apple HIG Typography、社区整理的 Apple 字阶表（gist/eonist）、designsystems.one 结构化整理、apple.com 实测行为。

- **A1 字阶 11 级、行高按字号收放**：Large Title 34/41 · Title1 28/34 · Title2 22/28 · Title3 20/25 · Headline 17/22(Semibold) · Body 17/22 · Callout 16/20 · Subhead 15/19 · Footnote 13/16 · Caption1 12/15 · Caption2 11/14。正文行高 ≈1.28，展示级 ≈1.15–1.21——**字号越大行高越紧**。
- **A2 字距随字号递减**：≥20pt 用负字距（Title3 -0.6px、Body -0.43px），≤13px 转正（Caption +0.12px）。中文站可放宽，但标题级负字距规则保留。
- **A3 间距 8px 基数**：4 · 8 · 16 · 20 · 32；移动端页面左右安全边距 16–20px。区块垂直节奏用 32/56 的倍数台阶，不出现 13、27 这类任意值。
- **A4 圆角三档**：控件 8px · 卡片 10px · 大容器 20px。圆角不混用超过三档。
- **A5 阴影单层极淡**：最多一层 `0 2px 10px rgba(0,0,0,.1)`；层级主要靠边框与底色台阶，不靠投影。
- **A6 动效标准时长 300ms ease-in-out**：进场/展开类 300ms；hover 反馈更短（≤150ms）。
- **A7 吸顶导航**：全局导航 ~44–48px、半透明 + backdrop blur，滚动时保持高度不变、以「边框显现 + 毛玻璃加深」表达吸顶，而非缩小变形；产品页二级导航（品名 + 主 CTA）在滚过 Hero 后吸顶，与全局导航形成「全局 + 局部」两层结构。
- **A8 页脚信息架构**：5–6 个按类分组的栏目 + 版权/法律行；窄屏折叠为手风琴（或简单堆叠）。版权行永远独立于链接栏目，含隐私入口。

## L. Linear（linear.app 设计系统 tokens）

来源：shadcn.io/design/linear 整理的 Linear token 集、Linear DESIGN.md 公开描述。

- **L1 深色模式 = 表面阶梯 + 发丝线**：背景五级 #010102 → #0f1011 → #141516 → #18191a → #191a1b；边框 hairline #23252a / strong #34343a。**深色下几乎不用投影**，层级全部由「底色抬升一级 + 1px 边框」完成。
- **L2 文字四级**：ink #f7f8f8 / ink-muted #d0d6e0 / ink-subtle #8a8f98 / ink-tertiary #62666d——正文、说明、辅助、占位各就各位，深色下正文仍保持高对比（#f7f8f8 on #0f1011 ≈ 15:1）。
- **L3 字阶 13 级、正文行高 1.5**：display 80/1.05/-3px → headline 28/1.2 → card-title 22/1.25 → body 16/1.5 → body-sm 14/1.5 → caption 12/1.4；eyebrow（小节眉标）13px/500/+0.4px 正字距全大写。
- **L4 卡片规范**：卡片圆角 12px + 1px hairline 边框，**不用阴影做常态层级**；hover 仅 1–2 个属性变化（边框颜色/底色），120–200ms ease-out；弹层类 ~300ms。动效克制：同一时刻只允许一个属性在动。
- **L4a 焦点可达**：交互元素键盘焦点用 2px 明显 focus ring（不靠颜色区分层级），下拉/弹层支持 Esc 关闭与外点关闭。
- **L5 间距 4px 基数**：4/8/12/16/24/32/48/96（section 级 96px）。
- **L6 圆角阶梯**：xs 4 · sm 6 · md 8 · lg 12 · xl 16 · xxl 24 · pill 9999。

## S. Stripe（docs.stripe.com 文档型页面）

来源：stripe.com/docs CSS 公开值的多方拆解（17px 正文、~740px 阅读列宽为多个 teardown 交叉证实）。

- **S1 文档正文 17px / 行高 1.53–1.6**：比常见 14–16px 大一档，为长文阅读优化；knowhy 的技巧卡描述可取 14–15px（卡片语境），但「说明性长文」（如隐私政策）用 15–17px/1.7+。
- **S2 阅读列宽 ~740–768px**：约 60–75 字符/行；单列长文的 max-width 钉在这个区间。
- **S3 链接色唯一且克制**：正文链接单一强调色 + 下划线仅在 hover 出现；导航链接与正文链接同色系不同用法。
- **S4 文档密度**：左目录 + 中正文 + 右 TOC 的三区结构；目录吸顶、正文滚动；段落间 16–24px，标题上方留白 ≥ 段距 2 倍（形成清晰节拍）。

---

## 落到本站的取舍（母版基线）

| 参照 | 采纳 | 不采纳（原因） |
| --- | --- | --- |
| A1/A2 | 字阶收敛为 tokens.css 的 --kh-fs-* 阶梯；标题负字距仅英文展示字 | iOS pt 逐级照搬（本站为 web + 中文） |
| A3/L5 | 间距 4px 基数写入 tokens（--kh-sp-*） | 96px section 级（本站页高较矮） |
| A4/L6 | 圆角三档：控件 8 / 卡片 12 / 大容器 16，pill 9999 | xxl 24px |
| A5/L1/L4 | 卡片 = 1px 边框 + 底色，去阴影；深色 = 表面阶梯 + hairline | Linear 纯黑阶梯（保留本站深蓝黑 #101724 基调，改用同构阶梯） |
| A6/L4 | hover ≤150ms 只动边框色；下拉/弹层 ~200–300ms | 大幅位移动画 |
| A7 | 全局页眉 60px 吸顶 + 毛玻璃；分类条为「局部二级导航」吸顶于其下 | —— |
| A8 | 页脚三栏：本站导航 / 旗下站点 / © + 隐私 | 5–6 栏（本站链接量小，三栏足够） |
| K1 | LangSwitch.astro 交互照 lab 原型（点击展开/当前项高亮/AI 角标/Esc 关闭） | hover 展开（触屏不可达） |
| K2 | 页脚旗下站点列 Lab/News/Design/knowhy.net 可配置 | —— |
| S1/S2 | 隐私政策等长文 15px/1.8、max-width 760px（已符合） | 17px 正文（中文 17px 偏大） |
