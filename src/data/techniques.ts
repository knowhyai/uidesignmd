// 设计技巧数据库 · v1
// 每个技巧 = 术语(中英) + 大白话(用于搜索) + 一句话说明 + "可以直接这样说" + 可复制 prompt + 演示 key
// 数据结构按未来转 skill/plugin 设计：prompt 字段即 skill 可用的最小单元

export interface Technique {
  id: string;
  name: string;
  nameEn: string;
  cat: string;
  plain: string[];
  desc: string;
  say: string;
  prompt: string;
  demo: string;
}

export interface Category {
  id: string;
  name: string;
  en: string;
  blurb: string;
}

export const categories: Category[] = [
  { id: "layout", name: "布局", en: "Layout", blurb: "页面骨架怎么摆" },
  { id: "navigation", name: "导航", en: "Navigation", blurb: "让人找得到路" },
  { id: "feedback", name: "反馈提示", en: "Feedback", blurb: "操作有回应" },
  { id: "forms", name: "表单输入", en: "Forms", blurb: "让人填得下去" },
  { id: "display", name: "内容展示", en: "Display", blurb: "信息摆得好看" },
  { id: "motion", name: "动效", en: "Motion", blurb: "动起来更生动" },
  { id: "effects", name: "视觉特效", en: "Effects", blurb: "一眼惊艳的视觉魔法" },
  { id: "gamefx", name: "游戏特效", en: "Game FX", blurb: "游戏感拉满" },
];

export const techniques: Technique[] = [
  // ---------- 布局 ----------
  {
    id: "masonry",
    name: "瀑布流",
    nameEn: "Masonry Layout",
    cat: "layout",
    plain: ["图片参差不齐往下流", "pinterest 那样的布局", "长短不一的卡片自动排"],
    desc: "列与列等宽、卡片高度不一，像瀑布一样往下流的布局，适合图片墙、灵感采集类页面。",
    say: "图片列表用瀑布流：3 列（手机 2 列），卡片高度随图片，间距 16px。",
    prompt:
      "请实现一个瀑布流（Masonry）布局：\n- 桌面 3 列、手机 2 列，列间距 16px\n- 卡片高度由内容决定，用 CSS columns 实现，卡片加 break-inside: avoid\n- 新卡片追加时从顶部淡入\n- 用 HTML + CSS 实现，不依赖 JS 库",
    demo: "masonry",
  },
  {
    id: "bento",
    name: "便当盒布局",
    nameEn: "Bento Grid",
    cat: "layout",
    plain: ["苹果官网那种格子", "大小不一的卡片拼起来", "功能特性展示区"],
    desc: "大小不一的卡片拼成的网格，像便当盒一样，适合产品特性、功能矩阵展示。",
    say: "特性区用便当盒布局：大卡片占 2x2，小卡片 1x1，圆角 16px。",
    prompt:
      "请实现一个便当盒（Bento Grid）布局：\n- CSS Grid，桌面 4 列，卡片有 2x2 大卡和 1x1 小卡\n- 卡片圆角 16px，悬停时轻微上浮 + 阴影加深\n- 手机端自动变成单列\n- 用 HTML + CSS 实现",
    demo: "bento",
  },
  {
    id: "sticky",
    name: "吸顶定位",
    nameEn: "Sticky Positioning",
    cat: "layout",
    plain: ["滚动时导航栏吸在顶部", "吸顶效果", "滚下去菜单还跟着"],
    desc: "滚动到某个位置后元素“粘”在视口边缘，常用于导航栏、工具条、目录。",
    say: "导航栏加吸顶：滚动超过首屏后固定在顶部，加阴影区分层次。",
    prompt:
      "请实现吸顶（Sticky）导航栏：\n- 正常在文档流中，滚动到顶部时固定（position: sticky; top: 0）\n- 吸顶后加一层浅阴影和背景模糊\n- 用纯 CSS 实现",
    demo: "sticky",
  },
  {
    id: "split",
    name: "左右分屏",
    nameEn: "Split Screen",
    cat: "layout",
    plain: ["一半图片一半文字", "左右对半分的页面"],
    desc: "屏幕左右对半：一边放图、一边放文案，落地页、登录页常用。",
    say: "落地页首屏用左右分屏：左文案右产品图，手机端上下堆叠。",
    prompt:
      "请实现左右分屏（Split Screen）布局：\n- 桌面端左右各 50%，左侧文案垂直居中，右侧放产品图\n- 手机端自动上下堆叠，图片在上\n- 用 Flexbox 实现",
    demo: "split",
  },
  // ---------- 导航 ----------
  {
    id: "breadcrumb",
    name: "面包屑",
    nameEn: "Breadcrumb",
    cat: "navigation",
    plain: ["首页 > 分类 > 当前页", "层级路径", "知道自己在哪一层"],
    desc: "显示当前页面在层级中的位置，每一级都可点击返回，层级深的站点必备。",
    say: "详情页顶部加面包屑：首页 > 产品 > 本产品，每级可点返回。",
    prompt:
      "请实现面包屑（Breadcrumb）导航：\n- 格式：首页 > 分类 > 当前页，当前页不高亮不可点\n- 分隔符用 ›，层级超过 4 级时中间折叠成 …\n- 用 nav + ol 语义化标签实现",
    demo: "breadcrumb",
  },
  {
    id: "tabs",
    name: "标签页",
    nameEn: "Tabs",
    cat: "navigation",
    plain: ["几个选项卡切换", "内容分组切换", "设置页那几个 tab"],
    desc: "同一区域内切换不同内容分组，横排按钮 + 内容区，切换不刷新页面。",
    say: "设置页用标签页分组：基础 / 通知 / 安全，切换不刷新。",
    prompt:
      "请实现标签页（Tabs）组件：\n- 横排按钮切换，下划线指示当前项，带滑动动画\n- 切换内容区淡入，支持键盘左右键切换\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "tabs",
  },
  {
    id: "pagination",
    name: "分页",
    nameEn: "Pagination",
    cat: "navigation",
    plain: ["列表翻页", "每页显示多少条", "1 2 3 下一页"],
    desc: "长列表切成多页，显示页码、每页条数，避免一次渲染几千条卡死页面。",
    say: "列表加分页：每页 20 条，可选 20/50/100，记住用户上次的选择。",
    prompt:
      "请实现分页（Pagination）组件：\n- 显示：上一页 / 页码 / 下一页，当前页高亮\n- 页码超过 7 页时中间用 … 折叠\n- 带每页条数选择器（20/50/100），选择后回到第 1 页\n- 用 JS 控制，翻页时列表淡入",
    demo: "pagination",
  },
  {
    id: "drawer",
    name: "抽屉导航",
    nameEn: "Drawer",
    cat: "navigation",
    plain: ["侧边滑出菜单", "移动端汉堡菜单", "从左边拉出来的导航"],
    desc: "从屏幕边缘滑出的导航面板，移动端汉堡菜单的标准解法，不占用常驻空间。",
    say: "移动端导航用抽屉：点汉堡图标从左侧滑出，带遮罩，点遮罩关闭。",
    prompt:
      "请实现抽屉（Drawer）导航：\n- 点汉堡按钮从左侧滑出，宽度 280px，带半透明遮罩\n- 滑出/收起带 0.3s 缓动，点遮罩或 X 关闭\n- 打开时锁定背景滚动\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "drawer",
  },
  {
    id: "command",
    name: "命令面板",
    nameEn: "Command Palette",
    cat: "navigation",
    plain: ["Ctrl K 搜索", "命令面板", "快速启动器"],
    desc: "按 ⌘K / Ctrl+K 唤起的全局命令面板：搜功能、跳页面，效率工具的标配。",
    say: "加命令面板：按 Ctrl+K 唤起，输入过滤命令列表，上下键选、回车执行。",
    prompt:
      "请实现命令面板（Command Palette）：\n- Ctrl/⌘+K 唤起，ESC 关闭，居中浮层 + 遮罩\n- 输入框实时过滤命令列表，上下键导航、回车执行\n- 命令分组显示（页面/操作），带快捷键提示\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "command",
  },
  {
    id: "dropdown",
    name: "下拉菜单",
    nameEn: "Dropdown Menu",
    cat: "navigation",
    plain: ["点按钮弹出菜单", "更多操作菜单", "右上角菜单"],
    desc: "点按钮在下方弹出操作菜单：头像菜单、“更多”按钮都用它。",
    say: "右上角头像点出下拉菜单：个人中心 / 设置 / 退出登录。",
    prompt:
      "请实现下拉菜单（Dropdown）：\n- 点按钮在下方弹出，带淡入 + 下滑动画\n- 点外部或 ESC 关闭，菜单项悬停高亮\n- 危险项（如退出）标红\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "dropdown",
  },
  {
    id: "popover",
    name: "弹出层",
    nameEn: "Popover",
    cat: "navigation",
    plain: ["点一下旁边弹出小卡", "气泡卡片", "点出详情"],
    desc: "点元素在旁边弹出小卡片：放详情、操作，比 Tooltip 能装、比 Modal 轻。",
    say: "头像点出弹出层：小卡片显示简介 + 关注按钮，点外部关闭。",
    prompt:
      "请实现弹出层（Popover）：\n- 点触发元素在旁边弹出小卡片，带小箭头指向\n- 点外部或 ESC 关闭，位置自动避让视口边缘\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "popover",
  },
  // ---------- 反馈提示 ----------
  {
    id: "toast",
    name: "轻提示",
    nameEn: "Toast",
    cat: "feedback",
    plain: ["操作完弹个小提示", "已复制那种小条", "不用弹窗那么重"],
    desc: "几秒自动消失的小提示条，适合「保存成功」「已复制」这类轻量确认，不打断操作。",
    say: "复制成功后用轻提示显示「已复制」，2 秒后自动消失。",
    prompt:
      "请实现轻提示（Toast）组件：\n- 出现在屏幕底部中央或右下角，2.5 秒自动消失\n- 支持成功（绿）/错误（红）两种样式，带小图标\n- 多条排队显示，鼠标悬停时暂停消失计时\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "toast",
  },
  {
    id: "skeleton",
    name: "骨架屏",
    nameEn: "Skeleton Screen",
    cat: "feedback",
    plain: ["加载时先摆个样子", "灰色块占位", "别一片白"],
    desc: "数据回来前用灰色块模拟内容轮廓，比白屏转圈更有盼头。",
    say: "列表首屏用骨架屏占位，数据回来后原位替换，不要整页闪白。",
    prompt:
      "请实现骨架屏（Skeleton）：\n- 用灰色圆角块模拟标题、文字行、图片的轮廓\n- 加 shimmer 扫光动画（渐变条从左到右扫过）\n- 数据加载完成后原位替换为真实内容，不要闪白\n- 用纯 CSS 实现动画",
    demo: "skeleton",
  },
  {
    id: "empty",
    name: "空状态",
    nameEn: "Empty State",
    cat: "feedback",
    plain: ["没数据时显示引导", "空列表画面", "还没有订单那种"],
    desc: "列表没有数据时的引导画面：说明为什么空、下一步做什么，别让用户对着白板发呆。",
    say: "订单列表为空时显示空状态：插画 +「还没有订单」+ 去下单按钮。",
    prompt:
      "请实现空状态（Empty State）组件：\n- 居中：简笔画风格插画（CSS/SVG）、一句话说明、一个主行动按钮\n- 区分「真没数据」和「搜索无结果」（后者加“清空筛选”按钮）\n- 用 HTML + CSS 实现",
    demo: "empty",
  },
  {
    id: "modal",
    name: "模态弹窗",
    nameEn: "Modal",
    cat: "feedback",
    plain: ["弹框确认删除", "必须处理才能关", "压在页面上的对话框"],
    desc: "压在页面上的对话框，必须处理完（确定/取消）才能回到页面，用于重要二次确认。",
    say: "删除前用模态弹窗二次确认：说明后果，按钮写「确认删除」而不是「确定」。",
    prompt:
      "请实现模态弹窗（Modal）：\n- 居中卡片 + 半透明遮罩，打开时背景锁定滚动\n- 支持 ESC 关闭和点遮罩关闭（危险操作可关闭点遮罩关闭）\n- 打开/关闭带缩放 + 淡入动画\n- 焦点自动进弹窗，Tab 不跑出去（简单焦点陷阱）\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "modal",
  },
  {
    id: "tooltip",
    name: "文字提示",
    nameEn: "Tooltip",
    cat: "feedback",
    plain: ["鼠标放上去有个小提示", "图标看不懂意思", "悬停冒出来的小条"],
    desc: "悬停或聚焦时浮出的一小段说明，给图标按钮、缩写加注释，不占常驻空间。",
    say: "为下载按钮加文字提示：悬停时显示「下载 PDF」。",
    prompt:
      "请实现文字提示（Tooltip）：\n- 鼠标悬停或键盘聚焦时在元素上方浮出，带小箭头\n- 延迟 200ms 出现，避免划过时乱闪\n- 纯 CSS 实现（用 data-tip 属性 + ::after）",
    demo: "tooltip",
  },
  {
    id: "loadingbtn",
    name: "加载按钮",
    nameEn: "Loading Button",
    cat: "feedback",
    plain: ["点提交后按钮转圈", "防止重复点击", "提交中禁用"],
    desc: "提交时按钮进入加载态并禁用：转圈 +「提交中」，防重复点击，也告诉用户正在处理。",
    say: "表单提交时按钮进入加载状态并禁用：显示「提交中…」，成功后恢复。",
    prompt:
      "请实现加载按钮（Loading Button）：\n- 点击后按钮禁用，左侧出现转圈动画，文字变「提交中…」\n- 请求结束（成功/失败）后恢复原样，失败时按钮抖一下\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "loadingbtn",
  },
  {
    id: "alert",
    name: "警告条",
    nameEn: "Alert",
    cat: "feedback",
    plain: ["顶部警告横幅", "成功失败提示条", "表单报错条"],
    desc: "页面顶部或表单上方的状态横幅：成功绿、警告黄、错误红，带关闭按钮。",
    say: "表单顶部加警告条：提交失败显示红色错误条，可关闭。",
    prompt:
      "请实现警告条（Alert）：\n- 成功/警告/错误/信息四种配色，左侧图标 + 文字 + 右侧关闭按钮\n- 出现时从上方滑入，关闭时淡出\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "alert",
  },
  {
    id: "progress",
    name: "进度条",
    nameEn: "Progress Bar",
    cat: "feedback",
    plain: ["百分比进度", "上传进度条", "任务进度"],
    desc: "横条显示任务进度，带百分比和条纹动画，上传、加载、多步骤流程用它。",
    say: "上传加进度条：横条 + 百分比，条纹滚动动画。",
    prompt:
      "请实现进度条：\n- 横条 + 百分比文字，宽度 transition 平滑变化\n- 未完成部分加斜条纹滚动动画\n- 进度由 JS 设置 width 百分比\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "progress",
  },
  {
    id: "spinner",
    name: "加载转圈",
    nameEn: "Spinner",
    cat: "feedback",
    plain: ["转圈加载", "loading 菊花", "等待动画"],
    desc: "最经典的等待指示：转圈、圆点跳，数据加载时用。",
    say: "列表加载用转圈：居中 spinner，加载完替换内容。",
    prompt:
      "请实现加载转圈（Spinner）：\n- border 圆环 + border-top 高亮色，rotate 无限旋转\n- 提供大/中/小三档尺寸\n- 纯 CSS 实现",
    demo: "spinner",
  },
  // ---------- 表单输入 ----------
  {
    id: "switch",
    name: "开关",
    nameEn: "Switch / Toggle",
    cat: "forms",
    plain: ["iOS 那种开关", "开/关切换", "启用禁用的拨动"],
    desc: "拨动式的开/关控件，比复选框更直观，适合设置项的启用禁用。",
    say: "通知设置用开关控件：拨动即时生效，旁边配文字说明当前状态。",
    prompt:
      "请实现开关（Switch）组件：\n- iOS 风格：圆角轨道 + 圆形滑块，拨动带弹性动画\n- 支持键盘空格切换，有 disabled 置灰态\n- 用 checkbox + 纯 CSS 实现，保证无障碍",
    demo: "switch",
  },
  {
    id: "otp",
    name: "验证码输入",
    nameEn: "OTP Input",
    cat: "forms",
    plain: ["6 个格子输验证码", "短信验证码框"],
    desc: "N 个独立格子输验证码，输满自动跳格、支持粘贴整串，登录/支付验证常用。",
    say: "短信验证用 6 格验证码输入：输满自动提交，支持粘贴。",
    prompt:
      "请实现验证码（OTP）输入框：\n- 6 个独立格子，输入数字自动跳到下一格，退格回到上一格\n- 支持粘贴整串验证码自动填入\n- 输满 6 位自动触发提交回调\n- 用 HTML + 少量 JS 实现",
    demo: "otp",
  },
  {
    id: "searchbox",
    name: "搜索联想",
    nameEn: "Autocomplete Search",
    cat: "forms",
    plain: ["带联想的搜索框", "输入时下拉提示", "搜索建议"],
    desc: "输入时下拉显示匹配建议，键盘上下可选、回车直达，搜索体验的核心件。",
    say: "搜索框加联想：输入 2 个字后下拉 8 条建议，上下键可选取。",
    prompt:
      "请实现带联想的搜索框：\n- 输入时防抖 200ms，下拉显示最多 8 条匹配建议\n- 键盘上下键高亮、回车选中，ESC 关闭\n- 空输入时显示历史搜索\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "searchbox",
  },
  {
    id: "rating",
    name: "评分",
    nameEn: "Star Rating",
    cat: "forms",
    plain: ["五星打分", "星级评价"],
    desc: "点击星星打分，悬停预览分数，评价、反馈场景的标准件。",
    say: "评价用五星打分：悬停预览，点选后锁定，支持半星可不做。",
    prompt:
      "请实现星级评分（Rating）组件：\n- 5 颗星，悬停时点亮到当前星并显示“3 分”等文字\n- 点击锁定分数，再点可修改\n- 用 radio + 纯 CSS 实现，保证键盘可操作",
    demo: "rating",
  },
  {
    id: "stepper",
    name: "步进器",
    nameEn: "Stepper / Counter",
    cat: "forms",
    plain: ["加减数量的按钮", "- 1 + 那种", "购物车数量"],
    desc: "减号、数字、加号一排，用于调数量，有上下限，电商、表单高频件。",
    say: "商品数量用步进器：- 1 +，最小 1 最大 99，手动可输入。",
    prompt:
      "请实现步进器（Stepper）：\n- 「− 数字 ＋」横排，点加减步长为 1\n- 最小 1、最大 99，到边界时对应按钮置灰\n- 数字可直接输入，非法输入自动纠正\n- 用 HTML + 少量 JS 实现",
    demo: "stepper",
  },
  // ---------- 内容展示 ----------
  {
    id: "carousel",
    name: "轮播",
    nameEn: "Carousel",
    cat: "display",
    plain: ["图片左右切换", "banner 轮播", "首页大图滚动"],
    desc: "横向切换的一组内容：banner、相册都用它，自动播 + 手动切 + 指示点。",
    say: "首页 banner 用轮播：3 张自动播 5 秒一切，悬停暂停，有左右箭头。",
    prompt:
      "请实现轮播（Carousel）：\n- 3 张图横向滑动切换，带缓动\n- 底部指示点 + 左右箭头，5 秒自动播放，悬停暂停\n- 支持触摸左右滑动\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "carousel",
  },
  {
    id: "accordion",
    name: "手风琴",
    nameEn: "Accordion",
    cat: "display",
    plain: ["点标题展开内容", "常见问题折叠", "FAQ 那种"],
    desc: "点标题展开对应内容，常多条堆叠，FAQ、设置分组的标准解法。",
    say: "FAQ 用手风琴：点问题展开答案，一次只展开一条。",
    prompt:
      "请实现手风琴（Accordion）：\n- 点击标题展开内容，带高度动画\n- 一次只展开一条（手风琴模式），标题右侧箭头旋转指示\n- 用 <details> 语义标签或少量 JS 实现",
    demo: "accordion",
  },
  {
    id: "timeline",
    name: "时间线",
    nameEn: "Timeline",
    cat: "display",
    plain: ["竖着的时间轴", "大事记", "版本更新记录"],
    desc: "竖线 + 节点展示时间顺序的事件：更新日志、项目历程、物流轨迹都用它。",
    say: "更新日志用时间线：左侧竖线 + 圆点，右侧版本号和内容。",
    prompt:
      "请实现时间线（Timeline）：\n- 左侧竖线 + 圆点节点，右侧放时间和内容卡片\n- 最新一条高亮，节点带呼吸光圈\n- 用纯 CSS 实现",
    demo: "timeline",
  },
  {
    id: "avatars",
    name: "头像组",
    nameEn: "Avatar Group",
    cat: "display",
    plain: ["一排重叠的头像", "显示好几个人", "+99 那种"],
    desc: "一排互相重叠的圆形头像，超出显示 +N，成员列表、协作者展示常用。",
    say: "项目成员用头像组：重叠排列，超过 5 个显示 +N，悬停看名字。",
    prompt:
      "请实现头像组（Avatar Group）：\n- 圆形头像互相重叠 1/3，带白色描边分隔\n- 超过 5 个显示「+N」圆形\n- 悬停单个头像时上浮并用 Tooltip 显示名字\n- 用纯 CSS 实现",
    demo: "avatars",
  },
  {
    id: "badge",
    name: "徽章",
    nameEn: "Badge",
    cat: "display",
    plain: ["右上角小红点", "未读数字", "NEW 角标"],
    desc: "贴在图标/头像右上角的小红点或数字：未读消息、NEW 标识就靠它。",
    say: "消息图标加徽章：有未读显示数字，超过 99 显示 99+。",
    prompt:
      "请实现徽章（Badge）：\n- 贴在父元素右上角的小红点 / 数字徽标\n- 数字超过 99 显示「99+」，0 条时隐藏\n- 新消息时徽章弹跳一下\n- 用纯 CSS 实现",
    demo: "badge",
  },
  {
    id: "pricing",
    name: "定价表",
    nameEn: "Pricing Table",
    cat: "display",
    plain: ["价格套餐对比", "三档定价", "免费版专业版"],
    desc: "三档价格对比表：中间主推档高亮放大，SaaS 落地页的标配。",
    say: "定价页三档对比：中间主推档放大 + 阴影 +「最受欢迎」徽标。",
    prompt:
      "请实现定价表（Pricing）：\n- 三档横排，中间主推档放大 1.05 倍 + 阴影 + 徽标\n- 每档：价格、按年/按月切换、功能清单（✓/✗）、CTA 按钮\n- 手机端纵向堆叠\n- 用 HTML + CSS + 少量 JS（计费切换）实现",
    demo: "pricing",
  },
  {
    id: "testimonial",
    name: "用户评价",
    nameEn: "Testimonial",
    cat: "display",
    plain: ["客户评价卡", "用户证言", "好评展示"],
    desc: "用户头像 + 星级 + 评价语的卡片，落地页建立信任用。",
    say: "落地页加用户评价：三张卡片，头像 + 五星 + 一句话好评。",
    prompt:
      "请实现用户评价（Testimonial）卡片：\n- 头像 + 名字/职位 + 五星 + 评价语\n- 三张横排，悬停上浮\n- 用 HTML + CSS 实现",
    demo: "testimonial",
  },
  {
    id: "statcard",
    name: "数据卡片",
    nameEn: "Stat Card",
    cat: "display",
    plain: ["数据概览卡", "KPI 卡片", "今日新增"],
    desc: "数字 + 涨跌箭头的 KPI 卡片，dashboard 首页一行排开。",
    say: "后台首页数据卡：今日新增 / 活跃用户 / 转化率，带涨跌箭头。",
    prompt:
      "请实现数据卡片（Stat Card）：\n- 大数字 + 标题 + 环比涨跌（绿涨红跌箭头）\n- 数字用滚动增长动画\n- 三张横排\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "statcard",
  },
  {
    id: "countdown",
    name: "倒计时",
    nameEn: "Countdown",
    cat: "display",
    plain: ["距结束还剩", "限时秒杀倒计时", "天时分秒"],
    desc: "天/时/分/秒翻牌倒计时，秒杀、活动、发售页面的紧迫感制造机。",
    say: "秒杀页加倒计时：天 时 分 秒四格，结束显示「已结束」。",
    prompt:
      "请实现倒计时：\n- 天/时/分/秒四格数字，每秒更新\n- 数字变化时淡入动画\n- 到 0 显示「活动已结束」\n- 用 JS setInterval 实现",
    demo: "countdown",
  },
  {
    id: "confetti",
    name: "五彩纸屑",
    nameEn: "Confetti",
    cat: "display",
    plain: ["庆祝撒花", "成功撒花", "完成撒彩带"],
    desc: "成功时刻从天而降的五彩纸屑：注册成功、通关、抽奖都用它庆祝。",
    say: "支付成功后撒花：全屏五彩纸屑 3 秒。",
    prompt:
      "请实现五彩纸屑（Confetti）：\n- Canvas 全屏，生成 150 片彩色矩形纸屑\n- 带重力、旋转、摆动下落，3 秒后停止并清理\n- 用 Canvas + requestAnimationFrame 实现",
    demo: "confetti",
  },
  {
    id: "infscroll",
    name: "无限滚动",
    nameEn: "Infinite Scroll",
    cat: "display",
    plain: ["到底自动加载更多", "刷视频那种加载", "不用翻页"],
    desc: "滚到底自动追加内容，信息流、商品列表的标配，替代分页的另一种选择。",
    say: "商品列表用无限滚动：滚到底自动追加 10 条，带加载中提示。",
    prompt:
      "请实现无限滚动：\n- 用 IntersectionObserver 监听哨兵元素，到底自动加载下一页\n- 加载时底部显示 spinner，失败显示重试按钮\n- 用 JS 实现",
    demo: "infscroll",
  },
  // ---------- 动效 ----------
  {
    id: "fadeup",
    name: "滚动淡入",
    nameEn: "Fade Up on Scroll",
    cat: "motion",
    plain: ["滚到哪淡入到哪", "滚动出现动画", "元素滑进来"],
    desc: "元素进入视口时从下方淡入上浮，落地页、长文章的标配，高级感的主要来源。",
    say: "落地页各区块加滚动淡入：进入视口时上浮 24px 淡入，一次即可。",
    prompt:
      "请实现滚动淡入效果：\n- 元素进入视口时从下方 24px 处淡入上浮，0.6s 缓动\n- 用 IntersectionObserver 触发，进入一次后不再重复\n- 支持按顺序延迟（stagger）出现\n- 用 CSS + 少量 JS 实现",
    demo: "fadeup",
  },
  {
    id: "typewriter",
    name: "打字机",
    nameEn: "Typewriter",
    cat: "motion",
    plain: ["字一个一个蹦出来", "模拟打字效果", "AI 回复逐字出现"],
    desc: "文字逐字出现像在打字：AI 对话、hero 标题、游戏对话框都爱用它。",
    say: "AI 回复用打字机效果：逐字出现，配闪烁光标。",
    prompt:
      "请实现打字机效果：\n- 文字逐字出现，每字约 40ms，末尾光标闪烁\n- 支持多行，长文本可按词出现\n- 播完触发回调\n- 用少量 JS 实现",
    demo: "typewriter",
  },
  {
    id: "countup",
    name: "数字滚动",
    nameEn: "Count Up",
    cat: "motion",
    plain: ["数字从 0 涨上去", "统计数字动画", "12345 滚动增长"],
    desc: "数字从 0 滚动增长到目标值，数据看板、成就页用来制造“涨”的爽感。",
    say: "数据卡片数字用滚动增长：进入视口从 0 涨到目标，1.2 秒。",
    prompt:
      "请实现数字滚动（Count Up）：\n- 进入视口后从 0 增长到目标值，1.2s，带 easeOut 缓动\n- 大数字加千分位逗号，小数保留 1 位\n- 用 requestAnimationFrame 实现",
    demo: "countup",
  },
  {
    id: "parallax",
    name: "视差滚动",
    nameEn: "Parallax",
    cat: "motion",
    plain: ["背景比前景滚得慢", "远近层错开滚动", "有 depth 的感觉"],
    desc: "前后景以不同速度滚动，制造景深，游戏背景、落地页 hero 的常用手法。",
    say: "hero 区加视差：背景图滚动速度是前景的一半。",
    prompt:
      "请实现视差滚动：\n- 背景层 translateY 速度为滚动距离的 0.4 倍，前景正常\n- 用 rAF + transform 实现，避免重排\n- 移动端降级为普通滚动\n- 用 CSS + 少量 JS 实现",
    demo: "parallax",
  },
  {
    id: "hoverlift",
    name: "悬停抬升",
    nameEn: "Hover Lift",
    cat: "motion",
    plain: ["鼠标放上去卡片浮起来", "卡片悬停效果"],
    desc: "悬停时卡片上浮 + 阴影加深，最常用的微交互，便宜又有质感。",
    say: "卡片加悬停抬升：上浮 4px，阴影加深，0.2s 过渡。",
    prompt:
      "请实现卡片悬停抬升：\n- 悬停时 translateY(-4px)，阴影加深\n- 0.2s ease 过渡，移开平滑复原\n- 纯 CSS 实现",
    demo: "hoverlift",
  },
  // ---------- 视觉特效 ----------
  {
    id: "glass",
    name: "毛玻璃",
    nameEn: "Glassmorphism",
    cat: "effects",
    plain: ["毛玻璃效果", "半透明模糊卡片", "iOS 那种模糊"],
    desc: "半透明面板 + 背景模糊，iOS 控制中心同款，适合弹层、导航、卡片。",
    say: "登录框用毛玻璃：半透明 + 背景模糊 20px，描边 1px 半透明白。",
    prompt:
      "请实现毛玻璃（Glassmorphism）卡片：\n- 背景 rgba(255,255,255,.15) + backdrop-filter: blur(20px)\n- 1px 半透明白色描边，圆角 20px\n- 放在渐变/图片背景上才能看出效果\n- 注意 Safari 加 -webkit- 前缀",
    demo: "glass",
  },
  {
    id: "gradient-text",
    name: "渐变文字",
    nameEn: "Gradient Text",
    cat: "effects",
    plain: ["彩色渐变字", "标题渐变色", "流光字"],
    desc: "文字本身是渐变色，还能缓慢流动，标题、数字、Logo 的点睛技。",
    say: "主标题用渐变文字：橙到粉渐变，还能缓慢流动。",
    prompt:
      "请实现渐变文字：\n- background: linear-gradient(...) + background-clip: text + color: transparent\n- 加 background-size: 200% + 动画让渐变缓慢流动\n- 纯 CSS 实现",
    demo: "gtext",
  },
  {
    id: "neon",
    name: "霓虹发光",
    nameEn: "Neon Glow",
    cat: "effects",
    plain: ["霓虹灯效果", "发光文字", "夜店风标题"],
    desc: "多层文字阴影堆出霓虹灯管感，配呼吸闪烁，暗色背景绝配。",
    say: "标题加霓虹发光：粉色辉光 + 轻微闪烁，放在深色背景上。",
    prompt:
      "请实现霓虹发光文字：\n- 多层 text-shadow 堆叠（如 0 0 5px、0 0 20px、0 0 40px 同色系）\n- 加呼吸动画（辉光强度 2s 循环）+ 偶发闪烁\n- 放在深色背景上，纯 CSS 实现",
    demo: "neon",
  },
  {
    id: "glitch",
    name: "故障艺术",
    nameEn: "Glitch",
    cat: "effects",
    plain: ["故障风文字", "赛博朋克抖动", "RGB 分离"],
    desc: "RGB 分离 + 错位抖动的赛博故障风，游戏、潮牌标题常用。",
    say: "标题用故障艺术：红蓝重影 + 随机错位抖动。",
    prompt:
      "请实现故障艺术（Glitch）文字：\n- ::before/::after 复制文字，分别染红/蓝，clip-path 切片\n- 随机 translate 错位抖动动画，无限循环\n- 纯 CSS 实现",
    demo: "glitch",
  },
  {
    id: "marquee",
    name: "跑马灯",
    nameEn: "Marquee",
    cat: "effects",
    plain: ["横向滚动字幕", "无缝滚动", "品牌墙滚动"],
    desc: "内容无缝横向滚动，品牌墙、公告、技能标签都用它。",
    say: "品牌墙用跑马灯：Logo 横向无缝滚动，悬停暂停。",
    prompt:
      "请实现跑马灯（Marquee）：\n- 内容复制两份，translateX(-50%) 无限循环实现无缝\n- 悬停暂停，速度可调\n- 纯 CSS 实现",
    demo: "marquee",
  },
  {
    id: "shimmer-btn",
    name: "流光按钮",
    nameEn: "Shimmer Button",
    cat: "effects",
    plain: ["按钮流光扫过", "高光划过", "CTA 闪光"],
    desc: "一道高光定期扫过按钮，CTA 按钮的点击诱惑术。",
    say: "主按钮加流光：每 3 秒一道高光从左扫过。",
    prompt:
      "请实现流光按钮：\n- ::after 做斜向白色渐变条，translateX 从 -150% 扫到 150%\n- 3s 循环一次，按钮 overflow: hidden\n- 纯 CSS 实现",
    demo: "shimmerbtn",
  },
  {
    id: "float",
    name: "悬浮",
    nameEn: "Floating",
    cat: "effects",
    plain: ["上下漂浮", "悬浮动画", "元素浮起来"],
    desc: "元素上下轻轻漂浮，空状态插画、装饰物体的生命力来源。",
    say: "插画加悬浮：上下 10px 慢速漂浮，3s 循环。",
    prompt:
      "请实现悬浮动画：\n- translateY(0 → -10px → 0)，3s ease-in-out 无限循环\n- 纯 CSS 实现",
    demo: "float",
  },
  {
    id: "blob",
    name: "流体",
    nameEn: "Blob",
    cat: "effects",
    plain: ["液态变形", "有机 blob 形状", "流动背景"],
    desc: "border-radius 不断变形的有机形状，做背景装饰自带生命感。",
    say: "背景加流体装饰：有机形状缓慢变形 + 渐变。",
    prompt:
      "请实现流体（Blob）背景装饰：\n- border-radius 用多值（如 60% 40% 30% 70%）+ 动画不断变形\n- 配渐变背景 + blur(40px)，放内容底层\n- 纯 CSS 实现",
    demo: "blob",
  },
  // ---------- 游戏特效 ----------
  {
    id: "particles",
    name: "粒子爆发",
    nameEn: "Particle Burst",
    cat: "gamefx",
    plain: ["点一下炸开粒子", "爆炸特效", "点击烟花"],
    desc: "点击处炸开一团粒子并消散：按钮反馈、击杀特效、庆祝时刻都用它。",
    say: "按钮点击加粒子爆发：从点击处炸开 30 颗粒子，1 秒消散。",
    prompt:
      "请实现粒子爆发特效：\n- 点击任意处，从点击点炸开约 30 颗彩色粒子\n- 粒子带重力下落 + 透明度衰减，约 1 秒消散\n- 用 Canvas + requestAnimationFrame 实现，性能友好",
    demo: "particles",
  },
  {
    id: "screenshake",
    name: "屏幕震动",
    nameEn: "Screen Shake",
    cat: "gamefx",
    plain: ["被打时屏幕抖一下", "爆炸震屏", "打击感"],
    desc: "受击/爆炸时整个画面抖几下，打击感的核心来源，强度分档。",
    say: "角色受击时屏幕震动：0.4 秒，中等强度，随后复位。",
    prompt:
      "请实现屏幕震动特效：\n- 触发后游戏容器随机方向抖动 0.4 秒后复位\n- 支持轻/中/重三档强度参数\n- 用 CSS animation + JS 触发实现",
    demo: "screenshake",
  },
  {
    id: "dmgnum",
    name: "伤害数字",
    nameEn: "Damage Numbers",
    cat: "gamefx",
    plain: ["飘 -128 的红字", "掉血数字", "暴击金色大字"],
    desc: "攻击命中时飘起的伤害数字：暴击放大变金，治疗变绿，RPG 的标配。",
    say: "命中时飘伤害数字：-128 红色上飘淡出，暴击时放大金色。",
    prompt:
      "请实现伤害数字飘字：\n- 在命中点生成「-128」，上飘 60px 后淡出\n- 暴击时字号放大 1.5 倍变金色，治疗用绿色「+50」\n- 用 JS 生成元素 + CSS 动画实现",
    demo: "dmgnum",
  },
  {
    id: "healthbar",
    name: "血条",
    nameEn: "Health Bar",
    cat: "gamefx",
    plain: ["扣血的血条", "渐变血条", "HP 条"],
    desc: "渐变血条 + 受击白条延迟跟随：血量变化一目了然，延迟白条是手感细节。",
    say: "角色血条：渐变填充，受击后白色延迟条慢慢追上当前血量。",
    prompt:
      "请实现游戏血条：\n- 渐变填充（绿→黄→红随血量变色），0.3s 平滑过渡\n- 受击后白色延迟条 0.8s 后追上当前血量\n- 加受击闪红边框\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "healthbar",
  },
  {
    id: "starfield",
    name: "星空背景",
    nameEn: "Starfield",
    cat: "gamefx",
    plain: ["滚动的星空背景", "太空感背景", "星星往下掉"],
    desc: "多层星星以不同速度漂移的太空背景，登录页、游戏菜单的高级感来源。",
    say: "登录页背景用星空：三层星星不同速度漂移，鼠标微视差。",
    prompt:
      "请实现星空背景：\n- Canvas 画三层星星，分别以不同速度向下漂移\n- 星星随机闪烁，鼠标移动带轻微视差\n- 用 Canvas + requestAnimationFrame 实现",
    demo: "starfield",
  },
  {
    id: "dialogue",
    name: "游戏对话框",
    nameEn: "Dialogue Box",
    cat: "gamefx",
    plain: ["RPG 对话框打字机", "剧情对话", "点一下继续"],
    desc: "底部对话框 + 逐字剧情 + 闪烁的继续箭头，RPG/视觉小说的标配。",
    say: "剧情用游戏对话框：底部圆角框，打字机出字，▼ 闪烁提示继续。",
    prompt:
      "请实现 RPG 风格对话框：\n- 底部半透明圆角框，名字标签在左上角\n- 剧情文字打字机逐字出现，点击直接补全/下一句\n- 右下角 ▼ 闪烁提示可继续\n- 用 HTML + CSS + 少量 JS 实现",
    demo: "dialogue",
  },
];
