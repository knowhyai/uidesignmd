#!/usr/bin/env node
/**
 * icons:update — 从 @iconify-json/* 官方 npm 数据包生成本站自托管图标数据。
 *
 * 用法：
 *   npm run icons:update        # 按 LOCKED_VERSIONS 生成/更新 public/icons-data/
 *
 * 说明：
 * - 数据来源是 npm 官方数据包（registry.npmjs.org 的 tarball），脚本临时下载解包，
 *   不写入 package.json（@iconify-json/* 不是本站依赖）。
 * - 产物提交进仓库：public/icons-data/<prefix>.json（每集全量）+ index.json（跨集搜索索引）。
 * - 更新图标数据：改下面的 LOCKED_VERSIONS 为新版本号，重跑本脚本，提交产物即可。
 * - Phosphor 只保留 regular 风格（带 -bold/-duotone/-fill/-light/-thin/-semibold 后缀
 *   且存在对应基础名的图标会被过滤，避免误伤 traffic-light 这类名字）。
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUT_DIR = new URL("../public/icons-data/", import.meta.url).pathname;

const LOCKED_VERSIONS = {
  lucide: "1.2.147",
  tabler: "1.2.42",
  ph: "1.2.2",
  heroicons: "1.2.3",
  "simple-icons": "1.2.100",
  mdi: "1.2.3",
};

/* Phosphor 的风格后缀：只有当去掉后缀后的基础名确实存在时才过滤（-light/-fill 这类
 * 后缀偶尔是名字本身，如 traffic-light / lamp-light / stop-light / night-light，
 * 用 KEEP 列表保护；其余按"存在同名基础图标"判定为风格变体） */
const PH_STYLES = ["-bold", "-duotone", "-fill", "-light", "-thin", "-semibold"];
const PH_KEEP = new Set(["traffic-light", "lamp-light", "stop-light", "night-light"]);

function tarballUrl(pkg, version) {
  return `https://registry.npmjs.org/@iconify-json%2F${pkg}/-/${pkg}-${version}.tgz`;
}

function fetchPackage(pkg, version, workDir) {
  process.stdout.write(`@iconify-json/${pkg}@${version} ... `);
  const tgz = join(workDir, `${pkg}.tgz`);
  execFileSync("curl", ["-sfL", "--retry", "3", "-o", tgz, tarballUrl(pkg, version)], { stdio: "inherit" });
  execFileSync("tar", ["-xzf", tgz, "-C", workDir, "package/icons.json", "package/info.json"]);
  const icons = JSON.parse(readFileSync(join(workDir, "package/icons.json"), "utf8"));
  const info = JSON.parse(readFileSync(join(workDir, "package/info.json"), "utf8"));
  console.log(`${Object.keys(icons.icons).length} icons`);
  return { icons, info };
}

/** 解析 alias（可能 alias-of-alias），带上 rotate/hFlip/vFlip 时包一层 <g> 保证渲染正确 */
function resolveBody(name, icons, depth = 0) {
  if (depth > 5) return null;
  const it = icons[name];
  if (!it) return null;
  if (typeof it.body === "string") return { body: it.body, width: it.width, height: it.height };
  if (it.parent) {
    const base = resolveBody(it.parent, icons, depth + 1);
    if (!base) return null;
    const w = it.width ?? base.width;
    const h = it.height ?? base.height;
    const cx = w / 2, cy = h / 2;
    const transforms = [];
    if (it.hFlip) transforms.push(`translate(${w} 0) scale(-1 1)`);
    if (it.vFlip) transforms.push(`translate(0 ${h}) scale(1 -1)`);
    if (it.rotate) transforms.push(`rotate(${it.rotate * 90} ${cx} ${cy})`);
    return {
      body: transforms.length ? `<g transform="${transforms.join(" ")}">${base.body}</g>` : base.body,
      width: w,
      height: h,
    };
  }
  return null;
}

mkdirSync(OUT_DIR, { recursive: true });
const workDir = mkdtempSync(join(tmpdir(), "iconify-"));
const sets = [];

try {
  for (const [pkg, version] of Object.entries(LOCKED_VERSIONS)) {
    const { icons, info } = fetchPackage(pkg, version, workDir);
    const prefix = icons.prefix;
    const allNames = new Set(Object.keys(icons.icons));

    let names = Object.keys(icons.icons).filter((name) => {
      if (icons.hidden?.includes(name)) return false;
      if (prefix === "ph" && !PH_KEEP.has(name)) {
        for (const suffix of PH_STYLES) {
          if (name.endsWith(suffix) && allNames.has(name.slice(0, -suffix.length))) return false;
        }
      }
      return true;
    });

    const outIcons = {};
    let dropped = 0;
    for (const name of names) {
      const resolved = resolveBody(name, icons.icons);
      if (!resolved) { dropped++; continue; }
      const entry = { body: resolved.body };
      if (resolved.width != null) entry.width = resolved.width;
      if (resolved.height != null) entry.height = resolved.height;
      outIcons[name] = entry;
    }
    names = names.filter((name) => outIcons[name]);

    const set = {
      prefix,
      name: info.name,
      license: { title: info.license?.title ?? "", spdx: info.license?.spdx ?? "" },
      defaultWidth: icons.width ?? 24,
      defaultHeight: icons.height ?? 24,
      count: names.length,
      icons: outIcons,
    };
    writeFileSync(join(OUT_DIR, `${prefix}.json`), JSON.stringify(set));
    sets.push(set);
  }

  const index = {
    generated: new Date().toISOString(),
    versions: LOCKED_VERSIONS,
    sets: sets.map(({ prefix, name, license, count }) => ({ prefix, name, license, count })),
    names: Object.fromEntries(sets.map((s) => [s.prefix, Object.keys(s.icons)])),
  };
  writeFileSync(join(OUT_DIR, "index.json"), JSON.stringify(index));

  const total = sets.reduce((n, s) => n + s.count, 0);
  console.log("\n--- generated ---");
  for (const s of sets) {
    const kb = (JSON.stringify(s).length / 1024).toFixed(0);
    console.log(`${s.prefix}.json  ${String(s.count).padStart(5)} icons  ${kb} KB`);
  }
  console.log(`index.json                 ${(JSON.stringify(index).length / 1024).toFixed(0)} KB`);
  console.log(`total: ${total} icons in ${sets.length} sets`);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
