// 规范包纯逻辑单测：node --test tests（Node ≥ 22.18 原生剥离类型，零依赖）
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { categories, techniques } from "../src/data/techniques.ts";
import { CATEGORY_GUIDE } from "../src/data/categoryGuide.ts";
import {
  SPEC_BASKET_LIMIT,
  SPEC_FORMATS,
  SPEC_STACKS,
  STARTER_PACKS,
  STACK_NOTES,
  buildSpecEntry,
  buildSpecShareUrl,
  generateSpecPack,
  isSpecFormat,
  isSpecLang,
  isSpecStack,
  mergeSpecIds,
  normalizeSpecIds,
  parseSpecShare,
  renderSpecEntryMarkdown,
  specFileName,
  splitSentences,
  techniqueUrl,
} from "../src/lib/spec-pack.ts";

const IDS = techniques.map((t) => t.id);
const byId = new Map(techniques.map((t) => [t.id, t]));
const CAT_IDS = categories.map((c) => c.id);
const ALL_FORMATS = SPEC_FORMATS.map((f) => f.id);
const ALL_STACKS = SPEC_STACKS.map((s) => s.id);
const LANGS = ["zh", "en"];
const pick = ["toast", "modal", "iconstyle", "formvalid", "mega-menu"];
const BASE = { techniques, categories, projectName: "Acme Admin", generatedAt: "2026-12-02" };

/** 逐字真实性：条目里的每个 DO / DON'T 都必须是该技巧源字段的子串 */
function sourceFields(t) {
  return [t.desc, t.descEn, t.prompt, t.promptAnim];
}

describe("技巧库 fixture（真实性红线的前提）", () => {
  it("156 条技巧、ID 全部唯一且为 kebab-case", () => {
    assert.equal(techniques.length, 156);
    assert.equal(new Set(IDS).size, 156);
    for (const id of IDS) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });
  it("10 个分类，每条技巧的分类都存在", () => {
    assert.equal(categories.length, 10);
    for (const t of techniques) assert.ok(CAT_IDS.includes(t.cat), `${t.id} 的分类 ${t.cat} 不存在`);
  });
  it("每条技巧都有非空的双语描述与静态 / 动效 Prompt", () => {
    for (const t of techniques) {
      for (const k of ["name", "nameEn", "desc", "descEn", "say", "prompt", "promptAnim"]) {
        assert.ok(typeof t[k] === "string" && t[k].trim().length > 0, `${t.id}.${k} 为空`);
      }
      assert.ok(Array.isArray(t.plain) && t.plain.length > 0, `${t.id}.plain 为空`);
    }
  });
  it("分类守则覆盖全部 10 个分类，且中英条数一致", () => {
    for (const id of CAT_IDS) {
      const g = CATEGORY_GUIDE[id];
      assert.ok(g, `缺少分类守则：${id}`);
      assert.equal(g.whenZh.length, g.whenEn.length);
      assert.ok(g.blurbEn.length > 0);
    }
  });
});

describe("normalizeSpecIds / mergeSpecIds：去重、校验、上限", () => {
  it("保持首次出现顺序去重，忽略大小写与首尾空白", () => {
    assert.deepEqual(normalizeSpecIds([" toast ", "Modal", "toast", "MODAL", "", "  "]), ["toast", "modal"]);
  });
  it("丢弃非法字符 ID，防止把任意字符串写进文档或 URL", () => {
    assert.deepEqual(normalizeSpecIds(["ok-id", "<script>", "a b", "x;y", "../etc"]), ["ok-id"]);
  });
  it("传入 known 时丢弃不存在的 ID（0 死 ID）", () => {
    assert.deepEqual(normalizeSpecIds(["toast", "nope", "modal", "ghost"], IDS), ["toast", "modal"]);
  });
  it("受上限保护：默认 20 条，可显式指定", () => {
    assert.equal(normalizeSpecIds(IDS).length, SPEC_BASKET_LIMIT);
    assert.equal(SPEC_BASKET_LIMIT, 20);
    assert.deepEqual(normalizeSpecIds(IDS, undefined, 3), IDS.slice(0, 3));
  });
  it("不修改入参", () => {
    const input = ["b", "a", "b"];
    normalizeSpecIds(input);
    assert.deepEqual(input, ["b", "a", "b"]);
  });
  it("mergeSpecIds：先 a 后 b 新增项，并集受上限保护", () => {
    assert.deepEqual(mergeSpecIds(["toast"], ["modal", "toast", "iconstyle"]), ["toast", "modal", "iconstyle"]);
    assert.equal(mergeSpecIds(IDS.slice(0, 15), IDS.slice(10, 40)).length, SPEC_BASKET_LIMIT);
    assert.deepEqual(mergeSpecIds([], [], IDS), []);
  });
});

describe("parseSpecShare：分享链接解析", () => {
  it("接受完整 URL、路径 + query、裸 query、裸 ID 列表", () => {
    const expected = ["a", "b"];
    assert.deepEqual(parseSpecShare("https://design.knowhy.net/?spec=a,b").ids, expected);
    assert.deepEqual(parseSpecShare("/?spec=a,b").ids, expected);
    assert.deepEqual(parseSpecShare("?spec=a,b").ids, expected);
    assert.deepEqual(parseSpecShare("a,b").ids, expected);
  });
  it("切分后去空白、去空项，不去重不校验（交给 normalize）", () => {
    assert.deepEqual(parseSpecShare("?spec=a,,b,%20a,&x=1").ids, ["a", "b", "a"]);
    assert.deepEqual(parseSpecShare("?spec=").ids, []);
    assert.deepEqual(parseSpecShare("").ids, []);
    assert.deepEqual(parseSpecShare("?q=toast").ids, []);
  });
  it("去掉 hash，format / stack 只接受合法值", () => {
    const r = parseSpecShare("?spec=a&format=claude&stack=react#top");
    assert.deepEqual([r.format, r.stack, r.pack], ["claude", "react", null]);
    const bad = parseSpecShare("?spec=a&format=<x>&stack=nope");
    assert.equal(bad.format, null);
    assert.equal(bad.stack, null);
  });
  it("pack 参数：Starter Pack 深链", () => {
    const r = parseSpecShare("/?pack=dark-premium");
    assert.equal(r.pack, "dark-premium");
    assert.deepEqual(r.ids, []);
    assert.equal(parseSpecShare("/?pack=%20").pack, null);
  });
  it("类型守卫", () => {
    for (const f of [...ALL_FORMATS, "nope", null, undefined]) assert.equal(isSpecFormat(f), ALL_FORMATS.includes(f));
    for (const s of [...ALL_STACKS, "vue", null]) assert.equal(isSpecStack(s), ALL_STACKS.includes(s));
    assert.ok(isSpecLang("zh") && isSpecLang("en"));
    assert.ok(!isSpecLang("ja") && !isSpecLang(null));
  });
});

describe("buildSpecShareUrl：生成可分享 URL 并与解析往返一致", () => {
  it("格式为 /?spec=id1,id2，可附带 format / stack", () => {
    assert.equal(buildSpecShareUrl(["a", "b"], "https://design.knowhy.net"), "https://design.knowhy.net/?spec=a,b");
    assert.equal(
      buildSpecShareUrl(["a", "b"], "https://design.knowhy.net/", { format: "claude", stack: "tailwind" }),
      "https://design.knowhy.net/?spec=a,b&format=claude&stack=tailwind",
    );
  });
  it("去重、丢弃非法 ID 与非法 format / stack", () => {
    assert.equal(buildSpecShareUrl(["a", "a", "b", "bad id"], "https://x.test", { format: "nope", stack: "svelte" }), "https://x.test/?spec=a,b");
  });
  it("空列表退回首页；origin 仅接受 http(s)，其余按相对路径处理", () => {
    assert.equal(buildSpecShareUrl([], "https://x.test"), "https://x.test/");
    assert.equal(buildSpecShareUrl(["a"], ""), "/?spec=a");
    assert.equal(buildSpecShareUrl(["a"], "javascript:alert(1)"), "/?spec=a");
    assert.equal(buildSpecShareUrl(["a"], "http://localhost:4321"), "http://localhost:4321/?spec=a");
  });
  it("往返：parse(build(ids)) 还原同一组 ID 与导出设置", () => {
    const ids = ["toast", "modal", "mega-menu"];
    const url = buildSpecShareUrl(ids, "https://design.knowhy.net", { format: "cursor", stack: "css" });
    const parsed = parseSpecShare(url);
    assert.deepEqual(normalizeSpecIds(parsed.ids, IDS), ids);
    assert.equal(parsed.format, "cursor");
    assert.equal(parsed.stack, "css");
  });
});

describe("STARTER_PACKS：4 套预设，引用 ID 全部真实存在", () => {
  it("恰好 4 套，pack id 唯一", () => {
    assert.equal(STARTER_PACKS.length, 4);
    assert.equal(new Set(STARTER_PACKS.map((p) => p.id)).size, 4);
  });
  it("0 死 ID：每个 ID 都存在于 156 条真实技巧，且套内无重复", () => {
    for (const p of STARTER_PACKS) {
      for (const id of p.ids) assert.ok(byId.has(id), `Starter Pack「${p.id}」引用了不存在的技巧 ${id}`);
      assert.equal(new Set(p.ids).size, p.ids.length, `Starter Pack「${p.id}」套内有重复 ID`);
    }
  });
  it("每套条数在 1 ~ 上限之间，且双语名称与描述齐全", () => {
    for (const p of STARTER_PACKS) {
      assert.ok(p.ids.length >= 1 && p.ids.length <= SPEC_BASKET_LIMIT, `${p.id} 条数越界`);
      for (const s of [p.name.zh, p.name.en, p.desc.zh, p.desc.en]) assert.ok(s.trim().length > 0);
    }
  });
  it("每套都能直接生成合法规范包", () => {
    for (const p of STARTER_PACKS) {
      const doc = generateSpecPack({ ...BASE, ids: [...p.ids], format: "design-spec", stack: "tailwind", lang: "zh" });
      for (const id of p.ids) assert.ok(doc.includes(byId.get(id).prompt), `${p.id} 生成的文档缺少 ${id} 的 Prompt`);
    }
  });
});

describe("splitSentences：只切不改", () => {
  it("按句号 / 分号切分，保留原文片段", () => {
    assert.deepEqual(splitSentences("Do not mix A with B. Use 1.5px stroke; keep it calm."), [
      "Do not mix A with B.",
      "Use 1.5px stroke;",
      "keep it calm.",
    ]);
  });
  it("不误切小数、缩写、括号与引号内标点", () => {
    assert.deepEqual(splitSentences("Shake for 0.4s at medium intensity, then settle."), ["Shake for 0.4s at medium intensity, then settle."]);
    assert.deepEqual(splitSentences("Show errors inline (e.g. bad email format), not in a popup."), ["Show errors inline (e.g. bad email format), not in a popup."]);
    assert.deepEqual(splitSentences("Asking 'Delete?' with Confirm/Cancel. Done."), ["Asking 'Delete?' with Confirm/Cancel.", "Done."]);
  });
  it("中文句末标点切分，空白归一", () => {
    assert.deepEqual(splitSentences("别等点提交才弹窗；填对的框给绿勾。"), ["别等点提交才弹窗；", "填对的框给绿勾。"]);
    assert.deepEqual(splitSentences("  a   b  "), ["a b"]);
    assert.deepEqual(splitSentences(""), []);
  });
});

describe("buildSpecEntry：DO / DON'T 逐字来自技巧数据", () => {
  const all = techniques.flatMap((t) => LANGS.map((lang) => ({ t, lang, e: buildSpecEntry(t, categories.find((c) => c.id === t.cat), lang) })));

  it("全部 156 条 × 2 语言：每条 DO / DON'T 都是源字段的逐字子串", () => {
    for (const { t, e } of all) {
      const src = sourceFields(t);
      for (const b of [...e.do, ...e.dont]) assert.ok(src.some((s) => s.includes(b)), `${t.id} 出现非逐字条目：${b}`);
    }
  });
  it("Prompt 原样输出；动效版与标准版相同时不重复", () => {
    for (const { t, e } of all) {
      assert.equal(e.prompt, t.prompt);
      if (t.promptAnim === t.prompt) assert.equal(e.promptAnim, "");
      else assert.equal(e.promptAnim, t.promptAnim);
    }
  });
  it("DO 非空、DO 与 DON'T 互斥、各自无重复", () => {
    for (const { t, e } of all) {
      assert.ok(e.do.length >= 1, `${t.id} 的 DO 为空`);
      for (const d of e.dont) assert.ok(!e.do.includes(d), `${t.id} 同一句同时出现在 DO 与 DON'T：${d}`);
      assert.equal(new Set(e.do).size, e.do.length);
      assert.equal(new Set(e.dont).size, e.dont.length);
    }
  });
  it("名称随语言切换：zh 用中文名 + 英文别名，en 反之；分类名同步", () => {
    const cat = categories.find((c) => c.id === "feedback");
    const zh = buildSpecEntry(byId.get("toast"), cat, "zh");
    const en = buildSpecEntry(byId.get("toast"), cat, "en");
    assert.deepEqual([zh.name, zh.nameAlt], [byId.get("toast").name, byId.get("toast").nameEn]);
    assert.deepEqual([en.name, en.nameAlt], [byId.get("toast").nameEn, byId.get("toast").name]);
    assert.equal(zh.catName, "反馈提示（Feedback）");
    assert.equal(en.catName, "Feedback");
    assert.equal(zh.url, techniqueUrl("toast"));
    assert.equal(techniqueUrl("toast"), "https://design.knowhy.net/techniques/toast/");
  });
  it("显式否定句进入 DON'T：以否定祈使开头的 Prompt 句", () => {
    const e = buildSpecEntry(byId.get("iconstyle"), undefined, "zh");
    assert.deepEqual(e.dont, ["Do not mix filled icons with line icons"]);
    assert.ok(!e.do.includes("Do not mix filled icons with line icons"));
    assert.ok(buildSpecEntry(byId.get("formvalid"), undefined, "en").dont.includes("Never wait until submit to show errors in a popup"));
  });
  it("中文禁区句进入 DON'T，且排除「分别 / 区别」等非否定词", () => {
    assert.ok(buildSpecEntry(byId.get("formvalid"), undefined, "zh").dont.includes("别等点提交才弹窗"));
    assert.ok(buildSpecEntry(byId.get("modal"), undefined, "zh").dont.includes("只用于高风险操作"));
    assert.ok(buildSpecEntry(byId.get("pagination"), undefined, "zh").dont.includes("避免一次渲染几千条卡死页面"));
    for (const { t, e } of all) for (const d of e.dont) assert.ok(!/^(分别|区别|类别|特别|别名)/.test(d), `${t.id} 误判：${d}`);
  });
  it("正面规则里的否定词不算禁区（non-blocking / so … don't / rather than）", () => {
    const toast = buildSpecEntry(byId.get("toast"), undefined, "zh");
    assert.deepEqual(toast.do, [byId.get("toast").prompt.replace(/\.$/, "")]);
    assert.deepEqual(toast.dont, []);
    const mega = buildSpecEntry(byId.get("mega-menu"), undefined, "en");
    assert.ok(mega.do.some((d) => d.includes("so diagonal mouse paths don't close it")));
    assert.ok(!mega.dont.some((d) => d.includes("don't close it")));
    const modal = buildSpecEntry(byId.get("modal"), undefined, "en");
    assert.ok(modal.do.some((d) => d.includes("rather than 'OK'")));
  });
  it("引号内的界面文案（如 No orders yet）不会被当成否定句", () => {
    const e = buildSpecEntry(byId.get("empty"), undefined, "en");
    assert.ok(!e.dont.some((d) => d.includes("No orders yet")));
  });
  it("原文没有禁区时不臆造 DON'T（覆盖率为真实子集）", () => {
    const withDont = all.filter((x) => x.lang === "zh" && x.e.dont.length > 0).length;
    assert.ok(withDont > 0 && withDont < techniques.length, "DON'T 应只覆盖部分技巧");
    assert.equal(buildSpecEntry(byId.get("masonry"), undefined, "zh").dont.length, 0);
  });
});

describe("generateSpecPack：三种目标格式 × 三种技术栈 × 双语", () => {
  const combos = [];
  for (const format of ALL_FORMATS) for (const stack of ALL_STACKS) for (const lang of LANGS) combos.push({ format, stack, lang });

  it("18 种组合都能生成文档，且逐字包含所选技巧的 Prompt 与名称", () => {
    for (const c of combos) {
      const doc = generateSpecPack({ ...BASE, ids: pick, ...c });
      assert.ok(doc.length > 1000, `${c.format}/${c.stack}/${c.lang} 文档过短`);
      for (const id of pick) {
        const t = byId.get(id);
        assert.ok(doc.includes(t.prompt), `${c.format}/${c.lang} 缺少 ${id} 的标准版 Prompt`);
        assert.ok(doc.includes(t.promptAnim), `${c.format}/${c.lang} 缺少 ${id} 的动效版 Prompt`);
        assert.ok(doc.includes(`#${id}`), `${c.format}/${c.lang} 缺少 ${id} 编号`);
        assert.ok(doc.includes(c.lang === "zh" ? t.name : t.nameEn), `${c.format}/${c.lang} 缺少 ${id} 名称`);
        assert.ok(doc.includes(techniqueUrl(id)), `${c.format}/${c.lang} 缺少 ${id} 详情链接`);
      }
    }
  });
  it("只包含所选技巧：其它 151 条的编号不会出现", () => {
    for (const c of combos) {
      const doc = generateSpecPack({ ...BASE, ids: pick, ...c });
      for (const id of IDS) {
        if (pick.includes(id)) continue;
        assert.ok(!doc.includes(`#${id}`), `${c.format}/${c.lang} 混入了未选技巧 ${id}`);
      }
    }
  });
  it("同一输入输出完全一致（可测试、可快照）", () => {
    for (const c of combos) {
      assert.equal(generateSpecPack({ ...BASE, ids: pick, ...c }), generateSpecPack({ ...BASE, ids: [...pick], ...c }));
    }
  });
  it("去重：重复勾选同一技巧与勾选一次结果相同；不存在的 ID 被忽略", () => {
    const once = generateSpecPack({ ...BASE, ids: pick, format: "design-spec", stack: "css", lang: "zh" });
    assert.equal(generateSpecPack({ ...BASE, ids: [...pick, ...pick, "toast"], format: "design-spec", stack: "css", lang: "zh" }), once);
    assert.equal(generateSpecPack({ ...BASE, ids: ["toast", "ghost", "<script>"], format: "design-spec", stack: "css", lang: "zh" }),
      generateSpecPack({ ...BASE, ids: ["toast"], format: "design-spec", stack: "css", lang: "zh" }));
  });
  it("分类守则按分类只出现一次（跨技巧去重），且逐字来自 categoryGuide", () => {
    const doc = generateSpecPack({ ...BASE, ids: ["toast", "modal", "alert", "tooltip"], format: "design-spec", stack: "react", lang: "zh" });
    for (const tip of CATEGORY_GUIDE.feedback.whenZh) assert.equal(doc.split(tip).length - 1, 1, `分类守则重复：${tip}`);
    const en = generateSpecPack({ ...BASE, ids: ["toast", "modal", "alert"], format: "design-spec", stack: "react", lang: "en" });
    for (const tip of CATEGORY_GUIDE.feedback.whenEn) assert.equal(en.split(tip).length - 1, 1);
    // 1 个分类小标题 + 4 条技巧条目
    assert.equal((doc.match(/^### /gm) || []).length, 5);
  });
  it("按分类顺序分组，组内保持勾选顺序", () => {
    const doc = generateSpecPack({ ...BASE, ids: ["toast", "masonry", "modal", "breadcrumb"], format: "design-spec", stack: "css", lang: "zh" });
    const pos = ["#masonry", "#breadcrumb", "#toast", "#modal"].map((s) => doc.indexOf(s));
    assert.ok(pos.every((p) => p > 0));
    assert.deepEqual([...pos].sort((a, b) => a - b), pos);
  });
  it("空选择返回提示文档而不是抛错", () => {
    const zh = generateSpecPack({ ...BASE, ids: [], format: "claude", stack: "css", lang: "zh" });
    assert.ok(zh.includes("尚未选择任何技巧"));
    assert.ok(generateSpecPack({ ...BASE, ids: ["nope"], format: "cursor", stack: "css", lang: "en" }).includes("No techniques selected"));
  });

  describe("DESIGN_SPEC.md（通用）", () => {
    const doc = generateSpecPack({ ...BASE, ids: pick, format: "design-spec", stack: "tailwind", lang: "zh" });
    it("标题、元信息、0–5 节编号与使用说明齐全", () => {
      assert.ok(doc.startsWith("# Acme Admin · UI 设计规范\n"));
      assert.ok(doc.includes("KNOWHY Design 规范包 · 5 条技巧 · 4 个分类 · 技术栈：Tailwind CSS · 生成日期 2026-12-02"));
      for (const h of ["## 0. 如何使用本文档", "## 1. 全局约束（技术栈：Tailwind CSS）", "## 2. 分类守则", "## 3. 技巧规则", "## 4. 验收清单", "## 5. 来源与复现"]) {
        assert.ok(doc.includes(h), `缺少章节 ${h}`);
      }
      assert.ok(doc.includes("Claude / Codex / Cursor / Antigravity"));
    });
    it("技术栈提示随 stack 切换", () => {
      for (const stack of ALL_STACKS) {
        const d = generateSpecPack({ ...BASE, ids: pick, format: "design-spec", stack, lang: "en" });
        for (const note of STACK_NOTES[stack].en) assert.ok(d.includes(note), `${stack} 缺少技术栈提示`);
        for (const other of ALL_STACKS.filter((s) => s !== stack)) assert.ok(!d.includes(STACK_NOTES[other].en[0]), `${stack} 混入了 ${other} 的提示`);
      }
    });
    it("中文文档含「可以这样说」与中文描述；英文文档含英文描述且不含中文描述", () => {
      assert.ok(doc.includes(`- 可以这样说：${byId.get("toast").say}`));
      assert.ok(doc.includes(`- 核心规则：${byId.get("toast").desc}`));
      const en = generateSpecPack({ ...BASE, ids: pick, format: "design-spec", stack: "tailwind", lang: "en" });
      assert.ok(en.includes(`- Core rule: ${byId.get("toast").descEn}`));
      assert.ok(!en.includes(byId.get("toast").desc));
      assert.ok(!en.includes("可以这样说"));
    });
    it("DO / DON'T 分组渲染，DON'T 为空时不输出空标题", () => {
      assert.ok(doc.includes("- DO（逐字来自标准版 Prompt）："));
      assert.ok(doc.includes("  - Do not mix filled icons with line icons"));
      assert.ok(doc.includes("- DON'T（原始数据声明的禁区 / 限制）："));
      const onlyToast = generateSpecPack({ ...BASE, ids: ["toast"], format: "design-spec", stack: "css", lang: "zh" });
      assert.ok(!onlyToast.includes("DON'T（原始数据声明的禁区"));
      assert.ok(onlyToast.includes(`- [ ] 1. 轻提示（#toast）`));
    });
    it("文末附可复现的分享链接与来源说明", () => {
      assert.ok(doc.includes(`重新打开并微调此规范包：${buildSpecShareUrl(pick, "https://design.knowhy.net", { format: "design-spec", stack: "tailwind" })}`));
      assert.ok(doc.includes("技巧库共 156 条，本规范选用其中 5 条"));
      assert.ok(doc.endsWith("\n"));
    });
  });

  describe("CLAUDE.md", () => {
    const zh = generateSpecPack({ ...BASE, ids: pick, format: "claude", stack: "react", lang: "zh" });
    const en = generateSpecPack({ ...BASE, ids: pick, format: "claude", stack: "react", lang: "en" });
    it("以 CLAUDE.md 标题开头，使用 MUST / NEVER 约束头", () => {
      assert.ok(zh.startsWith("# CLAUDE.md — Acme Admin\n"));
      assert.ok(zh.includes("## 组件规则"));
      assert.ok(zh.includes(`- 必须 核心规则：${byId.get("modal").desc}`));
      assert.ok(zh.includes("- 禁止 Do not mix filled icons with line icons"));
      assert.ok(en.includes("- MUST Core rule: "));
      assert.ok(en.includes("- NEVER Do not mix filled icons with line icons"));
    });
    it("不使用引用块；Prompt 以行内代码给出", () => {
      assert.ok(!/\n> /.test(zh));
      assert.ok(zh.includes(`- 标准版 Prompt：\`${byId.get("toast").prompt}\``));
    });
    it("分类守则是适用要点而非 MUST 规则", () => {
      assert.ok(!zh.includes("- 必须 页面层级较深"));
      assert.ok(zh.includes("- 页面层级较深、分组较多，或需要同时兼顾桌面导航与移动端收起态时"));
    });
  });

  describe(".cursorrules（纯文本）", () => {
    const zh = generateSpecPack({ ...BASE, ids: pick, format: "cursor", stack: "css", lang: "zh" });
    const en = generateSpecPack({ ...BASE, ids: pick, format: "cursor", stack: "css", lang: "en" });
    it("以角色设定开头，规则行为 Always / Never（必须 / 禁止）", () => {
      assert.ok(zh.startsWith("你是资深前端工程师，正在为「Acme Admin」实现界面。"));
      assert.ok(en.startsWith("You are an expert front-end engineer implementing the UI for Acme Admin."));
      assert.ok(zh.includes("- 禁止：Never wait until submit to show errors in a popup"));
      assert.ok(zh.includes("- 禁止：Do not mix filled icons with line icons"));
      assert.ok(en.includes("- Never: Do not mix filled icons with line icons"));
      assert.ok(en.includes(`- Always: ${byId.get("toast").prompt.replace(/\.$/, "")}`));
    });
    it("纯文本：没有 Markdown 引用块、代码围栏与表格", () => {
      for (const d of [zh, en]) {
        assert.ok(!/\n> /.test(d));
        assert.ok(!/```/.test(d));
        assert.ok(!/\n\|.*\|\n/.test(d));
        assert.ok(!/\n### /.test(d));
      }
    });
    it("分类标题不叠加 # 号", () => {
      assert.ok(!zh.includes("## # "));
      assert.ok(zh.includes("\n# 分类守则（适用场景与提示词要点）\n## 导航（Navigation）"));
    });
  });

  it("项目名：去换行与 Markdown / HTML 符号、限长 60，为空时用默认值", () => {
    const dirty = generateSpecPack({ ...BASE, ids: ["toast"], format: "design-spec", stack: "css", lang: "zh", projectName: "# Evil\n<script>alert(1)</script> " + "x".repeat(80) });
    const first = dirty.split("\n")[0];
    assert.ok(first.startsWith("# Evil scriptalert(1)/script "));
    assert.ok(!/[<>`\n]/.test(first), "不应残留 HTML / Markdown 符号");
    assert.ok(!first.slice(2).includes("#"), "标题里不能再出现 # 以免破坏 Markdown 标题层级");
    assert.ok(first.length <= "# ".length + 60 + " · UI 设计规范".length);
    const bare = { techniques, categories, ids: ["toast"], format: "claude", stack: "css", lang: "en" };
    assert.ok(generateSpecPack({ ...BASE, ids: ["toast"], format: "design-spec", stack: "css", lang: "zh", projectName: "   " }).startsWith("# 我的项目 · UI 设计规范"));
    assert.ok(generateSpecPack(bare).startsWith("# CLAUDE.md — My Project"), "未填项目名时使用默认值");
    assert.ok(!generateSpecPack({ ...bare, lang: "zh" }).includes("正在为「我的项目」实现界面"), "CLAUDE 版式不应出现 cursor 的角色设定");
  });
  it("不传 generatedAt 时不写日期", () => {
    const doc = generateSpecPack({ techniques, categories, ids: ["toast"], format: "design-spec", stack: "css", lang: "zh" });
    assert.ok(!doc.includes("生成日期"));
  });
});

describe("renderSpecEntryMarkdown / specFileName", () => {
  it("单条规范条目包含编号、名称、分类、Prompt 与详情链接", () => {
    const md = renderSpecEntryMarkdown(byId.get("masonry"), categories, "zh", 7);
    assert.ok(md.startsWith("### 7. 瀑布流（Masonry Layout） `#masonry`"));
    assert.ok(md.includes("- 分类：布局（Layout）"));
    assert.ok(md.includes(`  > ${byId.get("masonry").prompt}`));
    assert.ok(md.endsWith(`- 详情与实时演示：${techniqueUrl("masonry")}`));
    assert.ok(!md.includes("DON'T"), "瀑布流原文无禁区，不应出现 DON'T");
  });
  it("英文条目使用半角括号", () => {
    assert.ok(renderSpecEntryMarkdown(byId.get("masonry"), categories, "en").startsWith("### 1. Masonry Layout (瀑布流) `#masonry`"));
  });
  it("文件名映射：三种格式各对应其约定文件名", () => {
    assert.equal(specFileName("design-spec"), "DESIGN_SPEC.md");
    assert.equal(specFileName("claude"), "CLAUDE.md");
    assert.equal(specFileName("cursor"), ".cursorrules");
  });
});
