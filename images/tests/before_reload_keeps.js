// The first page of test_reload_keeps.js: what is on screen when it reloads.

import { app, waitFor, fixtureDir, reloadPage } from '/lib/test.js';
import { png, shown } from '/app/tests/images.js';

const path = require('path');

const dir = fixtureDir({ 'big.png': png(2400, 1600), 'small.png': png(300, 200) });

app.openPath(path.join(dir, 'big.png'));
shown(app, waitFor, 'big.png', 'the photo opens');
app.viewer.rotate(90);
app.viewer.zoomTo(1.5, { x: 100, y: 80 });
const was = app.viewer.model();
assert(!was.fit && was.rotation === 90, `zoomed and turned before the reload (${JSON.stringify(was)})`);

reloadPage({ scale: was.scale, panX: was.panX, panY: was.panY });
