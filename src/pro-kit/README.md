# UIDesignMD Engineering Pack

Choose one directory under `systems/`. Copy its `CLAUDE.md` or `.cursorrules` into the project root. Import its `theme.css` after Tailwind v4 and apply the accompanying UI rules. The token packs include the source notice in `MIT-VoltAgent.txt`.

## Components

The interaction kit includes tactile buttons, reading progress, and SVG bookmark feedback. CSS is shared by both React and browser-native implementations. It reserves the scroll viewport, layers decoration outside document flow, and respects reduced motion.

### React

Use React 18 or later. Import `components/components.css` (or `components/tailwind.css` for token adapters), then import the components.

```jsx
import { useState } from 'react';
import { BookmarkButton, PressButton, ReadingProgress } from './components/react.mjs';
import './components/components.css';

export function ArticleTools({ article, publish }) {
  const [saved, setSaved] = useState(false);
  return <>
    <PressButton onClick={publish}>Publish</PressButton>
    <ReadingProgress label="Article reading progress" height="24rem">
      {article}
    </ReadingProgress>
    <BookmarkButton pressed={saved} onChange={setSaved} />
  </>;
}
```

Use the stable accessible label on the toggle and communicate its state with `aria-pressed`. Connect `onChange` to your persistent state if the bookmark should survive a reload.

### Vanilla CSS and JavaScript

Add the `uid-press` class to an existing button for tactile feedback. For a reading viewport, use a native `<progress max="100" value="0">` with an accessible name, a focusable `.uid-reader__viewport`, and a single wrapper inside the viewport. Call `observeReadingProgress(viewport, progress)`. The returned cleanup removes the observer and scroll listener.

For a bookmark, use a `button.uid-bookmark[aria-pressed="false"]` with an optional `svg.uid-bookmark__spark[aria-hidden="true"]`. Call `bindBookmark(button, onChange)` and feed back the authoritative state through the binding’s `setPressed(pressed, true)` method. Call `destroy()` when the button unmounts.

## Audit

Paste `UI-AUDIT.md` into a coding assistant or import it into Notion. Check each relevant pattern in a running browser. Record the inspected route and visible evidence. Mark irrelevant items as N/A and keep a reason beside each.
