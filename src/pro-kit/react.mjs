import { createElement as h, useEffect, useId, useRef } from 'react';
import { observeReadingProgress, playBookmarkBurst } from './vanilla.mjs';

export function PressButton({ children, className = '', type = 'button', ...props }) {
  return h('button', { ...props, type, className: `uid-press ${className}`.trim() }, children);
}

export function ReadingProgress({ children, label, height, className = '' }) {
  const frame = useRef(null);
  const progress = useRef(null);
  const labelId = useId();
  useEffect(() => observeReadingProgress(frame.current, progress.current), []);
  return h('section', { className: `uid-reader ${className}`.trim(), 'aria-labelledby': labelId },
    h('span', { id: labelId }, label),
    h('progress', { ref: progress, className: 'uid-reader__progress', value: 0, max: 100, 'aria-labelledby': labelId }),
    h('div', {
      ref: frame,
      className: 'uid-reader__viewport',
      role: 'region',
      tabIndex: 0,
      'aria-labelledby': labelId,
      style: height ? { '--uid-reader-height': height } : undefined,
    }, h('div', null, children)),
  );
}

export function BookmarkButton({ pressed, onChange, children = 'Bookmark', className = '', ...props }) {
  const button = useRef(null);
  const previous = useRef(pressed);
  useEffect(() => {
    const wasPressed = previous.current;
    previous.current = pressed;
    if (pressed && !wasPressed) return playBookmarkBurst(button.current);
  }, [pressed]);
  return h('button', {
    ...props, ref: button, type: 'button', className: `uid-bookmark ${className}`.trim(),
    'aria-pressed': pressed,
    onClick: (event) => {
      props.onClick?.(event);
      if (!event.defaultPrevented) onChange(!pressed);
    },
  }, h('span', null, children), h('svg', {
    className: 'uid-bookmark__spark', viewBox: '0 0 144 96', fill: 'currentColor', 'aria-hidden': true,
  }, h('path', { d: 'm9 29 8 5-8 5zm20-19 5 4-5 5-5-5zm77 0 4 8-8-3zm22 43 8 4-8 4zm-21 28 5 4-5 5-5-5zm-74-4 4 8-8-3z' })));
}
