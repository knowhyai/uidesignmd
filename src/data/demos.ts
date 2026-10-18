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

  breadcrumb: `<nav class="dm-crumb"><a>首页</a><span>›</span><a>产品</a><span>›</span><b>本产品</b></nav>`,

  tabs: `<div class="dm-tabs" data-demo="tabs">
    <div class="dm-tabbar"><button class="on" data-tab="0">基础</button><button data-tab="1">通知</button><button data-tab="2">安全</button></div>
    <div class="dm-tabbody"><div data-pane="0">基础设置内容</div><div data-pane="1" hidden>通知设置内容</div><div data-pane="2" hidden>账号安全内容</div></div>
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
    <div class="dm-track"><div class="dm-slide" style="background:#e85d2a">1</div><div class="dm-slide" style="background:#0b1f3a">2</div><div class="dm-slide" style="background:#2f9e6e">3</div></div>
    <button class="dm-prev" data-c="-1">‹</button><button class="dm-next" data-c="1">›</button>
    <div class="dm-dots"><i class="on"></i><i></i><i></i></div>
  </div>`,

  accordion: `<div class="dm-acc" data-demo="accordion">
    <details open><summary>多久发货？</summary><p>48 小时内发出。</p></details>
    <details><summary>支持退货吗？</summary><p>7 天无理由。</p></details>
  </div>`,

  timeline: `<div class="dm-tl"><div class="dm-tl-item on"><i></i><div><b>v2.0</b><p>全新首页上线</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.5</b><p>暗色模式</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.0</b><p>首次发布</p></div></div></div>`,

  avatars: `<div class="dm-avatars"><i>A</i><i>B</i><i>C</i><i>D</i><i>E</i><i class="more">+9</i></div>`,

  badge: `<div class="dm-center"><span class="dm-bell">🔔<i class="dm-badge">3</i></span><span class="dm-bell">✉<i class="dm-badge dot"></i></span></div>`,

  fadeup: `<div class="dm-scrollbox" data-demo="fadeup"><div class="dm-fu">区块 1</div><div class="dm-fu">区块 2</div><div class="dm-fu">区块 3</div></div>`,

  typewriter: `<div class="dm-center"><div class="dm-tw" data-demo="typewriter" data-text="你好，我是打字机效果。">|</div></div>`,

  countup: `<div class="dm-center"><div class="dm-count" data-demo="countup" data-to="128640">0</div><button class="dm-btn" data-action="count">播放</button></div>`,

  parallax: `<div class="dm-scrollbox dm-plx" data-demo="parallax"><div class="dm-plx-bg"></div><div class="dm-plx-fg">前景内容</div><div style="height:160px"></div></div>`,

  hoverlift: `<div class="dm-center"><div class="dm-lift">悬停我试试</div></div>`,

  particles: `<div class="dm-stage" data-demo="particles"><canvas></canvas><span class="dm-hint">点击任意处</span></div>`,

  screenshake: `<div class="dm-stage" data-demo="screenshake"><div class="dm-shakebox">🎮 游戏画面</div><button class="dm-btn" data-action="shake">受击！</button></div>`,

  dmgnum: `<div class="dm-stage" data-demo="dmgnum"><div class="dm-enemy">👾</div><button class="dm-btn" data-action="hit">攻击</button></div>`,

  healthbar: `<div class="dm-hpwrap" data-demo="healthbar">
    <div class="dm-hpbar"><div class="dm-hpdelay"></div><div class="dm-hpfill"></div></div>
    <div><button class="dm-btn dm-danger" data-action="dmg">受伤 -20</button> <button class="dm-btn" data-action="heal">治疗 +15</button></div>
  </div>`,

  starfield: `<div class="dm-stage" data-demo="starfield"><canvas></canvas></div>`,

  dialogue: `<div class="dm-dlg" data-demo="dialogue"><div class="dm-dlg-name">村长</div><div class="dm-dlg-text" data-text="勇者啊，村外的史莱姆越来越多了……拜托你了！"></div><div class="dm-dlg-next">▼</div></div>`,
};
