// A reload (an edit to the app's source, F5) puts back what was on screen: the
// photo, zoomed, panned and turned as it was, rather than the last folder's
// grid (app.keep, lib/app.js). test_reload_keeps_grid.js is the same of a grid.
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_reload_keeps.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';
import { shown } from '/app/tests/images.js';

const was = reloadedFrom();

shown(app, waitFor, 'big.png', 'the same photo is back');
waitFor(() => !app.viewer.pic.placeholder, 'the full picture, not its preview');
eq(app.state.mode, 'image', 'the photo view, not the grid');
const now = app.viewer.model();
eq([now.fit, now.scale, now.rotation, Math.round(now.panX), Math.round(now.panY)],
   [false, was.scale, 90, Math.round(was.panX), Math.round(was.panY)],
   'its zoom, turn and pan are as they were');

console.log('test_reload_keeps PASSED');
