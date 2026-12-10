// A recording still running when the page goes (the window closed, Quit, an
// update to the app) is saved as Stop would save it: what was said is never
// lost to a close. Here the page reloads mid-recording, and the reloaded
// Recorder lists the recording, its audio and marker kept.
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_close_saves.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, reloadedFrom } from '/lib/test.js';

const fs = require('fs');
const path = require('path');

const { dir } = reloadedFrom();

const wavs = fs.readdirSync(dir).filter((f) => f.endsWith('.wav'));
eq(wavs.length, 1, 'the recording was written as the page went');
const meta = JSON.parse(fs.readFileSync(path.join(dir, wavs[0].replace(/\.wav$/, '.json')), 'utf8'));
assert(meta.duration >= 0.45 && meta.duration < 1, `its audio kept (${meta.duration}s)`);
eq(meta.markers.map((m) => m.label), ['Before the close'], 'its marker kept');
waitFor(() => app.list && app.list.items.length === 1, 'the reloaded Recorder lists it');
eq(app.state.recording, false, 'and is not recording');

console.log('test_close_saves PASSED');
