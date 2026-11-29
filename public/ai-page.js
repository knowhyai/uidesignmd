/* ===== ✨ AI 设计助手独立页 ===== */
(function () {
  var msgsEl = document.getElementById("ai-messages");
  var input = document.getElementById("ai-input");
  var sendBtn = document.getElementById("ai-send");
  var imgBtn = document.getElementById("ai-img-btn");
  var imgInput = document.getElementById("ai-img-input");
  var imgPreview = document.getElementById("ai-img-preview");
  var clearBtn = document.getElementById("ai-clear-history");
  if (!msgsEl || !input) return;

  var TECHMAP = window.KNOWHY_TECHMAP || {};
  var HIST_KEY = "knowhy-ai-history";      // localStorage 对话历史
  var CACHE_KEY = "knowhy-ai-cache";       // sessionStorage 结果缓存
  var HIST_MAX = 30;                        // 最多保留 30 条消息
  var pendingImage = null;
  var conversation = loadHistory();         // [{role, content, data?}]

  function isEn() { return document.documentElement.dataset.lang === "en"; }
  function syncPlaceholder() {
    input.placeholder = isEn()
      ? "Describe a UI effect, or paste a screenshot / URL…"
      : "描述想要的界面效果，或粘贴截图 / 链接…";
  }
  syncPlaceholder();
  document.addEventListener("knowhy:langchange", syncPlaceholder);

  function showToast(msg) {
    var toast = document.getElementById("global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "global-toast";
      toast.className = "global-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.classList.remove("show"); }, 1600);
  }
  function copyPrompt(text, btn) {
    function done() {
      var en = isEn();
      if (btn) {
        var orig = btn.innerHTML;
        btn.textContent = en ? "Copied ✓" : "已复制 ✓";
        setTimeout(function () { btn.innerHTML = orig; }, 1600);
      }
      showToast(en ? "Copied to clipboard" : "已复制到剪贴板");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ---------- 历史持久化 ----------
  function loadHistory() {
    try {
      var h = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
      return Array.isArray(h) ? h.slice(-HIST_MAX) : [];
    } catch (e) { return []; }
  }
  function saveHistory() {
    try {
      // 只存文本，不存图片 base64（太大）
      var slim = conversation.slice(-HIST_MAX).map(function (m) {
        return { role: m.role, content: m.content, data: m.role === "ai" ? m.data : undefined, hasImage: m.role === "user" ? !!m.hasImage : undefined };
      });
      localStorage.setItem(HIST_KEY, JSON.stringify(slim));
    } catch (e) {}
  }
  function getCache(k) {
    try { return JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}")[k] || null; }
    catch (e) { return null; }
  }
  function setCache(k, data) {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
      c[k] = data;
      var keys = Object.keys(c);
      if (keys.length > 20) delete c[keys[0]];
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  // ---------- 渲染 ----------
  function scrollBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; }
  function hideWelcome() {
    var w = msgsEl.querySelector(".ai-welcome");
    if (w) w.remove();
  }

  function renderUserMsg(m) {
    var div = document.createElement("div");
    div.className = "ai-msg ai-msg-user";
    var html = "";
    if (m.hasImage) html += '<div style="font-size:12px;opacity:.8;margin-bottom:4px">📷 ' + (isEn() ? "[screenshot]" : "[截图]") + "</div>";
    html += escapeHtml(m.content || "");
    div.innerHTML = html;
    msgsEl.appendChild(div);
  }

  function renderAiMsg(m) {
    var en = isEn();
    var data = m.data || {};
    // 文字气泡：reason + prompt
    var div = document.createElement("div");
    div.className = "ai-msg ai-msg-ai";
    var html = '<span class="ai-reason">' + escapeHtml(data.reason || m.content || "") + "</span>";
    var prompt = en ? data.custom_prompt_en : (data.custom_prompt_zh || data.custom_prompt_en);
    if (prompt) {
      html += '<div class="ai-prompt-block"><pre>' + escapeHtml(prompt) + "</pre>"
        + '<button class="btn-copy" data-aiprompt="' + escapeHtml(prompt).replace(/"/g, "&quot;") + '">' + (en ? "Copy" : "复制") + "</button></div>";
    }
    div.innerHTML = html;
    msgsEl.appendChild(div);
    bindCopyButtons(div);

    // 通栏卡片：直接复用首页完整尺寸 demo，脱离气泡
    var ids = data.matched_ids || [];
    if (ids.length) {
      var grid = document.createElement("div");
      grid.className = "ai-tech-grid";
      var cardsHtml = "";
      ids.forEach(function (id) {
        var t = TECHMAP[id];
        if (!t) return;
        var label = en ? t.nameEn : t.name;
        var sub = en ? t.name : t.nameEn;
        cardsHtml += '<article class="card tech ai-full-card" id="ai-' + id + '">'
          + '<div class="tech-head"><h3 class="tech-title">' + escapeHtml(label) + '</h3>'
          + '<span class="tech-en">' + escapeHtml(sub) + "</span></div>"
          + '<div class="demo-box">' + (t.demoHtml || "") + "</div>"
          + '<div class="ai-tech-actions">'
          + '<button class="btn-copy" data-aiprompt="' + escapeHtml(en ? t.prompt : (t.say || t.prompt)).replace(/"/g, "&quot;") + '">' + (en ? "Copy Prompt" : "复制 Prompt") + "</button>"
          + '<a class="ai-goto" href="/#t-' + id + '">' + (en ? "View in library →" : "去技巧库查看 →") + "</a>"
          + "</div></article>";
      });
      grid.innerHTML = cardsHtml;
      msgsEl.appendChild(grid);
      if (typeof window.KNOWHY_initDemos === "function") {
        try { window.KNOWHY_initDemos(grid); } catch (e) {}
      }
      bindCopyButtons(grid);
    }
    scrollBottom();
  }

  function bindCopyButtons(root) {
    root.querySelectorAll("[data-aiprompt]").forEach(function (b) {
      b.addEventListener("click", function () {
        copyPrompt(b.getAttribute("data-aiprompt") || "", b);
      });
    });
  }

  function renderHistory() {
    hideWelcome();
    msgsEl.innerHTML = "";
    if (!conversation.length) {
      location.reload(); // 恢复欢迎界面
      return;
    }
    conversation.forEach(function (m) {
      if (m.role === "user") renderUserMsg(m);
      else if (m.role === "ai") renderAiMsg(m);
    });
    scrollBottom();
  }

  // 初始化：恢复历史
  if (conversation.length) renderHistory();

  // ---------- 图片 ----------
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 1024, w = img.width, h = img.height;
        if (Math.max(w, h) > maxSide) {
          var r = maxSide / Math.max(w, h);
          w = Math.round(w * r); h = Math.round(h * r);
        }
        var cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL("image/webp", 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
  function handleImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) { alert(isEn() ? "Image too large" : "图片太大"); return; }
    compressImage(file, function (dataUrl) {
      pendingImage = dataUrl;
      imgPreview.innerHTML = '<img src="' + dataUrl + '"> <button class="btn-copy" id="ai-img-rm" style="font-size:12px">✕</button>';
      imgPreview.hidden = false;
      document.getElementById("ai-img-rm").addEventListener("click", function () {
        pendingImage = null; imgPreview.hidden = true; imgPreview.innerHTML = "";
      });
      input.focus();
    });
  }
  if (imgBtn && imgInput) {
    imgBtn.addEventListener("click", function () { imgInput.click(); });
    imgInput.addEventListener("change", function () {
      if (imgInput.files[0]) handleImageFile(imgInput.files[0]);
      imgInput.value = "";
    });
  }
  window.addEventListener("paste", function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image/") === 0) {
        e.preventDefault();
        handleImageFile(items[i].getAsFile());
        break;
      }
    }
  });

  // ---------- 发送 ----------
  function addLoading() {
    var div = document.createElement("div");
    div.className = "ai-msg ai-msg-ai";
    div.id = "ai-loading";
    div.innerHTML = '<span class="ai-loading-dots">' + (isEn() ? "Thinking" : "思考中") + "</span>";
    msgsEl.appendChild(div);
    scrollBottom();
  }
  function removeLoading() {
    var l = document.getElementById("ai-loading");
    if (l) l.remove();
  }

  function doSend() {
    var query = (input.value || "").trim();
    if (!query && !pendingImage) return;

    hideWelcome();
    var userMsg = { role: "user", content: query, hasImage: !!pendingImage };
    conversation.push(userMsg);
    renderUserMsg(userMsg);
    input.value = "";

    // 多轮上下文：最近 3 轮问答
    var history = conversation.slice(-7, -1)
      .filter(function (m) { return m.role === "user" || m.role === "ai"; })
      .map(function (m) {
        if (m.role === "user") return { role: "user", content: m.content };
        var d = m.data || {};
        return { role: "assistant", content: (d.reason || "") + " [ids: " + (d.matched_ids || []).join(",") + "]" };
      });

    var cacheKey = pendingImage ? "img:" + pendingImage.slice(-32) + "|" + query : query;
    var cached = !pendingImage && !history.length ? getCache(cacheKey) : null;
    if (cached) {
      var aiMsg = { role: "ai", content: "", data: cached };
      conversation.push(aiMsg);
      renderAiMsg(aiMsg);
      saveHistory();
      pendingImage = null; imgPreview.hidden = true; imgPreview.innerHTML = "";
      scrollBottom();
      return;
    }

    addLoading();
    var payload = { query: query, history: history };
    if (pendingImage) payload.image = pendingImage;
    // 自动检测 URL：纯链接输入走网页解析
    var urlMatch = query.match(/https?:\/\/[^\s]+/);
    if (urlMatch && query.trim() === urlMatch[0]) {
      payload.url = urlMatch[0];
      payload.query = "";
    }

    fetch("/api/ai-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        removeLoading();
        var aiMsg;
        if (data.error) {
          aiMsg = { role: "ai", content: data.error, data: { reason: data.error, matched_ids: [] } };
        } else if (data.is_valid === false || !data.matched_ids || !data.matched_ids.length) {
          var reason = data.reason || (isEn() ? "No matches found." : "没找到相关的。");
          aiMsg = { role: "ai", content: reason, data: { reason: reason, matched_ids: [] } };
        } else {
          if (!pendingImage && !history.length) setCache(cacheKey, data);
          aiMsg = { role: "ai", content: "", data: data };
        }
        conversation.push(aiMsg);
        renderAiMsg(aiMsg);
        saveHistory();
        scrollBottom();
      })
      .catch(function () {
        removeLoading();
        var reason = isEn() ? "AI is busy, try again." : "AI 开小差了，稍后再试。";
        conversation.push({ role: "ai", content: reason, data: { reason: reason, matched_ids: [] } });
        renderAiMsg(conversation[conversation.length - 1]);
        saveHistory();
        scrollBottom();
      })
      .finally(function () {
        pendingImage = null;
        imgPreview.hidden = true; imgPreview.innerHTML = "";
      });
  }

  sendBtn.addEventListener("click", doSend);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") doSend();
  });

  // 推荐问题（用 data-query 纯文本，避免中英文拼接）
  msgsEl.addEventListener("click", function (e) {
    var s = e.target.closest(".ai-suggest");
    if (s) {
      input.value = isEn() ? (s.getAttribute("data-query-en") || "") : (s.getAttribute("data-query") || "");
      doSend();
    }
  });

  // 清空历史
  if (clearBtn) clearBtn.addEventListener("click", function () {
    if (!conversation.length) return;
    if (confirm(isEn() ? "Clear all history?" : "清空全部对话历史？")) {
      conversation = [];
      try { localStorage.removeItem(HIST_KEY); } catch (e) {}
      location.reload();
    }
  });

  // （网页解析已并入对话：输入框直接粘贴 URL 即可）
})();
