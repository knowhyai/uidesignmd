// 构建产物校验：先 npm run build 再 node --test tests（dist 缺失时整组跳过）
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STARTER_PACKS } from "../src/lib/spec-pack.ts";
import { categories, techniques } from "../src/data/techniques.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SITE = "https://design.knowhy.net";
const IDS = techniques.map((t) => t.id);
const CORE_ROUTES = ["/", "/icons/", "/resources/", "/skills/", "/ai/", "/privacy/"];
const hasDist = fs.existsSync(path.join(DIST, "sitemap.xml"));

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const stripHtml = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ");

describe("构建产物（R4 验收）", { skip: hasDist ? false : "需先执行 npm run build" }, () => {
  const htmlFiles = walk(DIST).filter((p) => p.endsWith(".html"));
  const read = (rel) => fs.readFileSync(path.join(DIST, rel), "utf8");

  it("共 163 个 HTML：156 技巧页 + 6 核心页 + 404", () => {
    assert.equal(htmlFiles.length, 163);
  });

  it("sitemap.xml：162 条 URL 全部统一尾斜杠，156 个 /techniques/<id>/ 完整无缺", () => {
    const xml = read("sitemap.xml");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locs.length, 162);
    assert.equal(new Set(locs).size, 162, "sitemap 存在重复 URL");
    for (const u of locs) assert.ok(u.startsWith(SITE + "/") && u.endsWith("/"), `sitemap URL 尾斜杠不统一：${u}`);
    for (const r of CORE_ROUTES) assert.ok(locs.includes(SITE + r), `sitemap 缺少 ${r}`);
    for (const id of IDS) assert.ok(locs.includes(`${SITE}/techniques/${id}/`), `sitemap 缺少 /techniques/${id}/`);
    assert.ok(!locs.some((u) => /\/404/.test(u)), "404 为 noindex，不应进入 sitemap");
  });

  it("每个技巧路由都有独立 index.html，canonical 与 sitemap 100% 一致（统一尾斜杠）", () => {
    const locs = new Set([...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    for (const id of IDS) {
      const file = path.join(DIST, "techniques", id, "index.html");
      assert.ok(fs.existsSync(file), `缺少路由文件 dist/techniques/${id}/index.html`);
      const html = fs.readFileSync(file, "utf8");
      const m = html.match(/<link rel="canonical" href="([^"]+)"/);
      assert.ok(m, `${id} 缺少 canonical`);
      assert.equal(m[1], `${SITE}/techniques/${id}/`);
      assert.ok(locs.has(m[1]), `${id} 的 canonical 不在 sitemap 中`);
      const og = html.match(/<meta property="og:url" content="([^"]+)"/);
      assert.equal(og?.[1], m[1], `${id} og:url 与 canonical 不一致`);
    }
  });

  it("全部页面（含 404）canonical / og:url 均以尾斜杠结尾，JSON-LD 可解析且 URL 一致", () => {
    const locs = new Set([...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, "utf8");
      const rel = path.relative(DIST, file);
      const m = html.match(/<link rel="canonical" href="([^"]+)"/);
      assert.ok(m, `${rel} 缺少 canonical`);
      assert.ok(m[1].endsWith("/"), `${rel} canonical 缺少尾斜杠：${m[1]}`);
      const expected = rel === "404.html" ? `${SITE}/404/` : SITE + "/" + rel.replace(/index\.html$/, "");
      assert.equal(m[1], expected, `${rel} canonical 不符合目录式 URL 约定`);
      if (rel !== "404.html") assert.ok(locs.has(m[1]), `${rel} canonical 不在 sitemap`);
      for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        assert.doesNotThrow(() => JSON.parse(block[1]), `${rel} JSON-LD 解析失败`);
      }
    }
  });

  it("站内指向静态路由的链接全部带尾斜杠（与 canonical 约定一致）", () => {
    const offenders = [];
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, "utf8");
      for (const m of html.matchAll(/href="(\/(?:techniques|icons|resources|skills|ai|privacy)\/[^"#?]*)"/g)) {
        if (!m[1].endsWith("/")) offenders.push(`${path.relative(DIST, file)} → ${m[1]}`);
      }
    }
    assert.deepEqual(offenders, []);
  });

  it("156 个技巧页都已接入规范包：加入按钮、静态规范条目（中英）、打包面板、demos.js v16", () => {
    for (const id of IDS) {
      const html = read(`techniques/${id}/index.html`);
      assert.ok(html.includes(`data-spec-add="${id}"`), `${id} 缺少「加入规范」按钮`);
      assert.ok(html.includes("data-spec-entry"), `${id} 缺少静态规范条目`);
      assert.ok(html.includes("td-code td-spec-code td-spec-zh") && html.includes("td-code td-spec-code td-spec-en"), `${id} 规范条目需中英双语静态渲染`);
      assert.ok(html.includes("data-spec-dialog") && html.includes("data-spec-packs"), `${id} 缺少打包面板`);
      assert.ok(/SpecBasket[^"]*\.js/.test(html), `${id} 未加载 SpecBasket 脚本`);
      assert.ok(html.includes("/demos.js?v=16"), `${id} demos.js 版本号未更新`);
    }
  });

  it("首页：156 个加入按钮 + 静态 Starter Packs 区（4 套，内链全部指向真实技巧页）+ 打包面板", () => {
    const html = read("index.html");
    assert.equal((html.match(/data-spec-add="/g) || []).length, 156);
    assert.ok(html.includes('id="starter-packs"'));
    assert.equal((html.match(/data-pack="/g) || []).length, 4);
    assert.ok(html.includes("data-spec-root") && html.includes("<dialog"));
    for (const p of STARTER_PACKS) {
      assert.ok(html.includes(`data-pack="${p.id}"`), `首页缺少 Starter Pack ${p.id}`);
      for (const id of p.ids) assert.ok(html.includes(`href="/techniques/${id}/"`), `首页 Starter Pack 区缺少 /techniques/${id}/ 内链`);
    }
    assert.ok(html.includes("/demos.js?v=16"));
  });

  it("/spec-data.json：156 条技巧、10 个分类，ID 与源数据完全一致", () => {
    const data = JSON.parse(read("spec-data.json"));
    assert.equal(data.techniques.length, 156);
    assert.equal(data.categories.length, categories.length);
    assert.deepEqual(data.techniques.map((t) => t.id), IDS);
    for (const t of data.techniques) for (const k of ["name", "nameEn", "cat", "desc", "descEn", "say", "prompt", "promptAnim"]) assert.ok(t[k], `${t.id}.${k}`);
  });

  it("技巧页无 JS 静态正文充实：<main> 内可读词数 ≥ 300（拉丁词 ≥ 300，另含 ≥ 300 个汉字）", () => {
    for (const id of IDS) {
      const html = read(`techniques/${id}/index.html`);
      const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "";
      const text = stripHtml(main);
      const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
      const latin = (text.replace(/[\u4e00-\u9fff]+/g, " ").match(/[A-Za-z0-9][A-Za-z0-9'’\-:.]*/g) || []).length;
      assert.ok(cjk >= 300 && latin >= 300, `${id} 静态正文不足：汉字 ${cjk}，拉丁词 ${latin}`);
    }
  });

  it("llms.txt：说明规范包能力，站内页面链接统一尾斜杠", () => {
    const txt = read("llms.txt");
    assert.ok(txt.includes("Spec Basket & Prompt Pack"));
    assert.ok(txt.includes("https://design.knowhy.net/404/"));
    for (const m of txt.matchAll(/\((https:\/\/design\.knowhy\.net\/[^)]*)\)/g)) {
      const u = m[1];
      if (u.includes("?")) continue;
      assert.ok(u.endsWith("/") || u.endsWith(".xml"), `llms.txt 链接缺少尾斜杠：${u}`);
    }
  });
});
