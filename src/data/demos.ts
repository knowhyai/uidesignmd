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

  toast: `<div class="dm-center" data-demo="toastbox"><button class="dm-btn" data-action="toast">弹出轻提示</button></div>`,

  skeleton: `<div class="dm-skel"><div class="sk-img"></div><div class="sk-line" style="width:70%"></div><div class="sk-line" style="width:45%"></div></div>`,

  empty: `<div class="dm-empty"><div class="dm-empty-art">∅</div><p>还没有订单</p><button class="dm-btn">去下单</button></div>`,

  modal: `<div class="dm-center" data-demo="modalbox">
    <button class="dm-btn dm-danger" data-action="modal-open">删除</button>
    <div class="dm-modal"><div class="dm-modal-card"><b>确认删除？</b><p>删除后无法恢复。</p><div><button class="dm-btn" data-action="modal-close">取消</button> <button class="dm-btn dm-danger" data-action="modal-close">确认删除</button></div></div></div>
  </div>`,

  tooltip: `<div class="dm-center"><button class="dm-btn dm-tip" data-tip="下载 PDF">⭳ 下载</button></div>`,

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

  alert: `<div class="dm-alerts"><div class="dm-alert ok">✓ 保存成功</div><div class="dm-alert warn">⚠ 余额不足，请充值</div><div class="dm-alert err">✕ 提交失败，请重试</div></div>`,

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
};
