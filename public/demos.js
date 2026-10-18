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
  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "已复制 ✓";
      setTimeout(function () { btn.textContent = old; }, 1600);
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
    }
  });

  // ---------- 搜索 + 分类筛选 ----------
  var q = document.getElementById("q");
  var pills = document.querySelectorAll("[data-catfilter]");
  var cards = document.querySelectorAll("[data-tech]");
  var empty = document.getElementById("noresult");
  var activeCat = "all";
  function applyFilter() {
    var kw = (q ? q.value : "").trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var okCat = activeCat === "all" || card.getAttribute("data-cat") === activeCat;
      var okKw = !kw || (card.getAttribute("data-search") || "").toLowerCase().indexOf(kw) !== -1;
      var show = okCat && okKw;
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
  if (q) q.addEventListener("input", applyFilter);
  pills.forEach(function (p) {
    p.addEventListener("click", function () {
      pills.forEach(function (x) { x.classList.remove("on"); });
      p.classList.add("on");
      activeCat = p.getAttribute("data-catfilter");
      applyFilter();
    });
  });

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
      var box = scope.querySelector(".dm-shakebox");
      box.classList.remove("shaking");
      void box.offsetWidth;
      box.classList.add("shaking");
    }
    if (action === "hit") {
      var stage = scope;
      var s = document.createElement("span");
      var crit = Math.random() < 0.15;
      var dmg = crit ? Math.floor(200 + Math.random() * 150) : Math.floor(80 + Math.random() * 80);
      s.className = "dmg" + (crit ? " crit" : "");
      s.textContent = "-" + dmg;
      s.style.left = 30 + Math.random() * 40 + "%";
      stage.appendChild(s);
      setTimeout(function () { s.remove(); }, 1000);
    }
    if (action === "dmg" || action === "heal") {
      var bar = scope;
      var hp = parseInt(bar.getAttribute("data-hp") || "100", 10);
      hp = action === "dmg" ? Math.max(0, hp - 20) : Math.min(100, hp + 15);
      bar.setAttribute("data-hp", hp);
      bar.querySelector(".dm-hpfill").style.width = hp + "%";
      bar.querySelector(".dm-hpfill").style.background =
        hp > 50 ? "linear-gradient(90deg,#2f9e6e,#7ce3a8)" : hp > 25 ? "linear-gradient(90deg,#d9a021,#f5d67b)" : "linear-gradient(90deg,#c0392b,#f1948a)";
      setTimeout(function () { bar.querySelector(".dm-hpdelay").style.width = hp + "%"; }, 700);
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
  var SUGS = ["瀑布流 Masonry", "便当盒布局 Bento", "轻提示 Toast", "骨架屏 Skeleton", "模态弹窗 Modal", "标签页 Tabs"];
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
})();
