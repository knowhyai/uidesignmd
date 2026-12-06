import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BookmarkButton, PressButton, ReadingProgress } from '../src/pro-kit/react.mjs';

test('Pro React components provide native controls and accessible server markup', () => {
  const bookmark = renderToStaticMarkup(createElement(BookmarkButton, { pressed: true, onChange() {} }));
  assert.match(bookmark, /aria-pressed="true"/);
  assert.match(bookmark, /<svg[^>]+aria-hidden="true"/);
  const press = renderToStaticMarkup(createElement(PressButton, null, 'Press'));
  assert.match(press, /<button type="button"/);
  const reading = renderToStaticMarkup(createElement(ReadingProgress, { label: 'Reading' }, 'Content'));
  assert.match(reading, /<progress[^>]+max="100"/);
  assert.match(reading, /role="region" tabindex="0"/);
});
