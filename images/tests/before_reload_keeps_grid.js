// The first page of test_reload_keeps_grid.js: what is on screen when it reloads.

import { app, waitFor, fixtureDir, reloadPage } from '/lib/test.js';
import { png, shown } from '/app/tests/images.js';

const path = require('path');

const dir = fixtureDir({ 'big.png': png(2400, 1600), 'small.png': png(300, 200) });

// (A photo was open first: the reload goes back to the grid, not to it.)
app.openPath(path.join(dir, 'big.png'));
shown(app, waitFor, 'big.png', 'the photo opens');
app.openFolder(dir, { select: path.join(dir, 'small.png') });
waitFor(() => app.folder.items.length === 2, 'the folder lists');

reloadPage({ dir });
