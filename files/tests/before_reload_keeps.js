// The first page of test_reload_keeps.js: what is on screen when it reloads.

import { app, waitFor, fixtureDir, reloadPage } from '/lib/test.js';

const path = require('path');

const files = {};
for (let i = 0; i < 300; i++) files[`many/f${String(i).padStart(3, '0')}.txt`] = 'x';
files['other/a.txt'] = 'a';
const dir = fixtureDir(files);
const many = path.join(dir, 'many');
const other = path.join(dir, 'other');

waitFor(() => !!app.state, 'app up');
let opened = false;
app.model.openPath(other).then(() => app.model.openPath(many)).then(() => { opened = true; });
waitFor(() => opened && app.state.currentPath === many && app.list.items.length === 300, 'the big folder, after another');
app.views.setViewMode('list', { save: false });
const picks = [path.join(many, 'f200.txt'), path.join(many, 'f201.txt')];
app.list.select(picks, { scroll: true });
advanceTime(16);
const scrolled = app.list.scroller.scrollTop;
assert(scrolled > 0, `scrolled down to the selection (${scrolled})`);
app.state.clipboard = { mode: 'copy', paths: [picks[0]] };

reloadPage({ many, other, picks, scrolled });
