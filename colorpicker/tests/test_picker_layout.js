// The picker's two cards at every width a window can have: the color surface is
// not stretched, and nothing runs over the edge of its card or the window.

import { settle } from '/lib/test.js';

const box = (e) => e.getBoundingClientRect();

for (const width of [680, 800, 940, 980, 1060, 1440, 1920]) {
  resize(width, 720);
  settle();
  const [surface, formats] = document.querySelector('.cp-top-grid').children;
  const canvas = document.querySelector('.cp-plane-canvas'), c = box(canvas);
  const stretch = (c.width / canvas.width) / (c.height / canvas.height);
  assert(stretch > 0.8 && stretch < 1.25, `${width}px: the surface is stretched ${stretch.toFixed(2)} times`);
  const views = box(document.querySelector('.toolbar .segmented'));
  assert(views.right <= width, `${width}px: the toolbar ends at ${views.right}`);
  for (const card of [surface, formats]) {
    const b = box(card);
    assert(b.right <= width, `${width}px: a card ends at ${b.right}`);
    for (const e of card.querySelectorAll('*')) {
      const r = box(e);
      assert(!r.width || r.right <= b.right + 1, `${width}px: ${e.tagName}.${e.className} ends at ${r.right}, its card at ${b.right}`);
    }
  }
}
