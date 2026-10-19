/**
 * Cloudflare Pages Function: /api/ai-search
 * AI 语义搜索 — 用户用大白话描述想法，AI 从 109 个设计技巧中挑选最相关的 3-5 个，
 * 并生成一个定制组合 Prompt。
 *
 * 环境变量: AMD_API_KEY (AMD Radeon Cloud API key)
 */

const AMD_ENDPOINT = "https://developer.amd.com.cn/radeon/api/v1/chat/completions";
const MODEL = "DeepSeek-V4.1-Flash";
const MAX_QUERY_LEN = 100;

// 技巧极简索引：ID|中文名|触发词（构建时生成，109 条约 3.5KB）
const TECHNIQUE_INDEX = `masonry|瀑布流|图片墙、参差不齐、Pinterest、照片墙
bento|便当盒布局|大卡片、功能矩阵、苹果官网、不规则网格
sticky|吸顶定位|导航固定、滚动不消失、粘住、sticky
split|左右分屏|一半一半、落地页、登录页、左文案右图
responsive|响应式布局|手机适配、自适应、媒体查询、移动端
breadcrumb|面包屑|层级、位置、详情页、返回上级
tabs|标签页|选项卡、设置页、切换、分组
pagination|分页|页码、翻页、每页条数、长列表
drawer|抽屉导航|汉堡菜单、侧边栏、滑出、移动端导航
command|命令面板|cmd+k、快捷键、效率、搜功能
dropdown|下拉菜单|头像菜单、更多按钮、弹出菜单、右上角
popover|弹出层|小卡片、悬浮卡、详情、关注按钮
toast|轻提示|小提示条、已复制、保存成功、自动消失
skeleton|骨架屏|加载占位、灰色块、首屏、占位
empty|空状态|没数据、暂无订单、引导、插画
modal|模态弹窗|对话框、二次确认、删除确认、遮罩
tooltip|文字提示|悬停、小标签、图标注释、hover
loadingbtn|加载按钮|提交中、转圈、防重复、禁用
alert|警告条|横幅、成功绿、错误红、状态
progress|进度条|上传进度、百分比、条纹、多步骤
spinner|加载转圈|等待、loading、菊花、圆点跳
screenshake|屏幕震动|抖屏、报错抖动、打击感、表单报错
switch|开关|拨动、开/关、toggle、设置项
otp|验证码输入|短信验证码、6 格、输满自动、粘贴
searchbox|搜索联想|输入提示、下拉建议、联想、自动完成
rating|评分|星星、打分、五星、评价
stepper|步进器|加减、数量、计数器、购物车
carousel|轮播|banner、大图、自动播、幻灯片
accordion|手风琴|折叠、FAQ、展开收起、问答
timeline|时间线|更新日志、竖线、节点、历程
avatars|头像组|成员、重叠头像、+N、协作者
badge|徽章|红点、未读、小圆点、NEW
pricing|定价表|套餐、价格、三档、订阅
testimonial|用户评价|好评、口碑、客户说、信任
statcard|数据卡片|KPI、大数字、涨跌、dashboard
countdown|倒计时|秒杀、限时、紧迫感、天时分秒
confetti|五彩纸屑|撒花、庆祝、中奖、成功时刻
infscroll|无限滚动|信息流、滑到底、自动追加、商品列表
darkmode|深色模式|暗黑、夜间模式、主题切换、dark mode
fadeup|滚动淡入|滚动出现、淡入、上浮、进入视口
typewriter|打字机|逐字、打字效果、光标、AI 对话
countup|数字滚动|数字涨、从 0 开始、统计动画、爽感
parallax|视差滚动|背景慢、纵深、景深、分层
hoverlift|悬停抬升|悬停、上浮、阴影、微交互
dialogue|游戏对话框|RPG 对话、新手引导、逐字、剧情
glass|毛玻璃|模糊、半透明、磨砂、iOS
gtext|渐变文字|彩色字、流光字、标题、彩虹字
neon|霓虹发光|发光字、夜店、灯管、glow
glitch|故障艺术|抖动、赛博朋克、错位、RGB 分离
marquee|跑马灯|滚动条、横向滚动、品牌墙、公告
shimmerbtn|流光按钮|扫光、高光、CTA、点击诱惑
float|悬浮|上下飘、漂浮、呼吸感、装饰
blob|流体|变形、有机形状、背景装饰、蠕动
particles|粒子爆发|点击炸开、碎片、庆祝、中奖
starfield|星空背景|星星、夜空、太空、登录页
colorscheme|配色方案|配色、颜色搭配、主题色、选颜色
typography|字体排印|字体、字阶、标题字号、中西文混排
iconstyle|图标风格|图标、线性图标、面性图标、描边
illustration|插画风格|插画、空状态插画、扁平、3D
imagetreat|图片处理|配图、图片滤镜、调色、AI生图
grain|质感叠加|噪点、质感、渐变网格、纹理
brand|品牌视觉|logo、品牌、吉祥物、logo规范
navbar|顶栏导航|顶部导航、导航栏、顶栏、header
card|卡片|卡片、信息卡、card
login|登录表单|登录、注册、登录页、signin
formvalid|表单验证|表单校验、报错、验证、红字提示
steps|步骤条|步骤条、向导、分步、step
footer|页脚|页脚、底部、footer、版权
notfound|404 页面|404、页面不存在、出错页
backtop|返回顶部|回到顶部、返回顶部、top
fade-in|淡入|淡入、渐显、fade、透明度
slide-in|滑入|滑入、滑进来、slide、从侧边进来
stagger|交错出现|交错、依次出现、stagger、一个一个出来
blur-reveal|模糊显现|模糊、由虚到实、blur、聚焦
line-reveal|按行显现|按行、逐行、line reveal、标题逐行
text-scramble|乱码解码|乱码、解码、scramble、黑客帝国
magnetic-btn|磁吸按钮|磁吸、按钮跟鼠标、magnetic、按钮粘鼠标
cursor-follow|光标跟随|光标、鼠标跟随、cursor、自定义光标
tilt-card|倾斜卡片|倾斜、3D卡片、tilt、视差卡片
spotlight|聚光灯|聚光灯、spotlight、手电筒、鼠标照亮
easing|缓动曲线|缓动、easing、贝塞尔、动画节奏
reduced-motion|减少动态偏好|减少动态、reduced motion、晕动、无障碍
h-scroll|横向滚动|横向滚动、横滑、horizontal、横着滚
scroll-zoom|滚动缩放|滚动缩放、scroll zoom、滚着放大、推进感
scrollytelling|滚动叙事|滚动叙事、scrollytelling、滚着讲故事、分步
hover-intent|悬停意图|悬停意图、hover intent、防误触、菜单延迟
dolly-in|推镜|推镜、dolly、推进、镜头推进
pull-out|拉镜|拉镜、dolly out、拉远、揭示全景
pan-shot|摇镜|摇镜、pan、横摇、左右扫
orbit-shot|环绕运镜|环绕、orbit、转圈、360展示
fpv-shot|第一人称穿越|FPV、第一人称、穿越机、沉浸式
dolly-zoom|希区柯克变焦|希区柯克、dolly zoom、眩晕、背景压缩
broken-grid|破格网格|破格、broken grid、打破网格、错位
diptych|双联三联|双联、三联、diptych、triptych
tri-hierarchy|三角层级|三角构图、金字塔、triangular、层级
focal-point|大留白单点|大留白、单点、留白、极简
font-personality|字体定性格|字体性格、字体气质、选字体、typeface
didot-serif|高反差衬线|Didot、衬线、高反差、时装字体
grotesque-sans|怪诞无衬线|无衬线、grotesque、黑体、Helvetica
font-pairing|字体搭配|字体搭配、font pairing、中英搭配、标题正文
variable-font|可变字体|可变字体、variable font、字重轴、一个文件
line-height|行高|行间距、文字太挤、阅读舒适
letter-spacing|字距|字间距、标题字母分开、英文大标题
font-loading|字体加载|字体闪一下、加载慢、先显示再换字体
cjk-mixed|中西混排|中英文混排、数字和中文、混排间距
tabular-nums|等宽数字|数字对齐、表格数字、价格跳动
fluid-type|流式字号|响应式字号、标题自适应、clamp
text-balance|标题换行|标题换行难看、两行标题、平衡换行
type-scale|字阶系统|字号大小、标题正文层级、字体尺寸规范`;

const SYSTEM_PROMPT = `你是 design.knowhy.net 的设计技巧推荐助手。用户会用中文大白话描述他想要的 UI 效果，你的任务是从下面的技巧库中挑选最相关的 3-5 个技巧，并为用户的具体需求写一个定制组合 Prompt。

技巧库（格式：ID|中文名|触发词）：
${TECHNIQUE_INDEX}

规则：
1. 只输出 JSON，不要输出其他任何文字。格式：
{"matched_ids": ["id1", "id2"], "reason": "一句话推荐理由（中文）", "custom_prompt_zh": "中文定制 prompt（给用户看）", "custom_prompt_en": "英文定制 prompt（可直接复制给 AI 编程助手，50-120 词）"}
2. matched_ids 必须是上面技巧库中真实存在的 ID，3-5 个，按相关度排序。
3. 如果用户输入与 UI 设计完全无关（如写周报、写代码、闲聊），返回 {"matched_ids": [], "reason": "这个需求似乎与 UI 设计无关，换个说法试试？", "custom_prompt_zh": "", "custom_prompt_en": ""}。
4. custom_prompt_en 要具体、可执行，包含关键参数（如颜色、尺寸、动效时长），不要空话。`;

export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    let query = (body.query || "").trim();

    // 防白嫖：长度截断
    if (!query) {
      return json({ error: "请输入你的想法" }, 400);
    }
    if (query.length > MAX_QUERY_LEN) {
      query = query.slice(0, MAX_QUERY_LEN);
    }

    if (!env.AMD_API_KEY) {
      return json({ error: "AI 服务暂未配置" }, 503);
    }

    const resp = await fetch(AMD_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.AMD_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: query },
        ],
        max_tokens: 800,
        temperature: 0.3,
      }),
    });

    if (!resp.ok) {
      return json({ error: "AI 暂时开小差了，稍后再试" }, 502);
    }

    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || "";

    // 解析 AI 返回的 JSON（容错：提取第一个 {...} 块）
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      return json({ error: "AI 返回格式异常" }, 502);
    }

    const result = JSON.parse(match[0]);

    // 校验 ID 有效性
    const validIds = new Set(
      TECHNIQUE_INDEX.split("\n").map((l) => l.split("|")[0])
    );
    result.matched_ids = (result.matched_ids || []).filter((id) =>
      validIds.has(id)
    ).slice(0, 5);

    return json({
      matched_ids: result.matched_ids,
      reason: result.reason || "",
      custom_prompt_zh: result.custom_prompt_zh || "",
      custom_prompt_en: result.custom_prompt_en || "",
    });
  } catch (e) {
    return json({ error: "请求处理失败" }, 500);
  }
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
