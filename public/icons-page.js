// Self-hosted icon search and viewport-lazy SVG rendering.
(function () {
  "use strict";

  var DATA_BASE = "/icons-data/";
  var PAGE_SIZE = 120;

  var SETS = {
    lucide: { label: "Lucide" },
    tabler: { label: "Tabler" },
    ph: { label: "Phosphor" },
    heroicons: { label: "Heroicons" },
    "simple-icons": { label: "Simple Icons" },
    mdi: { label: "Material (MDI)" }
  };

  var T = {
    searching: { zh: "搜索中…", en: "Searching…" },
    loading: { zh: "加载中…", en: "Loading…" },
    loadFail: { zh: "加载失败，请重试", en: "Failed to load. Please retry." }
  };

  var state = { q: "", set: "featured", items: [], total: 0, loaded: false, reqId: 0 };
  var indexData = null; // { sets, names }
  var indexPromise = null;
  var setCache = {}; // prefix -> icons map
  var setInflight = {}; // prefix -> Promise
  var licCache = {}; // prefix -> { title, spdx }
  var io = null;
  var lang = document.documentElement.lang === "zh-CN" ? "zh" : "en";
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
  var more = document.getElementById("icons-more");
  var modalClose = document.getElementById("icon-modal-close");

  function t(key) { return T[key][lang]; }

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
        return d;
      }).catch(function (error) {
        indexPromise = null;
        throw error;
      });
    }
    return indexPromise;
  }

  function ensureSet(p) {
    if (setCache[p]) return Promise.resolve(setCache[p]);
    if (!setInflight[p]) {
      setInflight[p] = fetchJSON(DATA_BASE + p + ".json")
        .then(function (d) {
          setCache[p] = d;
          if (d.license) licCache[p] = d.license;
          delete setInflight[p];
          return d;
        })
        .catch(function (e) {
          delete setInflight[p];
          throw e;
        });
    }
    return setInflight[p];
  }

  function svgOf(p, n) {
    var set = setCache[p];
    var icon = set?.icons[n];
    if (!icon) return null;
    var w = icon.width || set.defaultWidth;
    var h = icon.height || set.defaultHeight;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' + icon.body + "</svg>";
  }

  // Isolate clip paths and other SVG definitions when multiple specimens share one page.
  var renderId = 0;
  function displaySvg(holder, svg) {
    const prefix = "icon-" + ++renderId + "-";
    holder.innerHTML = svg.replace(/\bid="([^"]+)"/g, (_, id) => 'id="' + prefix + id + '"')
      .replace(/url\(#([^)]+)\)/g, (_, id) => "url(#" + prefix + id + ")")
      .replace(/\bhref="#([^"]+)"/g, (_, id) => 'href="#' + prefix + id + '"');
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

  function statusText() {
    var n = grid.children.length;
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
    return s;
  }

  function renderStatus() {
    if (!state.loaded) { statusEl.hidden = true; return; }
    statusEl.textContent = statusText();
    statusEl.hidden = false;
  }

  function loadSvgInto(p, n, holder) {
    fetchSvg(p, n).then(function (svg) {
      displaySvg(holder, svg);
    }).catch(function () {
      holder.textContent = "×";
      holder.className = "icon-ph bad";
    });
  }

  function renderGrid(offset) {
    if (!offset) {
      grid.replaceChildren();
      if (io) io.disconnect();
    }
    var frag = document.createDocumentFragment();
    state.items.slice(offset, offset + PAGE_SIZE).forEach(function (it) {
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
      if (!offset || !io) io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          fill(en.target);
        });
      }, { rootMargin: "600px 0px" });
      Array.from(grid.children).slice(offset).forEach(function (c) { io.observe(c); });
    } else {
      Array.from(grid.children).slice(offset).forEach(fill);
    }
    more.hidden = grid.children.length >= state.items.length;
    renderStatus();
  }

  function applyItems(items, total) {
    state.items = items;
    state.total = total;
    state.loaded = true;
    if (!state.items.length) {
      grid.hidden = true;
      more.hidden = true;
      statusEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    grid.hidden = false;
    renderGrid(0);
  }

  function setStatus(msg) {
    statusEl.textContent = msg;
    statusEl.hidden = false;
  }

  function showIdle() {
    io?.disconnect();
    grid.replaceChildren();
    state.items = [];
    state.total = 0;
    state.loaded = false;
    idleEl.hidden = false;
    more.hidden = true;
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
          items.push({ p: p, n: names[ni] });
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
    grid.hidden = true;
    more.hidden = true;
    setStatus(t("loading"));

    ensureIndex().then(function () {
      if (rid !== state.reqId) return;
      if (q) {
        setStatus(t("searching"));
        var found = searchIndex(q, state.set !== "featured" ? state.set : null);
        applyItems(found.items, found.total);
      } else if (state.set !== "featured") {
        var names = indexData.names[state.set] || [];
        var meta = indexData.sets.find(function (x) { return x.prefix === state.set; }) || {};
        var items = names.map(function (nm) { return { p: state.set, n: nm }; });
        applyItems(items, meta.count || names.length);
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
      b.setAttribute("aria-pressed", String(on));
    });
    load();
  }

  /* ---------- 弹窗：预览 + 复制 SVG / 下载 / 复制 AI Prompt ---------- */
  function detectStyle(svg) {
    return /\bstroke=(?:"currentColor"|"#[\da-f]+")/i.test(svg) ? "stroke" : "fill";
  }

  var svgSource = document.getElementById("icon-svg-source");
  var promptSource = document.getElementById("icon-prompt-source");
  var download = document.getElementById("icon-act-dl");
  var copySvg = backdrop.querySelector('[data-copy-id="icon-svg-source"]');
  var copyPrompt = backdrop.querySelector('[data-copy-id="icon-prompt-source"]');

  function openModal(p, n) {
    cur = { p, n };
    var current = cur;
    var lic = licCache[p];
    modalTitle.textContent = n;
    modalMeta.textContent = setLabel(p) + (lic ? " · " + lic.spdx : "");
    modalPreview.textContent = t("loading");
    svgSource.textContent = "";
    promptSource.textContent = "";
    copySvg.disabled = copyPrompt.disabled = download.disabled = true;
    backdrop.showModal();
    fetchSvg(p, n).then(function (svg) {
      if (cur !== current) return;
      displaySvg(modalPreview, svg);
      svgSource.textContent = svg;
      var style = detectStyle(svg);
      promptSource.textContent = lang === "zh"
        ? "在按钮中使用 " + setLabel(p) + " 的 " + n + " 图标（24px，" + (style === "stroke" ? "描边" : "填充") + "样式）。"
        : 'Use the ' + setLabel(p) + ' "' + n + '" icon (24px, ' + style + ' style) in the button.';
      copySvg.disabled = copyPrompt.disabled = download.disabled = false;
    }).catch(function () {
      if (cur === current) modalPreview.textContent = t("loadFail");
    });
  }

  grid.addEventListener("click", function (event) {
    const cell = event.target.closest(".icon-cell");
    if (cell) openModal(...cell.dataset.icon.split(":"));
  });

  modalClose.addEventListener("click", () => backdrop.close());
  backdrop.addEventListener("close", () => { cur = null; });
  backdrop.addEventListener("click", (event) => {
    if (event.target !== backdrop) return;
    const { left, right, top, bottom } = backdrop.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) backdrop.close();
  });

  download.addEventListener("click", () => {
    if (!cur || !svgSource.textContent) return;
    const url = URL.createObjectURL(new Blob([svgSource.textContent], { type: "image/svg+xml" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: cur.p + "-" + cur.n + ".svg" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  more.addEventListener("click", () => {
    const offset = grid.children.length;
    renderGrid(offset);
    grid.children[offset]?.focus();
  });

  var debounce;
  $q.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(load, 90);
  });
  document.querySelectorAll("[data-iconset]").forEach((button) => {
    button.addEventListener("click", () => selectSet(button.dataset.iconset));
  });
  const query = new URLSearchParams(location.search).get("q");
  if (query) {
    $q.value = query;
    load();
  }
})();
