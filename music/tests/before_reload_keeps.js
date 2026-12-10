// The first page of test_reload_keeps.js: what is on screen when it reloads.

import { app, waitFor, fixtureDir, reloadPage } from '/lib/test.js';
import { wav, useLibrary } from '/app/tests/fixtures.js';

const tree = {};
for (let t = 1; t <= 40; t++) {
  const n = String(t).padStart(2, '0');
  tree[`Band/Album/${n}.wav`] = wav(8, { info: { title: `Song ${n}`, artist: 'Band', album: 'Album', track: t } });
}
useLibrary(app, fixtureDir(tree));
app.startScan();
waitFor(() => app.library.lastScan && app.library.songs().length === 40, 'the scan');

const album = app.library.albums()[0];
app.go('albums');
app.go('album', album.key);
waitFor(() => app.views.active && app.views.active.items.length === 40, 'the album open');
const list = app.views.active;
const picks = [album.songs[30].path, album.songs[31].path];
list.select(picks, { scroll: true });
advanceTime(16);
const scrolled = list.scroller.scrollTop;
assert(scrolled > 0, `scrolled down to the selection (${scrolled})`);

app.playSongs(album.songs, 2);
waitFor(() => app.player.playing, 'play');
app.player.seek(3);
waitFor(() => app.player.readPosition() >= 3, 'the seek');

reloadPage({ album: album.key, picks, scrolled });
