// The now-playing bar at every width a window can have: the controls are in
// the middle of it, the song has room to be read, and nothing runs over.

import { settle } from '/lib/test.js';

const box = (sel) => document.querySelector(sel).getBoundingClientRect();

for (const width of [640, 680, 800, 1100, 1440, 1920]) {
  resize(width, 720);
  settle();
  const play = box('.mu-np-play'), song = box('.mu-np-song'), center = box('.mu-np-center'), right = box('.mu-np-right');
  const off = (play.left + play.right) / 2 - width / 2;
  assert(Math.abs(off) <= 1, `${width}px: the play button is ${off}px off the middle`);
  assert(song.width >= 140, `${width}px: the song has only ${song.width}px`);
  assert(song.right <= center.left && center.right <= right.left && right.right <= width, `${width}px: the parts are apart, inside the window`);
  for (const sel of ['.mu-np-center', '.mu-np-right', '.mu-np-controls']) {
    const b = box(sel);
    for (const c of document.querySelector(sel).children) {
      const r = c.getBoundingClientRect();
      assert(!r.width || (r.left >= b.left - 1 && r.right <= b.right + 1), `${width}px: ${c.className} runs out of ${sel}: ${r.left}..${r.right} in ${b.left}..${b.right}`);
    }
  }
}
