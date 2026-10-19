// design.knowhy.net 演示交互 + 搜索 + 复制
(function () {
  "use strict";


  // ---------- 通用：复制 ----------
  var TECHDATA = {};
  try {
    var raw = document.getElementById("techdata");
    if (raw) {
      JSON.parse(raw.textContent).forEach(function (t) { TECHDATA[t.id] = t; });
    }
  } catch (err) {}
  function showToast(msg) {
    var toast = document.getElementById("global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "global-toast";
      toast.className = "global-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.classList.remove("show"); }, 1500);
  }
  function copyText(text, btn) {
    function done() {
      var old = btn.innerHTML;
      btn.innerHTML = "已复制 ✓";
      setTimeout(function () { btn.innerHTML = old; }, 1600);
      showToast("已复制到剪贴板");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e2) {}
      document.body.removeChild(ta);
      done();
    }
  }
  document.addEventListener("click", function (e) {
    var bp = e.target.closest("[data-copyprompt]");
    if (bp) {
      var t = TECHDATA[bp.getAttribute("data-copyprompt")];
      if (t) copyText(t.prompt, bp);
      return;
    }
    var bt = e.target.closest("[data-copyterm]");
    if (bt) {
      var t2 = TECHDATA[bt.getAttribute("data-copyterm")];
      if (t2) copyText(t2.name + " / " + t2.nameEn, bt);
      return;
    }
    var ba = e.target.closest("[data-copyanim]");
    if (ba) {
      var t3 = TECHDATA[ba.getAttribute("data-copyanim")];
      if (t3 && t3.promptAnim) copyText(t3.promptAnim, ba);
      return;
    }
    var bs = e.target.closest("[data-copysay]");
    if (bs) {
      var t4 = TECHDATA[bs.getAttribute("data-copysay")];
      var isEn = document.documentElement.dataset.lang === "en";
      if (t4) copyText(isEn ? t4.prompt : t4.say, bs);
      return;
    }
    var bf = e.target.closest("[data-fav]");
    if (bf) {
      toggleFav(bf);
      return;
    }
    var fu = e.target.closest("[data-copyfu]");
    if (fu) {
      var fe = FOLLOWUPS[parseInt(fu.getAttribute("data-copyfu"), 10)];
      if (fe) copyText(fe, fu);
      return;
    }
    var cb = e.target.closest("[data-copycombo]");
    if (cb) {
      copyCombo(cb.getAttribute("data-copycombo"), cb);
      return;
    }
    var dt = e.target.closest("[data-detail]");
    if (dt) {
      openModal(dt.getAttribute("data-detail"));
      return;
    }
    var mc = e.target.closest("[data-mcopy]");
    if (mc) {
      var kind = mc.getAttribute("data-mcopy");
      if (MODAL_TECH && MODAL_TECH[kind]) copyText(MODAL_TECH[kind], mc);
      return;
    }
    var specBtn = e.target.closest("#m-copyspec");
    if (specBtn) {
      if (MODAL_TECH) {
        var base = MODAL_TECH.prompt || "";
        var mods = [];
        var ca = document.getElementById("sp-anim");
        var cm = document.getElementById("sp-mobile");
        var cd = document.getElementById("sp-dark");
        if (ca && ca.checked) mods.push("Add smooth entrance animations and hover micro-interactions.");
        if (cm && cm.checked) mods.push("Make it fully responsive: stack multi-column layouts vertically on mobile, ensure touch targets are at least 44px.");
        if (cd && cd.checked) mods.push("Support dark mode with proper contrast for text, borders, and surfaces.");
        var spec = base + (mods.length ? " " + mods.join(" ") : "");
        // direct feedback (don't rely on copyText span wiping)
        var origHTML = specBtn.innerHTML;
        function specDone() {
          specBtn.innerHTML = "已复制 ✓";
      showToast("已复制到剪贴板");
          setTimeout(function () { specBtn.innerHTML = origHTML; }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(spec).then(specDone).catch(specDone);
        } else { specDone(); }
      }
      return;
    }
  });


  // ---------- 搜索 + 分类筛选 ----------
  var q = document.getElementById("q");
  var q2 = document.getElementById("q2");
  var pills = document.querySelectorAll("[data-catfilter]");
  var cards = document.querySelectorAll("[data-tech]");
  var empty = document.getElementById("noresult");
  var activeCat = "all";
  function applyFilter() {
    var kw1 = (q ? q.value : "").trim().toLowerCase();
    var kw2 = (q2 ? q2.value : "").trim().toLowerCase();
    var kw = kw1 || kw2;
    var shown = 0;
    cards.forEach(function (card) {
      var okCat = activeCat === "all" || card.getAttribute("data-cat") === activeCat;
      var okKw = !kw || (card.getAttribute("data-search") || "").toLowerCase().indexOf(kw) !== -1;
      var okFav = !favOnly || card.classList.contains("faved");
      var okGame = !gameOnly || GAME_IDS.indexOf(card.id.replace("t-", "")) !== -1;
      var show = okCat && okKw && okFav && okGame;
      card.style.display = show ? "" : "none";
      if (show) shown++;
    });
    document.querySelectorAll("[data-catsection]").forEach(function (sec) {
      var any = Array.prototype.some.call(sec.querySelectorAll("[data-tech]"), function (c) {
        return c.style.display !== "none";
      });
      sec.style.display = any ? "" : "none";
    });
    if (empty) empty.style.display = shown ? "none" : "";
  }
  if (q) q.addEventListener("input", function () { if (q2 && q2.value !== q.value) q2.value = q.value; applyFilter(); });
  if (q2) q2.addEventListener("input", function () { if (q && q.value !== q2.value) q.value = q2.value; applyFilter(); });
  var noresultClear = document.getElementById("noresult-clear");
  if (noresultClear) noresultClear.addEventListener("click", function () {
    if (q) q.value = "";
    if (q2) q2.value = "";
    applyFilter();
    if (q) q.focus();
  });
  pills.forEach(function (p) {
    p.addEventListener("click", function () {
      pills.forEach(function (x) { x.classList.remove("on"); });
      p.classList.add("on");
      activeCat = p.getAttribute("data-catfilter");
      applyFilter();
    });
  });

  /* ===== Scroll-spy：滚动到哪个分类，顶部 pill 高亮 ===== */
  (function initScrollSpy() {
    var sections = document.querySelectorAll("[data-catsection]");
    if (!sections.length || !("IntersectionObserver" in window)) return;

    var spyActive = true; // 点击 pill 跳转时短暂禁用，避免闪烁
    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        spyActive = false;
        setTimeout(function () { spyActive = true; }, 800);
      });
    });

    var observer = new IntersectionObserver(function (entries) {
      if (!spyActive) return;
      // 只在"全部"模式下启用 scroll-spy（筛选/搜索时不干扰）
      if (activeCat !== "all") return;
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var cat = en.target.getAttribute("data-catsection");
          pills.forEach(function (p) {
            p.classList.toggle("on", p.getAttribute("data-catfilter") === cat);
          });
        }
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });

    sections.forEach(function (sec) { observer.observe(sec); });
  })();


  // ---------- 演示交互 ----------
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");
    var scope = el.closest("[data-demo]") || document;


    if (action === "toast") {
      var t = document.createElement("div");
      t.className = "dm-toast";
      t.textContent = "已复制 ✓";
      scope.appendChild(t);
      setTimeout(function () { t.classList.add("out"); }, 2000);
      setTimeout(function () { t.remove(); }, 2400);
    }
    if (action === "modal-open") scope.querySelector(".dm-modal").classList.add("open");
    if (action === "modal-close") scope.querySelector(".dm-modal").classList.remove("open");
    if (action === "drawer-open") {
      scope.querySelector(".dm-drawer").classList.add("open");
      scope.querySelector(".dm-mask").classList.add("open");
    }
    if (action === "drawer-close") {
      scope.querySelector(".dm-drawer").classList.remove("open");
      scope.querySelector(".dm-mask").classList.remove("open");
    }
    if (action === "loading") {
      if (el.disabled) return;
      el.disabled = true;
      el.classList.add("is-loading");
      el.setAttribute("data-label", el.textContent);
      el.innerHTML = '<span class="dm-spinner"></span>提交中…';
      setTimeout(function () {
        el.disabled = false;
        el.classList.remove("is-loading");
        el.textContent = el.getAttribute("data-label");
      }, 1600);
    }
    if (action === "count") {
      var c = scope.querySelector(".dm-count");
      if (c) countUp(c);
    }
    if (action === "shake") {
      var box = scope.querySelector(".dm-scene");
      if (!box) return;
      box.classList.remove("shaking");
      void box.offsetWidth;
      box.classList.add("shaking");
    }
    if (action === "theme") {
      var browser = el.closest('[data-demo="darkmode"]');
      if (browser) browser.classList.toggle("dark");
    }
  });


  // tabs
  document.querySelectorAll('[data-demo="tabs"]').forEach(function (root) {
    root.querySelectorAll("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        root.querySelectorAll("[data-tab]").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        root.querySelectorAll("[data-pane]").forEach(function (p) {
          p.hidden = p.getAttribute("data-pane") !== b.getAttribute("data-tab");
        });
      });
    });
  });

  // carousel
  document.querySelectorAll('[data-demo="carousel"]').forEach(function (root) {
    var track = root.querySelector(".dm-track");
    var dots = root.querySelectorAll(".dm-dots i");
    var i = 0, n = 3;
    function go(k) {
      i = (k + n) % n;
      track.style.transform = "translateX(-" + i * 100 + "%)";
      dots.forEach(function (d, j) { d.classList.toggle("on", j === i); });
    }
    root.querySelectorAll("[data-c]").forEach(function (b) {
      b.addEventListener("click", function () { go(i + parseInt(b.getAttribute("data-c"), 10)); });
    });
  });

  // rating
  document.querySelectorAll('[data-demo="rating"]').forEach(function (root) {
    var stars = root.querySelectorAll("span");
    stars.forEach(function (s) {
      s.addEventListener("click", function () {
        var v = parseInt(s.getAttribute("data-v"), 10);
        stars.forEach(function (x) {
          x.classList.toggle("lit", parseInt(x.getAttribute("data-v"), 10) <= v);
        });
      });
    });
  });

  // stepper
  document.querySelectorAll('[data-demo="stepper"]').forEach(function (root) {
    var num = root.querySelector("b");
    var v = 1;
    root.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () {
        v = Math.min(99, Math.max(1, v + parseInt(b.getAttribute("data-s"), 10)));
        num.textContent = v;
      });
    });
  });

  // otp auto-advance
  document.querySelectorAll('[data-demo="otp"] input').forEach(function (inp, idx, list) {
    inp.addEventListener("input", function () {
      inp.value = inp.value.replace(/\D/g, "").slice(0, 1);
      if (inp.value && list[idx + 1]) list[idx + 1].focus();
    });
    inp.addEventListener("keydown", function (ev) {
      if (ev.key === "Backspace" && !inp.value && list[idx - 1]) list[idx - 1].focus();
    });
  });

  // search suggest (demo data)
  var SUGS = ["瀑布流 Masonry Layout", "便当盒布局 Bento Grid", "轻提示 Toast", "骨架屏 Skeleton Screen", "模态弹窗 Modal", "标签页 Tabs"];
  document.querySelectorAll('[data-demo="searchbox"]').forEach(function (root) {
    var input = root.querySelector("input");
    var box = root.querySelector(".dm-sugs");
    input.addEventListener("input", function () {
      var kw = input.value.trim();
      var hits = kw ? SUGS.filter(function (s) { return s.indexOf(kw) !== -1; }) : [];
      if (!hits.length) { box.hidden = true; return; }
      box.innerHTML = hits.map(function (h) { return "<div>" + h + "</div>"; }).join("");
      box.hidden = false;
    });
    input.addEventListener("blur", function () { setTimeout(function () { box.hidden = true; }, 200); });
  });

  // typewriter
  function typewrite(elm) {
    var text = elm.getAttribute("data-text") || "";
    var i = 0;
    elm.textContent = "";
    var timer = setInterval(function () {
      i++;
      elm.textContent = text.slice(0, i) + "▌";
      if (i >= text.length) {
        clearInterval(timer);
        elm.textContent = text + "▌";
      }
    }, 60);
  }
  var twObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { typewrite(en.target); twObs.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-demo="typewriter"]').forEach(function (elm) { twObs.observe(elm); });

  // dialogue box
  document.querySelectorAll('[data-demo="dialogue"]').forEach(function (root) {
    var lines = [
      "勇者啊，村外的史莱姆越来越多了……拜托你了！",
      "带上这把木剑，愿女神保佑你。"
    ];
    var idx = 0;
    var textElm = root.querySelector(".dm-dlg-text");
    function play() {
      var text = lines[idx % lines.length];
      idx++;
      var i = 0;
      textElm.textContent = "";
      var timer = setInterval(function () {
        i++;
        textElm.textContent = text.slice(0, i);
        if (i >= text.length) clearInterval(timer);
      }, 50);
    }
    root.addEventListener("click", play);
    var dlgObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { play(); dlgObs.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    dlgObs.observe(root);
  });

  // countup
  function countUp(elm) {
    var to = parseInt(elm.getAttribute("data-to") || "100", 10);
    var start = null;
    function fmt(n) { return n.toLocaleString("en-US"); }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 1200);
      var eased = 1 - Math.pow(1 - p, 3);
      elm.textContent = fmt(Math.floor(to * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { countUp(en.target); cObs.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-demo="countup"]').forEach(function (elm) { cObs.observe(elm); });

  // fadeup
  var fObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); fObs.unobserve(en.target); }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('[data-demo="fadeup"] .dm-fu').forEach(function (elm, i) {
    elm.style.transitionDelay = i * 0.12 + "s";
    fObs.observe(elm);
  });

  // parallax
  document.querySelectorAll('[data-demo="parallax"]').forEach(function (box) {
    var bg = box.querySelector(".dm-plx-bg");
    box.addEventListener("scroll", function () {
      bg.style.transform = "translateY(" + box.scrollTop * 0.4 + "px)";
    });
  });

  // particles
  document.querySelectorAll('[data-demo="particles"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    size();
    var parts = [];
    function burst(x, y) {
      for (var k = 0; k < 28; k++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 1 + Math.random() * 3;
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, c: "hsl(" + Math.floor(Math.random() * 360) + ",80%,60%)" });
      }
    }
    stage.addEventListener("click", function (ev) {
      var r = cv.getBoundingClientRect();
      burst(ev.clientX - r.left, ev.clientY - r.top);
    });
    (function loop() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= 0.02;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, 3, 3);
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })();
    burst(cv.width / 2, cv.height / 2);
  });

  // starfield
  document.querySelectorAll('[data-demo="starfield"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    size();
    var stars = [];
    for (var i = 0; i < 70; i++) {
      stars.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.4, v: 0.0004 + Math.random() * 0.0012, tw: Math.random() * Math.PI * 2 });
    }
    (function loop(t) {
      ctx.fillStyle = "#0b1f3a";
      ctx.fillRect(0, 0, cv.width, cv.height);
      stars.forEach(function (st) {
        st.y += st.v;
        if (st.y > 1) st.y = 0;
        var a = 0.4 + 0.6 * Math.abs(Math.sin(t / 700 + st.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#fff";
        ctx.fillRect(st.x * cv.width, st.y * cv.height, st.s, st.s);
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })(0);
  });

  // carousel autoplay (pause on hover)
  document.querySelectorAll('[data-demo="carousel"]').forEach(function (root) {
    var timer = setInterval(function () {
      var next = root.querySelector(".dm-next");
      if (next && !root.matches(":hover")) next.click();
    }, 3000);
    root.addEventListener("pointerdown", function () { clearInterval(timer); }, { once: true });
  });

  // switch auto-flip demo
  document.querySelectorAll('[data-demo] .dm-switch input').forEach(function (inp, i) {
    setInterval(function () { inp.checked = !inp.checked; }, 4000 + i * 700);
  });

  // countdown (live)
  document.querySelectorAll('[data-demo="countdown"]').forEach(function (root) {
    var cells = root.querySelectorAll("b");
    var target = Date.now() + ((2 * 24 + 11) * 3600 + 23 * 60 + 45) * 1000;
    function tick() {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      var vals = [d, h, m, ss].map(function (v) { return String(v).padStart(2, "0"); });
      cells.forEach(function (c, i) { c.textContent = vals[i]; });
    }
    tick();
    setInterval(tick, 1000);
  });

  // confetti burst
  document.querySelectorAll('[data-demo="confetti"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    size();
    var parts = [];
    var running = false;
    function boom() {
      for (var k = 0; k < 120; k++) {
        parts.push({
          x: Math.random() * cv.width, y: -10 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 2, vy: 1.5 + Math.random() * 2.5,
          w: 4 + Math.random() * 5, h: 3 + Math.random() * 4,
          r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
          c: "hsl(" + Math.floor(Math.random() * 360) + ",85%,60%)",
          life: 1
        });
      }
      if (!running) { running = true; requestAnimationFrame(loop); }
    }
    function loop() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach(function (p) {
        p.x += p.vx + Math.sin(p.y / 20) * 0.8; p.y += p.vy; p.r += p.vr; p.life -= 0.004;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      parts = parts.filter(function (p) { return p.y < cv.height + 20 && p.life > 0; });
      if (parts.length) { requestAnimationFrame(loop); }
      else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
    }
    stage.querySelector('[data-action="confetti"]').addEventListener("click", boom);
    setTimeout(boom, 1200);
  });

  // infinite scroll feed
  document.querySelectorAll('[data-demo="infscroll"]').forEach(function (box) {
    var feed = box.querySelector(".dm-feed");
    var loading = box.querySelector(".dm-feed-loading");
    var n = 0, max = 24;
    var titles = ["新品上架：无线耳机", "限时秒杀：咖啡券", "推荐：设计工具包", "热卖：机械键盘", "新到：香薰蜡烛", "精选：笔记本套装"];
    function add(k) {
      for (var i = 0; i < k && n < max; i++, n++) {
        var d = document.createElement("div");
        d.className = "dm-feed-item";
        d.textContent = (n + 1) + ". " + titles[n % titles.length];
        feed.appendChild(d);
      }
      if (n >= max) loading.innerHTML = "— 没有更多了 —";
    }
    add(6);
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && n < max) setTimeout(function () { add(4); }, 500);
      });
    }, { root: box, threshold: 0.5 });
    obs.observe(loading);
  });

  // dropdown / popover / command toggles, close on outside click
  document.addEventListener("click", function (e) {
    var ddBtn = e.target.closest('[data-action="dd"]');
    var popBtn = e.target.closest('[data-action="pop"]');
    var cmdBtn = e.target.closest('[data-action="cmd"]');
    document.querySelectorAll(".dm-dd.open, .dm-popwrap.open, .dm-cmd.open").forEach(function (elm) {
      var scope = elm.closest("[data-demo]");
      var clickedInside = (ddBtn && scope && scope.contains(ddBtn)) ||
        (popBtn && scope && scope.contains(popBtn)) ||
        (cmdBtn && scope && scope.contains(cmdBtn));
      if (!clickedInside) elm.classList.remove("open");
    });
    if (ddBtn) ddBtn.closest(".dm-dd").classList.toggle("open");
    if (popBtn) popBtn.closest(".dm-popwrap").classList.toggle("open");
    if (cmdBtn) cmdBtn.closest(".dm-cmd").classList.toggle("open");
  });

  // screenshake auto demo
  document.querySelectorAll('[data-demo="screenshake"] .dm-scene').forEach(function (box) {
    setInterval(function () {
      if (document.hidden) return;
      box.classList.remove("shaking");
      void box.offsetWidth;
      box.classList.add("shaking");
    }, 5000);
  });

  // statcard countup
  var c2Obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { countUp(en.target); c2Obs.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".dm-count2").forEach(function (elm) { c2Obs.observe(elm); });

  // progress bar + label driven by one timer so they stay in sync
  document.querySelectorAll('[data-demo="prog"]').forEach(function (root) {
    var label = root.querySelector("b");
    var bar = root.querySelector(".dm-prog i");
    var t0 = Date.now();
    setInterval(function () {
      var p = ((Date.now() - t0) % 4000) / 4000;
      var v = p < 0.7 ? Math.round(p / 0.7 * 92) : Math.round(92 - (p - 0.7) / 0.3 * 92);
      label.textContent = v + "%";
      if (bar) bar.style.width = v + "%";
    }, 120);
  });

  // ---------- single-open accordions (demo + FAQ): 一次只展开一条 ----------
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (d && d.tagName === "DETAILS" && d.open && d.closest("[data-single-open]")) {
      d.closest("[data-single-open]").querySelectorAll("details[open]").forEach(function (o) {
        if (o !== d) o.open = false;
      });
    }
  }, true);

  // darkmode auto toggle
  document.querySelectorAll('[data-demo="darkmode"]').forEach(function (root) {
    setInterval(function () {
      if (document.hidden) return;
      var btn = root.querySelector('[data-action="theme"]');
      if (btn && document.activeElement !== btn) root.classList.toggle("dark");
    }, 5000);
  });

  // responsive width auto cycle
  document.querySelectorAll('[data-demo="responsive"]').forEach(function (root) {
    var page = root.querySelector(".dm-resp-page");
    var btns = root.querySelectorAll("[data-w]");
    var idx = 0;
    function setW(i) {
      idx = i;
      if (page) page.style.width = btns[i].getAttribute("data-w");
      btns.forEach(function (b, j) { b.classList.toggle("on", j === i); });
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { setW(i); });
    });
    setInterval(function () {
      if (!document.hidden) setW((idx + 1) % btns.length);
    }, 3200);
  });

  // otp auto-typing demo (pauses while the user is interacting)
  document.querySelectorAll('[data-demo="otp"]').forEach(function (root) {
    var inputs = root.querySelectorAll("input");
    var digits = "482916";
    var timers = [];
    function clearTimers() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; }
    function busy() { return root.contains(document.activeElement); }
    function play() {
      clearTimers();
      if (busy()) { timers.push(setTimeout(play, 2500)); return; }
      inputs.forEach(function (inp) { inp.value = ""; });
      inputs.forEach(function (inp, i) {
        timers.push(setTimeout(function () {
          if (busy()) return;
          inp.value = digits[i];
          inp.classList.add("pop");
          setTimeout(function () { inp.classList.remove("pop"); }, 350);
        }, 700 + i * 380));
      });
      timers.push(setTimeout(function () {
        inputs.forEach(function (inp) { inp.value = ""; });
        timers.push(setTimeout(play, 1600));
      }, 700 + 6 * 380 + 1800));
    }
    var otpObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { play(); otpObs.disconnect(); }
      });
    }, { threshold: 0.4 });
    otpObs.observe(root);
  });

  // rating auto demo (stops after the user clicks)
  document.querySelectorAll('[data-demo="rating"]').forEach(function (root) {
    var stars = root.querySelectorAll("span");
    var v = 0, timer = null, userTookOver = false;
    function paint(n) {
      stars.forEach(function (x) {
        x.classList.toggle("lit", parseInt(x.getAttribute("data-v"), 10) <= n);
      });
    }
    timer = setInterval(function () {
      if (document.hidden || userTookOver) return;
      v = v % 5 + 1;
      paint(v);
    }, 1400);
    stars.forEach(function (s) {
      s.addEventListener("click", function () {
        userTookOver = true;
        if (timer) clearInterval(timer);
      }, { once: true });
    });
  });

  // stepper auto demo (stops after the user clicks)
  document.querySelectorAll('[data-demo="stepper"]').forEach(function (root) {
    var num = root.querySelector("b");
    var v = 1, dir = 1, timer = null, userTookOver = false;
    timer = setInterval(function () {
      if (document.hidden || userTookOver || root.contains(document.activeElement)) return;
      v += dir;
      if (v >= 5) { v = 5; dir = -1; }
      if (v <= 1) { v = 1; dir = 1; }
      num.textContent = v;
    }, 1600);
    root.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () {
        userTookOver = true;
        if (timer) clearInterval(timer);
      }, { once: true });
    });
  });

  // searchbox auto-typing demo (pauses while the user is typing)
  document.querySelectorAll('[data-demo="searchbox"]').forEach(function (root) {
    var input = root.querySelector("input");
    var word = "瀑";
    var timers = [];
    function type(i) {
      if (root.contains(document.activeElement)) { timers.push(setTimeout(function () { type(0); }, 3000)); return; }
      if (i <= word.length) {
        input.value = word.slice(0, i);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        timers.push(setTimeout(function () { type(i + 1); }, 450));
      } else {
        timers.push(setTimeout(function () {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          timers.push(setTimeout(function () { type(0); }, 2200));
        }, 2400));
      }
    }
    var sObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { type(0); sObs.disconnect(); }
      });
    }, { threshold: 0.4 });
    sObs.observe(root);
  });

  // back-to-top demo
  document.querySelectorAll('[data-demo="backtop"]').forEach(function (root) {
    var box = root.querySelector(".dm-btbox");
    var btn = root.querySelector(".dm-backtop");
    if (!box || !btn) return;
    box.addEventListener("scroll", function () {
      btn.classList.toggle("show", box.scrollTop > 120);
    });
    btn.addEventListener("click", function () {
      box.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // favorites (localStorage)
  var FAVKEY = "knowhy-favs";
  var favOnly = false;
  var gameOnly = false;
  var GAME_IDS = ["particles", "starfield", "screenshake", "dialogue", "countdown", "confetti"];
  var FOLLOWUPS = [];
  function getFavs() {
    try { return JSON.parse(localStorage.getItem(FAVKEY) || "[]"); } catch (e) { return []; }
  }
  function setFavs(a) { try { localStorage.setItem(FAVKEY, JSON.stringify(a)); } catch (e) {} }
  function paintFav(btn, on) {
    btn.classList.toggle("on", on);
    btn.textContent = on ? "★" : "☆";
    var card = btn.closest(".card");
    if (card) card.classList.toggle("faved", on);
  }
  function toggleFav(btn) {
    var id = btn.getAttribute("data-fav");
    var favs = getFavs();
    var i = favs.indexOf(id);
    if (i >= 0) { favs.splice(i, 1); paintFav(btn, false); }
    else { favs.push(id); paintFav(btn, true); }
    setFavs(favs);
    updateFavPill();
    if (favOnly) applyFilter();
  }
  function updateFavPill() {
    var pill = document.querySelector("[data-favfilter]");
    var n = getFavs().length;
    if (!pill) return;
    var isEn = document.documentElement.dataset.lang === "en";
    var label = isEn ? "Favorites" : "收藏";
    pill.innerHTML = "★ <span data-i18n=\"pills.fav\">" + label + "</span>" + (n ? " (" + n + ")" : "");
  }
  try { FOLLOWUPS = JSON.parse(document.getElementById("fudata").textContent || "[]"); } catch (e) {}
  document.querySelectorAll("[data-fav]").forEach(function (btn) {
    if (getFavs().indexOf(btn.getAttribute("data-fav")) >= 0) paintFav(btn, true);
  });
  updateFavPill();

  // ---------- language toggle ----------
  var I18N = {
    "nav.cats": ["技巧分类", "Categories"],
    "nav.tutorials": ["教程 ↗", "Tutorials ↗"],
    "nav.news": ["快讯 ↗", "News ↗"],
    "nav.main": ["主站 ↗", "Main ↗"],
    "nav.resources": ["资源导航", "Resources"],
    "hero.kicker": ["DESIGN · 查询", "DESIGN · Lookup"],
    "hero.title": ["设计技巧查询", "Design Technique Lookup"],
    "hero.sub": ["用大白话描述你想要的效果，找到准确术语、看实时演示，一键复制 prompt 发给 AI 编程助手。", "Describe what you want in plain words, find the exact term, watch the live demo, and copy the prompt for your AI coding assistant."],
    "search.ph": ["比如：图片参差不齐往下流 / 操作完弹个小提示 / 深色模式…", "e.g. waterfall image grid / toast on save / dark mode…"],
    "pills.all": ["全部", "All"],
    "pills.fav": ["收藏", "Favorites"],
    "catnav.search.ph": ["搜索技巧…", "Search techniques…"],
    "catnav.scenarios": ["场景包", "Scenarios"],
    "catnav.phrases": ["话术", "Phrases"],
    "catnav.resources": ["资源导航 ↗", "Resources ↗"],
    "catnav.faq": ["常见问题", "FAQ"],
    "noresult": ["没找到匹配的技巧，换个说法试试（比如\"弹窗\"\"加载\"\"菜单\"）。", "No matches. Try another phrasing (e.g. \"modal\", \"loading\", \"menu\")."],
    "fu.copy": ["复制英文", "Copy English"]
  };
  function applyLang(lang) {
    document.documentElement.dataset.lang = lang;
    try { localStorage.setItem("knowhy-lang", lang); } catch (e) {}
    var dict = I18N;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n")];
      if (v) el.textContent = lang === "en" ? v[1] : v[0];
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i18n-ph")];
      if (v) el.setAttribute("placeholder", lang === "en" ? v[1] : v[0]);
    });
    var tg = document.querySelector("[data-langtoggle]");
    if (tg) tg.textContent = lang === "en" ? "中" : "EN";
    document.querySelectorAll("[data-fav]").forEach(function (b) {
      b.setAttribute("title", lang === "en" ? "Favorite" : "收藏");
    });
    if (window.__syncThemeButtons) window.__syncThemeButtons();
    updateFavPill();
  }
  var savedLang = "zh";
  try { savedLang = localStorage.getItem("knowhy-lang") || "zh"; } catch (e) {}
  if (savedLang !== "zh" && savedLang !== "en") savedLang = "zh";
  applyLang(savedLang);
  document.querySelectorAll("[data-langtoggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      applyLang(document.documentElement.dataset.lang === "en" ? "zh" : "en");
    });
  });

  // ---------- related techniques ----------
  // Manual cross-category links for easily-confused pairs
  var RELATED_MANUAL = {
    "modal": ["drawer", "popover", "toast"],
    "drawer": ["modal", "tabs"],
    "toast": ["modal", "alert", "empty"],
    "tooltip": ["popover"],
    "popover": ["tooltip", "modal"],
    "tabs": ["accordion", "drawer"],
    "accordion": ["tabs"],
    "pagination": ["infscroll"],
    "infscroll": ["pagination"],
    "breadcrumb": ["steps", "pagination"],
    "steps": ["breadcrumb"],
    "searchbox": ["cmdk"],
    "cmdk": ["searchbox"],
    "masonry": ["bento"],
    "bento": ["masonry", "card"],
    "card": ["bento"],
    "carousel": ["marquee"],
    "marquee": ["carousel"],
    "skeleton": ["spinner", "progress"],
    "spinner": ["skeleton", "progress"],
    "progress": ["spinner", "skeleton"],
    "empty": ["notfound", "toast"],
    "notfound": ["empty"],
    "login": ["otp", "formvalid"],
    "otp": ["login"],
    "formvalid": ["login", "steps"],
    "darkmode": ["colorscheme"],
    "colorscheme": ["darkmode"],
    "screenshake": ["particles", "toast"],
    "particles": ["confetti", "screenshake"],
    "confetti": ["particles"],
    "dialogue": ["typewriter"],
    "typewriter": ["dialogue"]
  };
  function getRelated(id) {
    var t = TECHDATA[id];
    var out = [];
    var seen = {};
    seen[id] = 1;
    // manual first
    (RELATED_MANUAL[id] || []).forEach(function (rid) {
      if (TECHDATA[rid] && !seen[rid]) { seen[rid] = 1; out.push(rid); }
    });
    // fill with same-category
    if (t) {
      Object.keys(TECHDATA).forEach(function (rid) {
        if (out.length >= 4) return;
        if (!seen[rid] && TECHDATA[rid].cat === t.cat) { seen[rid] = 1; out.push(rid); }
      });
    }
    return out.slice(0, 4);
  }

  // ---------- technique detail modal ----------
  var MODAL_TECH = null;
  var modal = document.getElementById("techmodal");
  function openModal(id) {
    var t = TECHDATA[id];
    if (!t || !modal) return;
    MODAL_TECH = t;
    var isEn = document.documentElement.dataset.lang === "en";
    document.getElementById("m-title").textContent = isEn ? t.nameEn : t.name;
    document.getElementById("m-sub").textContent = isEn ? t.name : t.nameEn;
    document.getElementById("m-desc").textContent = isEn ? (t.descEn || t.desc) : t.desc;
    document.getElementById("m-say").textContent = isEn ? t.prompt : t.say;
    document.getElementById("m-prompt").textContent = t.prompt;
    document.getElementById("m-promptAnim").textContent = t.promptAnim || "—";
    var relBox = document.getElementById("m-related");
    if (relBox) {
      relBox.innerHTML = "";
      var isEn2 = document.documentElement.dataset.lang === "en";
      getRelated(id).forEach(function (rid) {
        var rt = TECHDATA[rid];
        if (!rt) return;
        var a = document.createElement("a");
        a.href = "#t-" + rid;
        a.textContent = isEn2 ? rt.nameEn : rt.name;
        a.addEventListener("click", function () { closeModal(); });
        relBox.appendChild(a);
      });
    }
    // reset spec toggles
    ["sp-anim", "sp-mobile", "sp-dark"].forEach(function (cid) {
      var cb = document.getElementById(cid);
      if (cb) cb.checked = false;
    });
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    MODAL_TECH = null;
  }
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("#modalclose")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  // ---------- scenario combo copy ----------
  var SCN = [];
  try { SCN = JSON.parse(document.getElementById("scndata").textContent || "[]"); } catch (e) {}
  function copyCombo(scnId, btn) {
    var s = null;
    SCN.forEach(function (x) { if (x.id === scnId) s = x; });
    if (!s) return;
    var parts = [];
    s.steps.forEach(function (tid, i) {
      var t = TECHDATA[tid];
      if (t && t.prompt) parts.push((i + 1) + ". " + t.prompt);
    });
    if (parts.length) copyText(parts.join("\n\n"), btn);
  }

  var favPill = document.querySelector("[data-favfilter]");
  var gamePill = document.querySelector("[data-gamefilter]");
  if (favPill) favPill.addEventListener("click", function () {
    favOnly = !favOnly;
    if (favOnly && gamePill) { gameOnly = false; gamePill.classList.remove("on"); }
    favPill.classList.toggle("on", favOnly);
    pills.forEach(function (x) { x.classList.remove("on"); });
    if (!favOnly) {
      var all = document.querySelector('[data-catfilter="all"]');
      if (all) all.classList.add("on");
      activeCat = "all";
    }
    applyFilter();
  });
  if (gamePill) gamePill.addEventListener("click", function () {
    gameOnly = !gameOnly;
    if (gameOnly && favPill) { favOnly = false; favPill.classList.remove("on"); }
    gamePill.classList.toggle("on", gameOnly);
    pills.forEach(function (x) { x.classList.remove("on"); });
    if (!gameOnly) {
      var all2 = document.querySelector('[data-catfilter="all"]');
      if (all2) all2.classList.add("on");
      activeCat = "all";
    }
    applyFilter();
  });

  // ---------- 新增 demos：动效词典 / 运镜 / 构图 / 字体 ----------

  // 通用重播：重置 demo-box 的 innerHTML，重启 CSS 动画
  document.addEventListener("click", function (e) {
    var el = e.target.closest('[data-action="replay"]');
    if (!el) return;
    var box = el.closest(".demo-box");
    if (!box) return;
    box.innerHTML = box.innerHTML;
    initNewDemos(box);
  });

  // 乱码解码
  var SCRAMBLE_CHARS = "!<>-_\\/[]{}=+*^?#01";
  function runScramble(el) {
    var target = el.getAttribute("data-text") || "";
    var resolved = 0, frame = 0, total = target.length;
    clearInterval(el._sct);
    el._sct = setInterval(function () {
      var out = "";
      for (var i = 0; i < total; i++) {
        if (i < resolved || target[i] === " " || target[i] === "·") out += target[i];
        else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      el.textContent = out;
      frame++;
      if (frame % 3 === 0 && resolved < total) resolved++;
      if (resolved >= total) { clearInterval(el._sct); el.textContent = target; }
    }, 40);
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest('[data-action="scramble-go"]');
    if (!el) return;
    var scope = el.closest(".demo-box") || document;
    var t = scope.querySelector(".dm-scramble");
    if (t) runScramble(t);
  });

  document.addEventListener("click", function (e) {
    var el = e.target.closest('[data-action="fontswap"]');
    if (!el) return;
    var scope = el.closest(".demo-box") || document;
    var t = scope.querySelector('[data-demo="fontload"] .dm-fl-text');
    if (t) {
      t.classList.toggle("swapped");
      t.textContent = t.classList.contains("swapped") ? "已换成 WebFont（模拟）" : "先显示系统字体";
      el.textContent = t.classList.contains("swapped") ? "恢复" : "模拟字体加载";
    }
  });

  function initNewDemos(root) {
    root = root || document;
    root.querySelectorAll('[data-demo="scramble"] .dm-scramble').forEach(function (el) {
      if (!el._sctInit) { el._sctInit = true; runScramble(el); }
    });
    root.querySelectorAll('[data-demo="magbtn"]').forEach(function (zone) {
      if (zone._magInit) return; zone._magInit = true;
      var btn = zone.querySelector(".dm-mag");
      zone.addEventListener("pointermove", function (ev) {
        var b = btn.getBoundingClientRect();
        var dx = ev.clientX - (b.left + b.width / 2), dy = ev.clientY - (b.top + b.height / 2);
        var dist = Math.sqrt(dx * dx + dy * dy), pull = Math.max(0, 1 - dist / 90);
        btn.style.transform = "translate(" + (dx * 0.25 * pull).toFixed(1) + "px," + (dy * 0.25 * pull).toFixed(1) + "px)";
      });
      zone.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
    root.querySelectorAll('[data-demo="fluidtype"]').forEach(function (zone) {
      if (zone._flInit) return; zone._flInit = true;
      var txt = zone.querySelector(".dm-fluid-text");
      var range = zone.querySelector(".dm-fluid-range");
      if (txt && range) {
        range.addEventListener("input", function () {
          txt.style.fontSize = range.value + "%";
        });
      }
    });
    root.querySelectorAll('[data-demo="cursorfollow"]').forEach(function (zone) {
      if (zone._curInit) return; zone._curInit = true;
      var dot = zone.querySelector(".dm-curd");
      zone.addEventListener("pointermove", function (ev) {
        var r = zone.getBoundingClientRect();
        dot.style.left = (ev.clientX - r.left) + "px";
        dot.style.top = (ev.clientY - r.top) + "px";
      });
      zone.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("pointerenter", function () { dot.classList.add("big"); });
        b.addEventListener("pointerleave", function () { dot.classList.remove("big"); });
      });
    });
    root.querySelectorAll('[data-demo="tiltcard"]').forEach(function (card) {
      if (card._tiltInit) return; card._tiltInit = true;
      card.addEventListener("pointermove", function (ev) {
        var r = card.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5, py = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(500px) rotateY(" + (px * 16).toFixed(1) + "deg) rotateX(" + (-py * 16).toFixed(1) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
    root.querySelectorAll('[data-demo="spotlight"]').forEach(function (sp) {
      if (sp._spotInit) return; sp._spotInit = true;
      sp.addEventListener("pointermove", function (ev) {
        var r = sp.getBoundingClientRect();
        sp.style.setProperty("--mx", ((ev.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        sp.style.setProperty("--my", ((ev.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
    });
    root.querySelectorAll('[data-demo="scrollzoom"]').forEach(function (box) {
      if (box._szInit) return; box._szInit = true;
      var inner = box.querySelector(".dm-sz");
      box.addEventListener("scroll", function () {
        var p = Math.min(1, box.scrollTop / 160);
        inner.style.transform = "scale(" + (1 + p * 0.15).toFixed(3) + ")";
      });
    });
    root.querySelectorAll('[data-demo="varfont"]').forEach(function (wrap) {
      if (wrap._vfInit) return; wrap._vfInit = true;
      var t = wrap.querySelector(".dm-varf"), r = wrap.querySelector(".dm-varfr");
      r.addEventListener("input", function () { t.style.fontWeight = r.value; });
    });
    root.querySelectorAll("[data-rm]").forEach(function (cb) {
      if (cb._rmInit) return; cb._rmInit = true;
      cb.addEventListener("change", function () {
        var scope = cb.closest("[data-demo]") || document;
        var b = scope.querySelector(".dm-rmbox");
        if (b) b.classList.toggle("off", cb.checked);
      });
    });
  }
  initNewDemos(document);
})();

  // 字体实验室
  function initFontLab(root) {
    root = root || document;
    var lab = root.querySelector('#fontlab');
    if (!lab || lab._flInit) return;
    lab._flInit = true;

    var preview = lab.querySelector('#fl-preview');
    var textInput = lab.querySelector('#fl-text');
    var size = lab.querySelector('#fl-size');
    var lh = lab.querySelector('#fl-lh');
    var ls = lab.querySelector('#fl-ls');
    var wt = lab.querySelector('#fl-wt');
    var balance = lab.querySelector('#fl-balance');
    var tabular = lab.querySelector('#fl-tabular');
    var cjk = lab.querySelector('#fl-cjk');

    function applyCJKSpacing(text) {
      // 中文与英文/数字之间加空格
      return text
        .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2')
        .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2');
    }

    function update() {
      var text = textInput.value || '示例文字 Sample 123';
      if (cjk.checked) text = applyCJKSpacing(text);
      preview.textContent = text;
      preview.style.fontSize = size.value + 'px';
      preview.style.lineHeight = lh.value;
      preview.style.letterSpacing = ls.value + 'em';
      preview.style.fontWeight = wt.value;
      preview.style.textWrap = balance.checked ? 'balance' : 'wrap';
      preview.style.fontVariantNumeric = tabular.checked ? 'tabular-nums' : 'normal';

      // 更新数值显示
      lab.querySelector('#fl-size-v').textContent = size.value + 'px';
      lab.querySelector('#fl-lh-v').textContent = lh.value;
      lab.querySelector('#fl-ls-v').textContent = ls.value + 'em';
      lab.querySelector('#fl-wt-v').textContent = wt.value;
    }

    [textInput, size, lh, ls, wt, balance, tabular, cjk].forEach(function (el) {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });

    // 复制 CSS
    lab.querySelector('#fl-copycss').addEventListener('click', function () {
      var css = '.my-text {\n' +
        '  font-size: ' + size.value + 'px;\n' +
        '  line-height: ' + lh.value + ';\n' +
        '  letter-spacing: ' + ls.value + 'em;\n' +
        '  font-weight: ' + wt.value + ';\n' +
        (balance.checked ? '  text-wrap: balance;\n' : '') +
        (tabular.checked ? '  font-variant-numeric: tabular-nums;\n' : '') +
        '}';
      navigator.clipboard.writeText(css).then(function () {
        var btn = lab.querySelector('#fl-copycss');
        var orig = btn.innerHTML;
        btn.innerHTML = '✓ 已复制';
        setTimeout(function () { btn.innerHTML = orig; }, 1500);
      });
    });

    // 复制 AI Prompt
    lab.querySelector('#fl-copyprompt').addEventListener('click', function () {
      var prompt = 'Set the typography: font-size ' + size.value + 'px, ' +
        'line-height ' + lh.value + ', ' +
        'letter-spacing ' + ls.value + 'em, ' +
        'font-weight ' + wt.value +
        (balance.checked ? ', use text-wrap: balance for headings' : '') +
        (tabular.checked ? ', use tabular-nums for numeric data' : '') +
        (cjk.checked ? ', add half-width spacing between Chinese and Latin text' : '') +
        '.';
      navigator.clipboard.writeText(prompt).then(function () {
        var btn = lab.querySelector('#fl-copyprompt');
        var orig = btn.innerHTML;
        btn.innerHTML = '✓ 已复制';
        setTimeout(function () { btn.innerHTML = orig; }, 1500);
      });
    });

    update();
  }

  // 在 initNewDemos 中调用，或 DOMContentLoaded 时调用
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initFontLab(document); });
  } else {
    initFontLab(document);
  }

  // Skill 安装命令复制
  document.addEventListener("click", function (e) {
    var el = e.target.closest('[data-copyinstall]');
    if (!el) return;
    var skillId = el.getAttribute("data-copyinstall");
    var dataEl = document.getElementById("skilldata");
    if (!dataEl) return;
    try {
      var skills = JSON.parse(dataEl.textContent);
      var s = skills.find(function (x) { return x.id === skillId; });
      if (s && s.install) {
        navigator.clipboard.writeText(s.install).then(function () {
          var orig = el.textContent;
          el.textContent = "✓ 已复制";
          setTimeout(function () { el.textContent = orig; }, 1500);
        });
      }
    } catch (err) {}
  });

/* ===== ✨ AI 语义搜索 ===== */
(function () {
  var aiBtn = document.getElementById("ai-search-btn");
  var aiResult = document.getElementById("ai-result");
  var noresultAi = document.getElementById("noresult-ai");
  if (!aiBtn || !aiResult) return;

  var CACHE_KEY = "knowhy-ai-cache";

  function getCache(query) {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
      return c[query] || null;
    } catch (e) { return null; }
  }
  function setCache(query, data) {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
      c[query] = data;
      var keys = Object.keys(c);
      if (keys.length > 20) delete c[keys[0]];
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  function isEn() {
    return document.documentElement.dataset.lang === "en";
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function clearAiMode() {
    aiResult.hidden = true;
    aiResult.innerHTML = "";
    document.querySelectorAll("[data-tech]").forEach(function (card) {
      card.style.display = "";
    });
    document.querySelectorAll("[data-catsection]").forEach(function (sec) {
      sec.style.display = "";
    });
    var empty = document.getElementById("noresult");
    if (empty) empty.style.display = "none";
  }

  function renderAiResult(query, data) {
    var en = isEn();
    var html = '<div class="ai-card">';
    html += '<div class="ai-card-head"><span class="ai-badge">✨ AI</span>';
    html += '<span class="ai-reason">' + escapeHtml(data.reason || "") + "</span>";
    html += '<button class="ai-clear" id="ai-clear">' + (en ? "Clear" : "清除") + "</button></div>";
    if (data.visual_analysis) {
      html += '<p class="ai-visual"><span class="ai-eye">👁</span> ' + escapeHtml(data.visual_analysis) + "</p>";
    }

    if (data.custom_prompt_en) {
      html += '<div class="ai-prompt-block"><b>' + (en ? "Custom prompt (copy to your AI coding assistant):" : "定制 Prompt（复制发给 AI 编程助手）：") + "</b>";
      html += '<p class="ai-prompt-en">' + escapeHtml(data.custom_prompt_en) + "</p>";
      html += '<button class="btn-copy" id="ai-copy-en">' + (en ? "Copy Prompt" : "复制英文 Prompt") + "</button></div>";
    }
    if (data.custom_prompt_zh && !en) {
      html += '<div class="ai-prompt-block"><b>中文版：</b>';
      html += '<p>' + escapeHtml(data.custom_prompt_zh) + "</p></div>";
    }
    html += '<p class="ai-hint">' + (en ? "Matched techniques below — each with live demo." : "下面是 AI 挑出的相关技巧，每张卡片都带实时演示。") + "</p>";
    html += "</div>";

    aiResult.innerHTML = html;
    aiResult.hidden = false;

    var ids = data.matched_ids || [];
    document.querySelectorAll("[data-tech]").forEach(function (card) {
      var tid = card.id.replace("t-", "");
      card.style.display = ids.indexOf(tid) !== -1 ? "" : "none";
    });
    document.querySelectorAll("[data-catsection]").forEach(function (sec) {
      var any = Array.prototype.some.call(sec.querySelectorAll("[data-tech]"), function (c) {
        return c.style.display !== "none";
      });
      sec.style.display = any ? "" : "none";
    });
    var empty = document.getElementById("noresult");
    if (empty) empty.style.display = "none";

    aiResult.scrollIntoView({ behavior: "smooth", block: "start" });

    var clearBtn = document.getElementById("ai-clear");
    if (clearBtn) clearBtn.addEventListener("click", clearAiMode);
    var copyBtn = document.getElementById("ai-copy-en");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      if (typeof copyText === "function") copyText(data.custom_prompt_en, copyBtn);
    });
  }

  function doAiSearch(query) {
    query = (query || "").trim();
    if (!query) return;

    var cached = getCache(query);
    if (cached) {
      renderAiResult(query, cached);
      return;
    }

    var en = isEn();
    aiResult.hidden = false;
    aiResult.innerHTML = '<div class="ai-card ai-loading"><span class="ai-badge">✨ AI</span> ' + (en ? "Thinking..." : "AI 思考中…") + "</div>";
    aiResult.scrollIntoView({ behavior: "smooth", block: "start" });

    fetch("/api/ai-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.error) {
          aiResult.innerHTML = '<div class="ai-card ai-error">' + escapeHtml(data.error) + "</div>";
          return;
        }
        if (!data.matched_ids || !data.matched_ids.length) {
          aiResult.innerHTML = '<div class="ai-card"><span class="ai-badge">✨ AI</span> ' + escapeHtml(data.reason || (en ? "No matches." : "没找到相关的。")) + "</div>";
          return;
        }
        setCache(query, data);
        renderAiResult(query, data);
      })
      .catch(function () {
        aiResult.innerHTML = '<div class="ai-card ai-error">' + (en ? "AI is busy, try again later." : "AI 开小差了，稍后再试。") + "</div>";
      });
  }

  aiBtn.addEventListener("click", function () {
    var q = document.getElementById("q");
    doAiSearch(q ? q.value : "");
  });

  if (noresultAi) noresultAi.addEventListener("click", function () {
    var q = document.getElementById("q") || document.getElementById("q2");
    doAiSearch(q ? q.value : "");
  });

  var qInput = document.getElementById("q");
  if (qInput) qInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var empty = document.getElementById("noresult");
      if (empty && empty.style.display !== "none") {
        e.preventDefault();
        doAiSearch(qInput.value);
      }
    }
  });

  ["q", "q2"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", function () {
      if (!aiResult.hidden) clearAiMode();
    });
  });

  /* ===== 📷 图片上传 (v2) ===== */
  var imgBtn = document.getElementById("ai-img-btn");
  var imgInput = document.getElementById("ai-img-input");
  var imgPreview = document.getElementById("ai-img-preview");
  var pendingImage = null; // 待发送的 base64 dataURL

  // WebP 压缩（保留透明通道，避免 JPEG 黑底 bug）
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 1024;
        var w = img.width, h = img.height;
        if (Math.max(w, h) > maxSide) {
          var ratio = maxSide / Math.max(w, h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        // WebP 0.82：支持透明，体积比 JPEG 小 25%
        var dataUrl = canvas.toDataURL("image/webp", 0.82);
        cb(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handleImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast(isEn() ? "Image too large (max 5MB)" : "图片太大了（最大 5MB）");
      return;
    }
    compressImage(file, function (dataUrl) {
      pendingImage = dataUrl;
      // 显示缩略图预览
      if (imgPreview) {
        imgPreview.innerHTML = '<img src="' + dataUrl + '" alt="preview"><button class="ai-img-remove" id="ai-img-remove">✕</button>';
        imgPreview.hidden = false;
        var rmBtn = document.getElementById("ai-img-remove");
        if (rmBtn) rmBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          pendingImage = null;
          imgPreview.hidden = true;
          imgPreview.innerHTML = "";
        });
      }
      showToast(isEn() ? "Screenshot ready — hit AI Search" : "截图已就绪，点 ✨ AI 搜 开始分析");
    });
  }

  if (imgBtn && imgInput) {
    imgBtn.addEventListener("click", function () { imgInput.click(); });
    imgInput.addEventListener("change", function () {
      if (imgInput.files && imgInput.files[0]) handleImageFile(imgInput.files[0]);
      imgInput.value = ""; // 允许重复选择同一文件
    });
  }

  // Ctrl+V / Cmd+V 直接粘贴截图（90% 用户习惯）
  window.addEventListener("paste", function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        e.preventDefault();
        handleImageFile(items[i].getAsFile());
        break;
      }
    }
  });

  // 修改 doAiSearch 以支持图片
  var origDoAiSearch = doAiSearch;
  doAiSearch = function (query) {
    query = (query || "").trim();
    // 允许只传图不打字
    if (!query && !pendingImage) return;

    var cacheKey = pendingImage
      ? "img:" + pendingImage.slice(-32) + "|" + query
      : query;
    var cached = getCache(cacheKey);
    if (cached) {
      renderAiResult(query, cached);
      return;
    }

    var en = isEn();
    aiResult.hidden = false;
    aiResult.innerHTML = '<div class="ai-card ai-loading"><span class="ai-badge">✨ AI</span> ' + (en ? (pendingImage ? "Analyzing screenshot..." : "Thinking...") : (pendingImage ? "AI 看图中…" : "AI 思考中…")) + "</div>";
    aiResult.scrollIntoView({ behavior: "smooth", block: "start" });

    var payload = { query: query };
    if (pendingImage) payload.image = pendingImage;

    fetch("/api/ai-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.error) {
          aiResult.innerHTML = '<div class="ai-card ai-error">' + escapeHtml(data.error) + "</div>";
          return;
        }
        if (data.is_valid === false || !data.matched_ids || !data.matched_ids.length) {
          aiResult.innerHTML = '<div class="ai-card"><span class="ai-badge">✨ AI</span> ' + escapeHtml(data.reason || (en ? "No matches." : "没找到相关的。")) + "</div>";
          return;
        }
        setCache(cacheKey, data);
        renderAiResult(query, data);
      })
      .catch(function () {
        aiResult.innerHTML = '<div class="ai-card ai-error">' + (en ? "AI is busy, try again later." : "AI 开小差了，稍后再试。") + "</div>";
      });
  };
})();
