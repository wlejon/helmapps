// A reload with a folder's grid on screen comes back to that grid, the same
// photo selected (app.keep, lib/app.js).
//
// In two parts, as test_reload_keeps.js: before_reload_keeps_grid.js in the
// first page, then this in the reloaded one.

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';

const path = require('path');

const { dir } = reloadedFrom();

waitFor(() => app.state.mode === 'grid' && app.folder.dir === dir && app.folder.items.length === 2,
        'the folder grid is back');
eq(app.state.path, path.join(dir, 'small.png'), 'with the same photo selected');

console.log('test_reload_keeps_grid PASSED');
