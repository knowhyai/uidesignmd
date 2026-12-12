(function () {
  "use strict";
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const strings = JSON.parse(document.querySelector("#localized-messages")?.textContent ?? "{}");
  const local = (text) => strings[text] || text;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const visible = new Map();
  const observers = new Map();
  const automatic = new Map();
  const stages = [...document.querySelectorAll(".guide-demo")];

  function updateMotion(stage) {
    const inView = visible.get(stage) && !document.hidden;
    stage.classList.toggle("demo-active", Boolean(inView));
    for (const update of observers.get(stage) || []) update(Boolean(inView));
    for (const update of automatic.get(stage) || []) update(Boolean(inView && !reducedMotion.matches));
  }

  const stageObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      visible.set(target, isIntersecting);
      updateMotion(target);
    }
  });
  stages.forEach((stage) => stageObserver.observe(stage));
  document.addEventListener("visibilitychange", () => stages.forEach(updateMotion));
  reducedMotion.addEventListener("change", () => stages.forEach(updateMotion));

  function onVisibility(el, update, motion = true) {
    const stage = el.closest(".guide-demo");
    const registry = motion ? automatic : observers;
    if (!registry.has(stage)) registry.set(stage, []);
    registry.get(stage).push(update);
  }

  function onScreenInterval(el, run, delay, motion = true) {
    let timer;
    const update = (active) => {
      if (active && !timer) timer = setInterval(() => {
        if (!el.contains(document.activeElement)) run();
      }, delay);
      if (!active && timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };
    onVisibility(el, update, motion);
    return () => {
      clearInterval(timer);
      timer = undefined;
      const registry = motion ? automatic : observers;
      const callbacks = registry.get(el.closest(".guide-demo"));
      const index = callbacks.indexOf(update);
      if (index >= 0) callbacks.splice(index, 1);
    };
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");
    var scope = el.closest("[data-demo]") || el.closest(".guide-demo");
    if (!scope) return;


    if (action === "toast" || action === "toast-ok" || action === "toast-err" || action === "toast-info") {
      var t = document.createElement("div");
      var msgs = { "toast": ["Copied ✓", ""], "toast-ok": ["Saved ✓", "ok"], "toast-err": ["Submission failed. Try again.", "err"], "toast-info": ["3 unread messages", "info"] };
      var cfg = msgs[action] || msgs["toast"];
      t.className = "dm-toast" + (cfg[1] ? " " + cfg[1] : "");
      t.textContent = local(cfg[0]);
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
      el.innerHTML = '<span class="dm-spinner"></span>' + local("Submitting…");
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

if (action === "hit") {
  var stage = scope;
  var enemy = stage.querySelector(".dm-enemy");
  var isCrit = Math.random() < 0.3;
  var dmg = isCrit ? Math.floor(Math.random() * 900 + 500) : Math.floor(Math.random() * 150 + 50);
  var el = document.createElement("div");
  el.className = "dm-dmgnum" + (isCrit ? " crit" : "");
  el.textContent = (isCrit ? "Critical hit " : "") + dmg;
  el.style.left = (30 + Math.random() * 40) + "%";
  el.style.top = "20%";
  stage.style.position = "relative";
  stage.appendChild(el);
  setTimeout(function () { el.remove(); }, 850);

  if (enemy) {
    enemy.style.transform = "translateX(" + (Math.random() * 10 - 5) + "px)";
    setTimeout(function () { enemy.style.transform = ""; }, 100);
  }
}
if (action === "damage") {
  var wrap = scope.querySelector(".dm-hpwrap");
  var hp = scope.querySelector(".dm-hp");
  var ghost = scope.querySelector(".dm-hpghost");
  var cur = parseFloat(hp.style.width || "100");
  var next = Math.max(5, cur - (15 + Math.random() * 20));
  hp.style.width = next + "%";
  ghost.style.width = next + "%";
  if (next < 30) wrap.classList.add("low"); else wrap.classList.remove("low");
  if (next <= 5) setTimeout(function () { hp.style.width = "100%"; ghost.style.width = "100%"; wrap.classList.remove("low"); }, 1200);
}
if (action === "flash") {
  var t = scope.querySelector(".dm-target");
  t.classList.add("flashing");
  setTimeout(function () { t.classList.remove("flashing"); }, 120);
}
if (action === "combohit") {
  var num = scope.querySelector(".dm-combo-num");
  var c = parseInt(num.textContent) + 1;
  num.textContent = c;
  num.classList.remove("pop"); void num.offsetWidth; num.classList.add("pop");
  num.style.fontSize = Math.min(48 + c * 2, 80) + "px";
  clearTimeout(num._t);
  num._t = setTimeout(function () { num.textContent = "0"; num.style.fontSize = "48px"; }, 2000);
}
if (action === "cast") {
  var skill = scope.querySelector(".dm-skill");
  var cd = scope.querySelector(".dm-cd");
  if (skill.dataset.cooling) return;
  skill.dataset.cooling = "1";
  skill.classList.remove("ready");
  var dur = 3000, start = Date.now();
  (function tick() {
    var p = Math.min(1, (Date.now() - start) / dur);
    cd.style.setProperty("--cd", (p * 100) + "%");
    if (p < 1) requestAnimationFrame(tick);
    else { delete skill.dataset.cooling; skill.classList.add("ready"); }
  })();
}
if (action === "gainxp") {
  var fill = scope.querySelector(".dm-xpfill");
  var lv = scope.querySelector(".dm-xplv");
  var wrap = scope.querySelector(".dm-xpwrap");
  var cur = parseFloat(fill.style.width || "20");
  var next = cur + 25;
  if (next >= 100) {
    fill.style.width = "100%";
    wrap.classList.add("lvlup");
    setTimeout(function () {
      var n = parseInt(lv.textContent.replace(/\D/g, "")) + 1;
      lv.textContent = "Lv." + n;
      fill.style.width = "10%";
      wrap.classList.remove("lvlup");
    }, 700);
  } else {
    fill.style.width = next + "%";
  }
}
if (action === "bossdmg") {
  var segs = scope.querySelectorAll(".dm-bossseg");
  var bar = scope.querySelector(".dm-bosshp");
  var empty = scope.querySelectorAll(".dm-bossseg.empty").length;
  if (empty >= 3) {
    segs.forEach(function (s) { s.classList.remove("empty"); });
    bar.classList.remove("phase2", "phase3");
    return;
  }
  segs[2 - empty].classList.add("empty");
  var remaining = 3 - (empty + 1);
  bar.classList.remove("phase2", "phase3");
  if (remaining === 2) bar.classList.add("phase2");
  if (remaining === 1) bar.classList.add("phase3");

  var stage = scope;
  stage.style.animation = "none"; void stage.offsetWidth;
  stage.style.animation = "dm-shake .4s";
}
if (action === "hurt") {
  var vin = scope.querySelector(".dm-vin");
  vin.classList.add("show");
  setTimeout(function () { vin.classList.remove("show"); }, 600);
}
if (action === "pickup") {
  var zone = scope.querySelector(".dm-floatzone");
  var texts = ["+100 gold", "+50 XP", "Iron sword acquired", "Quest complete!"];
  var el = document.createElement("div");
  el.className = "dm-floattext";
  el.textContent = local(texts[Math.floor(Math.random() * texts.length)]);
  zone.appendChild(el);
  setTimeout(function () { el.remove(); }, 1050);
}
if (action === "alert-close") {
  var alertEl = el.closest(".dm-alert");
  if (alertEl) {
    alertEl.style.transition = "opacity .25s ease";
    alertEl.style.opacity = "0";
    setTimeout(function () { alertEl.remove(); }, 260);
  }
}
if (action === "pop-toggle") {
  var pop = scope.querySelector(".dm-pop");
  if (pop) pop.classList.toggle("show");
}
if (action === "pop-cancel" || action === "pop-ok") {
  var pop2 = el.closest(".dm-pop");
  if (pop2) pop2.classList.remove("show");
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
  var SUGS = ["Masonry Layout", "Bento Grid", "Toast", "Skeleton Screen", "Modal", "Tabs"];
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
    if (reducedMotion.matches) { elm.textContent = text; return; }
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
      "Traveler, the slimes outside town are gathering. Please help!",
      "Take this wooden sword. May fortune guide you."
    ];
    var idx = 0, timer;
    var textElm = root.querySelector(".dm-dlg-text");
    function play() {
      var text = local(lines[idx % lines.length]);
      idx++;
      clearInterval(timer);
      if (reducedMotion.matches) { textElm.textContent = text; return; }
      var i = 0;
      textElm.textContent = "";
      timer = setInterval(function () {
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
    if (reducedMotion.matches) { elm.textContent = to.toLocaleString(); return; }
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

  function canvasFallback(stage) {
    stage.textContent = document.documentElement.lang.startsWith('zh') ? '当前浏览器无法显示画布动画。' : 'Canvas animation unavailable in this browser.';
  }

  // particles
  document.querySelectorAll('[data-demo="particles"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    if (!ctx) return canvasFallback(stage);
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    var parts = [];
    var frame = 0;
    var started = false;
    function burst(x, y) {
      for (var k = 0; k < 28; k++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 1 + Math.random() * 3;
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 1, c: "hsl(" + Math.floor(Math.random() * 360) + ",80%,60%)" });
      }
    }
    stage.addEventListener("click", function (ev) {
      if (reducedMotion.matches) return;
      if (cv.width !== stage.clientWidth || cv.height !== stage.clientHeight) size();
      var r = cv.getBoundingClientRect();
      burst(ev.clientX - r.left, ev.clientY - r.top);
      if (!frame) frame = requestAnimationFrame(loop);
    });
    function loop() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= 0.02;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, 3, 3);
      });
      ctx.globalAlpha = 1;
      frame = parts.length ? requestAnimationFrame(loop) : 0;
    }
    onVisibility(stage, (active) => {
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      size();
      if (!started) {
        started = true;
        burst(cv.width / 2, cv.height / 2);
      }
      if (!frame && parts.length) frame = requestAnimationFrame(loop);
    });
  });

  // starfield
  document.querySelectorAll('[data-demo="starfield"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    if (!ctx) return canvasFallback(stage);
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    var frame = 0;
    var stars = [];
    for (var i = 0; i < 70; i++) {
      stars.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.4, v: 0.0004 + Math.random() * 0.0012, tw: Math.random() * Math.PI * 2 });
    }
    function paint(t) {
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
    }
    function loop(t) {
      paint(t);
      frame = requestAnimationFrame(loop);
    }
    onVisibility(stage, (active) => {
      if (active) { size(); paint(0); }
    }, false);
    onVisibility(stage, (active) => {
      if (active && !frame) frame = requestAnimationFrame(loop);
      if (!active) { cancelAnimationFrame(frame); frame = 0; }
    });
  });

  // carousel autoplay (pause on hover)
  document.querySelectorAll('[data-demo="carousel"]').forEach(function (root) {
    var timer = onScreenInterval(root, function () {
      var next = root.querySelector(".dm-next");
      if (next && !root.matches(":hover")) next.click();
    }, 3000);
    root.addEventListener("pointerdown", function () { timer(); }, { once: true });
  });

  // switch auto-flip demo
  document.querySelectorAll('[data-demo] .dm-switch input').forEach(function (inp, i) {
    onScreenInterval(inp, function () { inp.checked = !inp.checked; }, 4000 + i * 700);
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
    onScreenInterval(root, tick, 1000, false);
  });

  // confetti burst
  document.querySelectorAll('[data-demo="confetti"]').forEach(function (stage) {
    var cv = stage.querySelector("canvas");
    var ctx = cv.getContext("2d");
    if (!ctx) return canvasFallback(stage);
    function size() { cv.width = stage.clientWidth; cv.height = stage.clientHeight; }
    var parts = [];
    var frame = 0, introTimer;
    var introduced = false;
    function boom() {
      if (cv.width !== stage.clientWidth || cv.height !== stage.clientHeight) size();
      if (reducedMotion.matches) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (let i = 0; i < 28; i++) {
          ctx.fillStyle = `hsl(${i * 39 % 360}, 85%, 60%)`;
          ctx.fillRect(Math.random() * cv.width, Math.random() * cv.height, 4, 4);
        }
        return;
      }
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
      if (!frame) frame = requestAnimationFrame(loop);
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
      frame = parts.length ? requestAnimationFrame(loop) : 0;
      if (!frame) ctx.clearRect(0, 0, cv.width, cv.height);
    }
    stage.querySelector('[data-action="confetti"]').addEventListener("click", boom);
    onVisibility(stage, (active) => {
      clearTimeout(introTimer);
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      if (parts.length && !frame) frame = requestAnimationFrame(loop);
      if (!introduced) introTimer = setTimeout(() => { introduced = true; boom(); }, 900);
    });
  });

  // infinite scroll feed
  document.querySelectorAll('[data-demo="infscroll"]').forEach(function (box) {
    var feed = box.querySelector(".dm-feed");
    var loading = box.querySelector(".dm-feed-loading");
    var n = 0, max = 24;
    var titles = ["New: wireless headphones", "Limited offer: coffee voucher", "Recommended: design toolkit", "Popular: mechanical keyboard", "New: scented candle", "Featured: notebook set"];
    function add(k) {
      for (var i = 0; i < k && n < max; i++, n++) {
        var d = document.createElement("div");
        d.className = "dm-feed-item";
        d.textContent = (n + 1) + ". " + titles[n % titles.length];
        feed.appendChild(d);
      }
      if (n >= max) loading.innerHTML = "— All items shown —";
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
    onScreenInterval(box, function () {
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
    onScreenInterval(root, function () {
      var p = ((Date.now() - t0) % 4000) / 4000;
      var v = p < 0.7 ? Math.round(p / 0.7 * 92) : Math.round(92 - (p - 0.7) / 0.3 * 92);
      label.textContent = v + "%";
      if (bar) bar.style.width = v + "%";
    }, 120);
  });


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
    onScreenInterval(root, function () {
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
    onScreenInterval(root, function () {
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
    onVisibility(root, (active) => {
      if (active && !busy()) play();
      else clearTimers();
    });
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
    timer = onScreenInterval(root, function () {
      if (document.hidden || userTookOver) return;
      v = v % 5 + 1;
      paint(v);
    }, 1400);
    stars.forEach(function (s) {
      s.addEventListener("click", function () {
        userTookOver = true;
        if (timer) timer();
      }, { once: true });
    });
  });

  // stepper auto demo (stops after the user clicks)
  document.querySelectorAll('[data-demo="stepper"]').forEach(function (root) {
    var num = root.querySelector("b");
    var v = 1, dir = 1, timer = null, userTookOver = false;
    timer = onScreenInterval(root, function () {
      if (document.hidden || userTookOver || root.contains(document.activeElement)) return;
      v += dir;
      if (v >= 5) { v = 5; dir = -1; }
      if (v <= 1) { v = 1; dir = 1; }
      num.textContent = v;
    }, 1600);
    root.querySelectorAll("[data-s]").forEach(function (b) {
      b.addEventListener("click", function () {
        userTookOver = true;
        if (timer) timer();
      }, { once: true });
    });
  });

  // searchbox auto-typing demo (pauses while the user is typing)
  document.querySelectorAll('[data-demo="searchbox"]').forEach(function (root) {
    var input = root.querySelector("input");
    var word = "M";
    var timers = [];
    function type(i) {
      if (root.contains(document.activeElement)) { timers.push(setTimeout(function () { type(0); }, 3000)); return; }
      if (i <= word.length) {
        input.value = word.slice(0, i);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        timers.push(setTimeout(function () { type(i + 1); }, 450));
      } else {
        timers.push(setTimeout(function () {
          timers = [];
          if (root.contains(document.activeElement)) { type(0); return; }
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          timers.push(setTimeout(function () { type(0); }, 2200));
        }, 2400));
      }
    }
    onVisibility(root, (active) => {
      timers.forEach(clearTimeout);
      timers = [];
      if (active && !root.contains(document.activeElement)) type(0);
    });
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
      box.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
    });
  });

  document.addEventListener("click", function (e) {
    var el = e.target.closest('[data-action="replay"]');
    if (!el) return;
    var box = el.closest(".demo-box");
    if (!box) return;
    box.innerHTML = box.innerHTML;
    initNewDemos(box);
  });


  var SCRAMBLE_CHARS = "!<>-_\\/[]{}=+*^?#01";
  function runScramble(el) {
    if (reducedMotion.matches) return;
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
      t.textContent = t.classList.contains("swapped") ? local("Web font loaded (simulated)") : local("Showing system font");
      el.textContent = t.classList.contains("swapped") ? local("Reset") : local("Simulate font swap");
    }
  });

  function initNewDemos(root) {
    root = root || document;
    root.querySelectorAll('[data-demo="scramble"] .dm-scramble').forEach(function (el) {
      onVisibility(el, (active) => { if (active && !el._sctInit) { el._sctInit = true; runScramble(el); } });
    });
    root.querySelectorAll('[data-demo="magbtn"]').forEach(function (zone) {
      if (zone._magInit) return; zone._magInit = true;
      var btn = zone.querySelector(".dm-mag");
      zone.addEventListener("pointermove", function (ev) {
        if (reducedMotion.matches || !finePointer.matches || ev.pointerType === "touch") return;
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
        if (reducedMotion.matches || !finePointer.matches || ev.pointerType === "touch") return;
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
        if (reducedMotion.matches || !finePointer.matches || ev.pointerType === "touch") return;
        var r = card.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width - 0.5, py = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(500px) rotateY(" + (px * 16).toFixed(1) + "deg) rotateX(" + (-py * 16).toFixed(1) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
    root.querySelectorAll('[data-demo="spotlight"]').forEach(function (sp) {
      if (sp._spotInit) return; sp._spotInit = true;
      sp.addEventListener("pointermove", function (ev) {
        if (reducedMotion.matches || !finePointer.matches || ev.pointerType === "touch") return;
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
  initMotionBatch(document);
})();
function initMotionBatch(root = document) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const selector = '[data-demo="introloader"], [data-demo="clipreveal"], [data-demo="megamenu"]';
  const demos = [...root.querySelectorAll(selector)];
  if (root.matches?.(selector)) demos.unshift(root);

  demos.forEach(function (el) {
    if (el._moInit) return;
    el._moInit = true;

    let visible = false;
    let timer;
    let frame;
    let start;
    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    }

    if (el.dataset.demo === "introloader") {
      const counter = el.querySelector(".dm-intro-curtain b");
      function progress(value) {
        counter.textContent = Math.round(value * 100) + "%";
        el.style.setProperty("--progress", value);
      }
      function replay() {
        stop();
        if (reduced) {
          progress(1);
          el.classList.add("revealed");
          return;
        }
        el.classList.remove("playing", "revealed");
        progress(0);
        if (!visible) return;
        // Commit the reset before restarting the entrance transition.
        void el.offsetWidth;
        el.classList.add("playing");
        const began = performance.now();
        function tick(now) {
          const elapsed = now - began;
          const fraction = Math.max(0, Math.min(1, (elapsed - 300) / 1300));
          progress(1 - Math.pow(1 - fraction, 3));
          if (fraction < 1) {
            frame = requestAnimationFrame(tick);
          } else {
            el.classList.add("revealed");
            timer = setTimeout(replay, 1700);
          }
        }
        frame = requestAnimationFrame(tick);
      }
      start = el._moReplay = replay;
      if (reduced) replay();
    } else if (el.dataset.demo === "clipreveal") {
      const top = el.querySelector(".dm-clip-top");
      const base = el.querySelector(".dm-clip-base");
      const positions = [[22, 36], [78, 65], [62, 25], [35, 74]];
      let position = 0;
      function show(open) {
        el.classList.toggle("open", open);
        el.setAttribute("aria-pressed", String(open));
        top.setAttribute("aria-hidden", String(!open));
        base.setAttribute("aria-hidden", String(open));
        top.inert = !open;
        base.inert = open;
      }
      function toggle(x, y) {
        el.style.setProperty("--x", x + "%");
        el.style.setProperty("--y", y + "%");
        show(!el.classList.contains("open"));
      }
      start = function () {
        if (el.hasAttribute("data-touched")) return;
        timer = setTimeout(function () {
          toggle(...positions[position]);
          position = (position + 1) % positions.length;
          start();
        }, 2600);
      };
      function activate(x, y) {
        el.dataset.touched = "";
        stop();
        toggle(x, y);
      }
      el.addEventListener("click", function (event) {
        const rect = el.getBoundingClientRect();
        activate(event.detail ? (event.clientX - rect.left) / rect.width * 100 : 50,
          event.detail ? (event.clientY - rect.top) / rect.height * 100 : 50);
      });
      el.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) activate(50, 50);
      });
      show(reduced);
    } else {
      const buttons = [...el.querySelectorAll(".dm-mega-items button")];
      const panel = el.querySelector(".dm-mega-panel");
      const heading = panel.querySelector("strong");
      const headings = ["Product overview", "Solutions overview", "Resources overview"];
      let active = -1;
      let step = 0;
      let manual = false;
      let restoringFocus = false;
      initMotionBatch.menuCount = (initMotionBatch.menuCount || 0) + 1;
      panel.id = "dm-mega-panel-" + initMotionBatch.menuCount;

      function show(index) {
        clearTimeout(timer);
        active = index;
        const open = index >= 0;
        el.classList.toggle("open", open);
        panel.inert = !open;
        panel.setAttribute("aria-hidden", String(!open));
        buttons.forEach(function (button, i) {
          button.setAttribute("aria-expanded", String(i === index));
        });
        if (open) {
          heading.textContent = headings[index];
          el.style.setProperty("--underline", buttons[index].offsetLeft + "px");
        }
      }
      function takeControl() {
        manual = true;
        stop();
        clearTimeout(timer);
      }
      function closeSoon() {
        clearTimeout(timer);
        timer = setTimeout(function () { show(-1); }, 150);
      }
      start = function () {
        if (manual) return;
        show(step === buttons.length ? -1 : step);
        step = (step + 1) % (buttons.length + 1);
        timer = setTimeout(start, 2200);
      };
      el.addEventListener("pointerenter", function (event) {
        if (event.pointerType === "mouse") takeControl();
      });
      el.addEventListener("pointerleave", function (event) {
        if (event.pointerType === "mouse") closeSoon();
      });
      const nav = el.querySelector(".dm-mega-nav");
      [nav, panel].forEach(function (region) {
        region.addEventListener("pointerenter", function (event) {
          if (event.pointerType === "mouse") clearTimeout(timer);
        });
        region.addEventListener("pointerleave", function (event) {
          if (event.pointerType === "mouse") closeSoon();
        });
      });
      el.addEventListener("focusout", function (event) {
        if (!el.contains(event.relatedTarget)) closeSoon();
      });
      el.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || active < 0) return;
        const button = buttons[active];
        takeControl();
        show(-1);
        restoringFocus = true;
        button.focus();
        restoringFocus = false;
      });
      buttons.forEach(function (button, index) {
        button.setAttribute("aria-controls", panel.id);
        button.addEventListener("pointerenter", function (event) {
          if (event.pointerType !== "mouse") return;
          takeControl();
          show(index);
        });
        button.addEventListener("focus", function () {
          if (restoringFocus || !button.matches(":focus-visible")) return;
          takeControl();
          show(index);
        });
        button.addEventListener("click", function (event) {
          takeControl();
          if (event.pointerType !== "mouse" || event.detail === 0) show(active === index ? -1 : index);
          else show(index);
        });
      });
      if (reduced) show(0);
    }

    if (!reduced) {
      const observer = new IntersectionObserver(function ([entry]) {
        if (visible === entry.isIntersecting) return;
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      });
      observer.observe(el);
    }
  });
}

document.addEventListener("click", function (event) {
  const button = event.target.closest('[data-action="mo-replay"]');
  if (button) button.closest(".dm-intro")?._moReplay?.();
});
