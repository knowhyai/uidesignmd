/* 图标库 v2：完全自托管。数据来自仓库内 public/icons-data/（scripts/fetch-icons.mjs 生成），
 * 运行时零第三方请求：进页面只取 index.json（跨集搜索索引），点集或渲染命中项时才懒加载
 * 对应的 <prefix>.json（同源静态文件）。交互与 v1 一致：300ms 防抖、单页最多 200 个、
 * IntersectionObserver 懒渲染、弹窗三操作（复制 SVG / 下载 / 复制 AI Prompt）、toast。 */
(function () {
  "use strict";

  var DATA_BASE = "/icons-data/";
  var MAX_RENDER = 200;

  var SETS = {
    lucide: { label: "Lucide", style: "stroke" },
    tabler: { label: "Tabler", style: "stroke" },
    ph: { label: "Phosphor", style: "stroke" },
    heroicons: { label: "Heroicons", style: "stroke" },
    "simple-icons": { label: "Simple Icons", style: "fill" },
    mdi: { label: "Material (MDI)", style: "fill" }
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
  var indexData = null; // { sets, names }
  var indexPromise = null;
  var setCache = {}; // prefix -> icons map
  var setInflight = {}; // prefix -> Promise
  var licCache = {}; // prefix -> { title, spdx }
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
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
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

  /* ---------- 本地数据层：index.json + <prefix>.json（全部同源静态文件） ---------- */
  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }

  function ensureIndex() {
    if (indexData) return Promise.resolve(indexData);
    if (!indexPromise) {
      indexPromise = fetchJSON(DATA_BASE + "index.json").then(function (d) {
        indexData = d;
        (d.sets || []).forEach(function (s) {
          if (s.license && s.license.title) licCache[s.prefix] = s.license;
        });
        renderSetCounts();
        return d;
      });
    }
    return indexPromise;
  }

  function ensureSet(p) {
    if (setCache[p]) return Promise.resolve(setCache[p]);
    if (!setInflight[p]) {
      setInflight[p] = fetchJSON(DATA_BASE + p + ".json")
        .then(function (d) {
          setCache[p] = d.icons;
          if (d.license) licCache[p] = d.license;
          delete setInflight[p];
          return d.icons;
        })
        .catch(function (e) {
          delete setInflight[p];
          throw e;
        });
    }
    return setInflight[p];
  }

  function setDefaultWH(p) {
    /* 各集缺省画布，与 @iconify-json 数据一致（Phosphor 是 256） */
    return p === "ph" ? 256 : 24;
  }

  function svgOf(p, n) {
    var icons = setCache[p];
    var it = icons && icons[n];
    if (!it) return null;
    var w = it.width || setDefaultWH(p);
    var h = it.height || setDefaultWH(p);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' + it.body + "</svg>";
  }

  function fetchSvg(p, n) {
    return ensureSet(p).then(function () {
      var svg = svgOf(p, n);
      if (!svg) throw new Error("missing " + p + ":" + n);
      return svg;
    });
  }

  /* ---------- 渲染 ---------- */
  function licName(p) {
    var s = indexData && indexData.sets ? indexData.sets.find(function (x) { return x.prefix === p; }) : null;
    return s ? s.name : p;
  }

  function setLabel(p) {
    return SETS[p] ? SETS[p].label : licName(p);
  }

  /** 待机态卡片上的真实计数（来自 index.json） */
  function renderSetCounts() {
    (indexData.sets || []).forEach(function (s) {
      var el = document.querySelector('[data-setcount="' + s.prefix + '"]');
      if (el) {
        el.textContent = s.count.toLocaleString ? s.count.toLocaleString() : String(s.count);
        el.hidden = false;
      }
    });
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
        ? " · capped at " + MAX_RENDER + ", refine your keyword"
        : " · 最多显示 " + MAX_RENDER + " 个，可换更精确的关键词";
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

  /* ---------- 加载入口：名字匹配在 index.json 上做，渲染时才懒加载对应 <prefix>.json ---------- */
  function searchIndex(q, onlySet) {
    var re = null;
    try { re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); } catch (e) { re = null; }
    var lower = q.toLowerCase();
    function hit(name) {
      if (re) return re.test(name);
      return name.toLowerCase().indexOf(lower) !== -1;
    }
    var prefixes = onlySet ? [onlySet] : Object.keys(indexData.names);
    var items = [];
    var total = 0;
    for (var pi = 0; pi < prefixes.length; pi++) {
      var p = prefixes[pi];
      var names = indexData.names[p] || [];
      for (var ni = 0; ni < names.length; ni++) {
        if (hit(names[ni])) {
          total++;
          if (items.length < MAX_RENDER) items.push({ p: p, n: names[ni] });
        }
      }
    }
    return { items: items, total: total };
  }

  function load() {
    var q = $q.value.trim();
    state.q = q;
    var rid = ++state.reqId;
    idleEl.hidden = true;
    emptyEl.hidden = true;
    grid.hidden = false;

    ensureIndex().then(function () {
      if (rid !== state.reqId) return;
      if (q) {
        setStatus(t("searching"));
        var found = searchIndex(q, state.set !== "featured" ? state.set : null);
        applyItems(found.items, found.total);
      } else if (state.set !== "featured") {
        var names = (indexData.names[state.set] || []).slice(0, MAX_RENDER);
        var meta = indexData.sets.find(function (x) { return x.prefix === state.set; }) || {};
        var items = names.map(function (nm) { return { p: state.set, n: nm }; });
        applyItems(items, Math.min(meta.count || names.length, MAX_RENDER));
      } else {
        /* 精选 + 无关键词：回到首屏待机态 */
        showIdle();
      }
    }, function () {
      if (rid !== state.reqId) return;
      state.loaded = false;
      grid.hidden = true;
      setStatus(t("loadFail"));
    });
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
    function buildPrompt(style) {
      return "Use the " + setLabel(p) + ' "' + n + '" icon (24px, ' + style + " style) in the button.";
    }
    fetchSvg(p, n).then(function (svg) {
      copyText(buildPrompt(stylePreset || detectStyle(svg)), t("copiedPrompt"));
    }).catch(function () {
      copyText(buildPrompt(stylePreset || "stroke"), t("copiedPrompt"));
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

  var langBtn = document.querySelector("[data-langtoggle]");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(document.documentElement.dataset.lang === "en" ? "zh" : "en");
    });
  }
  /* 响应共享语言控件（src/shared/LangSwitch.astro）派发的事件 */
  document.addEventListener("knowhy:langchange", function (e) {
    applyLang(e.detail === "en" ? "en" : "zh");
  });

  /* 首屏：只加载同源 index.json（跨集搜索索引用），不点不搜就停在待机态 */
  var saved = "zh";
  try { saved = localStorage.getItem("knowhy-lang") === "en" ? "en" : "zh"; } catch (e) {}
  applyLang(saved);
  ensureIndex().catch(function () {});
})();
