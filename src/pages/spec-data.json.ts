// 规范包懒加载数据端点：全部 156 条技巧 + 分类的精简字段。
// 仅在打开「规范打包面板」时由客户端按需请求，不进入任何页面的 HTML 体积。
import type { APIRoute } from "astro";
import { categories, techniques } from "../data/techniques";

export const GET: APIRoute = () => {
  const payload = {
    categories: categories.map((c) => ({ id: c.id, name: c.name, en: c.en, blurb: c.blurb })),
    techniques: techniques.map((t) => ({
      id: t.id,
      name: t.name,
      nameEn: t.nameEn,
      cat: t.cat,
      plain: t.plain,
      desc: t.desc,
      descEn: t.descEn,
      say: t.say,
      prompt: t.prompt,
      promptAnim: t.promptAnim,
    })),
  };
  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
