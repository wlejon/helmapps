// A reload (an edit to the app's source, F5) puts Files back where it was:
// the folder, Back / Forward, the selection, the scroll position and a copy
// waiting to be pasted (app.keep, lib/app.js).
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_reload_keeps.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';

const { many, other, picks, scrolled } = reloadedFrom();

waitFor(() => app.state && app.state.currentPath === many && app.list.items.length === 300 &&
        app.list.selection.size === 2, 'the same folder, its selection back');
eq([...app.list.selection].sort(), picks, 'the same two files selected');
eq(app.state.backStack, [other], 'Back still leads to the folder before');
eq(app.state.clipboard, { mode: 'copy', paths: [picks[0]] }, 'the copy still waits to be pasted');
eq(Math.round(app.list.scroller.scrollTop), Math.round(scrolled), 'scrolled where it was');

console.log('test_reload_keeps PASSED');
