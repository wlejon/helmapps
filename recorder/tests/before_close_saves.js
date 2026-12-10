// The first page of test_close_saves.js: what is on screen when it reloads.

import { app, settle, eq, fixtureDir, reloadPage } from '/lib/test.js';

const dir = fixtureDir({});
app.settings.set('recordingsDir', dir);   // the reloaded page looks there too
await app.setRecordingsDir(dir);
eq(app.list.items.length, 0, 'starts with an empty library');

app.startRecording({ sampleRate: 16000, live: false, autoFeed: false });
const engRate = bro.mic && typeof bro.mic.engineRate === 'function' ? bro.mic.engineRate() : 48000;
const halfSec = new Float32Array(Math.round(engRate * 0.5));
for (let i = 0; i < halfSec.length; i++) halfSec[i] = 0.6 * Math.sin((2 * Math.PI * 440 * i) / engRate);
app.capture.feed(halfSec, engRate);
settle(60);
app.addMarker('Before the close');
assert(app.state.recording && app.capture.duration >= 0.45, `recording, ${app.capture.duration}s in`);

reloadPage({ dir });
