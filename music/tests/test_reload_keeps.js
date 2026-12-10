// A reload (an update to the app, F5) does not stop the music: the song goes
// on playing from where it was, and the page comes back as it was: the
// album open, Back still leading to Albums, the selection and the scroll
// (app.keep, lib/app.js). A restart, by contrast, resumes paused
// (test_resume).
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_reload_keeps.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';

const { album, picks, scrolled } = reloadedFrom();

waitFor(() => app.player && app.player.playing, 'still playing after the reload');
// (It plays before the library is in, under its file's name until then.)
waitFor(() => app.player.current.title === 'Song 03', 'the same song');
const at = app.player.readPosition();
assert(at >= 2.9 && at < 6, `from where it was (${at})`);
waitFor(() => app.views.active && app.views.active.items.length === 40 && app.views.active.selection.size === 2,
  'the album back, its selection with it');
eq(app.state.view, 'album', 'the album page');
eq(app.state.arg, album, 'the same album');
eq(app.state.history.map((h) => h.view).slice(-1), ['albums'], 'Back still leads to Albums');
eq([...app.views.active.selection].sort(), picks.slice().sort(), 'the same two songs selected');
eq(Math.round(app.views.active.scroller.scrollTop), Math.round(scrolled), 'scrolled where it was');

console.log('test_reload_keeps PASSED');
