// The first page of test_reload_keeps.js: what is on screen when it reloads.

import { app, waitFor, fixtureDir, reloadPage } from '/lib/test.js';

const path = require('path');

waitFor(() => app.state && app.state.ready, 'app ready');

const dir = fixtureDir({ 'a.txt': 'alpha line\n', 'b.txt': 'beta line\n' });
let opened = false;
app.openFiles([path.join(dir, 'a.txt'), path.join(dir, 'b.txt')]).then(() => { opened = true; });
waitFor(() => opened && app.tabs.docs.length === 2, 'both files open');

// b.txt edited, not saved.
const b = app.tabs.findByPath(path.join(dir, 'b.txt'));
app.tabs.activate(b.id);
const ta = app.activeTextarea();
ta.value = 'beta line, edited\n';
ta.dispatchEvent(new Event('input'));
waitFor(() => b.dirty, 'b.txt is dirty');

// An Untitled tab with a draft, its caret inside the text, left active.
const draft = app.newTab({ text: 'a draft nobody saved' });
waitFor(() => app.activeDoc() === draft, 'the draft is active');
const dta = app.activeTextarea();
dta.setSelectionRange(2, 7);
dta.dispatchEvent(new Event('select'));

reloadPage({ draft: draft.title });
