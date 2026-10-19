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
    var div = document.createElement("div");
    div.className = "ai-msg ai-msg-ai";
    var html = '<span class="ai-reason">' + escapeHtml(data.reason || m.content || "") + "</span>";
    var ids = data.matched_ids || [];
    if (ids.length) {
      html += '<div class="ai-tech-cards">';
      ids.forEach(function (id) {
        var t = TECHMAP[id];
        if (!t) return;
        var label = en ? t.nameEn : t.name;
        var sub = en ? t.name : t.nameEn;
        html += '<div class="ai-tech-card">'
          + "<h4>" + escapeHtml(label) + '<span class="en">' + escapeHtml(sub) + "</span></h4>"
          + '<div class="ai-demo">' + (t.demoHtml || "") + "</div>"
          + '<div class="ai-tech-actions">'
          + '<button class="btn-copy" data-aiprompt="' + escapeHtml(en ? t.prompt : (t.say || t.prompt)).replace(/"/g, "&quot;") + '">' + (en ? "Copy Prompt" : "复制 Prompt") + "</button>"
          + '<a class="ai-goto" href="/#t-' + id + '">' + (en ? "View in library →" : "去技巧库查看 →") + "</a>"
          + "</div></div>";
      });
      html += "</div>";
    }
    var prompt = en ? data.custom_prompt_en : (data.custom_prompt_zh || data.custom_prompt_en);
    if (prompt) {
      html += '<div class="ai-prompt-block"><pre>' + escapeHtml(prompt) + "</pre>"
        + '<button class="btn-copy" data-aiprompt="' + escapeHtml(prompt).replace(/"/g, "&quot;") + '">' + (en ? "Copy" : "复制") + "</button></div>";
    }
    div.innerHTML = html;
    msgsEl.appendChild(div);

    // 重新初始化动态注入的 demo（demos.js 的行为函数）
    if (typeof window.KNOWHY_initDemos === "function") {
      try { window.KNOWHY_initDemos(div); } catch (e) {}
    }
    // 复制按钮
    div.querySelectorAll("[data-aiprompt]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (typeof copyText === "function") copyText(b.getAttribute("data-aiprompt"), b);
        else if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-aiprompt"));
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

  // 推荐问题
  msgsEl.addEventListener("click", function (e) {
    var s = e.target.closest(".ai-suggest");
    if (s) {
      input.value = s.textContent.trim();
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

  // ---------- Tab 切换 ----------
  var tabs = document.querySelectorAll("[data-aitab]");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { x.classList.remove("on"); });
      t.classList.add("on");
      document.getElementById("ai-tab-chat").hidden = t.getAttribute("data-aitab") !== "chat";
      document.getElementById("ai-tab-url").hidden = t.getAttribute("data-aitab") !== "url";
    });
  });

  // ---------- 网页解析 ----------
  var urlInput = document.getElementById("ai-url-input");
  var urlGo = document.getElementById("ai-url-go");
  var urlResult = document.getElementById("ai-url-result");
  function doUrlAnalyze() {
    var url = (urlInput.value || "").trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    urlResult.innerHTML = '<div class="ai-msg-ai" style="max-width:100%"><span class="ai-loading-dots">'
      + (isEn() ? "Fetching and analyzing" : "抓取分析中") + "</span></div>";
    fetch("/api/ai-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "", url: url }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.error || data.is_valid === false) {
          urlResult.innerHTML = '<div class="ai-msg-ai" style="max-width:100%">' + escapeHtml(data.error || data.reason || "分析失败") + "</div>";
          return;
        }
        // 复用技巧卡片渲染
        var en = isEn();
        var html = '<div class="ai-msg-ai" style="max-width:100%"><span class="ai-reason">🌐 ' + escapeHtml(url) + "<br>" + escapeHtml(data.reason || "") + "</span>";
        var ids = data.matched_ids || [];
        if (ids.length) {
          html += '<div class="ai-tech-cards">';
          ids.forEach(function (id) {
            var t = TECHMAP[id];
            if (!t) return;
            html += '<div class="ai-tech-card"><h4>' + escapeHtml(en ? t.nameEn : t.name)
              + '<span class="en">' + escapeHtml(en ? t.name : t.nameEn) + "</span></h4>"
              + '<div class="ai-demo">' + (t.demoHtml || "") + "</div>"
              + '<div class="ai-tech-actions"><a class="ai-goto" href="/#t-' + id + '">'
              + (en ? "View in library →" : "去技巧库查看 →") + "</a></div></div>";
          });
          html += "</div>";
        }
        html += "</div>";
        urlResult.innerHTML = html;
        if (typeof window.KNOWHY_initDemos === "function") {
          try { window.KNOWHY_initDemos(urlResult); } catch (e) {}
        }
      })
      .catch(function () {
        urlResult.innerHTML = '<div class="ai-msg-ai" style="max-width:100%">' + (isEn() ? "Analysis failed." : "分析失败，请稍后再试。") + "</div>";
      });
  }
  if (urlGo) urlGo.addEventListener("click", doUrlAnalyze);
  if (urlInput) urlInput.addEventListener("keydown", function (e) { if (e.key === "Enter") doUrlAnalyze(); });
})();
