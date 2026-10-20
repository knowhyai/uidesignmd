/* 图标库页面（/icons/）客户端逻辑：数据全部运行时来自 Iconify 公共 API（免费、无需 key）
   约定：首屏不请求任何图标数据，搜索或选择图标集后才加载；单次最多渲染 200 格，进入视口才取 SVG。 */
(function () {
  "use strict";

  var API = "https://api.iconify.design";
  var MAX_RENDER = 200;
  var SEARCH_LIMIT = 96;

  var SETS = {
    lucide: { label: "Lucide", style: "stroke" },
    tabler: { label: "Tabler", style: "stroke" },
    ph: { label: "Phosphor", style: "stroke" },
    heroicons: { label: "Heroicons", style: "stroke" },
    "simple-icons": { label: "Simple Icons", style: "fill" },
    mdi: { label: "Material", style: "fill" }
  };

  var T = {
    placeholder: { zh: "搜索图标，如 arrow / user / heart…", en: "Search icons, e.g. arrow / user / heart…" },
    searching: { zh: "搜索中…", en: "Searching…" },
    loading: { zh: "加载中…", en: "Loading…" },
    loadFail: { zh: "加载失败，请重试", en: "Failed to load. Please retry." },
    copyFail: { zh: "复制失败", en: "Copy failed" },
    copiedSvg: { zh: "已复制 SVG 代码", en: "SVG code copied" },
    dlStart: { zh: "已开始下载 .svg 文件", en: "Download started" },
    copiedPrompt: { zh: "已复制 AI Prompt", en: "AI prompt copied" }
  };

  var state = { q: "", set: "featured", items: [], total: 0, loaded: false, reqId: 0 };
  var svgCache = {};
  var inflight = {};
  var licCache = {}; // prefix -> { title, spdx }（来自 search/collection 响应的 license 字段）
  var licName = {}; // prefix -> 图标集显示名
  var io = null;
  var lang = "zh";
  var cur = null; // 弹窗当前图标 { p, n }

  var $q = document.getElementById("icon-q");
  var chips = Array.prototype.slice.call(document.querySelectorAll("#icon-sets [data-iconset]"));
  var idleEl = document.getElementById("icons-idle");
  var grid = document.getElementById("icons-grid");
  var statusEl = document.getElementById("icons-status");
  var emptyEl = document.getElementById("icons-empty");
  var backdrop = document.getElementById("icon-modal");
  var modalTitle = document.getElementById("icon-modal-title");
  var modalMeta = document.getElementById("icon-modal-meta");
  var modalPreview = document.getElementById("icon-modal-preview");
  var modalClose = document.getElementById("icon-modal-close");

  function t(key) { return T[key][lang]; }

  /* ---------- i18n：跟随站内 knowhy-lang 机制 ---------- */
  function applyLang(l) {
    lang = l;
    document.documentElement.dataset.lang = l;
    try { localStorage.setItem("knowhy-lang", l); } catch (e) {}
    var tg = document.querySelector("[data-langtoggle]");
    if (tg) tg.textContent = l === "en" ? "中" : "EN";
    $q.placeholder = T.placeholder[l];
    renderStatus();
    if (window.__syncThemeButtons) window.__syncThemeButtons();
  }

  /* ---------- toast：复用站内 #global-toast 样式 ---------- */
  function toast(msg) {
    var el = document.getElementById("global-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "global-toast";
      el.className = "global-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._knowhyToast);
    el._knowhyToast = setTimeout(function () { el.classList.remove("show"); }, 1800);
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast(okMsg);
      } catch (e) {
        toast(t("copyFail"));
      }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- 数据请求 ---------- */
  function fetchJSON(url, ok, err) {
    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(ok, err);
  }

  function fetchSvg(p, n) {
    var key = p + ":" + n;
    if (svgCache[key]) return Promise.resolve(svgCache[key]);
    if (inflight[key]) return inflight[key];
    inflight[key] = fetch(API + "/" + p + "/" + n + ".svg?height=24")
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.text();
      })
      .then(function (svg) {
        svgCache[key] = svg;
        delete inflight[key];
        return svg;
      })
      .catch(function (e) {
        delete inflight[key];
        throw e;
      });
    return inflight[key];
  }

  /* search 响应里的 collections 元数据：顺带 harvest 图标集名称与 license */
  function harvest(d) {
    var cols = d && d.collections;
    if (!cols) return;
    Object.keys(cols).forEach(function (p) {
      var c = cols[p] || {};
      if (c.name && !licName[p]) licName[p] = c.name;
      if (c.license && typeof c.license === "object" && c.license.title) licCache[p] = c.license;
    });
  }

  /* ---------- 渲染 ---------- */
  function setLabel(p) {
    return SETS[p] ? SETS[p].label : licName[p] || p;
  }

  function statusText() {
    var n = state.items.length;
    if (!state.loaded || !n) return "";
    var s;
    if (state.q) {
      s = lang === "en"
        ? "Total " + state.total + " result(s) · showing " + n
        : "共 " + state.total + " 个结果，显示 " + n + " 个";
    } else {
      s = lang === "en"
        ? setLabel(state.set) + ": " + state.total + " icons · showing " + n
        : setLabel(state.set) + " 共 " + state.total + " 个图标，显示 " + n + " 个";
    }
    if (state.q && state.total > n) {
      s += lang === "en"
        ? " · capped at " + SEARCH_LIMIT + ", refine your keyword"
        : " · 最多显示 " + SEARCH_LIMIT + " 个，可换更精确的关键词";
    }
    return s;
  }

  function renderStatus() {
    if (!state.loaded) { statusEl.hidden = true; return; }
    statusEl.textContent = statusText();
    statusEl.hidden = false;
  }

  function loadSvgInto(p, n, holder) {
    fetchSvg(p, n).then(function (svg) {
      holder.innerHTML = svg;
    }).catch(function () {
      holder.textContent = "×";
      holder.className = "icon-ph bad";
    });
  }

  function renderGrid() {
    grid.innerHTML = "";
    if (io) io.disconnect();
    var frag = document.createDocumentFragment();
    state.items.forEach(function (it) {
      var key = it.p + ":" + it.n;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "icon-cell";
      b.setAttribute("data-icon", key);
      b.setAttribute("aria-label", key);
      var ph = document.createElement("span");
      ph.className = "icon-ph";
      var nm = document.createElement("span");
      nm.className = "icon-name";
      nm.textContent = it.n;
      b.appendChild(ph);
      b.appendChild(nm);
      frag.appendChild(b);
    });
    grid.appendChild(frag);

    function fill(cell) {
      var key = cell.getAttribute("data-icon");
      var i = key.indexOf(":");
      loadSvgInto(key.slice(0, i), key.slice(i + 1), cell.querySelector(".icon-ph"));
    }
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          fill(en.target);
        });
      }, { rootMargin: "600px 0px" });
      Array.prototype.forEach.call(grid.children, function (c) { io.observe(c); });
    } else {
      Array.prototype.forEach.call(grid.children, fill);
    }
  }

  function applyItems(items, total) {
    state.items = items.slice(0, MAX_RENDER);
    state.total = total;
    state.loaded = true;
    if (!state.items.length) {
      grid.hidden = true;
      statusEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    grid.hidden = false;
    renderGrid();
    renderStatus();
  }

  function setStatus(msg) {
    statusEl.textContent = msg;
    statusEl.hidden = false;
  }

  function showIdle() {
    state.items = [];
    state.total = 0;
    state.loaded = false;
    idleEl.hidden = false;
    grid.hidden = true;
    statusEl.hidden = true;
    emptyEl.hidden = true;
  }

  /* ---------- 加载入口：搜索走 /search，按集浏览走 /collection ---------- */
  function load() {
    var q = $q.value.trim();
    state.q = q;
    var rid = ++state.reqId;
    idleEl.hidden = true;
    emptyEl.hidden = true;
    grid.hidden = false;

    if (q) {
      var url = API + "/search?limit=" + SEARCH_LIMIT + "&query=" + encodeURIComponent(q);
      if (state.set !== "featured") url += "&prefixes=" + encodeURIComponent(state.set);
      setStatus(t("searching"));
      fetchJSON(url, function (d) {
        if (rid !== state.reqId) return;
        harvest(d);
        var icons = (d && d.icons) || [];
        var items = icons.map(function (s) {
          var i = s.indexOf(":");
          return { p: s.slice(0, i), n: s.slice(i + 1) };
        });
        applyItems(items, (d && d.total) || items.length);
      }, function () {
        if (rid !== state.reqId) return;
        state.loaded = false;
        grid.hidden = true;
        setStatus(t("loadFail"));
      });
    } else if (state.set !== "featured") {
      setStatus(t("loading"));
      fetchJSON(API + "/collection?prefix=" + encodeURIComponent(state.set), function (d) {
        if (rid !== state.reqId) return;
        if (d) {
          if (d.title && !licName[d.prefix || state.set]) licName[d.prefix || state.set] = d.title;
          if (d.license && typeof d.license === "object" && d.license.title) licCache[state.set] = d.license;
        }
        var names = [];
        var unc = (d && d.uncategorized) || [];
        for (var i = 0; i < unc.length; i++) names.push(unc[i]);
        var cats = (d && d.categories) || {};
        Object.keys(cats).forEach(function (ck) {
          var arr = cats[ck] || [];
          for (var j = 0; j < arr.length; j++) {
            if (names.indexOf(arr[j]) < 0) names.push(arr[j]);
          }
        });
        var items = names.slice(0, MAX_RENDER).map(function (nm) {
          return { p: state.set, n: nm };
        });
        applyItems(items, Math.min((d && d.total) || names.length, names.length));
      }, function () {
        if (rid !== state.reqId) return;
        state.loaded = false;
        grid.hidden = true;
        setStatus(t("loadFail"));
      });
    } else {
      /* 精选 + 无关键词：回到首屏待机态，不请求任何图标数据 */
      showIdle();
    }
  }

  function selectSet(id) {
    state.set = id;
    chips.forEach(function (b) {
      var on = b.getAttribute("data-iconset") === id;
      b.classList.toggle("on", on);
    });
    load();
  }

  /* ---------- 弹窗：预览 + 复制 SVG / 下载 / 复制 AI Prompt ---------- */
  function detectStyle(svg) {
    return svg.indexOf('fill="none"') !== -1 ? "stroke" : "fill";
  }

  function openModal(p, n) {
    cur = { p: p, n: n };
    var lic = licCache[p];
    modalTitle.textContent = n;
    modalMeta.textContent = setLabel(p)
      + (lic && lic.title ? " · " + lic.title + (lic.spdx ? " (" + lic.spdx + ")" : "") : "");
    modalPreview.innerHTML = "";
    fetchSvg(p, n).then(function (svg) {
      if (cur && cur.p === p && cur.n === n) modalPreview.innerHTML = svg;
    }).catch(function () {
      if (cur && cur.p === p && cur.n === n) modalPreview.textContent = "×";
    });
    backdrop.hidden = false;
    modalClose.focus();
  }

  function closeModal() {
    backdrop.hidden = true;
    cur = null;
  }

  grid.addEventListener("click", function (e) {
    var cell = e.target.closest(".icon-cell");
    if (!cell) return;
    var key = cell.getAttribute("data-icon");
    var i = key.indexOf(":");
    openModal(key.slice(0, i), key.slice(i + 1));
  });

  modalClose.addEventListener("click", closeModal);
  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !backdrop.hidden) closeModal();
  });

  document.getElementById("icon-act-copy").addEventListener("click", function () {
    if (!cur) return;
    var p = cur.p, n = cur.n;
    fetchSvg(p, n).then(function (svg) {
      copyText(svg, t("copiedSvg"));
    }).catch(function () { toast(t("loadFail")); });
  });

  document.getElementById("icon-act-dl").addEventListener("click", function () {
    if (!cur) return;
    var p = cur.p, n = cur.n;
    fetchSvg(p, n).then(function (svg) {
      var blob = new Blob([svg], { type: "image/svg+xml" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = p + "-" + n + ".svg";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      toast(t("dlStart"));
    }).catch(function () { toast(t("loadFail")); });
  });

  document.getElementById("icon-act-prompt").addEventListener("click", function () {
    if (!cur) return;
    var p = cur.p, n = cur.n;
    var set = SETS[p];
    var stylePreset = set ? set.style : null;
    fetchSvg(p, n).then(function (svg) {
      var style = stylePreset || detectStyle(svg);
      var prompt = 'Use the ' + setLabel(p) + ' "' + n + '" icon (24px, ' + style + ' style) in the button.';
      copyText(prompt, t("copiedPrompt"));
    }).catch(function () {
      /* SVG 拉不到时也允许复制 prompt，风格用预设或默认 stroke */
      var style = stylePreset || "stroke";
      var prompt = 'Use the ' + setLabel(p) + ' "' + n + '" icon (24px, ' + style + ' style) in the button.';
      copyText(prompt, t("copiedPrompt"));
    });
  });

  /* ---------- 事件绑定 ---------- */
  var deb;
  $q.addEventListener("input", function () {
    clearTimeout(deb);
    deb = setTimeout(load, 300);
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-iconset]"), function (b) {
    b.addEventListener("click", function () {
      selectSet(b.getAttribute("data-iconset"));
    });
  });

  document.querySelector("[data-langtoggle]").addEventListener("click", function () {
    applyLang(document.documentElement.dataset.lang === "en" ? "zh" : "en");
  });

  /* 首屏：只应用语言状态，不发任何图标请求 */
  var saved = "zh";
  try { saved = localStorage.getItem("knowhy-lang") === "en" ? "en" : "zh"; } catch (e) {}
  applyLang(saved);
})();
