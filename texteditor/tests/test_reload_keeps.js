// A reload (an edit to the app's source, F5) brings every tab back as it was:
// the files open, an unsaved Untitled tab with its text, a file edited and not
// saved with its edits, the carets and the active tab, and no "recovered from a
// previous session" offer, which is for a crash (app.keep, lib/app.js).
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_reload_keeps.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';

const { draft } = reloadedFrom();
waitFor(() => app.state && app.state.ready, 'the reloaded page is ready');

const docs = app.tabs.docs.map((d) => ({ title: d.title, dirty: !!d.dirty, text: d.text }));
eq(docs, [
  { title: 'a.txt', dirty: false, text: 'alpha line\n' },
  { title: 'b.txt', dirty: true, text: 'beta line, edited\n' },
  { title: draft, dirty: true, text: 'a draft nobody saved' },
], 'every tab came back, unsaved text included, in order');
eq(app.activeDoc().title, draft, 'the draft is still the active tab');
const t = app.activeTextarea();
eq([t.selectionStart, t.selectionEnd], [2, 7], 'its selection is where it was');
eq(app.session.pendingRecovery.length, 0, 'no recovery offer after a reload');
eq(document.querySelector('.te-recovery-banner').classList.contains('hidden'), true,
   'the recovery banner stays hidden');

console.log('test_reload_keeps PASSED');
