#!/usr/bin/env node
/**
 * R4 端到端实测（Playwright）：1440×900 桌面端 + 390×844 移动端
 *
 * 覆盖验收路径：勾选 3 条技巧 → 打开规范打包面板切换格式 / 技术栈 → 复制（含剪贴板兜底）与下载 .md
 * → 分享链接在新环境还原（含非法 / 重复 ID 去重）→ 预设 Starter Pack 一键载入（面板内 + 首页静态区 + 深链）
 * → ⌘K 无回归 → 上限 20 保护 → 跨标签同步 → 二次确认清空 → 详情页接入 → 双语切换 → 无 JS 降级
 * → 全站 162 页横向溢出 / console error / 触控区（≥40px）巡检。
 *
 * 用法见 README「测试」一节。Playwright 有意不作为项目依赖。
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/** 未设置 E2E_BASE_URL 时，脚本自带静态服务器直接托管 dist（随机端口，跑完即关） */
const CONFIGURED_BASE = process.env.E2E_BASE_URL ? process.env.E2E_BASE_URL.replace(/\/+$/, "") : "";
let BASE = CONFIGURED_BASE;
const OUT = process.env.E2E_OUT_DIR || path.join(ROOT, ".e2e-r4");
const CHROME_EXE = process.env.CHROME_EXE || "";
/** 超时倍率：高负载机器上可用 E2E_TIMEOUT_SCALE=3 放宽全部等待 */
const SCALE = Number(process.env.E2E_TIMEOUT_SCALE) > 0 ? Number(process.env.E2E_TIMEOUT_SCALE) : 1;
const ACTION_TIMEOUT = Math.round(30000 * SCALE);
const VIEWPORTS = [
  { label: "desktop-1440x900", viewport: { width: 1440, height: 900 }, isMobile: false },
  { label: "mobile-390x844", viewport: { width: 390, height: 844 }, isMobile: true },
];

async function loadPlaywright() {
  const candidates = [process.env.PLAYWRIGHT_MODULE, ""].filter(Boolean);
  for (const dir of candidates) {
    try {
      const req = dir ? createRequire(path.join(path.resolve(dir), "noop.js")) : createRequire(import.meta.url);
      return req("playwright");
    } catch {
      /* 尝试下一个候选 */
    }
  }
  try {
    return await import("playwright");
  } catch {
    /* 落到错误提示 */
  }
  throw new Error(
    "未找到 Playwright。它有意不作为项目依赖：请在仓库外安装（npm i -g playwright && npx playwright install chromium），" +
      "或通过 PLAYWRIGHT_MODULE=/path/to/node_modules 指定已安装目录。",
  );
}

// ---------- 结果收集 ----------
const results = [];
const check = (vp, step, ok, detail = "") => {
  results.push({ vp, step, ok: Boolean(ok), detail: String(detail ?? "") });
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${step}${!ok && detail ? `  →  ${detail}` : ""}`);
};
const delay = (ms) => new Promise((r) => setTimeout(r, Math.round(ms * SCALE)));

/** 统一放宽页面级超时（高负载机器上页面脚本执行会显著变慢），并装好轻提示记录器 */
async function newPage(ctx) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(ACTION_TIMEOUT);
  page.setDefaultNavigationTimeout(ACTION_TIMEOUT);
  // 轻提示只显示 2 秒：在页面初始化时就持续记录其文案，断言不再依赖瞬时时机
  await page.addInitScript(() => {
    window.__toasts = [];
    let last = "";
    const scan = () => {
      const el = document.getElementById("global-toast");
      if (!el || !el.classList.contains("show")) {
        last = "";
        return;
      }
      const text = el.textContent || "";
      if (text !== last) {
        last = text;
        window.__toasts.push(text);
      }
    };
    const start = () => {
      new MutationObserver(scan).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
      scan();
    };
    if (document.documentElement) start();
    else document.addEventListener("readystatechange", () => document.documentElement && start(), { once: true });
  });
  return page;
}
/** 等待某条轻提示出现过（文案包含 fragment） */
const waitToast = (page, fragment) =>
  page.waitForFunction((f) => (window.__toasts || []).some((t) => t.includes(f)), fragment, { timeout: ACTION_TIMEOUT });
const lastToast = (page) => page.evaluate(() => (window.__toasts || []).at(-1) ?? "");

/** 订阅 console / pageerror，返回读取函数（带 clear()，便于同一页面复用时按轮次清空） */
function track(page) {
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${String(e.message).slice(0, 200)}`));
  const read = () => errors;
  read.clear = () => {
    errors.length = 0;
  };
  return read;
}

const PROBE_OVERFLOW = () =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth;

/** 导航：静态站点以 DOMContentLoaded 为准（模块脚本在其之前执行）；预览服务器偶发卡顿时重试一次 */
async function goto(page, url) {
  for (let attempt = 1; ; attempt++) {
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: ACTION_TIMEOUT });
      return;
    } catch (err) {
      if (attempt >= 2) throw err;
      console.log(`  (重试) 导航 ${url} 超时：${String(err.message).split("\n")[0]}`);
    }
  }
}

// 全页触控区探针：站点控件（排除 demo 盒内迷你演示件、隐藏元素与未展开的 details 内容）宽高均需 ≥40px
const PROBE_TOUCH = () => {
  const sel = "a[href], button, input, select, textarea, summary, [role=button], [tabindex]:not([tabindex='-1'])";
  const small = [];
  for (const el of document.querySelectorAll(sel)) {
    if (el.closest(".demo-box") || el.closest("[hidden]") || el.closest("dialog:not([open])") || el.closest("details:not([open]) > :not(summary)")) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.pointerEvents === "none") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.width >= 40 && r.height >= 40) continue;
    small.push(
      `${Math.round(r.width)}x${Math.round(r.height)} <${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).join(".") : ""}> "${(el.textContent || "").trim().slice(0, 16)}"`,
    );
  }
  return { sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth, small };
};

function newContextOpts(v) {
  return {
    viewport: v.viewport,
    isMobile: v.isMobile,
    hasTouch: v.isMobile,
    deviceScaleFactor: v.isMobile ? 2 : 1,
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
  };
}

// ---------- 主流程（每个视口各跑一遍） ----------
async function runFlow(browser, v) {
  const label = v.label;
  console.log(`\n▶ ${label}`);
  const shot = async (page, name) => {
    await page.screenshot({ path: path.join(OUT, `${name}-${label}.png`) });
  };
  const ctx = await browser.newContext(newContextOpts(v));
  const page = await newPage(ctx);
  const errors = track(page);
  const overflow = () => page.evaluate(PROBE_OVERFLOW);
  const count = () => page.locator("[data-spec-count]").first().textContent();
  const previewText = () => page.locator("[data-spec-preview]").textContent();
  const clip = () => page.evaluate(() => navigator.clipboard.readText());
  const openPanel = async () => {
    await page.locator("[data-spec-open]").click();
    await page.waitForSelector("dialog[data-spec-dialog][open]");
    await page.waitForFunction(
      () => document.querySelectorAll(".spec-item").length > 0 && !(document.querySelector("[data-spec-status]")?.textContent || "").length,
      null,
      { timeout: 8000 },
    );
  };
  const add = async (id) => {
    await page.locator(`#t-${id} [data-spec-add]`).scrollIntoViewIfNeeded();
    await page.locator(`#t-${id} [data-spec-add]`).click();
  };

  // 1. 首页加载
  await goto(page, `${BASE}/`);
  await page.waitForSelector("html.has-spec", { timeout: ACTION_TIMEOUT });
  check(label, "首页加载：规范 UI 脚本就绪", true);
  check(label, "首页加载：0 console / page error", errors().length === 0, errors().join(" | "));
  check(label, "首页 0 横向溢出", (await overflow()) <= 0, `scrollWidth-clientWidth=${await overflow()}`);
  check(label, "首页 156 个「加入规范」按钮可见", (await page.locator("[data-spec-add]:visible").count()) === 156);
  check(label, "首页静态 Starter Packs 区含 4 套预设", (await page.locator("#starter-packs [data-pack]").count()) === 4);
  const packsOpen = await page.locator("#starter-packs").evaluate((e) => e.open);
  check(label, `Starter Packs 区${v.isMobile ? "移动端默认折叠" : "桌面端默认展开"}`, packsOpen === !v.isMobile);
  await shot(page, "01-home");

  // 2. 勾选 3 条技巧
  for (const id of ["masonry", "toast", "statcard"]) await add(id);
  check(label, "勾选 3 条：底部工具条显示 3", (await count()) === "3", await count());
  check(label, "勾选 3 条：工具条可见", await page.locator("[data-spec-bar]").isVisible());
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("knowhy-spec") || "[]"));
  check(label, "勾选 3 条：localStorage 持久化且顺序正确", JSON.stringify(stored) === JSON.stringify(["masonry", "toast", "statcard"]), JSON.stringify(stored));
  check(
    label,
    "勾选 3 条：按钮 aria-pressed=true、卡片高亮",
    (await page.locator("#t-masonry [data-spec-add]").getAttribute("aria-pressed")) === "true" &&
      (await page.locator("#t-masonry").evaluate((e) => e.classList.contains("in-spec"))),
  );
  check(
    label,
    "勾选 3 条：按钮文案切换为「✓ 已加入」",
    (await page.locator("#t-toast .spec-on").isVisible()) && !(await page.locator("#t-toast .spec-off").isVisible()),
  );
  // 再点一次可移除、移除后可重新加入（用第 4 条验证，不改变前 3 条的顺序）
  await add("bento");
  check(label, "可继续加入第 4 条", (await count()) === "4");
  await add("bento");
  check(label, "再次点击同一条可移除（→ 3）", (await count()) === "3");
  await add("bento");
  await add("bento");
  check(label, "移除后可重新加入再移除，3 条顺序不变", (await count()) === "3");
  await shot(page, "02-three-added");

  // 3. 打开规范打包面板
  await openPanel();
  check(label, "打开面板：<dialog> 打开且技巧数据懒加载完成", await page.locator("dialog[data-spec-dialog]").evaluate((d) => d.open));
  check(
    label,
    "打开面板：已选列表 3 项 + Starter Packs 4 张卡",
    (await page.locator(".spec-item").count()) === 3 && (await page.locator(".spec-pack").count()) === 4,
  );
  const names = await page.locator(".spec-item-name").allTextContents();
  check(label, "打开面板：列表名称正确（瀑布流 / 轻提示 / 数据卡片）", JSON.stringify(names) === JSON.stringify(["瀑布流", "轻提示", "数据卡片"]), names.join(","));
  let preview = await previewText();
  check(
    label,
    "面板预览：默认 DESIGN_SPEC.md，含 3 条技巧与逐字 Prompt",
    preview.startsWith("# 我的项目 · UI 设计规范") && preview.includes("3 条技巧") && ["masonry", "toast", "statcard"].every((id) => preview.includes(`#${id}`)),
  );
  check(label, "面板预览：含 DO / 分类守则 / 验收清单", preview.includes("- DO（逐字来自标准版 Prompt）：") && preview.includes("## 2. 分类守则") && preview.includes("## 4. 验收清单"));
  check(label, "面板打开时 0 横向溢出", (await overflow()) <= 0);
  await shot(page, "03-panel-design-spec");

  // 4. 切换格式 / 技术栈
  const pick = (sel) => page.locator(sel).check();
  await pick('input[data-spec-format][value="claude"]');
  preview = await previewText();
  check(
    label,
    "切换格式 → CLAUDE.md：预览开头与文件名同步",
    preview.startsWith("# CLAUDE.md — 我的项目") && (await page.locator("[data-spec-filename]").textContent()) === "CLAUDE.md" && preview.includes("- 必须 核心规则："),
  );
  await pick('input[data-spec-format][value="cursor"]');
  preview = await previewText();
  check(
    label,
    "切换格式 → .cursorrules：预览开头、文件名与纯文本规则行同步",
    preview.startsWith("你是资深前端工程师") &&
      (await page.locator("[data-spec-filename]").textContent()) === ".cursorrules" &&
      preview.includes(`- 详情与实时演示：https://design.knowhy.net/techniques/masonry/`) &&
      !preview.includes("\n> "),
  );
  await shot(page, "04-panel-cursorrules");
  await pick('input[data-spec-stack][value="react"]');
  preview = await previewText();
  check(label, "切换技术栈 → React：预览含 React 技术栈提示", preview.includes("每条技巧落成一个可复用组件"));
  await pick('input[data-spec-format][value="design-spec"]');
  preview = await previewText();

  // 5. 复制（Clipboard API + 兜底）
  await page.locator("[data-spec-copy]").click();
  await waitToast(page, "已复制到剪贴板");
  let clipText = await clip();
  check(label, "一键复制全文：剪贴板内容 === 预览全文", clipText === preview, `clip ${clipText.length} vs preview ${preview.length}`);
  check(label, "复制反馈：按钮显示「已复制 ✓」", await page.locator("[data-spec-copy] .spec-act-ok").isVisible());
  await delay(1700);
  await page.evaluate(() => {
    window.__origWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = () => Promise.reject(new Error("NotAllowedError: simulated"));
  });
  await page.locator("[data-spec-copy]").click();
  await delay(250);
  clipText = await clip();
  check(label, "剪贴板兜底：Clipboard API 被拒绝时仍复制成功（execCommand）", clipText === preview);
  await page.evaluate(() => {
    navigator.clipboard.writeText = window.__origWrite;
  });
  await delay(1700);

  // 6. 下载 .md（三种文件名；自动化环境下走 <a download>，Chromium 会把点开头的 .cursorrules 改写为 cursorrules.md，
  //    真实 Chrome 用户走 showSaveFilePicker 可原样保留 .cursorrules，并带有重命名提示）
  for (const [fmt, file] of [["design-spec", "DESIGN_SPEC.md"], ["claude", "CLAUDE.md"], ["cursor", ".cursorrules"]]) {
    await pick(`input[data-spec-format][value="${fmt}"]`);
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator("[data-spec-download]").click()]);
    const tmp = await download.path();
    const content = tmp ? fs.readFileSync(tmp, "utf8") : "";
    const pv = await previewText();
    const got = download.suggestedFilename();
    const nameOk = file === ".cursorrules" ? got === ".cursorrules" || /^\.?cursorrules(\.md)?$/.test(got) : got === file;
    check(label, `下载 ${file}：文件名符合约定（实际 ${got}）且内容与预览一致`, nameOk && content === pv, `文件名 ${got}`);
    await delay(1700);
  }
  await pick('input[data-spec-format][value="design-spec"]');

  // 7. 分享链接：复制 → 新环境还原
  await page.locator("[data-spec-share]").click();
  await delay(150);
  clipText = await clip();
  const expectUrl = `${BASE}/?spec=masonry,toast,statcard&format=design-spec&stack=react`;
  check(label, "复制分享链接：/?spec=id1,id2,id3（含导出设置）", clipText === expectUrl, clipText);
  await page.locator("[data-spec-close]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[data-spec-dialog]").open);

  const ctx2 = await browser.newContext(newContextOpts(v));
  const page2 = await newPage(ctx2);
  const errors2 = track(page2);
  await goto(page2, clipText);
  await page2.waitForFunction(() => document.querySelector("[data-spec-count]")?.textContent === "3", null, { timeout: ACTION_TIMEOUT });
  check(label, "分享链接还原：全新浏览器环境载入 3 条", true);
  check(label, "分享链接还原：地址栏参数一次性导入后清理", !page2.url().includes("spec=") && !page2.url().includes("format="), page2.url());
  const stored2 = await page2.evaluate(() => JSON.parse(localStorage.getItem("knowhy-spec") || "[]"));
  check(label, "分享链接还原：顺序与来源一致", JSON.stringify(stored2) === JSON.stringify(["masonry", "toast", "statcard"]), JSON.stringify(stored2));
  await page2.locator("[data-spec-open]").click();
  await page2.waitForSelector("dialog[data-spec-dialog][open]");
  await page2.waitForFunction(() => document.querySelectorAll(".spec-item").length === 3, null, { timeout: ACTION_TIMEOUT });
  check(
    label,
    "分享链接还原：导出格式 / 技术栈随链接还原",
    (await page2.locator('input[data-spec-format][value="design-spec"]').isChecked()) && (await page2.locator('input[data-spec-stack][value="react"]').isChecked()),
  );
  const names2 = await page2.locator(".spec-item-name").allTextContents();
  check(label, "分享链接还原：面板列表名称一致", JSON.stringify(names2) === JSON.stringify(["瀑布流", "轻提示", "数据卡片"]), names2.join(","));
  await page2.locator("[data-spec-close]").click();
  await delay(150);
  await shot(page2, "05-share-restored");
  check(label, "分享链接还原：0 console / page error", errors2().length === 0, errors2().join(" | "));
  await page2.evaluate(() => localStorage.removeItem("knowhy-spec"));
  await goto(page2, `${BASE}/?spec=masonry,nope,masonry,toast,ghost`);
  await page2.waitForFunction(() => document.querySelector("[data-spec-count]")?.textContent === "2", null, { timeout: ACTION_TIMEOUT });
  check(label, "分享链接：重复与不存在的 ID 被丢弃（去重 + 校验）", (await page2.locator("[data-spec-count]").first().textContent()) === "2");
  await page2.evaluate(() => localStorage.removeItem("knowhy-spec"));
  await goto(page2, `${BASE}/?pack=indie-landing`);
  await page2.waitForFunction(() => document.querySelector("[data-spec-count]")?.textContent === "9", null, { timeout: ACTION_TIMEOUT });
  check(label, "Starter Pack 深链 /?pack=indie-landing：一键载入 9 条", !page2.url().includes("pack="), page2.url());
  await ctx2.close();

  // 8. Starter Pack 一键载入（面板内 + 首页静态区）
  //    SaaS 包 9 条，其中 statcard / toast 已在包内 → 3 + 9 − 2 = 10；暗黑包 8 条与现有不重叠 → 18
  await openPanel();
  await page.locator('.spec-packs [data-spec-pack="saas-dashboard"]').click();
  check(label, "面板内一键载入「SaaS 仪表盘质感包」：合并去重后 10 条（3 + 9 − 2）", (await count()) === "10", await count());
  check(label, "载入后按钮变为「已全部载入」并禁用", await page.locator('.spec-packs [data-spec-pack="saas-dashboard"]').isDisabled());
  await shot(page, "06-starter-pack-loaded");
  await page.locator("[data-spec-close]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[data-spec-dialog]").open);
  if (v.isMobile) await page.locator("#starter-packs summary").click();
  await page.locator('.wb-pack-load[data-spec-pack="dark-premium"]').scrollIntoViewIfNeeded();
  await page.locator('.wb-pack-load[data-spec-pack="dark-premium"]').click();
  check(label, "首页静态区一键载入「暗黑模式高级感包」：18 条", (await count()) === "18", await count());

  // 9. 上限 20 保护（drawer / breadcrumb / typewriter 均不在已载入的两套预设中）
  await add("drawer");
  check(label, "上限保护：第 19 条可加入", (await count()) === "19", await count());
  await add("breadcrumb");
  check(label, "上限保护：第 20 条可加入", (await count()) === "20", await count());
  await add("typewriter");
  await waitToast(page, "最多 20 条");
  const limitToast = await lastToast(page);
  check(label, "上限保护：第 21 条被拦截并提示", (await count()) === "20" && limitToast.includes("最多 20 条"), limitToast);
  await delay(2200);

  // 10. 跨标签同步
  const page3 = await newPage(ctx);
  const errors3 = track(page3);
  await page3.goto(`${BASE}/`, { waitUntil: "load" });
  await page3.waitForSelector("html.has-spec");
  check(label, "跨标签同步：新标签页读到同一规范包（20）", (await page3.locator("[data-spec-count]").first().textContent()) === "20");
  await page3.locator("#t-drawer [data-spec-add]").scrollIntoViewIfNeeded();
  await page3.locator("#t-drawer [data-spec-add]").click();
  await page.waitForFunction(() => document.querySelector("[data-spec-count]")?.textContent === "19", null, { timeout: ACTION_TIMEOUT });
  check(label, "跨标签同步：另一标签移除后本页计数实时更新（19）", true);
  await page3.close();
  await delay(2200);
  check(label, "跨标签 / 上限流程 0 console / page error", errors3().length === 0 && errors().length === 0, [...errors(), ...errors3()].join(" | "));

  // 11. ⌘K 无回归
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.keyboard.press("ControlOrMeta+K");
  check(label, "⌘K / Ctrl+K：聚焦全局搜索框", await page.evaluate(() => document.activeElement?.id === "q"));
  await page.keyboard.type("toast");
  await delay(200);
  const visible = await page.locator("[data-tech]:visible").count();
  check(
    label,
    `⌘K 输入过滤：命中 ${visible} 项且 #t-toast 可见`,
    visible >= 1 && visible < 156 && (await page.locator("#t-toast").isVisible()) && (await page.locator("#search-count").textContent()).includes(`命中 ${visible} / 156`),
    await page.locator("#search-count").textContent(),
  );
  await shot(page, "07-cmdk-search");
  await page.keyboard.press("Escape");
  await delay(150);
  check(label, "⌘K Esc 清空并恢复 156 项", (await page.locator("[data-tech]:visible").count()) === 156);
  await page.locator("h1").first().click();
  await page.keyboard.press("/");
  check(label, "快捷键 / 同样聚焦搜索框", await page.evaluate(() => document.activeElement?.id === "q"));
  await page.keyboard.press("Escape");
  check(label, "⌘K 全程 0 console / page error", errors().length === 0, errors().join(" | "));

  // 12. 二次确认清空
  await page.locator("[data-spec-bar] [data-spec-clear]").click();
  check(label, "清空需二次确认：首次点击不清空", (await count()) === "19" && (await page.locator("[data-spec-bar] .spec-clear-arm").isVisible()));
  await page.locator("[data-spec-bar] [data-spec-clear]").click();
  check(label, "二次点击后清空，工具条隐藏", (await count()) === "0" && !(await page.locator("[data-spec-bar]").isVisible()));

  // 13. 详情页接入（formvalid 原文含显式禁区「别等点提交才弹窗」，用于验证静态条目的 DON'T）
  for (const id of ["mega-menu", "formvalid", "line-reveal"]) await add(id);
  await goto(page, `${BASE}/techniques/formvalid/`);
  await page.waitForSelector("html.has-spec");
  check(label, "详情页：跨页面保留规范包（3）且按钮为已加入态", (await count()) === "3" && (await page.locator(".td-hero [data-spec-add]").getAttribute("aria-pressed")) === "true");
  const entryVisible = await page.locator("[data-spec-entry] pre.td-spec-zh").isVisible();
  const entryText = await page.locator("[data-spec-entry] pre.td-spec-zh").textContent();
  check(
    label,
    "详情页：静态「设计规范条目」可见且含逐字 DO / DON'T",
    entryVisible && entryText.includes("`#formvalid`") && entryText.includes("DON'T") && entryText.includes("别等点提交才弹窗") && entryText.includes("Never wait until submit to show errors in a popup"),
  );
  await page.locator("[data-spec-entry]").scrollIntoViewIfNeeded();
  await shot(page, "08-detail-spec-entry");
  await page.locator("[data-copyspecentry]").click();
  await delay(200);
  check(label, "详情页：「复制此条规范」内容与静态条目一致", (await clip()).trim() === entryText.trim());
  await goto(page, `${BASE}/techniques/darkmode/?spec=toast,mega-menu`);
  await page.waitForFunction(() => document.querySelector("[data-spec-count]")?.textContent === "4", null, { timeout: ACTION_TIMEOUT });
  await page.locator(".td-hero [data-spec-add]").click();
  check(label, "详情页：分享参数导入去重（mega-menu 已在包内），再加入 darkmode → 5", (await count()) === "5");
  await openPanel();
  check(label, "详情页：可直接打开打包面板", (await page.locator(".spec-item").count()) === 5);
  await page.locator("[data-spec-close]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[data-spec-dialog]").open);

  // 14. 双语切换（ZH ↔ EN）
  await page.locator("[data-khlang-btn]").click();
  await page.locator('[data-khlang-choice="en"]').click();
  await page.waitForFunction(() => document.documentElement.dataset.lang === "en");
  check(
    label,
    "切换 English：工具条 / 按钮文案同步",
    (await page.locator(".spec-bar-count .t-en").isVisible()) && (await page.locator(".spec-bar-open .t-en").isVisible()) && (await page.locator(".td-hero [data-spec-add] .spec-on .t-en").isVisible()),
  );
  await openPanel();
  preview = await previewText();
  check(label, "切换 English：面板文档默认跟随站点语言", preview.startsWith("# My Project · UI Design Spec") && preview.includes("## 3. Technique rules"));
  await shot(page, "10-panel-english");
  await pick('input[data-spec-lang][value="zh"]');
  preview = await previewText();
  check(label, "文档语言可独立指定为中文", preview.startsWith("# 我的项目 · UI 设计规范"));
  await page.locator("[data-spec-close]").click();
  await page.waitForFunction(() => !document.querySelector("dialog[data-spec-dialog]").open);
  await page.locator("[data-khlang-btn]").click();
  await page.locator('[data-khlang-choice="zh"]').click();
  await page.waitForFunction(() => document.documentElement.dataset.lang === "zh");

  // 15. 深色主题下的面板
  await page.evaluate(() => localStorage.setItem("knowhy-theme", "dark"));
  await goto(page, `${BASE}/`);
  await page.waitForSelector("html.has-spec");
  await openPanel();
  await shot(page, "09-panel-dark");
  check(label, "深色主题面板 0 横向溢出 / 0 console error", (await overflow()) <= 0 && errors().length === 0, errors().join(" | "));
  await page.locator("[data-spec-close]").click();
  await ctx.close();

  // 16. 无 JS 降级：规范 UI 隐藏，不留死按钮；静态内容仍可读
  const ctxNoJs = await browser.newContext({ ...newContextOpts(v), javaScriptEnabled: false });
  const noJs = await newPage(ctxNoJs);
  await goto(noJs, `${BASE}/`);
  const visibleSpecUi = await noJs.locator("[data-spec-ui]:visible").count();
  const staticPacks = await noJs.locator("#starter-packs [data-pack]").count();
  check(label, "无 JS：规范 UI 全部隐藏（0 个死按钮），静态 Starter Packs 仍可读", visibleSpecUi === 0 && staticPacks === 4, `${visibleSpecUi}/${staticPacks}`);
  await goto(noJs, `${BASE}/techniques/modal/`);
  const staticEntry = await noJs.locator("[data-spec-entry] pre.td-spec-zh").textContent();
  check(label, "无 JS：详情页静态规范条目可读", (staticEntry || "").includes("`#modal`") && (staticEntry || "").includes("只用于高风险操作"));
  await ctxNoJs.close();
}

// ---------- 全站巡检：162 页 × 2 视口 ----------
async function sweep(browser, v, urls) {
  const ctx = await browser.newContext(newContextOpts(v));
  const page = await newPage(ctx);
  let overflowPages = 0;
  let errorPages = 0;
  let smallTargets = 0;
  const samples = [];
  const errors = track(page);
  for (const u of urls) {
    errors.clear();
    await goto(page, `${BASE}${u}`);
    await delay(120);
    const r = await page.evaluate(PROBE_TOUCH);
    if (r.sw > r.vw) {
      overflowPages += 1;
      if (samples.length < 5) samples.push(`overflow ${u} (+${r.sw - r.vw}px)`);
    }
    if (errors().length) {
      errorPages += 1;
      if (samples.length < 5) samples.push(`error ${u}: ${errors()[0]}`);
    }
    if (r.small.length) {
      smallTargets += r.small.length;
      if (samples.length < 10) samples.push(`small ${u}: ${r.small.slice(0, 3).join("; ")}`);
    }
  }
  await ctx.close();
  check(v.label, `全站巡检 ${urls.length} 页：0 横向溢出`, overflowPages === 0, samples.filter((s) => s.startsWith("overflow")).join(" | "));
  check(v.label, `全站巡检 ${urls.length} 页：0 console / page error`, errorPages === 0, samples.filter((s) => s.startsWith("error")).join(" | "));
  check(v.label, `全站巡检 ${urls.length} 页：站点控件触控区均 ≥40px`, smallTargets === 0, samples.filter((s) => s.startsWith("small")).join(" | "));
}

// ---------- 报告 ----------
function writeReport(summary, urls) {
  const lines = [];
  const total = results.length;
  const failed = results.filter((r) => !r.ok);
  lines.push("# design.knowhy.net · R4 Playwright 实测报告", "");
  lines.push(`- 生成时间：${new Date().toISOString()}`);
  lines.push(`- 被测地址：\`${BASE}\`　视口：**1440×900 桌面端** 与 **390×844 移动端**（isMobile + touch，DPR 2）`);
  lines.push(`- 环境：Node ${process.version} · Playwright ${summary.playwright} · Chromium ${summary.chromium}`);
  lines.push(`- 结果：**${total - failed.length} / ${total} 通过，${failed.length} 失败**；巡检页面 ${urls.length} 个 / 视口`, "");
  lines.push("## 验收路径结果", "");
  lines.push("| # | 步骤 | 1440×900 | 390×844 |", "|---|---|---|---|");
  const byStep = new Map();
  for (const r of results) {
    if (!byStep.has(r.step)) byStep.set(r.step, {});
    byStep.get(r.step)[r.vp] = r.ok ? "✅" : `❌ ${r.detail}`.trim();
  }
  let i = 0;
  for (const [step, m] of byStep) lines.push(`| ${++i} | ${step} | ${m["desktop-1440x900"] ?? ""} | ${m["mobile-390x844"] ?? ""} |`);
  lines.push("", "## 截图", "");
  const files = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((f) => f.endsWith(".png")).sort() : [];
  for (const f of files) lines.push(`- \`${f}\``);
  lines.push("", "## 说明", "");
  lines.push("- 「全站巡检」覆盖首页、图标库、资源导航、Skill 空间、AI 助手、隐私政策与全部 156 个 `/techniques/<id>/` 详情页。");
  lines.push("- 触控区统计口径：站点自身控件（链接 / 按钮 / 输入 / summary）宽高均 ≥40px；`.demo-box` 内的迷你演示件属于演示内容，不计入。内联正文链接以含 padding 的热区高度计。");
  lines.push("- 复制用例先走 Clipboard API，再模拟 `writeText` 被拒绝验证 `execCommand` 兜底；下载用例校验三种文件名（`DESIGN_SPEC.md` / `CLAUDE.md` / `.cursorrules`）及内容与预览逐字一致。");
  lines.push("- 分享链接用例在全新 Browser Context（空 localStorage）中打开，验证跨环境还原、参数一次性导入与非法 / 重复 ID 去重。");
  lines.push("", "## 失败明细", "");
  if (!failed.length) lines.push("无。");
  for (const r of failed) lines.push(`- [${r.vp}] ${r.step} → ${r.detail}`);
  lines.push("");
  fs.writeFileSync(path.join(OUT, "REPORT.md"), lines.join("\n"));
}

// ---------- 内置静态服务器（仅用于测试 dist，行为对齐 Cloudflare Pages 的目录式 URL） ----------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};
async function startStaticServer(root) {
  const server = http.createServer((req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405);
        res.end();
        return;
      }
      const url = new URL(req.url, "http://localhost");
      const pathname = decodeURIComponent(url.pathname);
      // 只提供 dist 内的文件：解析后的绝对路径必须仍在根目录内
      let file = path.resolve(root, `.${pathname}`);
      if (file !== root && !file.startsWith(root + path.sep)) {
        res.writeHead(403);
        res.end();
        return;
      }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        if (!pathname.endsWith("/")) {
          res.writeHead(301, { Location: pathname + "/" + url.search });
          res.end();
          return;
        }
        file = path.join(file, "index.html");
      }
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404, { "Content-Type": MIME[".html"] });
        res.end(fs.readFileSync(path.join(root, "404.html")));
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      fs.createReadStream(file).pipe(res);
    } catch {
      res.writeHead(500);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

// ---------- 入口 ----------
const pw = await loadPlaywright();
fs.mkdirSync(OUT, { recursive: true });
const dist = path.join(ROOT, "dist");
const techDir = path.join(dist, "techniques");
if (!fs.existsSync(techDir)) {
  console.error("缺少 dist/techniques：请先执行 npm run build。");
  process.exit(2);
}
const urls = [
  "/",
  "/icons/",
  "/resources/",
  "/skills/",
  "/ai/",
  "/privacy/",
  ...fs.readdirSync(techDir).map((id) => `/techniques/${id}/`),
];
const browser = await pw.chromium.launch({ headless: true, ...(CHROME_EXE ? { executablePath: CHROME_EXE } : {}) });
const selfHosted = CONFIGURED_BASE ? null : await startStaticServer(dist);
if (selfHosted) BASE = selfHosted.base;
console.log(`被测地址：${BASE}${selfHosted ? "（内置静态服务器托管 dist）" : ""}`);
try {
  for (const v of VIEWPORTS) {
    try {
      await runFlow(browser, v);
    } catch (err) {
      // 单个视口的流程异常不中断整轮：记为失败并继续巡检与报告
      check(v.label, `流程未跑完（异常中断）`, false, String(err?.message ?? err).split("\n").slice(0, 3).join(" "));
    }
  }
  for (const v of VIEWPORTS) {
    console.log(`\n▶ 全站巡检 ${v.label}`);
    await sweep(browser, v, urls);
  }
} finally {
  const chromiumVersion = browser.version();
  await browser.close();
  if (selfHosted) selfHosted.server.close();
  writeReport({ playwright: pwVersion(), chromium: chromiumVersion }, urls);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${failed.length ? "✗" : "✓"} ${results.length - failed.length}/${results.length} 通过 → ${path.join(OUT, "REPORT.md")}`);
process.exit(failed.length ? 1 : 0);

function pwVersion() {
  for (const dir of [process.env.PLAYWRIGHT_MODULE, ""].filter(Boolean)) {
    try {
      const req = dir ? createRequire(path.join(path.resolve(dir), "noop.js")) : createRequire(import.meta.url);
      return req("playwright/package.json").version;
    } catch {
      /* 下一个候选 */
    }
  }
  return "unknown";
}
