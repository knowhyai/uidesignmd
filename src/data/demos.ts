// 演示 HTML 片段 · key 与 techniques.ts 的 demo 字段对应
// 统一由 public/demos.js 接管交互（data-action），样式在 Layout 全局 CSS

export const demos: Record<string, string> = {
  masonry: `<div class="dm-masonry">
    <div style="height:64px"></div><div style="height:96px"></div><div style="height:48px"></div>
    <div style="height:80px"></div><div style="height:56px"></div><div style="height:104px"></div>
    <div style="height:72px"></div><div style="height:60px"></div><div style="height:88px"></div>
  </div>`,

  bento: `<div class="dm-bento">
    <div class="b-big"></div><div></div><div></div><div></div><div></div>
  </div>`,

  sticky: `<div class="dm-scrollbox">
    <div class="dm-stickybar">吸顶导航</div>
    <div class="dm-faketext"></div><div class="dm-faketext"></div><div class="dm-faketext"></div>
  </div>`,

  split: `<div class="dm-split"><div class="dm-split-l">文案区</div><div class="dm-split-r">图片区</div></div>`,

  responsive: `<div class="dm-resp" data-demo="responsive">
    <div class="dm-resp-bar"><button class="on" data-w="100%">桌面</button><button data-w="72%">平板</button><button data-w="44%">手机</button></div>
    <div class="dm-resp-view"><div class="dm-resp-page"><div class="dm-resp-nav"></div><div class="dm-resp-cols"><i></i><i></i><i></i></div></div></div>
  </div>`,

  breadcrumb: `<nav class="dm-crumb"><a>首页</a><span>›</span><a>产品</a><span>›</span><b>本产品</b></nav>`,

  tabs: `<div class="dm-tabs" data-demo="tabs">
    <div class="dm-tabbar"><button class="on" data-tab="0">基础</button><button data-tab="1">通知</button><button data-tab="2">安全</button></div>
    <div class="dm-tabbody">
      <div data-pane="0"><div class="dm-fakerow"></div><div class="dm-fakerow" style="width:60%"></div></div>
      <div data-pane="1" hidden><div class="dm-fakerow" style="width:80%"></div><div class="dm-fakerow" style="width:45%"></div></div>
      <div data-pane="2" hidden><div class="dm-fakerow" style="width:70%"></div><div class="dm-fakerow" style="width:50%"></div></div>
    </div>
  </div>`,

  pagination: `<div class="dm-page"><button>‹</button><button class="on">1</button><button>2</button><button>3</button><span>…</span><button>9</button><button>›</button></div>`,

  drawer: `<div class="dm-drawerbox" data-demo="drawer">
    <button class="dm-btn" data-action="drawer-open">☰ 打开抽屉</button>
    <div class="dm-drawer"><b>导航菜单</b><a>首页</a><a>产品</a><a>关于</a></div>
    <div class="dm-mask" data-action="drawer-close"></div>
  </div>`,

  toast: `<div class="dm-intrude"><span>打扰程度</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class=""></i><i class=""></i><i class=""></i></div><em>自动消失</em></div><div class="dm-center" data-demo="toastbox">
    <button class="dm-btn" data-action="toast-ok">✓ 成功</button>
    <button class="dm-btn dm-danger" data-action="toast-err">✕ 失败</button>
    <button class="dm-btn dm-ghost" data-action="toast-info">ℹ 提示</button>
  </div><p class="dm-hint">点击体验三种轻提示</p>`,

  skeleton: `<div class="dm-skel"><div class="sk-img"></div><div class="sk-line" style="width:70%"></div><div class="sk-line" style="width:45%"></div></div>`,

  empty: `<div class="dm-empty"><div class="dm-empty-art">∅</div><p>还没有订单</p><button class="dm-btn">去下单</button></div>`,

  modal: `<div class="dm-intrude"><span>打扰程度</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div><em>锁死页面</em></div><div class="dm-center" data-demo="modalbox">
    <button class="dm-btn dm-danger" data-action="modal-open">删除</button>
    <div class="dm-modal"><div class="dm-modal-card"><b>确认删除？</b><p>删除后无法恢复。</p><div><button class="dm-btn" data-action="modal-close">取消</button> <button class="dm-btn dm-danger" data-action="modal-close">确认删除</button></div></div></div>
  </div>`,

  tooltip: `<div class="dm-intrude"><span>打扰程度</span><div class="dm-meter"><i class="on"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></div><em>悬停即现</em></div><div class="dm-tipgrid">
    <button class="dm-btn dm-tip" data-tip="顶部提示" data-pos="top">↑ 上</button>
    <button class="dm-btn dm-tip" data-tip="底部提示" data-pos="bottom">↓ 下</button>
    <button class="dm-btn dm-tip" data-tip="左侧提示" data-pos="left">← 左</button>
    <button class="dm-btn dm-tip" data-tip="右侧提示" data-pos="right">→ 右</button>
  </div><p class="dm-hint">悬停查看四个方向</p>`,

  loadingbtn: `<div class="dm-center"><button class="dm-btn" data-action="loading" data-demo="loadbtn">提交订单</button></div>`,

  switch: `<div class="dm-center"><label class="dm-switch"><input type="checkbox" checked><span></span></label><label class="dm-switch"><input type="checkbox"><span></span></label></div>`,

  otp: `<div class="dm-otp" data-demo="otp"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"></div>`,

  searchbox: `<div class="dm-search" data-demo="searchbox"><input placeholder="输入试试：瀑"><div class="dm-sugs" hidden></div></div>`,

  rating: `<div class="dm-rating" data-demo="rating"><span data-v="1">★</span><span data-v="2">★</span><span data-v="3">★</span><span data-v="4">★</span><span data-v="5">★</span></div>`,

  stepper: `<div class="dm-stepper" data-demo="stepper"><button data-s="-1">−</button><b>1</b><button data-s="1">＋</button></div>`,

  carousel: `<div class="dm-carousel" data-demo="carousel">
    <div class="dm-track">
      <div class="dm-slide" style="background:linear-gradient(135deg,#e85d2a,#f5a623)"><span>春季上新</span></div>
      <div class="dm-slide" style="background:linear-gradient(135deg,#0b1f3a,#3a5a8c)"><span>限时 5 折</span></div>
      <div class="dm-slide" style="background:linear-gradient(135deg,#2f9e6e,#7ce3a8)"><span>会员专享</span></div>
    </div>
    <button class="dm-prev" data-c="-1">‹</button><button class="dm-next" data-c="1">›</button>
    <div class="dm-dots"><i class="on"></i><i></i><i></i></div>
  </div>`,

  accordion: `<div class="dm-acc" data-demo="accordion" data-single-open>
    <details open><summary>多久发货？</summary><p>48 小时内发出。</p></details>
    <details><summary>支持退货吗？</summary><p>7 天无理由。</p></details>
  </div>`,

  timeline: `<div class="dm-tl"><div class="dm-tl-item on"><i></i><div><b>v2.0</b><p>全新首页上线</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.5</b><p>暗色模式</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.0</b><p>首次发布</p></div></div></div>`,

  avatars: `<div class="dm-avatars"><i>A</i><i>B</i><i>C</i><i>D</i><i>E</i><i class="more">+9</i></div>`,

  badge: `<div class="dm-center"><span class="dm-bell">🔔<i class="dm-badge">3</i></span><span class="dm-bell">✉<i class="dm-badge dot"></i></span></div>`,

  pricing: `<div class="dm-pricing"><div class="dm-tier"><b>免费</b><span>¥0</span></div><div class="dm-tier hot"><i>最受欢迎</i><b>专业</b><span>¥29/月</span></div><div class="dm-tier"><b>团队</b><span>¥99/月</span></div></div>`,

  testimonial: `<div class="dm-testi"><div class="dm-testi-av2">林</div><div class="dm-stars">★★★★★</div><p>"用起来太顺了！"</p></div>`,

  statcard: `<div class="dm-stats" data-demo="statcard"><div class="dm-stat"><b class="dm-count2" data-to="1286">1,286</b><span>今日新增</span><em class="up">▲12%</em></div><div class="dm-stat"><b class="dm-count2" data-to="8602">8,602</b><span>活跃用户</span><em class="up">▲5%</em></div><div class="dm-stat"><b>3.2%</b><span>转化率</span><em class="down">▼0.4%</em></div></div>`,

  countdown: `<div class="dm-cd" data-demo="countdown"><div><b>02</b><span>天</span></div><div><b>11</b><span>时</span></div><div><b>23</b><span>分</span></div><div><b>45</b><span>秒</span></div></div>`,

  confetti: `<div class="dm-stage" data-demo="confetti"><canvas></canvas><button class="dm-btn" data-action="confetti">撒花</button></div>`,

  infscroll: `<div class="dm-scrollbox" data-demo="infscroll"><div class="dm-feed"></div><div class="dm-feed-loading"><span class="dm-spinner2"></span>加载中…</div></div>`,

  darkmode: `<div class="dm-browser" data-demo="darkmode">
    <div class="dm-browser-bar"><i></i><i></i><i></i><button class="dm-theme-toggle" data-action="theme">切换主题</button></div>
    <div class="dm-browser-body"><div class="dm-fakeline" style="width:55%"></div><div class="dm-fakeline"></div><div class="dm-fakeline" style="width:80%"></div><div class="dm-browser-card">深色模式演示卡片</div></div>
  </div>`,

  fadeup: `<div class="dm-scrollbox" data-demo="fadeup"><div class="dm-fu">区块 1</div><div class="dm-fu">区块 2</div><div class="dm-fu">区块 3</div></div>`,

  typewriter: `<div class="dm-center"><div class="dm-tw" data-demo="typewriter" data-text="你好，我是打字机效果。">|</div></div>`,

  countup: `<div class="dm-center"><div class="dm-count" data-demo="countup" data-to="128640">0</div><button class="dm-btn" data-action="count">播放</button></div>`,

  parallax: `<div class="dm-scrollbox dm-plx" data-demo="parallax"><div class="dm-plx-bg"></div><div class="dm-plx-fg">前景内容</div><div style="height:160px"></div></div>`,

  hoverlift: `<div class="dm-center"><div class="dm-lift">悬停我试试</div></div>`,

  dialogue: `<div class="dm-dlg" data-demo="dialogue"><div class="dm-dlg-name">村长</div><div class="dm-dlg-text" data-text="勇者啊，村外的史莱姆越来越多了……拜托你了！"></div><div class="dm-dlg-next">▼</div></div>`,

  glass: `<div class="dm-fxbg"><div class="dm-orb o1"></div><div class="dm-orb o2"></div><div class="dm-glass">毛玻璃卡片</div></div>`,

  gtext: `<div class="dm-gtext">渐变流动</div>`,

  neon: `<div class="dm-neonbox"><div class="dm-neon">NEON</div></div>`,

  glitch: `<div class="dm-glitch" data-text="GLITCH">GLITCH</div>`,

  marquee: `<div class="dm-marq"><div class="dm-marq-in"><span>无缝滚动 ✦ 跑马灯 ✦ 无缝滚动 ✦ 跑马灯 ✦&nbsp;</span><span>无缝滚动 ✦ 跑马灯 ✦ 无缝滚动 ✦ 跑马灯 ✦&nbsp;</span></div></div>`,

  shimmerbtn: `<div class="dm-center"><button class="dm-shimmer">立即抢购</button></div>`,

  float: `<div class="dm-center"><div class="dm-orb-fx"></div></div>`,

  blob: `<div class="dm-center"><div class="dm-blob"></div></div>`,

  alert: `<div class="dm-intrude"><span>打扰程度</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class=""></i><i class=""></i></div><em>常驻需关</em></div><div class="dm-alerts">
    <div class="dm-alert ok">✓ 保存成功 <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert warn">⚠ 余额不足，请充值 <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert err">✕ 提交失败，请重试 <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert info">ℹ 新版本 v2.4 已发布 <button class="dm-alert-x" data-action="alert-close">✕</button></div>
  </div><p class="dm-hint">点击 ✕ 可关闭</p>`,

  progress: `<div class="dm-progwrap" data-demo="prog"><div class="dm-prog"><i></i></div><b>0%</b></div>`,

  spinner: `<div class="dm-center"><div class="dm-spin"></div><div class="dm-dotsload"><i></i><i></i><i></i></div></div>`,

  command: `<div class="dm-cmd" data-demo="cmd"><button class="dm-cmd-bar" data-action="cmd">⌘K&nbsp;&nbsp;输入命令…</button><div class="dm-cmd-list"><div><span>→ 跳转到首页</span><kbd>⌘1</kbd></div><div><span>→ 新建项目</span><kbd>⌘N</kbd></div><div><span>→ 切换主题</span><kbd>⌘T</kbd></div></div></div>`,

  dropdown: `<div class="dm-dd" data-demo="dropdown"><button class="dm-btn" data-action="dd">☰ 菜单</button><div class="dm-ddmenu"><a>个人中心</a><a>设置</a><a class="danger">退出登录</a></div></div>`,

  popover: `<div class="dm-popwrap" data-demo="popover"><button class="dm-btn" data-action="pop">点击我</button><div class="dm-pop"><b>小卡片</b><p>比 Tooltip 能装，比 Modal 轻。</p></div></div>`,

  particles: `<div class="dm-stage" data-demo="particles"><canvas></canvas><span class="dm-hint">点击任意处</span></div>`,

  screenshake: `<div class="dm-stage" data-demo="screenshake"><div class="dm-scene"><div class="dm-hero-char"></div><div class="dm-ground"></div></div><button class="dm-btn" data-action="shake">受击！</button></div>`,

  starfield: `<div class="dm-stage" data-demo="starfield"><canvas></canvas></div>`,

  colorscheme: `<div class="dm-palettewrap">
    <div class="dm-palette"><i style="flex:60;background:#232d42"></i><i style="flex:30;background:#e8ecf3"></i><i style="flex:10;background:#2563EB"></i></div>
    <div class="dm-swatches"><span><i style="background:#232d42"></i>深灰 60%</span><span><i style="background:#e8ecf3"></i>浅灰 30%</span><span><i style="background:#2563EB"></i>主色 10%</span></div>
  </div>`,

  typography: `<div class="dm-type">
    <div><b style="font-size:21px">标题 Heading</b><span>32px · 加粗</span></div>
    <div><b style="font-size:16px">小标题 Sub</b><span>24px · 加粗</span></div>
    <div><span style="font-size:14px">正文 Body · 中西文混排 Aa</span><span>16px</span></div>
    <div><span style="font-size:12px;color:#8a94a6">注释 Caption · 辅助说明</span><span>13px</span></div>
  </div>`,

  iconstyle: `<div class="dm-icons">
    <div class="dm-iconrow"><span class="dm-icline"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1z"/></svg><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 004 0"/></svg></span><em>线性 · 1.5px</em></div>
    <div class="dm-iconrow"><span class="dm-icsolid"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1z"/></svg><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5" stroke-width="2.5"/></svg><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 004 0"/></svg></span><em>面性</em></div>
  </div>`,

  illustration: `<div class="dm-illus">
    <div><div class="dm-illus-flat"><i></i><u></u></div><span>扁平</span></div>
    <div><div class="dm-illus-3d"></div><span>3D</span></div>
    <div><div class="dm-illus-hand"></div><span>手绘</span></div>
  </div>`,

  imagetreat: `<div class="dm-imgtreat">
    <div class="dm-img" style="filter:none"><span>原图</span></div>
    <div class="dm-img" style="filter:saturate(.65) hue-rotate(12deg) brightness(.96)"><span>冷调</span></div>
    <div class="dm-img" style="filter:sepia(.32) saturate(1.5) brightness(1.02)"><span>暖调</span></div>
  </div>`,

  grain: `<div class="dm-grainwrap">
    <div class="dm-grain-flat"><span>纯色</span></div>
    <div class="dm-grain-tex"><span>噪点 + 渐变</span></div>
  </div>`,

  brand: `<div class="dm-brand">
    <div class="dm-logo-clear"><b>KNOWHY</b><span>留白 ≥ 1/2 字高</span></div>
    <div class="dm-logo-dark"><b>KNOWHY</b><span>深色底反白</span></div>
  </div>`,

  navbar: `<div class="dm-navbar"><b>LOGO</b><nav><a>首页</a><a>产品</a><a>价格</a></nav><button>免费试用</button></div>`,

  card: `<div class="dm-carddemo"><div class="dm-card-img"></div><b>卡片标题</b><p>一句话介绍写在这里。</p><button>查看详情</button></div>`,

  login: `<div class="dm-login"><b>欢迎回来</b><input placeholder="邮箱"><input type="password" placeholder="密码"><button>登录</button><span>微信登录 · Apple 登录</span></div>`,

  formvalid: `<div class="dm-fv"><div class="dm-fv-row"><input class="err" value="not-an-email"><em>邮箱格式不正确</em></div><div class="dm-fv-row"><input class="ok" value="hello@mail.com"><i>✓</i></div></div>`,

  steps: `<div class="dm-steps"><div class="done"><i>✓</i><span>填写信息</span></div><div class="on"><i>2</i><span>验证邮箱</span></div><div><i>3</i><span>完成</span></div></div>`,

  footer: `<div class="dm-footer"><div><b>产品</b><a>功能</a><a>价格</a></div><div><b>公司</b><a>关于</a><a>博客</a></div><p>© 2026 KNOWHY</p></div>`,

  notfound: `<div class="dm-404"><b>404</b><p>页面走丢了</p><button>回首页</button></div>`,

  backtop: `<div class="dm-btwrap" data-demo="backtop"><div class="dm-btbox"><div style="height:300px"></div></div><button class="dm-backtop">↑</button></div>`,

  // ===== 新增：动效词典 demos =====
  fadein: `<div class="dm-center"><div class="dm-anim dm-fi">淡入</div><button class="dm-btn" data-action="replay" style="margin-top:10px">重播</button></div>`,

  slidein: `<div class="dm-center"><div class="dm-anim dm-si">滑入</div><button class="dm-btn" data-action="replay" style="margin-top:10px">重播</button></div>`,

  stagger: `<div class="dm-center"><div class="dm-stg"><i>1</i><i>2</i><i>3</i></div><button class="dm-btn" data-action="replay" style="margin-top:10px">重播</button></div>`,

  blurreveal: `<div class="dm-center"><div class="dm-anim dm-br">由虚到实</div><button class="dm-btn" data-action="replay" style="margin-top:10px">重播</button></div>`,

  linereveal: `<div class="dm-center"><div class="dm-lr"><span><i>第一行标题</i></span><span><i>第二行标题</i></span><span><i>第三行标题</i></span></div><button class="dm-btn" data-action="replay" style="margin-top:10px">重播</button></div>`,

  scramble: `<div class="dm-center"><div class="dm-scramble" data-demo="scramble" data-text="DESIGN·2026">DESIGN·2026</div><button class="dm-btn" data-action="scramble-go" style="margin-top:10px">重播</button></div>`,

  magbtn: `<div class="dm-magzone" data-demo="magbtn"><button class="dm-btn dm-mag">磁吸按钮</button><span class="dm-hint">鼠标移进来试试</span></div>`,

  cursorfollow: `<div class="dm-curzone" data-demo="cursorfollow"><span class="dm-curd"></span><span>把鼠标移进来</span><button class="dm-btn dm-mini">按钮</button></div>`,

  tiltcard: `<div class="dm-center"><div class="dm-tiltc" data-demo="tiltcard"><b>3D 卡片</b><span>鼠标移上来试试</span></div></div>`,

  spotlight: `<div class="dm-spot" data-demo="spotlight"><div class="dm-spot-t">聚光灯下看我</div></div>`,

  easing: `<div class="dm-easewrap"><div class="dm-ease" data-demo="easebars"><div><i class="e-lin"></i><span>linear</span></div><div><i class="e-out"></i><span>ease-out</span></div><div><i class="e-io"></i><span>ease-in-out</span></div><div><i class="e-spr"></i><span>spring</span></div></div><button class="dm-btn" data-action="replay" style="margin-top:8px">重播</button></div>`,

  reducedmotion: `<div class="dm-center" data-demo="rmdemo"><label class="dm-switch"><input type="checkbox" data-rm><span></span></label><span style="font-size:12px;color:#8a94a6">模拟“减少动态”</span><div class="dm-rmbox"></div></div>`,

  hscroll: `<div class="dm-hscroll"><div class="dm-hs-in"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i></div></div>`,

  scrollzoom: `<div class="dm-scrollbox" data-demo="scrollzoom"><div class="dm-sz">滚动我放大</div><div style="height:220px"></div></div>`,

  scrolly: `<div class="dm-scn"><div class="dm-scn-s"><b>1</b><p>文字固定，背景换</p></div><div class="dm-scn-s"><b>2</b><p>滚一段，讲一步</p></div><div class="dm-scn-s"><b>3</b><p>别排太密</p></div></div>`,

  hoverintent: `<div class="dm-hi"><div class="dm-hi-m"><button class="dm-btn dm-mini">即时展开</button><div class="dm-hi-d"><a>菜单一</a><a>菜单二</a></div></div><div class="dm-hi-m hi-delay"><button class="dm-btn dm-mini">意图展开</button><div class="dm-hi-d"><a>菜单一</a><a>菜单二</a></div></div></div>`,
  introloader: `<div class="dm-intro" data-demo="introloader">
    <div class="dm-intro-page"><strong>欢迎来到首页</strong><i></i><i></i></div>
    <div class="dm-intro-curtain"><span>◆ LOGO</span><b>0%</b><i></i></div>
    <button type="button" class="dm-btn dm-mini dm-intro-replay" data-action="mo-replay">重播</button>
  </div>`,
  clipreveal: `<div class="dm-clip" data-demo="clipreveal" role="button" tabindex="0" aria-label="切换夜间模式" aria-pressed="false">
    <span class="dm-clip-base">白天</span>
    <span class="dm-clip-top" aria-hidden="true"><span>夜间</span></span>
    <span class="dm-hint">点任意位置</span>
  </div>`,
  megamenu: `<div class="dm-mega" data-demo="megamenu">
    <div class="dm-mega-nav">
      <strong>LOGO</strong>
      <div class="dm-mega-items">
        <button type="button" aria-expanded="false">产品</button>
        <button type="button" aria-expanded="false">方案</button>
        <button type="button" aria-expanded="false">资源</button>
        <i class="dm-mega-ul" aria-hidden="true"></i>
      </div>
    </div>
    <div class="dm-mega-panel" aria-hidden="true" inert>
      <div><strong>产品概览</strong><a>功能介绍</a><a>最新发布</a></div>
      <div><strong>快速开始</strong><a>入门指南</a><a>常见问题</a></div>
      <div class="dm-mega-feature"><strong>推荐</strong><a>精选案例</a><a>查看示例</a></div>
    </div>
  </div>`,

  // ===== 新增：运镜 demos =====
  camdollyin: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-push"></div><span class="dm-cam-tag">PUSH IN</span></div><div class="dm-formula"><b>推镜</b> · 慢速 3s · 主体居中 · 停在特写</div></div>`,

  campullout: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-pull"></div><span class="dm-cam-tag">PULL OUT</span></div><div class="dm-formula"><b>拉镜</b> · 3s · 主体居中缩小 · 揭示全景</div></div>`,

  campan: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-pan"></div><span class="dm-cam-tag">PAN</span></div><div class="dm-formula"><b>摇镜</b> · 匀速 4s · 地平线放平 · 停在远端主体</div></div>`,

  camorbit: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-orbit"></div><span class="dm-cam-tag">ORBIT</span></div><div class="dm-formula"><b>环绕</b> · 慢速 6s · 主体居中 · 回到起始角度</div></div>`,

  camfpv: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-fpv"></div><span class="dm-cam-tag">FPV</span></div><div class="dm-formula"><b>穿越</b> · 一镜到底 · 1 米高度 · 停在主展品前</div></div>`,

  camdollyzoom: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-dzoom"></div><span class="dm-cam-tag">DOLLY ZOOM</span></div><div class="dm-formula"><b>希区柯克</b> · 一次 2s · 主体锁定 · 背景压缩后释放</div></div>`,

  // ===== 新增：构图 demos =====
  brokengrid: `<div class="dm-bgrid"><i></i><i></i><i class="brk">破格</i><i></i><i></i><i></i></div>`,

  triptych: `<div class="dm-trip"><div class="dm-trip-row"><i>过去</i><i>现在</i><i>未来</i></div><b>主标题横跨三格</b></div>`,

  trihier: `<div class="dm-trih"><div class="dm-tri-apex">顶点·强调</div><div class="dm-tri-base"><span>信息</span><span>信息</span><span>信息</span></div></div>`,

  focalpoint: `<div class="dm-focal"><i></i><b>PAUSE</b><span>80% 留白 · 一个焦点</span></div>`,

  // ===== 新增：字体 demos =====
  fontperson: `<div class="dm-fper"><p class="fp-s">Aa 高级 · 衬线</p><p class="fp-g">Aa 高级 · 无衬线</p><p class="fp-m">Aa 高级 · 手写</p></div>`,

  didotserif: `<div class="dm-didot">Vogue</div>`,

  grotesquesans: `<div class="dm-grot">BOLD STATEMENT</div>`,

  fontpairing: `<div class="dm-fpair"><h4>Design Systems</h4><p>一套为屏幕而生的字体搭配：标题抓眼，正文耐读，x 高接近，气质不打架。</p></div>`,

  varfont: `<div class="dm-center" data-demo="varfont"><div class="dm-varf">字重滑杆 · Aa</div><input type="range" min="200" max="900" value="400" class="dm-varfr" style="width:180px"></div>`,

  typescale: `<div class="dm-typescale">
    <div style="font-size:12px">12 · caption 说明文字</div>
    <div style="font-size:14px">14 · small 小字</div>
    <div style="font-size:16px">16 · body 正文</div>
    <div style="font-size:20px">20 · h4 小标题</div>
    <div style="font-size:24px">24 · h3 中标题</div>
    <div style="font-size:32px">32 · h2 大标题</div>
    <div class="dm-hint">1.25 倍率字阶</div>
  </div>`,

  lineheight: `<div class="dm-lineheight">
    <div class="dm-lh-tight"><b>行高 1.2（太挤）</b><br>文字挤在一起读着很累眼睛需要不断换行长段落尤其难受。</div>
    <div class="dm-lh-good"><b>行高 1.7（舒服）</b><br>文字之间有足够的呼吸空间，读起来轻松，眼睛不容易累，长段落也hold得住。</div>
  </div>`,

  letterspacing: `<div class="dm-letterspacing">
    <div class="dm-ls-tight">DESIGN SYSTEM</div>
    <div class="dm-ls-wide">DESIGN SYSTEM</div>
    <div class="dm-hint">上：0 · 下：0.15em</div>
  </div>`,

  fontload: `<div class="dm-fontload" data-demo="fontload">
    <div class="dm-fl-text">先显示系统字体</div>
    <button class="dm-btn" data-action="fontswap">模拟字体加载</button>
    <div class="dm-hint">font-display: swap</div>
  </div>`,

  cjkmixed: `<div class="dm-cjkmixed">
    <div class="dm-cjk-bad">学习<span>AI</span>设计要掌握<span>Figma</span>和<span>3</span>个技巧</div>
    <div class="dm-cjk-good">学习 <span>AI</span> 设计要掌握 <span>Figma</span> 和 <span>3</span> 个技巧</div>
    <div class="dm-hint">上：挤 · 下：半角空格</div>
  </div>`,

  tabularnums: `<div class="dm-tabular">
    <div class="dm-tnum-bad"><span>¥1,299</span><span>¥89</span><span>¥12,500</span></div>
    <div class="dm-tnum-good"><span>¥1,299</span><span>¥89</span><span>¥12,500</span></div>
    <div class="dm-hint">上：比例数字 · 下：等宽 tabular-nums</div>
  </div>`,

  fluidtype: `<div class="dm-fluid" data-demo="fluidtype">
    <div class="dm-fluid-text">流式标题</div>
    <input type="range" min="200" max="500" value="320" class="dm-fluid-range">
    <div class="dm-hint">拖滑杆 · clamp() 缩放</div>
  </div>`,

  textbalance: `<div class="dm-balance">
    <div class="dm-bal-bad">这是一个很长的标题换行后<br>剩一个词</div>
    <div class="dm-bal-good">这是一个很长的标题换行后两行尽量均等</div>
    <div class="dm-hint">上：普通换行 · 下：balance</div>
  </div>`,


  dmgnum: `<div class="dm-stage" data-demo="dmgnum">
    <div class="dm-enemy">👾</div>
    <button class="dm-btn" data-action="hit">攻击！</button>
  </div>`, 

  healthbar: `<div class="dm-stage" data-demo="healthbar">
    <div class="dm-hpwrap"><div class="dm-hpghost"></div><div class="dm-hp"></div></div>
    <button class="dm-btn" data-action="damage">受击</button>
  </div>`, 

  hitflash: `<div class="dm-stage" data-demo="hitflash">
    <div class="dm-target">🎯</div>
    <button class="dm-btn" data-action="flash">命中</button>
  </div>`, 

  combo: `<div class="dm-stage" data-demo="combo">
    <div class="dm-combo"><span class="dm-combo-num">0</span><span class="dm-combo-label">HITS</span></div>
    <button class="dm-btn" data-action="combohit">连打</button>
  </div>`, 

  skillcd: `<div class="dm-stage" data-demo="skillcd">
    <div class="dm-skill"><span>🔥</span><div class="dm-cd"></div></div>
    <button class="dm-btn" data-action="cast">放技能</button>
  </div>`, 

  xpbar: `<div class="dm-stage" data-demo="xpbar">
    <div class="dm-xpwrap"><div class="dm-xpfill"></div></div>
    <div class="dm-xplv">Lv.5</div>
    <button class="dm-btn" data-action="gainxp">+经验</button>
  </div>`, 

  bosshp: `<div class="dm-stage" data-demo="bosshp">
    <div class="dm-bossname">👹 混沌魔王</div>
    <div class="dm-bosshp"><div class="dm-bossseg"></div><div class="dm-bossseg"></div><div class="dm-bossseg"></div></div>
    <button class="dm-btn" data-action="bossdmg">打 Boss</button>
  </div>`, 

  dmgvin: `<div class="dm-stage" data-demo="dmgvin">
    <div class="dm-vinview">🛡️</div><div class="dm-vin"></div>
    <button class="dm-btn" data-action="hurt">受伤</button>
  </div>`, 

  lootspark: `<div class="dm-stage" data-demo="lootspark">
    <div class="dm-loot">⚔️<span class="dm-spark"></span><span class="dm-spark"></span><span class="dm-spark"></span></div>
    <div class="dm-lootname">传说之剑</div>
  </div>`, 

  floattext: `<div class="dm-stage" data-demo="floattext">
    <div class="dm-floatzone"></div>
    <button class="dm-btn" data-action="pickup">拾取</button>
  </div>`, 

  dropcap: `<div class="dm-stage" data-demo="dropcap">
    <p class="dm-dropcap-p"><span class="dm-dropcap">设</span>计是一门让复杂变简单的艺术。好的设计看不见，但处处都在。</p>
  </div>`, 

  pullquote: `<div class="dm-stage" data-demo="pullquote">
    <blockquote class="dm-pullquote">设计就是把复杂留给自己，把简单留给用户。</blockquote>
  </div>`, 

  textgrad: `<div class="dm-stage" data-demo="textgrad">
    <div class="dm-gradtext">渐变标题</div>
  </div>`, 

  textstroke: `<div class="dm-stage" data-demo="textstroke">
    <div class="dm-stroketext">DESIGN</div>
  </div>`, 

  verticaltext: `<div class="dm-stage" data-demo="verticaltext">
    <div class="dm-vertical">新知无尽，设计无界</div>
  </div>`, 

  ligature: `<div class="dm-stage" data-demo="ligature">
    <p class="dm-liga-on">Office file fish flick</p>
    <p class="dm-liga-off">Office file fish flick</p>
    <div class="dm-liga-label">上：开连字 / 下：关连字</div>
  </div>`, 

  smallcaps: `<div class="dm-stage" data-demo="smallcaps">
    <p class="dm-sc-on">Design System Typography</p>
    <p class="dm-sc-off">DESIGN SYSTEM TYPOGRAPHY</p>
    <div class="dm-liga-label">上：小型大写 / 下：全大写</div>
  </div>`, 

  text3d: `<div class="dm-stage" data-demo="text3d">
    <div class="dm-3dtext">立体字</div>
  </div>`,
  popconfirm: `<div class="dm-intrude"><span>打扰程度</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class=""></i></div><em>需点确认</em></div><div class="dm-center" data-demo="popbox">
    <div class="dm-popwrap">
      <button class="dm-btn dm-danger" data-action="pop-toggle">删除</button>
      <div class="dm-pop">
        <p>确定删除这条记录吗？</p>
        <div class="dm-pop-btns">
          <button class="dm-btn dm-ghost" data-action="pop-cancel">取消</button>
          <button class="dm-btn dm-danger" data-action="pop-ok">删除</button>
        </div>
      </div>
    </div>
  </div><p class="dm-hint">点击删除体验气泡确认</p>`,

  // ===== MG 风格演示（循环 CSS 动画）=====
  "mg-flat-vector": `<div class="dm-mgfv">
    <i class="fv-cloud"></i><i class="fv-dot"></i>
    <i class="fv-b b1"></i><i class="fv-b b2"></i><i class="fv-b b3"></i>
    <i class="fv-ground"></i>
  </div>`,

  "mg-cel-boil": `<div class="dm-mgcel">
    <i class="cel-fill"></i><i class="cel-line"></i>
    <span class="cel-face e1"></span><span class="cel-face e2"></span>
  </div>`,

  "mg-line-art": `<div class="dm-mgline">
    <svg viewBox="0 0 200 120" fill="none">
      <path class="la-stroke" d="M20 95 C20 55 45 40 70 48 C85 20 130 16 150 38 C176 42 182 70 168 88 C150 108 40 108 20 95 Z M70 48 C90 60 120 66 168 88" stroke="#1d1b20" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    <i class="la-pen"></i>
  </div>`,

  "mg-isometric": `<div class="dm-mgiso">
    <i class="iso-b b1"><i class="t"></i><i class="l"></i><i class="r"></i></i>
    <i class="iso-b b2"><i class="t"></i><i class="l"></i><i class="r"></i></i>
    <i class="iso-b b3"><i class="t"></i><i class="l"></i><i class="r"></i></i>
    <i class="iso-ground"></i>
  </div>`,

  "mg-3d-render": `<div class="dm-mgs3d">
    <i class="s3d-sphere"></i>
    <i class="s3d-shadow"></i>
    <i class="s3d-floor"></i>
  </div>`,

  "mg-morph": `<div class="dm-mgmorph">
    <svg viewBox="0 0 120 120">
      <path fill="#e85d2a">
        <animate attributeName="d" dur="4.5s" repeatCount="indefinite"
          values="M60 12 C86 12 104 30 104 58 C104 88 84 108 60 108 C36 108 16 88 16 58 C16 30 34 12 60 12 Z;
                  M60 10 L110 62 L60 114 L10 62 Z;
                  M60 20 C95 20 112 44 100 70 C90 96 78 110 60 110 C42 110 24 96 18 70 C10 44 28 20 60 20 Z;
                  M60 12 C86 12 104 30 104 58 C104 88 84 108 60 108 C36 108 16 88 16 58 C16 30 34 12 60 12 Z" />
      </path>
    </svg>
  </div>`,

  "mg-sticker": `<div class="dm-mgstk">
    <div class="stk-card"><b>冷知识</b><span>章鱼有 3 颗心脏</span></div>
    <i class="stk-star">!</i>
  </div>`,

  "mg-hud": `<div class="dm-mghud">
    <i class="hud-ring r1"></i><i class="hud-ring r2"></i>
    <span class="hud-scan"></span>
    <i class="hud-target"><b></b><b></b><b></b><b></b></i>
    <span class="hud-readout">TGT_LOCK 98.7%</span>
  </div>`,

  "mg-collage": `<div class="dm-mgcol">
    <i class="col-p p1">NO.1</i>
    <i class="col-p p2"></i>
    <i class="col-p p3">ZINE</i>
    <i class="col-tape"></i>
  </div>`,

  "mg-aurora-glass": `<div class="dm-mgaur">
    <i class="aur-blob b1"></i><i class="aur-blob b2"></i>
    <div class="aur-glass"><b>Aurora</b><span>思考，自有光</span></div>
  </div>`,

  "mg-bauhaus": `<div class="dm-mgbau">
    <i class="bau-c"></i><i class="bau-t"></i><i class="bau-bar"></i><i class="bau-dot"></i>
  </div>`,

  "mg-synthwave": `<div class="dm-mgsyn">
    <i class="syn-sun"></i>
    <div class="syn-grid"></div>
    <span class="syn-title">NEON DRIVE</span>
    <i class="syn-scan"></i>
  </div>`,

  "mg-pixel": `<div class="dm-mgpx">
    <div class="px-man"><i class="h"></i><i class="bd"></i><i class="lg l1"></i><i class="lg l2"></i></div>
    <i class="px-ground"></i>
    <span class="px-cloud"></span>
  </div>`,

  "mg-liquid": `<div class="dm-mglq">
    <i class="lq-drop"></i>
    <i class="lq-pool"></i>
    <span class="lq-ripple"></span><span class="lq-ripple r2"></span>
  </div>`,

  "mg-hanazi": `<div class="dm-mghnz">
    <i class="hnz-burst"></i>
    <b class="hnz-word">爆赞</b>
    <span class="hnz-sub">喵呜日记 EP.07</span>
  </div>`,

  "film-ink-wash": `<div class="dm-fmink">
    <i class="ink-m m1"></i><i class="ink-m m2"></i><i class="ink-m m3"></i>
    <i class="ink-seal"></i>
  </div>`,

  "film-blueprint": `<div class="dm-fmbp">
    <svg viewBox="0 0 200 120" fill="none">
      <rect class="bp-outline" x="55" y="30" width="90" height="60" stroke="#eaf4ff" stroke-width="1.6"/>
      <path class="bp-dim" d="M55 100 L145 100 M55 96 L55 104 M145 96 L145 104" stroke="#9cc8ff" stroke-width="1"/>
      <path class="bp-dim2" d="M30 30 L30 90 M26 30 L34 30 M26 90 L34 90" stroke="#9cc8ff" stroke-width="1"/>
    </svg>
    <span class="bp-block">KNOWHY · 04</span>
  </div>`,

  "film-risograph": `<div class="dm-fmriso">
    <i class="riso-a"></i><i class="riso-b"></i>
    <b class="riso-word">RISO</b>
    <i class="riso-grain"></i>
  </div>`,

  "film-swiss-motion": `<div class="dm-fmswiss">
    <i class="sw-bar"></i>
    <b class="sw-type">Gridd</b>
    <i class="sw-red"></i>
    <span class="sw-num">01</span>
  </div>`,

  "film-paper-popup": `<div class="dm-fmpop">
    <div class="pop-page pl"><i class="pop-fold"></i></div>
    <div class="pop-page pr"></div>
    <div class="pop-up"><i class="pu-tab t1"></i><i class="pu-tab t2"></i></div>
  </div>`,

  "film-papercut-red": `<div class="dm-fmcut">
    <i class="cut-layer cl1"></i><i class="cut-layer cl2"></i><i class="cut-layer cl3"></i>
    <i class="cut-core"></i>
  </div>`,

  "film-shadow-puppet": `<div class="dm-fmshd">
    <i class="shd-light"></i>
    <div class="shd-man"><i class="hd"></i><i class="bd"></i><i class="arm a1"></i><i class="arm a2"></i><i class="leg g1"></i><i class="leg g2"></i></div>
    <i class="shd-rod"></i>
  </div>`,

  "film-whiteboard": `<div class="dm-fmwb">
    <svg viewBox="0 0 200 120" fill="none">
      <rect class="wb-box" x="20" y="30" width="56" height="34" rx="6" stroke="#1d4ed8" stroke-width="3"/>
      <rect class="wb-box b2" x="126" y="56" width="52" height="34" rx="6" stroke="#1d4ed8" stroke-width="3"/>
      <path class="wb-arrow" d="M76 47 C100 42 104 60 126 70" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <i class="wb-eraser"></i>
  </div>`,

  "film-ascii-crt": `<div class="dm-fmcrt">
    <pre class="crt-text">KNOWHY://init
loading styles... ok
render frames  [#### ]
render audio   [##   ]
export film    [     ]</pre>
    <i class="crt-scan"></i>
    <i class="crt-glow"></i>
  </div>`,

  "film-dataviz": `<div class="dm-fmdv">
    <i class="dv-bar b1"></i><i class="dv-bar b2"></i><i class="dv-bar b3"></i><i class="dv-bar b4"></i>
    <svg viewBox="0 0 180 60" fill="none"><path class="dv-line" d="M6 52 C40 48 52 30 80 28 C110 26 130 12 174 8" stroke="#e85d2a" stroke-width="3" stroke-linecap="round"/></svg>
    <span class="dv-cap">+38% YoY</span>
  </div>`,
};
