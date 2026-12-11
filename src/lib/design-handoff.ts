import type { System } from './mcp-data.ts';
import { playgroundMarkup } from './handoff-playground.ts';

export const handoffTargets = ['modal', 'form', 'data-table', 'navigation', 'checkout', 'card-grid', 'interactive-playground'] as const;
type Target = typeof handoffTargets[number];
type Locale = 'en' | 'zh';
type Copy = readonly [en: string, zh: string];
type Handoff = { structure: Copy; states: { loading: Copy; empty: Copy; error: Copy }; narrow: Copy; medium: Copy; wide: Copy; keyboard: Copy; acceptance: Copy };
const specs: Record<Target, Handoff> = {
  modal: {
    structure: ['Use a named <dialog> with a title, content, a close button, and any confirming actions.', '使用具备名称的 <dialog>，包含标题、正文、关闭按钮和必要的确认操作。'],
    states: {
      loading: ['Keep the dialog open during confirmation and announce the operation.', '确认操作进行时保持弹窗开启，并播报正在执行的动作。'],
      empty: ['Explain why the dialog has no content and keep Close available.', '说明弹窗为何为空，并保留关闭按钮。'],
      error: ['Keep the dialog and its input open. Show what failed and offer retry.', '保留弹窗和已输入内容，说明失败原因并提供重试。'],
    },
    narrow: ['Size the dialog to the viewport with an internal scrolling body. Keep actions reachable as content wraps.', '弹窗宽度适配视口，正文内部滚动，换行后仍可触达操作按钮。'],
    medium: ['Center the dialog and cap its width at 36rem. Allow its content to scroll vertically.', '弹窗居中，最大宽度 36rem，内容可以纵向滚动。'],
    wide: ['Keep the 36rem measure unless the task needs a wider comparison surface.', '默认保持 36rem 阅读宽度，比较类任务可使用更宽的弹窗。'],
    keyboard: ['Move focus inside on open. Tab stays within the modal, Escape dismisses it, and closing restores focus to the trigger or a logical fallback.', '打开时将焦点移入弹窗，Tab 在弹窗内循环，Escape 关闭，关闭后将焦点还给触发器或合适的后续节点。'],
    acceptance: ['Open with the keyboard, cycle both directions, dismiss with Escape, and confirm focus returns.', '用键盘打开，双向循环焦点，按 Escape 关闭并检查焦点回归。'],
  },
  form: {
    structure: ['Use a native form with persistent labels, field hints, an error summary for multiple failures, and a named submit action.', '使用原生表单，包含常驻标签、字段提示、多项错误摘要和具备名称的提交操作。'],
    states: {
      loading: ['Keep labels and inputs visible. Guard duplicate submissions and announce which operation is pending.', '保留标签和输入项，阻止重复提交，并播报正在处理的操作。'],
      empty: ['Show blank fields with labels and format hints. Prefill only known values.', '空白字段仍展示标签和格式提示，只预填已知值。'],
      error: ['Preserve entered values and link the error text to its field with aria-describedby.', '保留用户输入，用 aria-describedby 将错误说明关联至对应字段。'],
    },
    narrow: ['Stack labels, fields and actions in task order. Let hints wrap.', '按任务顺序纵向排列标签、输入项和操作，允许提示换行。'],
    medium: ['Keep one reading column for most fields. Group short related fields when the labels fit.', '大多数字段使用单列，标签有足够空间时可并排放置相关短字段。'],
    wide: ['Cap the form measure around 36rem. Align the main action with the field column.', '将表单阅读宽度控制在约 36rem，主操作与字段列对齐。'],
    keyboard: ['Keep DOM and Tab order aligned. On invalid submit focus the first invalid field or a linked error summary, and retain entered values.', '使 DOM 顺序与 Tab 顺序一致。提交失败时将焦点移到首个错误字段或可导航的错误摘要，并保留已输入的数据。'],
    acceptance: ['Submit invalid values with Enter, follow each error link, correct the value, and submit once.', '按 Enter 提交错误值，跟随错误链接修正字段，并验证只提交一次。'],
  },
  'data-table': {
    structure: ['Use a native table with a caption, column headers, and separate sort and row-action buttons.', '使用原生表格，包含表格标题、列标题、独立排序按钮和行操作按钮。'],
    states: {
      loading: ['Keep column dimensions stable and announce the refresh in a status region.', '保持列宽稳定，并通过状态区域播报刷新操作。'],
      empty: ['Distinguish an empty data source from a filtered result and offer an appropriate action.', '区分没有数据与筛选无结果，提供对应操作。'],
      error: ['Keep the last successful rows if available, indicate that they may be stale, and offer retry.', '有最近一次成功数据时保留行内容，提示可能已过时，并提供重试。'],
    },
    narrow: ['Allow horizontal scrolling within the table container and make its overflow discoverable.', '允许表格容器内部横向滚动，并让用户能发现额外内容。'],
    medium: ['Let headers wrap and prioritize the key identifier and primary row action.', '允许表头换行，优先保证关键标识和主要行操作可见。'],
    wide: ['Expose the full column set and align comparable numeric values with tabular digits.', '展示完整列，并用等宽数字对齐可比较的数值。'],
    keyboard: ['Tab between actual controls. Enter and Space toggle the focused sort button. Set aria-sort on the sorted header.', 'Tab 只经过实际控件，Enter 或 Space 激活排序按钮，并在排序列的表头设置 aria-sort。'],
    acceptance: ['Sort by keyboard, verify header announcements and verify focus stays on the sort control when rows change.', '用键盘排序，验证表头播报以及数据更新后焦点仍在排序按钮。'],
  },
  navigation: {
    structure: ['Use a named nav landmark, real links, aria-current on the current destination, and a disclosure button for collapsed links.', '使用具备名称的 nav 地标和真实链接，在当前入口设置 aria-current，并为折叠链接提供展开按钮。'],
    states: {
      loading: ['Keep the current location available while the destination opens.', '打开目标页时保留当前位置入口。'],
      empty: ['Hide an optional empty group or explain which destinations the user can access.', '隐藏可选空分组，或说明用户可以访问哪些页面。'],
      error: ['Keep other destinations available and show how to retry the failed transition.', '保留其他可访问入口，并说明如何重试失败的跳转。'],
    },
    narrow: ['Collapse secondary links behind a disclosure button with aria-expanded.', '用带有 aria-expanded 的按钮折叠次要链接。'],
    medium: ['Keep primary links in view and place lower-priority links in the disclosure.', '保留主要链接可见，将低优先级入口收入折叠区域。'],
    wide: ['Lay out links in reading order and retain the current-location indicator.', '按阅读顺序排列链接，并保留当前位置指示。'],
    keyboard: ['Tab follows link order. Enter activates links. Enter or Space opens the disclosure, and Escape closes it and restores focus to the trigger.', 'Tab 遵循链接顺序，Enter 激活链接，Enter 或 Space 打开折叠区域，Escape 关闭后将焦点还给触发按钮。'],
    acceptance: ['Open and close the narrow navigation with the keyboard and verify focus and aria-expanded throughout.', '用键盘打开和关闭窄屏导航，检查全过程中的焦点和 aria-expanded。'],
  },
  checkout: {
    structure: ['Show the order summary, verified total, editable details, and a single final payment action.', '展示订单明细、已核对的总额、可编辑信息和唯一的最终支付操作。'],
    states: {
      loading: ['Announce payment verification. Prevent duplicate payment actions and preserve the order reference until resolved.', '播报支付核验，阻止重复付款，并保留订单编号直至状态明确。'],
      empty: ['Explain that the cart is empty and provide a return path to the catalog.', '说明购物车为空，并提供返回商品目录的入口。'],
      error: ['Preserve permitted form values. For an unknown payment outcome, offer an order-status check before another attempt.', '保留允许保存的信息。付款结果未知时，先提供订单查询，再允许重新尝试。'],
    },
    narrow: ['Stack summary and details without hiding the total or final action.', '纵向排列订单与详情，总金额和最终操作保持可见。'],
    medium: ['Use one main column and keep the payment action next to the final total.', '使用一个主列，让支付操作与最终总价相邻。'],
    wide: ['Use a separate summary column when it fits without changing the logical reading order.', '空间足够时使用独立摘要列，保持逻辑阅读顺序。'],
    keyboard: ['Tab follows the checkout steps and reaches the final payment action. On validation failure move focus to the error summary or invalid field.', 'Tab 按结算步骤到达支付按钮，校验失败后将焦点转移到错误摘要或字段。'],
    acceptance: ['Test keyboard submission, double activation, declined payment and an unknown payment outcome using isolated fixtures.', '用隔离测试数据验证键盘提交、重复激活、支付被拒和支付结果未知。'],
  },
  'card-grid': {
    structure: ['Use a list of cards with descriptive title links. Give secondary actions their own buttons outside the link.', '使用卡片列表和具明确含义的标题链接，把次要操作作为链接外的独立按钮。'],
    states: {
      loading: ['Reserve expected card dimensions and announce the list update once.', '为卡片预留尺寸，并播报一次列表更新。'],
      empty: ['Explain whether there are no cards or filters removed them, then offer the relevant action.', '说明是尚无卡片还是筛选无结果，并提供对应操作。'],
      error: ['Keep filters and any loaded cards in view and place Retry beside the message.', '保留筛选条件和已加载卡片，在错误提示旁提供重试。'],
    },
    narrow: ['Use one column and allow headings and titles to wrap.', '使用单列，允许栏目标题及卡片标题换行。'],
    medium: ['Use two columns once card content fits at its minimum readable width.', '卡片达到最低可读宽度后使用双列。'],
    wide: ['Use three or four columns based on content width, preserving DOM order.', '根据内容宽度使用三至四列，保持 DOM 顺序。'],
    keyboard: ['Tab follows card order and reaches the title link and each secondary action. Enter opens links without hijacking arrow keys.', 'Tab 按卡片顺序访问标题链接和独立操作，Enter 打开链接，方向键保留原有行为。'],
    acceptance: ['Inspect focus order at every column count and verify reflow with long headings and 200% zoom.', '检查各列数下的焦点顺序，并用长标题和 200% 缩放验证重排。'],
  },
  'interactive-playground': {
    structure: ['Keep controls, specimen and prompt export in one HTML file. Drive the preview and exported prompt from the same values.', '把控件、示例和 Prompt 导出放入同一个 HTML 文件，并让实时预览和导出共用一份配置。'],
    states: {
      loading: ['If a specimen loads asynchronously, keep controls usable and announce what is being prepared.', '示例需要异步加载时，保持控件可用，并播报正在准备的内容。'],
      empty: ['Start with a usable default specimen; explain how to restore defaults if a configuration is empty.', '提供可用的默认示例，配置为空时说明如何恢复默认值。'],
      error: ['Keep the previous working specimen and offer reset or manual prompt selection.', '保留上一份可用示例，并提供重置或手动选择 Prompt 的方式。'],
    },
    narrow: ['Stack controls, preview and prompt export. Keep ranges and textareas within the container.', '纵向排列设置、预览和 Prompt 导出，滑杆和文本框限制在容器内。'],
    medium: ['Place the controls and preview side by side when both remain readable.', '设置和预览均能保持可读时再并排展示。'],
    wide: ['Keep the specimen and export together and cap the overall width so controls remain close to their effect.', '将示例和导出放在同一区域并限制总宽度，让控件靠近对应的效果。'],
    keyboard: ['Use native sliders and selects. Tab moves from controls to preview actions and export. Arrow keys adjust the focused range or select.', '使用原生滑杆与选择框，Tab 依次访问控件、预览操作和导出，方向键调整当前滑杆或选择框。'],
    acceptance: ['Open the standalone HTML offline, change every control by keyboard, and compare the specimen and exported prompt after each change.', '离线打开独立 HTML，用键盘逐项调整控件，每次都检查示例与 Prompt 导出是否一致。'],
  },
};

const commonStates = {
  default: ['Show the accessible name, current value where relevant, and the available primary action.', '展示无障碍名称、适用时的当前值和当前可执行的主操作。'],
  hover: ['Provide a visual cue on pointer devices. Keep the same action and label available without hover.', '为指针设备提供视觉反馈，操作和标签在没有悬停时也保持可用。'],
  'focus-visible': ['Show a contrasting focus indicator and keep it clear of clipping and overlays.', '使用对比清晰的焦点指示，避免被裁切或覆盖。'],
  active: ['Give immediate press feedback while preserving the target size and position.', '即时反馈按下状态，保持点击目标的尺寸和位置。'],
  disabled: ['Prevent activation and put any prerequisite explanation in nearby readable text.', '阻止激活，并在附近用可读文本说明前置条件。'],
} as const satisfies Record<string, Copy>;

export function generateDesignHandoff({ target, locale = 'en' }: { target: Target; locale?: Locale }, system?: System) {
  const t = (copy: Copy) => copy[locale === 'zh' ? 1 : 0];
  const spec = specs[target];
  const designSystem = system ? {
    slug: system.slug,
    name: system.name,
    license: 'MIT',
    source: new URL(`/design-md/${system.slug}/DESIGN.md`, system.url).href,
    tokens: { colors: system.colors, swatches: system.swatches, radius: system.radius, fonts: system.fonts },
  } : null;
  return {
    target, locale, designSystem,
    structure: t(spec.structure),
    states: Object.entries({ ...commonStates, ...spec.states }).map(([state, behavior]) => ({ state, behavior: t(behavior) })),
    breakpoints: [
      { minWidth: 0, maxWidth: 639, behavior: t(spec.narrow) },
      { minWidth: 640, maxWidth: 1023, behavior: t(spec.medium) },
      { minWidth: 1024, maxWidth: null, behavior: t(spec.wide) },
    ],
    keyboard: t(spec.keyboard),
    acceptance: [t(spec.acceptance), t(['Check at 320, 390, 768, and 1440 CSS px, at 200% zoom, with reduced motion, and with the supported languages.', '在 320、390、768 和 1440 CSS 像素、200% 缩放和减少动态效果下检查，并覆盖所支持的语言。'])],
    ...(target === 'interactive-playground' && { playground: playgroundMarkup(locale) }),
  };
}
