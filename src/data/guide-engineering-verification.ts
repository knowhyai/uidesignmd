import type { LocalizedText } from './guide-engineering-topics';

const viewport: LocalizedText = [
  'Keep a visual fixture small enough to make failures obvious. Start at the smallest width the component supports, then repeat in the middle of a larger page where the parent has its own width, padding, and overflow behavior. Use an image with a known size and one with no response, a typical label and an unusually long label, and a real locale switch so the text changes without editing the fixture. Inspect the element box and the document scroll width before and after the content loads. If user actions intentionally change the box, record which boundaries should move and which should remain fixed. Compare the surrounding heading, next link, and scroll position, since a clean screenshot of the isolated component can hide shifts elsewhere in the page. Capture the two theme variants from the same data and browser size; differences should come from the theme tokens and asset variants rather than a different crop or fixture. Store the fixture inputs next to the captured output so the case is reproducible when the next font, breakpoint, or product image changes.',
  '视觉样例应足够精简，使故障容易看出来。先在组件支持的最小宽度尝试，再将它放到大页面中央有独立宽度、内边距和溢出规则的父容器里。使用已知尺寸的图片与无响应图片、典型标签与异常长标签，并用真实的语言切换更换文字，避免手工编辑样例。加载前后检查组件边界和文档滚动宽度。用户操作若刻意改变了组件尺寸，明确记录哪些边缘应移动、哪些保持固定。还应比较相邻标题、下一链接和滚动位置；孤立组件的截图可能隐藏页面其他位置的跳动。用同一套数据和浏览器尺寸截图亮暗主题，使变化来自主题令牌与素材变体。将样本输入与截图一并保存，下次修改字体、断点或产品图片时即可重现。',
];

const interaction: LocalizedText = [
  'Write a short acceptance trace with four observations per action: visible result, DOM focus target, announced or accessible state, and the stored or requested value if the component has one. Start from a cold load and repeat the same trace using only Tab, Shift+Tab, Enter, Space, and Escape where they apply. Rehearse a cancellation halfway through and a second activation before the first has settled, then compare the final state with one ordinary successful activation. If the surface opens or moves, start the test near each relevant viewport edge and repeat while the page is already scrolled. Record whether the surrounding content changed position and whether any hidden control received focus. Use a genuine touch input session for the last run; emulated mouse hover can conceal problems with light dismissal, software keyboards, or long-press selection. A reproducible report should include the action sequence and its expected focus and state outcomes so a screenshot is only one piece of the evidence.',
  '为每个动作编写短验收轨迹，记录四项结果：可见反馈、DOM 焦点、播报或可访问状态，以及适用时的存储值或请求值。从冷启动开始，只用 Tab、Shift+Tab、Enter、空格和适用的 Escape 重跑。分别模拟半途取消和第一次尚未稳定时再次触发，与一次普通成功操作对照最终状态。若表面会打开或移动，以相关视口边缘为起点，并在页面已滚动时复测。记录周边内容是否改变位置，焦点是否落到隐藏控件。最后用实际触摸输入重跑，鼠标悬停模拟可能掩盖点外关闭、软键盘和长按选择问题。可复现的验收记录应包含动作顺序、预期焦点及状态，截图只占其中一部分。',
];

const animation: LocalizedText = [
  'Take a clean performance recording for a single cycle, then a second recording while performing the interaction that normally accompanies it. Keep the stage’s dimensions identical so the timing difference comes from the work being done. If a decorative layer repaints, note both the painted area and how many instances are on screen. Pause and resume the actual clock under CPU throttling and confirm the animation follows elapsed time or settles directly to a known state. A screen recording can expose a stutter, but inspect the timeline to distinguish delayed scripting, expensive painting, and a main-thread layout. Compare the reduced-motion result with the regular mode by taking screenshots at the same viewport dimensions. The stable layout should show a readable status, story beat, or control in both modes. Leftover transforms, hidden timers, or a focus indicator that follows a moving wrapper should be visible in the test before the code is approved.',
  '首先录制单周期的性能轨迹，再录一次同时执行常见交互的轨迹。两次舞台尺寸相同，便于把时长差异归因于运行开销。装饰图层若重绘，记录重绘面积和同屏实例数。开启 CPU 限速，暂停并恢复实际时钟，确认动效按经过时间对齐，或直接收敛到明确状态。录屏可以发现卡顿，再用时间轴分辨脚本延迟、绘制开销和主线程布局。比较普通与减弱动态效果模式的截图时应使用同一视口尺寸。稳定布局应在两种模式下呈现可读的状态、叙事节点或控件。验收前通过测试暴露残留的 transform、未清理的定时器，以及会随视觉容器移动的焦点环。',
];

const film: LocalizedText = [
  'Prepare a shot sheet with the delivery aspect ratio, frame rate, and three named moments: first readable image, the cue that contributes the main information, and final hold. Mark the safe area on that sheet and export the moments at actual size. If the asset came from a generation prompt, judge the exported frames and audio independently of the prompt text; an intended focal length, rhythm, or palette can drift in the output. Check visual continuity across neighboring frames before applying a transition. Keep a still poster that represents the shot at the same aspect ratio as the video, and place captions in real page text or a media track. Avoid relying on an autoplay request to convey the first useful information. Test first play on a throttled mobile connection and seek directly to the most detailed frame. Record the delivered file size, compression settings, and the time when that frame becomes readable. Verify another crop preserves the key subject before using the same shot in a narrower placement.',
  '为镜头表记录交付画幅、帧率和三个具名时刻：首个可读画面、承载主要信息的提示，以及结尾停顿。在表里标注安全区并按实际尺寸导出这些关键帧。如果素材来自生成提示词，要独立评审导出的帧与声音；输出中的焦距、节奏或配色可能偏离提示。应用转场前检查相邻帧衔接。保留与视频同宽高比的代表性静态封面，字幕使用真实页面文本或媒体字幕轨。在发出自动播放请求前就应有可用信息。用限速的移动连接测试首次播放，并直接跳转到细节最多的一帧。记录交付文件大小、压缩参数和该帧可读的时刻。复用到更窄的位置前，再验证另一个裁切版本能保留主要对象。',
];

const viewportEvidence: LocalizedText = [
  'Save the component’s measured container width, computed typography, and image dimensions at the point where it first fails. Add a regression with the exact fixture to distinguish a layout bug from an asset-selection problem. For the fallback case, reload with the font or image blocked and verify the text remains selectable and the last action remains visible. A visual diff should flag clipped words, truncated numbers, unintended crop changes, and movement of adjacent content.',
  '记录第一次出现故障时测得的容器宽度、计算后的字体属性和图片尺寸，并用同一套样本增加回归场景，区分布局问题与素材选择问题。拦截字体或图片再刷新，确认备用状态下文字仍可选择，最后一个操作仍可见。视觉差异应能暴露被裁切的字、显示不全的数值、意外的画面裁切以及相邻内容位移。',
];

const interactionEvidence: LocalizedText = [
  'On the first failed step, log the input modality, event type, and state immediately before and after the handler. For a transient panel, capture the trigger and panel rectangles and the focus target before and after dismissal. For a value or message, capture the request sequence and rendered state at the same point. Preserve these paired observations in the test so a timing change cannot silently alter either the target or the outcome next time.',
  '在首个失败步骤记录输入方式、事件类型和处理函数执行前后的状态。临时面板须记录触发器与面板矩形位置、关闭前后的焦点。输入值或消息须在同一时刻记录请求顺序与页面状态。把成对结果保存在测试里，下次更改时序时可发现焦点目标或交互结果悄悄变化。再以网络失败或设备旋转重跑，确认记录反映的是组件实际响应。',
];

const animationEvidence: LocalizedText = [
  'Set a regression checkpoint after the longest expected duration, including any configured delays. Record whether any animations are active on the component, where the focus indicator is, and whether the stage has returned to its expected bounds. If the effect intentionally loops, explicitly pause it before this check. Repeat after removing the stage and mounting a fresh instance; no callbacks from the previous instance should update the new scene or consume frame time.',
  '在最长预期时长之后设置一个回归检查点，计入配置中的延迟。记录组件还有多少动画运行、焦点环的位置以及舞台是否回到预期边界。效果若设计为循环，在此检查前显式暂停。再移除舞台、重新挂载实例并复测，旧实例的回调不可更新新场景或继续消耗帧时间。',
];

const filmEvidence: LocalizedText = [
  'For a repeatable review, save the timecode and output resolution for each flagged frame. Extract the offending frame and its two neighbors to see whether the issue is a single render artifact or a problem in the underlying timing or geometry. Inspect captions over that same frame. When the export is regenerated at a different frame rate, compare by timecode rather than assuming the same frame number still represents the same moment.',
  '为每个标记的画面记录时间码与输出分辨率，方便重复审查。抽取问题帧及前后相邻两帧，判断是单帧渲染瑕疵，还是时间轴或几何造成的持续问题，并在同一帧检查字幕。用不同帧率重新导出时按时间码比较，同一帧号在另一帧率下可能对应不同时间。',
];

export function verificationFor({ id, cat }: { id: string; cat: string }): readonly LocalizedText[] {
  if (/^(?:mg-|film-)|^(?:dolly-in|pull-out|pan-shot|orbit-shot|fpv-shot|dolly-zoom)$/.test(id)) return [film, filmEvidence];
  if (['motion', 'effects', 'gamefx'].includes(cat)) return [animation, animationEvidence];
  if (['navigation', 'forms', 'feedback'].includes(cat)) return [interaction, interactionEvidence];
  return [viewport, viewportEvidence];
}

export const verificationCopy = [viewport, interaction, animation, film, viewportEvidence, interactionEvidence, animationEvidence, filmEvidence];
