export const motionFilters = {
  all: 'All patterns',
  pointer: 'Buttons & Pointer',
  cards: 'Cards & Borders',
  text: 'Text & Numbers',
  feedback: 'Overlays & Feedback',
};

export const motionGroups: Record<string, keyof typeof motionFilters> = {
  press: 'pointer', popover: 'feedback', morph: 'feedback', segmented: 'pointer', toast: 'feedback', spring: 'pointer',
  'magnetic-button': 'pointer', 'macos-dock': 'pointer', 'spotlight-card': 'cards', 'tilt-3d-card': 'cards',
  'border-beam': 'cards', 'animated-beam': 'cards', 'number-ticker': 'text', 'text-scramble': 'text',
  'blur-word-stagger': 'text', 'morphing-dialog': 'feedback', 'spring-accordion': 'feedback', 'copy-morph-button': 'feedback',
};

export const motionSpecimens = [
  ['border-beam', 'Border beam', 'Adjust the speed of a light that follows the card edge.', 'Trace a rounded SVG rectangle with a short stroke dash. Run it at a linear pace, keep the underlying border visible, and provide a speed control. Pause decorative travel for reduced motion.'],
  ['tilt-3d-card', '3D tilt card', 'Move over the card to tilt it and shift the highlight.', 'Track a fine pointer in a stationary hit area. Apply bounded perspective rotation to the card and move a specular highlight with the same coordinates. Reset on pointer exit.'],
  ['number-ticker', 'Number ticker', 'Replay a KPI count with fixed-width numerals.', 'Use tabular numerals and a short damped counter animation. Cancel the previous requestAnimationFrame on replay. Announce the final number once and skip intermediate values for reduced motion.'],
  ['text-scramble', 'Text scramble', 'Hover or press Decode to resolve a signal into readable text.', 'Reveal text left to right while swapping visual-only glyphs. Expose the original text to assistive technology throughout and keep the decoding brief.'],
  ['magnetic-button', 'Magnetic button', 'Move the pointer near the button and tune its pull.', 'Measure pointer position against an anchored hit area. Track a capped translation with a damped spring and retarget to zero on pointer exit. Keep touch and keyboard activation immediate.'],
  ['spotlight-card', 'Spotlight card', 'Trace a light across the surface and border.', 'Reuse local pointer coordinates for a radial surface highlight and a separately clipped border highlight. Choose light and dark tokens and keep any content readable without the spotlight.'],
  ['macos-dock', 'macOS-style magnification dock', 'Sweep across the dock to magnify nearby items.', 'Scale icons around their bottom edges with a cosine falloff based on distance from the original cell centers. Leave the cells fixed and retain keyboard focus and click selection.'],
  ['animated-beam', 'Animated signal beam', 'Send a packet from the API node to the app.', 'Draw a curved SVG connector and animate a short signal along the path on demand. Keep both endpoints legible and convey connected status without requiring motion.'],
  ['blur-word-stagger', 'Blur word stagger', 'Replay a headline that comes into focus one word at a time.', 'Stagger words by roughly 45ms with an ease-out from light blur and a small offset. Give assistive technology the intact phrase and preserve the final state if motion is disabled.'],
  ['morphing-dialog', 'Morphing dialog', 'Open the preview card, then press Escape to close it.', 'Use a native modal dialog with focus restoration and Escape dismissal. Interpolate from the trigger bounds on pointer activation and keep keyboard activation immediate.'],
  ['spring-accordion', 'Spring accordion', 'Expand a panel and reverse it while it is moving.', 'Transition grid-template-rows from 0fr to 1fr with a short spring-like easing. Rotate the indicator, keep aria-expanded synchronized, and hide closed content from the accessibility tree.'],
  ['copy-morph-button', 'Copy morph button', 'Copy a token and watch the icon settle into a checkmark.', 'Copy with the Clipboard API. Confirm only after the promise resolves, crossfade the icon and play a short decorative burst, and expose success or failure through a polite status.'],
] as const;

export const scrollSpecimens = [
  ['velocity-marquee', 'Velocity marquee', 'Scroll inside the stage to steer two moving rows. Hover to pause.', 'Drive two looping tracks in opposite directions. Adjust signed speed with scroll velocity, wrap at half the duplicated track width, and provide a persistent pause button.'],
  ['word-highlight-scroll', 'Scroll-linked word highlight', 'Scroll to bring the passage into focus word by word.', 'Map local scroll progress to word emphasis. Keep the entire passage readable and expose one intact phrase to screen readers. Use neutral readable text in reduced motion.'],
  ['perspective-tilt-scroll', 'Scroll-linked perspective tilt', 'Scroll to flatten the dashboard toward the reader.', 'Pin a frame inside a local viewport and map normalized scroll to rotateX. Keep typography legible during the tilt and show a flat frame with reduced motion.'],
  ['progressive-blur-edge', 'Progressive blur edge', 'Scroll the list and adjust the feathered edge blur.', 'Layer two masked backdrop-filter bands over a native scrolling list. Use softer blur inward, ignore pointer events, and preserve the readability of the list.'],
  ['bento-stagger-reveal', 'Bento stagger reveal', 'Scroll to reveal the tiles, or play the entrance again.', 'Observe the grid from its own scrolling container. Reveal tiles with small offsets and stagger delays, keep them visible once revealed, and provide a replay control.'],
  ['scroll-comparison-slider', 'Scroll comparison slider', 'Scroll the stage or move the slider to compare two designs.', 'Overlay two fixed-size panels and crop the upper surface with clip-path. Synchronize the split with a native range input and local scroll progress. Make both versions available without animation.'],
] as const;

export const vfxSpecimens = [
  ['dot-grid-ripple', 'Dot-grid ripple', 'Tap the grid or trigger a pulse from the center.', 'Draw a lightweight dot grid on canvas and distort radius and color by distance from one expanding wave. Repaint only while the wave is active and provide a static highlight for reduced motion.'],
  ['aurora-mesh-card', 'Aurora mesh card', 'Tune the intensity of a soft ambient glow.', 'Place a small number of gradient lobes behind a readable surface. Use opacity to control the glow and leave a static mesh in reduced motion.'],
  ['liquid-glass-surface', 'Liquid glass surface', 'Adjust the frost and see how the colors diffuse beneath the glass.', 'Place a translucent panel above a high-contrast backdrop. Pair adjustable backdrop blur with a specular top edge and provide a readable opaque fallback.'],
  ['sonar-pulse-radar', 'Sonar pulse radar', 'Tune the beacon interval or pause the pulse.', 'Separate a static live status from a decorative concentric pulse. Animate scale and opacity at an adjustable cadence, pause offscreen, and keep the status visible in reduced motion.'],
] as const;

export const baseMotion = [
  ['press', 'Tactile press feedback', 'Hold each button. Tune the duration and scale on the right.', 'Compare delayed feedback with a fast 160ms press at scale(.97). Expose duration and scale on labeled controls. Use explicit transform transitions and keep focus and reduced-motion behavior.'],
  ['popover', 'Origin-aware popover', 'Open from any corner. Turn on center origin to compare.', 'Anchor a popover to each trigger. Derive transform-origin from its corner. Transition opacity and scale from .95, close with Escape and outside clicks, and restore focus on keyboard dismissal.'],
  ['morph', 'Blur-masked state morph', 'Save to see Idle, Saving, and Saved in one stable button.', 'Layer three labels in one fixed-size grid cell. Crossfade opacity with blur(2px) and minimal travel. Expose saving and saved states to assistive technologies and guard against duplicate submissions.'],
  ['segmented', 'Clip-path tabs and hold-to-delete', 'Switch tabs, then hold Delete for two seconds. Release to cancel.', 'Clip a duplicate tab label track to the active item. Support arrow keys and visible focus. Require two seconds of pointer or keyboard hold, reverse the fill in 200ms on cancellation, and provide an accessible reset.'],
  ['toast', 'Interruptible stacked toasts', 'Spawn several toasts, then hover or focus the stack to expand.', 'Stack at most three visible toasts with translate and scale. Use interruptible transitions for stacking, expansion, and dismissal. Keep dismiss buttons keyboard-accessible and announce each update.'],
  ['spring', 'Spring curve playground', 'Drag the ball or tap Move to see the ball and card follow the same spring.', 'Use a damped spring equation with capped integration steps. Make the ball draggable, drive the card with the same spring, and add a keyboard-operable Move action. Draw the measured spring response and settle immediately in reduced motion.'],
] as const;

export const baseScroll = [
  ['reading', 'Reading progress & chapters', 'Scroll the article and watch the chapter label and progress line.', 'Build a scroll-local reading indicator. Divide scrollTop by the available scroll distance, drive a sticky bar with scaleX, and announce chapter boundaries without narrating every pixel.'],
  ['curtain', 'Clip-path curtain reveal', 'Scroll down to open the curtains around the card.', 'Pin a specimen and reveal it from the center with clip-path inset. Normalize scroll progress, reserve the full frame size, and show the whole specimen when reduced motion is enabled.'],
  ['split', 'Sticky split-screen narrative', 'The subject stays pinned while the story advances beside it.', 'Build a two-column scrollytelling layout with a sticky, viewport-sized subject and normal-flow story panels. Keep source and keyboard order logical and avoid global scroll interception.'],
  ['horizontal', 'Horizontal scrub track', 'Scroll vertically to scrub the card track sideways.', 'Map local vertical progress to horizontal translateX. Measure the track overflow instead of assuming a card width. Use a sticky viewport and retain a manual scrolling path.'],
  ['parallax', 'Layered parallax depth', 'Scroll to move foreground, backdrop, and label at different rates.', 'Create a pinned depth band with two layers and a fixed-size viewport. Drive each layer at a different speed from one normalized scroll value. Freeze decorative movement with reduced motion.'],
  ['kinetic', 'Kinetic headline', 'Scroll to scale the headline inside the fixed frame.', 'Scale a centered headline from 1 to 1.65 with local scroll progress. Reserve enough space at the final scale. Keep the text readable and remove scaling for reduced motion.'],
  ['stacking', 'Stacking sticky cards', 'Scroll to pile three cards with staggered sticky offsets.', 'Stack cards using position: sticky and distinct top offsets. Keep the document order and make the final card readable on narrow screens. Add enough end space for the stack to form.'],
  ['snap', 'Scroll-snap carousel', 'Swipe sideways, use arrow keys, or run the auto-scroll demo.', 'Create a tactile CSS scroll-snap carousel. Use mandatory x snapping and inline scroll padding, preserve native touch/keyboard scrolling, and temporarily disable snap during programmatic playback.'],
] as const;

export const baseVfx = [
  ['impact', 'Impact-frame CTA', 'Click to register a hit with a single-frame inversion and burst lines.', 'On deliberate click, display one frame of high-contrast inversion and a short SVG line burst. Add a cooldown and a text status. Skip the flash and burst for reduced motion.'],
  ['slash', 'Katana slash card', 'Hover, focus, or tap to sweep a diagonal sheen across the card.', 'Build a dark card with a clipped diagonal pseudo-element. Animate the sheen with transform and opacity. Gate hover on fine pointers, provide focus and tap triggers, and hide it with reduced motion.'],
  ['speedlines', 'Speedline focus badge', 'Focus or activate the badge to reveal radial action lines.', 'Create an SVG radial speedline layer behind a focusable toggle. Show it on keyboard focus and pressed state. Keep it decorative and use aria-pressed and a text status for the actual state.'],
  ['hitstop', 'Hit-stop form validation', 'Submit an invalid email to see a three-frame pause and damped shake.', 'Provide inline validation with aria-invalid and persistent error text. On invalid submission, hold the error state for three rendered frames, then play a short damped horizontal shake. Keep focus on the field and skip motion if requested.'],
  ['spark', 'Spark burst bookmark', 'Toggle the bookmark to trigger a geometric particle burst.', 'Use an aria-pressed bookmark button. On toggle, play an SVG particle burst made from small geometric shapes. Update label and status immediately. Disable the decorative burst in reduced motion.'],
  ['chromatic', 'Chromatic split card', 'Move a pointer across the title or activate a fixed split.', 'Make an RGB text offset with two pseudo-elements. Map fine-pointer position to a few pixels of translate. Preserve normal text contrast, offer a click toggle and keyboard focus, and disable chromatic effects in reduced motion.'],
] as const;

export const labCounts = {
  motion: baseMotion.length + motionSpecimens.length,
  scroll: baseScroll.length + scrollSpecimens.length,
  vfx: baseVfx.length + vfxSpecimens.length,
};
export const labTotal = Object.values(labCounts).reduce((total, count) => total + count, 0);
