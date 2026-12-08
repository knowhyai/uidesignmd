export type LocalizedText = readonly [en: string, zh: string];

export const engineeringHeadings = {
  title: ['Production implementation', '生产实现指南'],
  setup: ['Implementation and token checklist', '实现与设计令牌清单'],
  access: ['Accessibility and motion preferences', '无障碍与动态效果偏好'],
  performance: ['Layout stability and performance', '布局稳定性与性能'],
  qa: ['How do I verify this in production?', '如何验证生产实现？'],
} as const;

type EngineeringTopic = readonly [implementation: LocalizedText, accessibility: LocalizedText, performance: LocalizedText, qa: LocalizedText];

const layout: EngineeringTopic = [
  [
    'Start with the source order you would ship in a single column. Draw the grid around that order and assign tokens for the content maximum, minimum viable item width, outer gutter, and internal gap. Use the guide’s measurements as the first specimen. Find the breakpoint by shrinking the container until the longest realistic label or image ratio first fails. Put that threshold in the container rule and record which elements span tracks on either side of it. A nested layout needs the same test inside its parent, where the available width may be much smaller than the viewport.',
    '先确定单列页面的实际阅读顺序，再据此划分网格。把内容最大宽度、单项最小可用宽度、外边距和内部间距设为设计令牌。用本指南的尺寸做第一个样例，再用最长的真实标签和最难适配的图片比例逐步缩小容器，找出第一次放不下的位置。把这个宽度写入容器规则，并记录它前后各元素占用的列数。嵌套布局需要在父容器内重做这一检查，因为容器宽度可能远小于视口。',
  ],
  [
    'Tab through the single-column and wide layouts and compare the focus order with a spoken reading of the page. CSS placement can move a tile on screen while its DOM position stays fixed. Keep headings in source order and give each visible destination a reachable link. Reflow transitions are optional. With prefers-reduced-motion enabled, apply the final layout immediately and keep focus attached to the same node. At 200 percent zoom, verify that zooming into the content does not require a horizontal pan to reach the next control.',
    '在单列和宽屏布局中用 Tab 键逐项移动，并将焦点顺序与朗读顺序比较。CSS 可以改变卡片的视觉位置，DOM 顺序仍保持原样。标题按阅读顺序排列，每个可见目的地都要有可到达的链接。启用 prefers-reduced-motion 后直接呈现最终布局，保持焦点位于同一个节点。将页面放大到 200%，确认读者无需水平平移才能找到下一个控件。',
  ],
  [
    'Give media dimensions or an aspect ratio before the network request completes. Use flexible tracks such as minmax(0, 1fr) where intrinsic widths can force overflow, and select a deliberate wrapping policy for URLs and identifiers. A sticky element needs an explicit inset and a known scroll ancestor. If a resize genuinely rearranges content, measure old and new positions once per change and animate the visual delta with transforms only where it improves orientation. Keep the final grid fully usable if script is delayed.',
    '媒体资源在网络请求完成前就需要尺寸或宽高比。内在宽度可能撑破布局时，使用 minmax(0, 1fr) 等弹性列宽，并为 URL 和标识符明确指定换行规则。吸顶元素需要明确的偏移量和可预期的滚动祖先。若调整容器尺寸确实会改变内容排布，只在变化时测量旧位置和新位置，必要时用 transform 表现视觉位移帮助定位。脚本延迟加载时，最终网格仍应完整可用。',
  ],
  [
    'Create fixtures with one item, a partial final row, and enough items to scroll. Include an unloaded image, a very long heading, mixed image ratios, and a deep link below the fold. Compare the bounding boxes before and after assets arrive. At one pixel on either side of the breakpoint, verify that items remain selectable and the focus indicator is visible. Resize while focus is inside the last visible item. After the switch the same item should still be operable and should never move under a fixed header.',
    '准备只有一项、末行未填满、内容足够滚动的三套测试数据。加入尚未载入的图片、超长标题、多种宽高比，以及首屏下的深链接。比较资源加载前后的边界框。在断点两侧各偏移一个像素检查元素是否仍可选择、焦点环是否可见。当焦点停在最后一个可见项时调整窗口，确认同一项目仍可操作，且不会被固定页头挡住。',
  ],
];

const navigation: EngineeringTopic = [
  [
    'Write down which states belong to a route, which represent current selection, and which only indicate temporary visibility. A shareable destination belongs in a URL. A temporary disclosure can live in local state and should have one owner for opening and closing. Use native links for navigation and buttons for in-place changes. Keep a token for the trigger area, panel edge offset, and spacing between target groups. Record the last focused trigger if the pattern opens a transient surface, so the correct control can receive focus again after dismissal.',
    '先区分路由、当前选中项与临时显示状态。可分享的目的地应写入 URL。临时面板可用本地状态，由一个明确的控制者负责开合。导航用原生链接，原地变化用按钮。分别为触发区域、面板边缘偏移、目标分组间距定义令牌。图案打开临时界面时，记住最后获得焦点的触发器，使用户关闭面板后准确返回。',
  ],
  [
    'Start with native Tab navigation and add arrow keys only where an established composite widget pattern calls for them. Provide visible focus independent of the hover or selected state. Reflect the current destination or expanded state in its appropriate semantic attribute. Escape should dismiss a transient surface and restore focus, while a route change needs a clear destination or landmark. Under prefers-reduced-motion, remove sliding panels and smooth scrolling while retaining selection, anchor position, and the ability to dismiss the surface.',
    '先完成原生 Tab 导航，只有需要复合控件键盘模式时才补方向键。焦点样式要能独立于悬停和选中样式识别。为当前页面和开合状态使用对应的语义属性。Escape 应关闭临时面板并回到触发器，路由变化则要有清晰的目的地或地标。开启 prefers-reduced-motion 后关闭面板滑动和平滑滚动，同时保留选中状态、定位和关闭功能。',
  ],
  [
    'Build the layout around real label widths before adding delays. Reserve space for persistent chrome, and align floating panels to an anchor or a fixed containing surface so opening one does not shift nearby controls. Recalculate collision placement on scroll or resize only while a panel is open. Cancel pending pointer timers if the owner unmounts, the user switches modality, or another trigger wins. Load the current navigation affordance with the page so a slow request cannot leave a focusable trigger with no actionable result.',
    '先按真实标签宽度建立布局，再决定交互延时。预留常驻导航的空间，将浮动面板对准锚点或固定容器，避免展开时推移相邻控件。只有面板打开时才在滚动和缩放中重算防碰撞位置。组件卸载、输入方式切换或另一触发器获得控制权时，取消未执行的指针定时器。当前导航入口随页面一起加载，避免慢请求导致能聚焦但无法使用。',
  ],
  [
    'Test a direct URL, a reload, and browser Back after opening a destination. Repeat with keyboard and with a touch pointer that has no hover. Include the longest localized label, a viewport edge near the trigger, and a page with enough items to scroll. Keep an eye on the first and last stop: opening a surface, choosing a destination, and dismissing it must each land focus somewhere intentional. Verify that a canceled interaction does not quietly select the last hovered item or overwrite history.',
    '测试直接访问 URL、刷新以及从目标页按浏览器后退。分别用键盘和无悬停的触摸指针操作。加入最长的本地化标签、靠近视口边缘的触发器，以及足够滚动的项目。注意焦点的起点与终点：展开、选择和关闭之后都应落在明确的位置。取消操作时，不应选中最后悬停的项目或覆盖浏览历史。',
  ],
];

const feedback: EngineeringTopic = [
  [
    'Connect feedback to a domain event you can reproduce. Model pending, committed, rejected, canceled, and retryable separately wherever the operation can reach those outcomes. Make the message on the final state describe what actually happened and give an action when the user can recover. Define placement, lifetime, and stacking for the presentation as tokens. Start with the value in the guide, then test it with real strings and network timings. Give each operation a stable identifier so rapid clicks, retries, or late replies cannot publish duplicate feedback or overwrite a newer state.',
    '将反馈接到可复现的业务事件上。操作能进入等待、已提交、被拒绝、已取消或可重试的状态时，分别建模。终态消息要说明实际发生的结果，可以恢复时提供具体操作。将展示位置、停留时间和堆叠方式定义为令牌，用本指南的数值起步，再代入真实文案和网络时延。为每次操作分配稳定标识，使快速点击、重试和迟到的响应不会发出重复反馈或覆盖更新的状态。',
  ],
  [
    'Say what changed using text as well as color or motion. Background status can use a polite live region mounted before the update. Reserve assertive announcements for messages that actually demand immediate attention. Focus stays on the current task for passive status. When a decision blocks the task in a dialog, place focus deliberately and restore it on dismissal. Test prefers-reduced-motion by skipping the spatial entrance or pulse. Users must still see the message for the appropriate lifetime and be able to act before any time limit expires.',
    '状态变化需要文字说明，也可辅以颜色和动效。后台状态可使用在更新前就已挂载的礼貌级实时区域。只有必须立即处理的消息才使用强制播报。被动状态不应抢走当前任务的焦点。如果必须在对话框中做决定，则应明确设置初始焦点，并在关闭后恢复。开启 prefers-reduced-motion 时跳过空间位移或脉动，消息仍应保持合适的停留时间，用户应能在时限前完成操作。',
  ],
  [
    'Keep the original control and its hit area mounted during a state transition. Reserve the largest plausible label width on compact triggers, and let localized messages wrap. When replacing a skeleton or progress placeholder, match the content dimensions; when injecting inline help, reserve a message region or verify that the nearest focus target stays on-screen. Use a stable overlay container for detached feedback. Cancel dismissal timers on unmount, and do not run idle animation callbacks after the component has been removed or its document is hidden.',
    '状态转换期间保持原控件及其点击区域挂载。紧凑的触发器按最长的合理标签预留宽度，并允许本地化文案换行。骨架和进度占位应匹配实际内容尺寸。注入行内帮助时预留消息区域，或确认最近的可聚焦控件仍在屏幕内。脱离文档流的反馈应使用稳定容器。组件卸载时取消关闭定时器，页面隐藏或组件移除后无需继续运行装饰动画回调。',
  ],
  [
    'Simulate an immediate success, a slow response, an error, and a fast repeat of the same operation. Trigger an older response after a newer one to check that the final state reflects the correct action. Check the text with keyboard, screen reader, and touch, including the narrowest layout where an action label wraps. If a message expires, tab to any available action and wait past the ordinary deadline. Verify that repeating a failure still makes sense when the person has dismissed the first message.',
    '分别模拟即时成功、慢响应、失败和快速重复同一操作，再让旧响应晚于新响应，确认最终状态对应正确的动作。用键盘、读屏和触摸检查文案，包括操作标签会换行的最窄布局。若消息会超时，用 Tab 移到可执行操作并等到普通时限过去。用户关闭第一次消息后，第二次失败的提示仍应清楚说明发生了什么。',
  ],
];

const forms: EngineeringTopic = [
  [
    'Write the input’s value contract before choosing its appearance. Distinguish the raw value being edited from a normalized value you submit or save. Document defaults, bounds, incomplete input, the error response, and the meaning of clearing or canceling. Put visible labels and instructions beside their controls. Move constraints such as quantity bounds or suggestion limits into named configuration and use the same meaning on the server. Request sequencing matters for asynchronous validation: a late response about an older value must never replace the state of the new value.',
    '选择外观前先定义输入值的契约，区分正在编辑的原始值与最终提交或保存的标准值。记录默认值、上下界、不完整输入、错误响应，以及清空和取消的具体含义。将可见标签与说明放在对应控件旁。把数量范围、建议列表上限等约束写入具名配置，并让服务端遵守相同定义。异步校验需要控制请求顺序，旧值的迟到响应不能覆盖新值的状态。',
  ],
  [
    'Check that the visible label provides the accessible name, the hint is connected to the input, and an error can be located without relying on red or green. Keep labels and focus indicators visible when fields contain content. Support ordinary keyboard editing, paste, autofill, and composition for an input method editor. Avoid mutating a partially composed string. With prefers-reduced-motion, apply selection and validation styles immediately. If submitting reveals an error summary, connect it to the original fields so a keyboard user can repair the value directly.',
    '核对可见标签是否也是无障碍名称、说明是否关联到输入框，以及能否脱离红绿色找到错误。字段有内容时仍保留标签和焦点环。支持普通键盘编辑、粘贴、自动填充，以及输入法组字。组字尚未提交时避免修改中间值。启用 prefers-reduced-motion 后直接更新选中和校验样式。提交后使用错误摘要时，将其连接到原字段，方便键盘用户定位并修正。',
  ],
  [
    'Keep the input node mounted when a value changes or a validation request starts: replacing it can move the caret or close the on-screen keyboard. Reserve a line for common validation copy or allow the form to reflow without obscuring the active field. Anchor suggestion panels to stable geometry and check the keyboard-reduced viewport. Limit the amount of work done synchronously inside input events. Cancel stale network lookups and handle empty, offline, and retried responses with predictable layout and a clear state.',
    '输入值变化或开始校验时保留当前输入节点，替换节点可能移动光标或关闭软键盘。为常见校验文案预留一行，或检查重排后活动字段仍可见。建议面板用稳定的锚点定位，并在软键盘压缩后的视口里检查空间。限制输入事件中的同步计算。取消过期查询，对空结果、离线和重试使用可预期的布局与状态。',
  ],
  [
    'Use a fixture that starts blank and test the first character, a partially entered value, a valid boundary value, and one just outside the allowed range. Paste extra content, undo, and edit from the middle of the value. Confirm that a label wraps without clipping at mobile width while the keyboard is open. Exercise the request again after a network error; the user’s draft and caret should be recoverable. Compare the exact payload with the visible state after a quick sequence of changes and a submit.',
    '从空值开始，依次测试第一个字符、输入到一半、有效边界和刚超出范围的值。粘贴额外内容、撤销操作，并从值的中间编辑。在手机上打开软键盘，确认标签可换行且不会被裁切。模拟网络错误后再次提交，用户应能找回草稿和光标位置。快速修改多次再提交，逐项比对最终可见状态与实际请求载荷。',
  ],
];

const display: EngineeringTopic = [
  [
    'List the fields this component must render, and say which ones can be absent. Keep the visible reading order in the markup. Define formatting at the boundary: dates need a locale and time zone, monetary values need a currency, and missing measurements need an explicit display value. Give media, indicators, and supplementary actions their own space and tokens so a missing optional field does not change the meaning of the remaining fields. Use one record that exercises every slot and a second record from production with optional data missing.',
    '列出组件必须展示的字段，并标出允许缺失的项。视觉阅读顺序与标记顺序保持一致。在格式化边界明确规则，例如日期需要语言和时区、金额需要货币、缺失数值需要指定显示方式。为媒体、指示器和辅助操作分别预留空间和令牌，避免可选项缺失时改变其余字段的含义。测试数据至少包含一条填满所有位置的记录和一条缺少可选字段的真实记录。',
  ],
  [
    'Expose content through headings, lists, or tables according to its structure. Visible state, such as the expanded item or active slide, should agree with the accessible state. Describe informative images and leave decorative ones out of the reading flow. Ensure keyboard focus is visible on every action. With prefers-reduced-motion, apply content changes directly and stop autoplay by default. An auto-advancing view also needs an actual pause control where applicable. Users should be able to read a card or complete an action without the component advancing underneath them.',
    '根据内容结构使用标题、列表或表格。展开项、当前幻灯片等可见状态应和无障碍状态一致。为传递信息的图片提供描述，将装饰图排除在朗读流程外。每个操作都要有可见的键盘焦点。启用 prefers-reduced-motion 时直接呈现内容变化并默认关闭自动播放。自动切换的界面在适用时还需提供真正的暂停控件，读者可以读完卡片或完成操作，无需担心内容自行切换。',
  ],
  [
    'Reserve the media ratio before loading and use responsive image candidates where the crop can stay consistent. Allow titles to wrap when truncation would hide the distinguishing part of a record. Use stable keys when items reorder so focus remains with the record. If the content is incrementally loaded, request the next page once at a time and define a fallback control for keyboard access or network recovery. Measure the list after real images and fonts arrive, and check that operations still hit the same record if the underlying data refreshes.',
    '在加载前为媒体预留宽高比。裁切范围可保持一致时，提供适合不同分辨率的图片。若截断会隐藏区分记录的部分，应允许标题换行。项目重排时使用稳定标识，使焦点留在同一记录。增量加载时同一时刻只请求一个分页，并提供键盘和网络恢复可用的备用操作。图片和字体抵达后测量列表，数据刷新时确认操作仍作用于原记录。',
  ],
  [
    'Render the smallest set, the largest set, and a set with repeated or unusually long content. Try a narrow mobile layout, enlarged text, both themes, and slow images. Check that selected states stay readable without color, quantity labels do not overlap actions, and the accessible labels refer to the actual record. Exercise any pause, expand, or pagination control, then leave and return with Back. If the page promises preserved selection or scroll restoration, check those results after a full round trip.',
    '分别渲染最小数据集、最大数据集和包含重复项或异常长文本的数据集。检查窄屏、字号放大、亮暗主题和慢速图像。选中状态应可脱离颜色识别，数量标签不可覆盖操作，无障碍名称必须指向实际记录。试用暂停、展开或分页控件，再离开页面并后退返回。如果页面承诺保留选择或滚动位置，应验证完整往返后的结果。',
  ],
];

const motion: EngineeringTopic = [
  [
    'Treat the start, readable midpoint, and completed state as three separate review frames. Record which property changes, which element owns the change, and where playback stops. Use the prompt’s distances, holds, or durations as the starting specimen. For an interactive control, commit its logical state as soon as the action succeeds. For a scene or illustration, put timing on a single timeline and share that clock across layers. A delayed layer should still land on the intended beat after seeking, replaying, or resuming playback.',
    '将开始帧、可辨识的中间帧和结束帧分别评审。记录变化的属性、承载变化的元素，以及播放停止的位置。从提示词中的距离、停顿和时长起步。交互控件在操作成功时立即提交逻辑状态。插画场景用一条时间轴记录节奏，所有图层共享时钟；即便跳播、重播或暂停后恢复，延时启动的图层也应落在同一节拍。',
  ],
  [
    'Provide a readable still or immediate state change under prefers-reduced-motion. A movie can use a representative poster and a user-initiated play control; an interactive effect must still communicate the completed action. Do not fade out the focus indicator during a transition. When hidden content becomes visible, coordinate its availability to assistive technology with its actual interaction state. If the animation starts on its own and keeps moving beside readable content, give the person a clear way to pause it when required, including when focus leaves the control.',
    '在 prefers-reduced-motion 下提供可读静帧或立即完成状态更新。影片可以用代表性封面和用户主动触发的播放控件，交互效果则仍须传达操作结果。过渡期间保留焦点环。隐藏内容变为可见时，应让辅助技术能访问它的时机与实际互动状态一致。如果动效自动开始并在正文旁持续运行，在适用的情况下提供明确的暂停操作，焦点离开控件后仍保持暂停。',
  ],
  [
    'Reserve the frame before loading animation assets. For viewport effects, observe visibility and stop work when the effect is out of view. Animate translations or opacity on a positioned inner layer for simple motion; path interpolation, blur, or masks may require paint, so profile their actual area in DevTools. On a 60 Hz display a full frame has about 16.7 ms, shared by input, JavaScript, layout, paint, and compositing. Capture a trace during real interactions and inspect stalled frames, especially if several copies of an effect share the screen.',
    '加载动效资源前预留画面尺寸。视口特效应观察可见性，移出屏幕就停止不必要的计算。简单位移和透明度变化可作用在定位后的内层。路径插值、模糊和遮罩可能重绘，应在 DevTools 检查实际重绘区域。60 Hz 显示器的单帧时间约为 16.7 毫秒，输入、脚本、布局、绘制和合成都占用这段预算。在真实交互下录制性能轨迹，尤其要检查多实例同屏时卡住的帧。',
  ],
  [
    'Record the effect at normal and reduced speed, then inspect its start, midpoint, and settled frame. Trigger the action twice before it completes or seek across one of the visual cues. Check the result after tab visibility changes and after toggling reduced motion while the page remains open. Confirm that the static equivalent communicates the same information as the moving version. For a seamless loop compare the last and first frames side by side, and for a one-shot transition confirm it releases its frame callbacks and never restarts on a rerender.',
    '同时录制正常速度和慢速版本，观察开始、中间和稳定帧。在完成前连续触发两次，或跨过一个视觉提示做跳播。测试切换标签页可见性以及页面保持打开时调整减弱动态效果设置。确认静态等价物传达同样的信息。无缝循环要把末帧和首帧并排比较；单次过渡结束后应释放帧回调，重新渲染时不能自行重启。',
  ],
];

const effects: EngineeringTopic = [
  [
    'Render the plain surface first with a text color, a background, and a state marker that work without decoration. Put the effect in a separate layer and write down its blend mode, opacity, and bounding area. Start from the actual dimensions or cadence specified above and change one token at a time. Choose whether the effect sits behind content or overlays it; that decides how it participates in stacking and whether it needs pointer-events: none. For backgrounds reused on multiple components, centralize the decorative tokens but keep the state colors tied to the component’s semantics.',
    '先绘制基础表面，确定文字颜色、背景及状态标识，去掉装饰时也能工作。将效果放入独立图层，记录混合模式、透明度和边界区域。从上面的真实尺寸或节奏开始，每次只修改一个令牌。确定特效位于内容背后还是覆盖在上面，再据此确定层级和是否需要 pointer-events: none。复用背景时集中管理装饰令牌，语义状态色仍由对应组件控制。',
  ],
  [
    'Disable decorative movement under prefers-reduced-motion and leave a still composition with the same meaning. Keep the first render readable when background clipping, masking, blending, or backdrop filters are unsupported. When text sits on a variable surface, check foreground contrast against its lightest and darkest plausible pixels, including hover and focus. A glow or flash is insufficient as the only indicator. In high-contrast or forced-colors mode, provide a visible boundary and solid text color even if background imagery and shadows are suppressed.',
    '启用 prefers-reduced-motion 后关闭装饰性移动，保留含义相同的静态画面。浏览器不支持背景裁切、遮罩、混合或背景滤镜时，首次渲染仍需可读。文字叠在变化的表面上时，应按最亮和最暗的颜色像素检查前景对比度，包括悬停和焦点状态。发光或闪烁之外需要可读的状态标识。在高对比度或强制颜色模式下，即使背景图片和阴影消失，也应有清晰边缘与实色文字。',
  ],
  [
    'Contain expensive paint to the smallest region that produces the effect. A broad backdrop filter can repaint what lies beneath it; check Paint Flashing while scrolling over real content. Prefer a bounded, cached texture for repeated static noise. Calculate canvas backing size from its CSS dimensions and device pixel ratio, cap it on memory-constrained devices, and update it only when the surface resizes. For moving effects, stop rendering when the instance is hidden. Size the decorative stage before the asset loads so late arrivals leave the content in place.',
    '把昂贵的重绘限制在实际需要的最小区域。大面积背景滤镜可能重绘下方内容，可在滚动真实页面时用 Paint Flashing 检查。重复使用的静态噪点适合用有界且可缓存的纹理。按 CSS 尺寸和设备像素比计算 Canvas 缓冲区尺寸，对内存受限的设备设上限，并只在表面尺寸变化时更新。动态效果在隐藏后停止绘制。预先确定装饰区域大小，资源迟到也不会挤动正文。',
  ],
  [
    'Compare one effect instance with several instances in a scrolled list. Record a performance trace before and after disabling the effect to isolate its paint cost. Test light and dark themes over both solid and photographic surfaces, including during font and image loading. Turn off hover and enable reduced motion to see the default still. Then disable the effect property in DevTools and verify that text, targets, and state indicators remain readable and usable. Inspect clipping boundaries at fractional device scale as well as at one-to-one pixels.',
    '比较单个效果和列表中多个效果同时滚动的开销。关闭特效前后各录制一次性能轨迹，定位重绘成本。分别在浅色与深色主题下检查纯色和照片背景，包括字体和图片加载途中。关闭悬停并开启减弱动态效果，观察默认静帧。再用 DevTools 禁用特效属性，验证文字、操作目标和状态标识仍可读可用。以非整数设备比例和一比一像素分别核对裁切边缘。',
  ],
];

const visual: EngineeringTopic = [
  [
    'Assign the visual decision to the token layer where it can be reviewed. Use semantic names for surfaces, borders, foregrounds, and accents; keep source colors and export settings next to the artwork. Preserve an original image or vector and produce separate derivatives for each crop. In the first implementation, reproduce the prompt’s quantitative rules where present and also make a second specimen with dense, ordinary product content. Write down the safe area and contrast assumptions before artwork is approved so changes to crop or background can be reviewed independently of the visual concept.',
    '把视觉决策落实到可审查的令牌层。为表面、边框、前景和强调色使用语义名称，源色值和导出参数随作品保存。保留原始图片或矢量文件，并为不同裁切导出派生素材。初版复现提示词中的量化规则，同时做一个包含密集真实内容的样例。审批前写清安全区域和对比度前提，这样修改裁切或背景时能独立验证。',
  ],
  [
    'Check what the asset communicates when it cannot be perceived. Give an informative visual an equivalent text description and use empty alternative text for purely decorative image elements. Labels and status still need text or shape when two colors merge for a viewer. Verify contrast on both themes and at the most difficult part of a gradient, photo, or texture. Keep the final reading order in the DOM. If the asset includes a reveal, a filter sweep, or a reactive effect, use a stable still under prefers-reduced-motion.',
    '检查视觉素材无法被感知时，信息如何传达。信息型图片应有等价文字，纯装饰图片使用空替代文本。当读者无法区分两种颜色时，标签和状态仍需文字或形状。检查亮暗主题及渐变、照片或纹理中最难读的区域。最终阅读顺序由 DOM 保证。素材含揭示、滤镜扫动或响应式特效时，在 prefers-reduced-motion 下提供稳定静帧。',
  ],
  [
    'Deliver the smallest asset that looks correct at its expected size. Keep icons vector where appropriate, and provide responsive image candidates for pixel assets. Specify intrinsic dimensions and reserve the crop region so fallback and final images fill the same box. Measure texture and filter layers during scroll; flatten a static texture if runtime paint cost is high. For variants reused in a UI, make the theme selection effective on first paint to avoid a flash. A delivered media asset should have an expected byte size and a loading policy that reflects its position in the page.',
    '交付在预期尺寸下能正确显示的最小素材。图标适合用矢量文件，像素图则提供不同分辨率候选项。指定固有尺寸并预留裁切区域，使备用图与最终图片填满同一个框。滚动时测量纹理和滤镜图层，如果运行时绘制开销高则预合成静态纹理。复用在界面里的变体应从首帧起生效，防止换主题闪烁。交付时记录媒体预期字节大小，并按在页面里的位置选择加载策略。',
  ],
  [
    'Review at the smallest supported size, at the intended presentation size, and at enlarged text settings. Test a darker background, a brighter background, and a failed image request. Ask another reader to identify the primary action and tell two states apart with color removed. Inspect edges at device scale for clipping or aliasing and compare close and distant viewing. If the visual is reused across pages, capture the same fixture in each template so global token changes reveal contrast or spacing regressions early.',
    '在支持的最小尺寸、预期展示尺寸和字号放大设置下评审。测试更深、更浅的背景以及图片请求失败。让另一位读者在去除颜色后识别主操作并区分两种状态。以设备实际比例观察边缘是否裁切或有锯齿，并比较近看和远看效果。若素材跨页复用，在每种模板上用同一数据截图，以便尽早发现全局令牌变化造成的对比度或间距回归。',
  ],
];

const font: EngineeringTopic = [
  [
    'Build the specimen with the longest real heading, a dense paragraph, numbers, and a mixed-script sample. Record the font family, weight, optical size if supported, line height, letter spacing, and fallback separately. Assign sizes to content roles so a caption can change independently of a display headline. Use the guide’s ratios or pixel values as proposed lengths, then verify them at the target crop and line length. For variable fonts, read the actual supported axis ranges from the font file. An axis value only matters if the selected family implements it.',
    '用最长的真实标题、密集段落、数字和混合文字制作字体样本。分别记录字体家族、字重、可用的光学尺寸、行高、字距和备用字体。按内容角色分配字号，让说明文字可以独立于展示标题调整。先采用指南的比例或像素值，再以目标裁切和行长验证。可变字体需求应以字体文件支持的轴范围为准，所选字体实际实现该轴时，相应轴值才有效。',
  ],
  [
    'Use semantic headings and real text so it can be selected, searched, resized, and spoken. Keep line and paragraph spacing comfortable through fallbacks and allow user style overrides without clipping. Check contrast for thin strokes and decorative text treatments; bright paper or a dark theme can change the effect substantially. Read the mixed-script sample aloud in a screen reader and verify name and number pronunciation. A letter-by-letter reveal is decorative: under prefers-reduced-motion expose the complete string immediately and preserve a single accessible name.',
    '使用有语义的标题和真实文本，使读者能选择、搜索、放大和朗读。备用字体也需要舒适的行距和段距，并允许用户覆盖样式而不裁切。细描边和装饰字体要检查对比度，亮白纸张和深色主题会明显改变实际效果。用读屏朗读混合文字，检查名称和数字读法。逐字显现属于装饰，在 prefers-reduced-motion 下直接展示完整字符串，同时保留单一无障碍名称。',
  ],
  [
    'Decide which font resources belong on the critical path. Load only the families and styles a page needs and inspect which files arrive before the first heading. Compare the fallback and primary metrics for widths, ascenders, descenders, and line gap. When suitable, tune the fallback with size-adjust and metric overrides so the swap does not move neighboring content. Keep headings flexible if a line break changes and choose a stable numeric width for updating values. Test the final type stack with throttling and a blocked font URL.',
    '先决定哪些字体资源属于首屏关键路径。仅加载该页需要的字体与样式，检查哪些文件在首个标题之前抵达。比较主字体和备用字体的宽度、升部、降部和行间距。适用时用 size-adjust 和度量覆盖调整备用字体，减少交换时挤动邻近内容。标题应能换行，动态更新的数值应选用稳定字宽。用限速和拦截字体请求分别测试最终字体栈。',
  ],
  [
    'Capture the same specimen before and after the webfont finishes loading. At 200 percent zoom and narrow width, check for overlapping lines, cropped ascenders or descenders, and numbers changing the size of an adjacent control. Sample accented Latin characters, punctuation, ideographs, a right-to-left phrase where relevant, and several lengths of the same number. If the layout depends on a particular feature, turn that feature off and verify that the text remains legible and meaningful. Compare computed font selection as well as screenshots to catch silent fallbacks.',
    '为字体加载前后的同一份样本分别截图。在窄屏和 200% 放大下检查重叠行、被裁的升降部，以及数字更新是否改变相邻控件尺寸。采样带重音的拉丁字符、标点、汉字、适用时的从右到左短句和不同位数的数值。布局依赖某个字体特性时先关闭它，验证文字仍可读且含义完整。对照计算后的字体选择与截图，排查未被发现的字体回退。',
  ],
];

const gamefx: EngineeringTopic = [
  [
    'Separate the simulation event from the presentation that consumes it. The event should carry a stable identifier and the actual severity, quantity, or phase the interface needs. Translate that value to a small, documented set of visual intensities. Treat the timings in the demo or prompt as tunable presentation parameters. Keep the event handler deterministic and make replay idempotent, especially if predictions can be corrected by the server. Give simultaneous events a priority and a cap so high-frequency bursts cannot cover the primary target or drown out a critical message.',
    '将模拟事件与消费它的视觉表现分开。事件携带稳定标识和界面实际所需的严重程度、数量或阶段，将其映射到少量有文档的视觉强度等级。演示和提示中的时间属于可调的表现参数。事件处理应具备确定性，重放要保持幂等，尤其是预测结果可能被服务端纠正时。同时发生的事件要有优先级和上限，避免高频反馈覆盖操作目标或冲淡关键信息。',
  ],
  [
    'Write down the same information as a durable status, such as a field error, a numeric value, or a readable success label. Motion and color can reinforce it. Under prefers-reduced-motion, stop camera displacement, repetitive particles, rapid sweeps, and optional pulses. Keep the stable target, label, and any recovery action visible. Avoid large, bright repeated flashes and review full-screen treatments with several events arriving in quick succession. If the effect accompanies a form or instruction, test screen reader behavior at the real event rate and group repeated announcements where appropriate.',
    '把同一信息写成可持久读取的状态，例如字段错误、数字或成功文字，动效与颜色可用于强调。在 prefers-reduced-motion 下停止镜头位移、重复粒子、快速扫动和可选脉冲，保留稳定目标、标签及恢复操作。避免大面积、高亮度的反复闪光，并用短时间内连续发生的事件评审全屏效果。特效用于表单或说明时，应按真实事件频率验证读屏，适当合并重复播报。',
  ],
  [
    'Render the effect in a dedicated scene, canvas, or overlay with fixed bounds. Keep form controls, pointer targets, and the main document in place. Update numeric state at the event and animate a separate presentation value if helpful. Reuse transient nodes or particle slots, and stop their animation work once they expire. Measure the slowest expected burst in the browser or engine profiler. At 60 frames per second there are about 16.7 milliseconds for all work per frame, so measure worst-case frames rather than averaging a short burst into idle time.',
    '将特效绘制在边界固定的场景、Canvas 或浮层内。表单控件、操作目标和主文档保持原位。数值状态在事件发生时更新，需要时将视觉值单独插值。复用临时节点或粒子槽，到期后立即停止它们的动画任务。用浏览器或引擎性能工具测量最重的突发情况。每秒 60 帧意味着每帧总工作时间约 16.7 毫秒，应查看最慢帧，避免用空闲时间把突发尖峰平均掉。',
  ],
  [
    'Test a single event, two events in one frame, and a burst that exceeds your presentation cap. Reset or leave the scene while the effect runs, then return and confirm that no stale timers or visual state leak into the next session. Trigger the same sequence with sound muted and reduced motion enabled. The underlying state and available actions must match across each run. Verify that focus and hit areas stay stable while the effect plays, and that a retransmitted event cannot add a second copy of the same feedback.',
    '测试单次事件、同帧双事件和超过表现上限的连续事件。特效播放中重置或离开场景，再进入确认旧定时器与视觉状态没有泄漏。静音且开启减弱动态效果后重跑同一序列，底层状态和可执行操作应与普通模式一致。播放过程中验证焦点及点击区域不移动，重传同一事件也不能再增加一份相同反馈。',
  ],
];

export const engineeringTopics: Record<string, EngineeringTopic> = {
  layout, navigation, feedback, forms, display, motion, effects, visual, font, gamefx,
};
