// English guide specimens, migrated from the original interactive demos.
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
    <div class="dm-stickybar">Sticky navigation</div>
    <div class="dm-faketext"></div><div class="dm-faketext"></div><div class="dm-faketext"></div>
  </div>`,

  split: `<div class="dm-split"><div class="dm-split-l">Copy</div><div class="dm-split-r">Image</div></div>`,

  responsive: `<div class="dm-resp" data-demo="responsive">
    <div class="dm-resp-bar"><button class="on" data-w="100%">Desktop</button><button data-w="72%">Tablet</button><button data-w="44%">Phone</button></div>
    <div class="dm-resp-view"><div class="dm-resp-page"><div class="dm-resp-nav"></div><div class="dm-resp-cols"><i></i><i></i><i></i></div></div></div>
  </div>`,

  breadcrumb: `<nav class="dm-crumb"><a>Home</a><span>›</span><a>Products</a><span>›</span><b>Current product</b></nav>`,

  tabs: `<div class="dm-tabs" data-demo="tabs">
    <div class="dm-tabbar"><button class="on" data-tab="0">General</button><button data-tab="1">Notifications</button><button data-tab="2">Security</button></div>
    <div class="dm-tabbody">
      <div data-pane="0"><div class="dm-fakerow"></div><div class="dm-fakerow" style="width:60%"></div></div>
      <div data-pane="1" hidden><div class="dm-fakerow" style="width:80%"></div><div class="dm-fakerow" style="width:45%"></div></div>
      <div data-pane="2" hidden><div class="dm-fakerow" style="width:70%"></div><div class="dm-fakerow" style="width:50%"></div></div>
    </div>
  </div>`,

  pagination: `<div class="dm-page"><button>‹</button><button class="on">1</button><button>2</button><button>3</button><span>…</span><button>9</button><button>›</button></div>`,

  drawer: `<div class="dm-drawerbox" data-demo="drawer">
    <button class="dm-btn" data-action="drawer-open">☰ Open drawer</button>
    <div class="dm-drawer"><b>Navigation</b><a>Home</a><a>Products</a><a>About</a></div>
    <div class="dm-mask" data-action="drawer-close"></div>
  </div>`,

  toast: `<div class="dm-intrude"><span>Interruption</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class=""></i><i class=""></i><i class=""></i></div><em>Dismisses itself</em></div><div class="dm-center" data-demo="toastbox">
    <button class="dm-btn" data-action="toast-ok">✓ Success</button>
    <button class="dm-btn dm-danger" data-action="toast-err">✕ Error</button>
    <button class="dm-btn dm-ghost" data-action="toast-info">ℹ Info</button>
  </div><p class="dm-hint">Try each toast</p>`,

  skeleton: `<div class="dm-skel"><div class="sk-img"></div><div class="sk-line" style="width:70%"></div><div class="sk-line" style="width:45%"></div></div>`,

  empty: `<div class="dm-empty"><div class="dm-empty-art">∅</div><p>No orders yet</p><button class="dm-btn">Place an order</button></div>`,

  modal: `<div class="dm-intrude"><span>Interruption</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div><em>Blocks the page</em></div><div class="dm-center" data-demo="modalbox">
    <button class="dm-btn dm-danger" data-action="modal-open">Delete</button>
    <div class="dm-modal"><div class="dm-modal-card"><b>Confirm deletion?</b><p>This action is permanent.</p><div><button class="dm-btn" data-action="modal-close">Cancel</button> <button class="dm-btn dm-danger" data-action="modal-close">Confirm deletion</button></div></div></div>
  </div>`,

  tooltip: `<div class="dm-intrude"><span>Interruption</span><div class="dm-meter"><i class="on"></i><i class=""></i><i class=""></i><i class=""></i><i class=""></i></div><em>Opens on hover</em></div><div class="dm-tipgrid">
    <button class="dm-btn dm-tip" data-tip="Top tooltip" data-pos="top">↑ Top</button>
    <button class="dm-btn dm-tip" data-tip="Bottom tooltip" data-pos="bottom">↓ Bottom</button>
    <button class="dm-btn dm-tip" data-tip="Left tooltip" data-pos="left">← Left</button>
    <button class="dm-btn dm-tip" data-tip="Right tooltip" data-pos="right">→ Right</button>
  </div><p class="dm-hint">Hover to test four placements</p>`,

  loadingbtn: `<div class="dm-center"><button class="dm-btn" data-action="loading" data-demo="loadbtn">Place order</button></div>`,

  switch: `<div class="dm-center"><label class="dm-switch"><input type="checkbox" checked><span></span></label><label class="dm-switch"><input type="checkbox"><span></span></label></div>`,

  otp: `<div class="dm-otp" data-demo="otp"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"><input maxlength="1"></div>`,

  searchbox: `<div class="dm-search" data-demo="searchbox"><input placeholder="Try typing: M"><div class="dm-sugs" hidden></div></div>`,

  rating: `<div class="dm-rating" data-demo="rating"><span data-v="1">★</span><span data-v="2">★</span><span data-v="3">★</span><span data-v="4">★</span><span data-v="5">★</span></div>`,

  stepper: `<div class="dm-stepper" data-demo="stepper"><button data-s="-1">−</button><b>1</b><button data-s="1">＋</button></div>`,

  carousel: `<div class="dm-carousel" data-demo="carousel">
    <div class="dm-track">
      <div class="dm-slide" style="background:linear-gradient(135deg,#e85d2a,#f5a623)"><span>Spring collection</span></div>
      <div class="dm-slide" style="background:linear-gradient(135deg,#0b1f3a,#3a5a8c)"><span>Limited offer 5 off</span></div>
      <div class="dm-slide" style="background:linear-gradient(135deg,#2f9e6e,#7ce3a8)"><span>Members only</span></div>
    </div>
    <button class="dm-prev" data-c="-1">‹</button><button class="dm-next" data-c="1">›</button>
    <div class="dm-dots"><i class="on"></i><i></i><i></i></div>
  </div>`,

  accordion: `<div class="dm-acc" data-demo="accordion" data-single-open>
    <details open><summary>When will it ship??</summary><p>48  hours to dispatch.</p></details>
    <details><summary>Can I return it??</summary><p>7  day returns.</p></details>
  </div>`,

  timeline: `<div class="dm-tl"><div class="dm-tl-item on"><i></i><div><b>v2.0</b><p>New home page</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.5</b><p>Dark mode</p></div></div><div class="dm-tl-item"><i></i><div><b>v1.0</b><p>First release</p></div></div></div>`,

  avatars: `<div class="dm-avatars"><i>A</i><i>B</i><i>C</i><i>D</i><i>E</i><i class="more">+9</i></div>`,

  badge: `<div class="dm-center"><span class="dm-bell">🔔<i class="dm-badge">3</i></span><span class="dm-bell">✉<i class="dm-badge dot"></i></span></div>`,

  pricing: `<div class="dm-pricing"><div class="dm-tier"><b>Free</b><span>¥0</span></div><div class="dm-tier hot"><i>Most popular</i><b>Pro</b><span>¥29/month</span></div><div class="dm-tier"><b>Team</b><span>¥99/month</span></div></div>`,

  testimonial: `<div class="dm-testi"><div class="dm-testi-av2">Morgan</div><div class="dm-stars">★★★★★</div><p>"It works beautifully!"</p></div>`,

  statcard: `<div class="dm-stats" data-demo="statcard"><div class="dm-stat"><b class="dm-count2" data-to="1286">1,286</b><span>New today</span><em class="up">▲12%</em></div><div class="dm-stat"><b class="dm-count2" data-to="8602">8,602</b><span>Active users</span><em class="up">▲5%</em></div><div class="dm-stat"><b>3.2%</b><span>Conversion rate</span><em class="down">▼0.4%</em></div></div>`,

  countdown: `<div class="dm-cd" data-demo="countdown"><div><b>02</b><span>d</span></div><div><b>11</b><span>h</span></div><div><b>23</b><span>m</span></div><div><b>45</b><span>s</span></div></div>`,

  confetti: `<div class="dm-stage" data-demo="confetti"><canvas></canvas><button class="dm-btn" data-action="confetti">Celebrate</button></div>`,

  infscroll: `<div class="dm-scrollbox" data-demo="infscroll"><div class="dm-feed"></div><div class="dm-feed-loading"><span class="dm-spinner2"></span>Loading…</div></div>`,

  darkmode: `<div class="dm-browser" data-demo="darkmode">
    <div class="dm-browser-bar"><i></i><i></i><i></i><button class="dm-theme-toggle" data-action="theme">Switch theme</button></div>
    <div class="dm-browser-body"><div class="dm-fakeline" style="width:55%"></div><div class="dm-fakeline"></div><div class="dm-fakeline" style="width:80%"></div><div class="dm-browser-card">Dark mode sample card</div></div>
  </div>`,

  fadeup: `<div class="dm-scrollbox" data-demo="fadeup"><div class="dm-fu">Section 1</div><div class="dm-fu">Section 2</div><div class="dm-fu">Section 3</div></div>`,

  typewriter: `<div class="dm-center"><div class="dm-tw" data-demo="typewriter" data-text="Hello, this is a typewriter effect.">|</div></div>`,

  countup: `<div class="dm-center"><div class="dm-count" data-demo="countup" data-to="128640">0</div><button class="dm-btn" data-action="count">Play</button></div>`,

  parallax: `<div class="dm-scrollbox dm-plx" data-demo="parallax"><div class="dm-plx-bg"></div><div class="dm-plx-fg">Foreground</div><div style="height:160px"></div></div>`,

  hoverlift: `<div class="dm-center"><div class="dm-lift">Hover to try</div></div>`,

  dialogue: `<div class="dm-dlg" data-demo="dialogue"><div class="dm-dlg-name">Mayor</div><div class="dm-dlg-text" data-text="Traveler, The slimes outside town are gathering……Please help!"></div><div class="dm-dlg-next">▼</div></div>`,

  glass: `<div class="dm-fxbg"><div class="dm-orb o1"></div><div class="dm-orb o2"></div><div class="dm-glass">Frosted glass card</div></div>`,

  gtext: `<div class="dm-gtext">Gradient flow</div>`,

  neon: `<div class="dm-neonbox"><div class="dm-neon">NEON</div></div>`,

  glitch: `<div class="dm-glitch" data-text="GLITCH">GLITCH</div>`,

  marquee: `<div class="dm-marq"><div class="dm-marq-in"><span>Seamless loop ✦ Marquee ✦ Seamless loop ✦ Marquee ✦&nbsp;</span><span>Seamless loop ✦ Marquee ✦ Seamless loop ✦ Marquee ✦&nbsp;</span></div></div>`,

  shimmerbtn: `<div class="dm-center"><button class="dm-shimmer">Shop now</button></div>`,

  float: `<div class="dm-center"><div class="dm-orb-fx"></div></div>`,

  blob: `<div class="dm-center"><div class="dm-blob"></div></div>`,

  alert: `<div class="dm-intrude"><span>Interruption</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class=""></i><i class=""></i></div><em>Dismiss manually</em></div><div class="dm-alerts">
    <div class="dm-alert ok">✓ Saved <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert warn">⚠ Insufficient balance, Add funds <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert err">✕ Submission failed, Try again <button class="dm-alert-x" data-action="alert-close">✕</button></div>
    <div class="dm-alert info">ℹ New release v2.4 Published <button class="dm-alert-x" data-action="alert-close">✕</button></div>
  </div><p class="dm-hint">Click ✕ Dismiss</p>`,

  progress: `<div class="dm-progwrap" data-demo="prog"><div class="dm-prog"><i></i></div><b>0%</b></div>`,

  spinner: `<div class="dm-center"><div class="dm-spin"></div><div class="dm-dotsload"><i></i><i></i><i></i></div></div>`,

  command: `<div class="dm-cmd" data-demo="cmd"><button class="dm-cmd-bar" data-action="cmd">⌘K&nbsp;&nbsp;Type a command…</button><div class="dm-cmd-list"><div><span>→ Go to home</span><kbd>⌘1</kbd></div><div><span>→ New project</span><kbd>⌘N</kbd></div><div><span>→ Switch theme</span><kbd>⌘T</kbd></div></div></div>`,

  dropdown: `<div class="dm-dd" data-demo="dropdown"><button class="dm-btn" data-action="dd">☰ Menu</button><div class="dm-ddmenu"><a>Profile</a><a>Settings</a><a class="danger">Sign out</a></div></div>`,

  popover: `<div class="dm-popwrap" data-demo="popover"><button class="dm-btn" data-action="pop">Click me</button><div class="dm-pop"><b>about</b><p>vs. Tooltip another, vs. Modal brief.</p></div></div>`,

  particles: `<div class="dm-stage" data-demo="particles"><canvas></canvas><span class="dm-hint">Click anywhere</span></div>`,

  screenshake: `<div class="dm-stage" data-demo="screenshake"><div class="dm-scene"><div class="dm-hero-char"></div><div class="dm-ground"></div></div><button class="dm-btn" data-action="shake">Hit!</button></div>`,

  starfield: `<div class="dm-stage" data-demo="starfield"><canvas></canvas></div>`,

  colorscheme: `<div class="dm-palettewrap">
    <div class="dm-palette"><i style="flex:60;background:#232d42"></i><i style="flex:30;background:#e8ecf3"></i><i style="flex:10;background:#2563EB"></i></div>
    <div class="dm-swatches"><span><i style="background:#232d42"></i>Dark gray 60%</span><span><i style="background:#e8ecf3"></i>Light gray 30%</span><span><i style="background:#2563EB"></i>Primary 10%</span></div>
  </div>`,

  typography: `<div class="dm-type">
    <div><b style="font-size:21px">Heading Heading</b><span>32px · Bold</span></div>
    <div><b style="font-size:16px">Subheading Sub</b><span>24px · Bold</span></div>
    <div><span style="font-size:14px">Body copy · Mixed type styles Aa</span><span>16px</span></div>
    <div><span style="font-size:12px;color:#8a94a6">Caption · Supporting text</span><span>13px</span></div>
  </div>`,

  iconstyle: `<div class="dm-icons">
    <div class="dm-iconrow"><span class="dm-icline"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1z"/></svg><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 004 0"/></svg></span><em>Outline · 1.5px</em></div>
    <div class="dm-iconrow"><span class="dm-icsolid"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1z"/></svg><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5" stroke-width="2.5"/></svg><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 20a2 2 0 004 0"/></svg></span><em>Solid</em></div>
  </div>`,

  illustration: `<div class="dm-illus">
    <div><div class="dm-illus-flat"><i></i><u></u></div><span>Flat</span></div>
    <div><div class="dm-illus-3d"></div><span>3D</span></div>
    <div><div class="dm-illus-hand"></div><span>Hand drawn</span></div>
  </div>`,

  imagetreat: `<div class="dm-imgtreat">
    <div class="dm-img" style="filter:none"><span>Original</span></div>
    <div class="dm-img" style="filter:saturate(.65) hue-rotate(12deg) brightness(.96)"><span>Cool</span></div>
    <div class="dm-img" style="filter:sepia(.32) saturate(1.5) brightness(1.02)"><span>Warm</span></div>
  </div>`,

  grain: `<div class="dm-grainwrap">
    <div class="dm-grain-flat"><span>Solid color</span></div>
    <div class="dm-grain-tex"><span>Noise + Gradient</span></div>
  </div>`,

  brand: `<div class="dm-brand">
    <div class="dm-logo-clear"><b>ATLAS</b><span>Space ≥ 1/2 Cap height</span></div>
    <div class="dm-logo-dark"><b>ATLAS</b><span>Reversed on dark</span></div>
  </div>`,

  navbar: `<div class="dm-navbar"><b>LOGO</b><nav><a>Home</a><a>Products</a><a>Pricing</a></nav><button>Free trial</button></div>`,

  card: `<div class="dm-carddemo"><div class="dm-card-img"></div><b>Card title</b><p>A short description goes here.</p><button>View details</button></div>`,

  login: `<div class="dm-login"><b>Welcome back</b><input placeholder="Email"><input type="password" placeholder="Password"><button>Sign in</button><span>Sign in with SSO · Apple Sign in</span></div>`,

  formvalid: `<div class="dm-fv"><div class="dm-fv-row"><input class="err" value="not-an-email"><em>Enter a valid email address</em></div><div class="dm-fv-row"><input class="ok" value="hello@mail.com"><i>✓</i></div></div>`,

  steps: `<div class="dm-steps"><div class="done"><i>✓</i><span>Your details</span></div><div class="on"><i>2</i><span>Verify email</span></div><div><i>3</i><span>Done</span></div></div>`,

  footer: `<div class="dm-footer"><div><b>Products</b><a>Features</a><a>Pricing</a></div><div><b>Company</b><a>About</a><a>Blog</a></div><p>© 2026 ATLAS</p></div>`,

  notfound: `<div class="dm-404"><b>404</b><p>Page not found</p><button>Back to home</button></div>`,

  backtop: `<div class="dm-btwrap" data-demo="backtop"><div class="dm-btbox"><div style="height:300px"></div></div><button class="dm-backtop">↑</button></div>`,
  fadein: `<div class="dm-center"><div class="dm-anim dm-fi">Fade in</div><button class="dm-btn" data-action="replay" style="margin-top:10px">Replay</button></div>`,

  slidein: `<div class="dm-center"><div class="dm-anim dm-si">Slide in</div><button class="dm-btn" data-action="replay" style="margin-top:10px">Replay</button></div>`,

  stagger: `<div class="dm-center"><div class="dm-stg"><i>1</i><i>2</i><i>3</i></div><button class="dm-btn" data-action="replay" style="margin-top:10px">Replay</button></div>`,

  blurreveal: `<div class="dm-center"><div class="dm-anim dm-br">Blur to focus</div><button class="dm-btn" data-action="replay" style="margin-top:10px">Replay</button></div>`,

  linereveal: `<div class="dm-center"><div class="dm-lr"><span><i>First line</i></span><span><i>Second line</i></span><span><i>Third line</i></span></div><button class="dm-btn" data-action="replay" style="margin-top:10px">Replay</button></div>`,

  scramble: `<div class="dm-center"><div class="dm-scramble" data-demo="scramble" data-text="DESIGN·2026">DESIGN·2026</div><button class="dm-btn" data-action="scramble-go" style="margin-top:10px">Replay</button></div>`,

  magbtn: `<div class="dm-magzone" data-demo="magbtn"><button class="dm-btn dm-mag">Magnetic button</button><span class="dm-hint">Move the pointer closer</span></div>`,

  cursorfollow: `<div class="dm-curzone" data-demo="cursorfollow"><span class="dm-curd"></span><span>Move the pointer here</span><button class="dm-btn dm-mini">Button</button></div>`,

  tiltcard: `<div class="dm-center"><div class="dm-tiltc" data-demo="tiltcard"><b>3D Card</b><span>Hover to preview</span></div></div>`,

  spotlight: `<div class="dm-spot" data-demo="spotlight"><div class="dm-spot-t">Move the spotlight</div></div>`,

  easing: `<div class="dm-easewrap"><div class="dm-ease" data-demo="easebars"><div><i class="e-lin"></i><span>linear</span></div><div><i class="e-out"></i><span>ease-out</span></div><div><i class="e-io"></i><span>ease-in-out</span></div><div><i class="e-spr"></i><span>spring</span></div></div><button class="dm-btn" data-action="replay" style="margin-top:8px">Replay</button></div>`,

  reducedmotion: `<div class="dm-center" data-demo="rmdemo"><label class="dm-switch"><input type="checkbox" data-rm><span></span></label><span style="font-size:12px;color:#8a94a6">Simulate reduced motion</span><div class="dm-rmbox"></div></div>`,

  hscroll: `<div class="dm-hscroll"><div class="dm-hs-in"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i></div></div>`,

  scrollzoom: `<div class="dm-scrollbox" data-demo="scrollzoom"><div class="dm-sz">Scroll to scale</div><div style="height:220px"></div></div>`,

  scrolly: `<div class="dm-scn"><div class="dm-scn-s"><b>1</b><p>Pin the text and change the background</p></div><div class="dm-scn-s"><b>2</b><p>Scroll to advance one step</p></div><div class="dm-scn-s"><b>3</b><p>Leave breathing room</p></div></div>`,

  hoverintent: `<div class="dm-hi"><div class="dm-hi-m"><button class="dm-btn dm-mini">Open immediately</button><div class="dm-hi-d"><a>Menu one</a><a>Menu two</a></div></div><div class="dm-hi-m hi-delay"><button class="dm-btn dm-mini">Open on intent</button><div class="dm-hi-d"><a>Menu one</a><a>Menu two</a></div></div></div>`,
  introloader: `<div class="dm-intro" data-demo="introloader">
    <div class="dm-intro-page"><strong>Welcome home</strong><i></i><i></i></div>
    <div class="dm-intro-curtain"><span>◆ LOGO</span><b>0%</b><i></i></div>
    <button type="button" class="dm-btn dm-mini dm-intro-replay" data-action="mo-replay">Replay</button>
  </div>`,
  clipreveal: `<div class="dm-clip" data-demo="clipreveal" role="button" tabindex="0" aria-label="Toggle dark mode" aria-pressed="false">
    <span class="dm-clip-base">Day</span>
    <span class="dm-clip-top" aria-hidden="true"><span>Night</span></span>
    <span class="dm-hint">Click anywhere</span>
  </div>`,
  megamenu: `<div class="dm-mega" data-demo="megamenu">
    <div class="dm-mega-nav">
      <strong>LOGO</strong>
      <div class="dm-mega-items">
        <button type="button" aria-expanded="false">Products</button>
        <button type="button" aria-expanded="false">Solutions</button>
        <button type="button" aria-expanded="false">Resources</button>
        <i class="dm-mega-ul" aria-hidden="true"></i>
      </div>
    </div>
    <div class="dm-mega-panel" aria-hidden="true" inert>
      <div><strong>Product overview</strong><a>Features</a><a>Latest release</a></div>
      <div><strong>Quick start</strong><a>Getting started</a><a>FAQ</a></div>
      <div class="dm-mega-feature"><strong>Recommended</strong><a>Featured examples</a><a>View example</a></div>
    </div>
  </div>`,
  camdollyin: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-push"></div><span class="dm-cam-tag">PUSH IN</span></div><div class="dm-formula"><b>Dolly in</b> · Slow 3s · Center the subject · End on a close-up</div></div>`,

  campullout: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-pull"></div><span class="dm-cam-tag">PULL OUT</span></div><div class="dm-formula"><b>Dolly out</b> · 3s · Center and shrink the subject · Reveal the scene</div></div>`,

  campan: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-pan"></div><span class="dm-cam-tag">PAN</span></div><div class="dm-formula"><b>Pan</b> · Steady speed 4s · Keep the horizon level · End on the far subject</div></div>`,

  camorbit: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-orbit"></div><span class="dm-cam-tag">ORBIT</span></div><div class="dm-formula"><b>Orbit</b> · Slow 6s · Center the subject · Return to the starting angle</div></div>`,

  camfpv: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-fpv"></div><span class="dm-cam-tag">FPV</span></div><div class="dm-formula"><b>Fly through</b> · One continuous shot · 1  meter height · End at the exhibit</div></div>`,

  camdollyzoom: `<div class="dm-cam"><div class="dm-cam-vp"><div class="dm-cam-sc cam-dzoom"></div><span class="dm-cam-tag">DOLLY ZOOM</span></div><div class="dm-formula"><b>Dolly zoom</b> · once 2s · Lock the subject · Compress and release the backdrop</div></div>`,
  brokengrid: `<div class="dm-bgrid"><i></i><i></i><i class="brk">Break the grid</i><i></i><i></i><i></i></div>`,

  triptych: `<div class="dm-trip"><div class="dm-trip-row"><i>Past</i><i>Present</i><i>Future</i></div><b>Heading spans three columns</b></div>`,

  trihier: `<div class="dm-trih"><div class="dm-tri-apex">Apex·Emphasis</div><div class="dm-tri-base"><span>Information</span><span>Information</span><span>Information</span></div></div>`,

  focalpoint: `<div class="dm-focal"><i></i><b>PAUSE</b><span>80% Space · One focal point</span></div>`,
  fontperson: `<div class="dm-fper"><p class="fp-s">Aa Advanced · Serif</p><p class="fp-g">Aa Advanced · Sans serif</p><p class="fp-m">Aa Advanced · Script</p></div>`,

  didotserif: `<div class="dm-didot">Vogue</div>`,

  grotesquesans: `<div class="dm-grot">BOLD STATEMENT</div>`,

  fontpairing: `<div class="dm-fpair"><h4>Design Systems</h4><p>A type pairing for screens. Distinctive headings, readable body copy, and a similar x-height.</p></div>`,

  varfont: `<div class="dm-center" data-demo="varfont"><div class="dm-varf">Weight slider · Aa</div><input type="range" min="200" max="900" value="400" class="dm-varfr" style="width:180px"></div>`,

  typescale: `<div class="dm-typescale">
    <div style="font-size:12px">12 · Caption</div>
    <div style="font-size:14px">14 · Small text</div>
    <div style="font-size:16px">16 · Body</div>
    <div style="font-size:20px">20 · h4 Subheading</div>
    <div style="font-size:24px">24 · h3 Medium heading</div>
    <div style="font-size:32px">32 · h2 Large heading</div>
    <div class="dm-hint">1.25 Modular scale</div>
  </div>`,

  lineheight: `<div class="dm-lineheight">
    <div class="dm-lh-tight"><b>Line height 1.2 (Crowded)</b><br>Closely spaced lines make long paragraphs difficult to read because each line competes with the next.</div>
    <div class="dm-lh-good"><b>Line height 1.7 (Comfortable)</b><br>Generous line spacing gives each line room. Longer paragraphs are easier to follow.</div>
  </div>`,

  letterspacing: `<div class="dm-letterspacing">
    <div class="dm-ls-tight">DESIGN SYSTEM</div>
    <div class="dm-ls-wide">DESIGN SYSTEM</div>
    <div class="dm-hint">Top: 0 · Bottom: 0.15em</div>
  </div>`,

  fontload: `<div class="dm-fontload" data-demo="fontload">
    <div class="dm-fl-text">Display system font first</div>
    <button class="dm-btn" data-action="fontswap">Simulate font swap</button>
    <div class="dm-hint">font-display: swap</div>
  </div>`,

  cjkmixed: `<div class="dm-cjkmixed">
    <div class="dm-cjk-bad">Learn<span>AI</span>design with<span>Figma</span>and<span>3</span>practical techniques</div>
    <div class="dm-cjk-good">Learn <span>AI</span> design with <span>Figma</span> and <span>3</span> practical techniques</div>
    <div class="dm-hint">Top: Tight spacing · Bottom: Add word spacing</div>
  </div>`,

  tabularnums: `<div class="dm-tabular">
    <div class="dm-tnum-bad"><span>¥1,299</span><span>¥89</span><span>¥12,500</span></div>
    <div class="dm-tnum-good"><span>¥1,299</span><span>¥89</span><span>¥12,500</span></div>
    <div class="dm-hint">Top: Proportional digits · Bottom: Tabular digits</div>
  </div>`,

  fluidtype: `<div class="dm-fluid" data-demo="fluidtype">
    <div class="dm-fluid-text">Fluid heading</div>
    <input type="range" min="200" max="500" value="320" class="dm-fluid-range">
    <div class="dm-hint">Drag the slider to change the scale</div>
  </div>`,

  textbalance: `<div class="dm-balance">
    <div class="dm-bal-bad">This is a long title that wraps and leaves<br>one word behind</div>
    <div class="dm-bal-good">This is a long title with two balanced lines</div>
    <div class="dm-hint">Top: Normal wrap · Bottom: balance</div>
  </div>`,


  dmgnum: `<div class="dm-stage" data-demo="dmgnum">
    <div class="dm-enemy">👾</div>
    <button class="dm-btn" data-action="hit">Attack!</button>
  </div>`, 

  healthbar: `<div class="dm-stage" data-demo="healthbar">
    <div class="dm-hpwrap"><div class="dm-hpghost"></div><div class="dm-hp"></div></div>
    <button class="dm-btn" data-action="damage">Hit</button>
  </div>`, 

  hitflash: `<div class="dm-stage" data-demo="hitflash">
    <div class="dm-target">🎯</div>
    <button class="dm-btn" data-action="flash">Hit</button>
  </div>`, 

  combo: `<div class="dm-stage" data-demo="combo">
    <div class="dm-combo"><span class="dm-combo-num">0</span><span class="dm-combo-label">HITS</span></div>
    <button class="dm-btn" data-action="combohit">Combo</button>
  </div>`, 

  skillcd: `<div class="dm-stage" data-demo="skillcd">
    <div class="dm-skill"><span>🔥</span><div class="dm-cd"></div></div>
    <button class="dm-btn" data-action="cast">Cast skill</button>
  </div>`, 

  xpbar: `<div class="dm-stage" data-demo="xpbar">
    <div class="dm-xpwrap"><div class="dm-xpfill"></div></div>
    <div class="dm-xplv">Lv.5</div>
    <button class="dm-btn" data-action="gainxp">+XP</button>
  </div>`, 

  bosshp: `<div class="dm-stage" data-demo="bosshp">
    <div class="dm-bossname">👹 Chaos boss</div>
    <div class="dm-bosshp"><div class="dm-bossseg"></div><div class="dm-bossseg"></div><div class="dm-bossseg"></div></div>
    <button class="dm-btn" data-action="bossdmg">Strike Boss</button>
  </div>`, 

  dmgvin: `<div class="dm-stage" data-demo="dmgvin">
    <div class="dm-vinview">🛡️</div><div class="dm-vin"></div>
    <button class="dm-btn" data-action="hurt">Damage</button>
  </div>`, 

  lootspark: `<div class="dm-stage" data-demo="lootspark">
    <div class="dm-loot">⚔️<span class="dm-spark"></span><span class="dm-spark"></span><span class="dm-spark"></span></div>
    <div class="dm-lootname">Legendary sword</div>
  </div>`, 

  floattext: `<div class="dm-stage" data-demo="floattext">
    <div class="dm-floatzone"></div>
    <button class="dm-btn" data-action="pickup">Pick up</button>
  </div>`, 

  dropcap: `<div class="dm-stage" data-demo="dropcap">
    <p class="dm-dropcap-p"><span class="dm-dropcap">Good</span> design makes complexity manageable.Great design is quiet, and present everywhere.</p>
  </div>`, 

  pullquote: `<div class="dm-stage" data-demo="pullquote">
    <blockquote class="dm-pullquote">Design takes on the complexity, and leaves the user with clarity.</blockquote>
  </div>`, 

  textgrad: `<div class="dm-stage" data-demo="textgrad">
    <div class="dm-gradtext">Gradient heading</div>
  </div>`, 

  textstroke: `<div class="dm-stage" data-demo="textstroke">
    <div class="dm-stroketext">DESIGN</div>
  </div>`, 

  verticaltext: `<div class="dm-stage" data-demo="verticaltext">
    <div class="dm-vertical">Always curious, Design without limits</div>
  </div>`, 

  ligature: `<div class="dm-stage" data-demo="ligature">
    <p class="dm-liga-on">Office file fish flick</p>
    <p class="dm-liga-off">Office file fish flick</p>
    <div class="dm-liga-label">Top: Enable ligatures / Bottom: Disable ligatures</div>
  </div>`, 

  smallcaps: `<div class="dm-stage" data-demo="smallcaps">
    <p class="dm-sc-on">Design System Typography</p>
    <p class="dm-sc-off">DESIGN SYSTEM TYPOGRAPHY</p>
    <div class="dm-liga-label">Top: Small caps / Bottom: All caps</div>
  </div>`, 

  text3d: `<div class="dm-stage" data-demo="text3d">
    <div class="dm-3dtext">3D lettering</div>
  </div>`,
  popconfirm: `<div class="dm-intrude"><span>Interruption</span><div class="dm-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class=""></i></div><em>Needs confirmation</em></div><div class="dm-center" data-demo="popbox">
    <div class="dm-popwrap">
      <button class="dm-btn dm-danger" data-action="pop-toggle">Delete</button>
      <div class="dm-pop">
        <p>Delete this item??</p>
        <div class="dm-pop-btns">
          <button class="dm-btn dm-ghost" data-action="pop-cancel">Cancel</button>
          <button class="dm-btn dm-danger" data-action="pop-ok">Delete</button>
        </div>
      </div>
    </div>
  </div><p class="dm-hint">Click Delete to try the confirmation</p>`,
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
    <div class="stk-card"><b>Quick fact</b><span>An octopus has 3 hearts</span></div>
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
    <div class="aur-glass"><b>Aurora</b><span>Think, Shine</span></div>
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
    <b class="hnz-word">Like</b>
    <span class="hnz-sub">Cat diary EP.07</span>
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
    <span class="bp-block">ATLAS · 04</span>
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
    <pre class="crt-text">ATLAS://init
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
