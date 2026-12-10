// A reload (an update to term, F5) keeps the shells: each running one is
// parked with the engine in pagehide and taken back by the reloaded page,
// the same process with its state and screen, in the same tabs and splits.
//
// The page reloads once the script driving it has returned, so this is in two
// parts: before_reload_keeps.js in the first page, then this in the reloaded one
// (reloadPage / reloadedFrom, lib/test.js).

import { app, waitFor, eq, requireApp } from './lib/harness.js';
import { reloadedFrom } from '/lib/test.js';

if (process.platform === 'win32') {
    skipTest('the shell steps are POSIX sh');
} else if (requireApp()) {
    const { pids } = reloadedFrom();
    const ws = app.workspace;
    waitFor(() => ws.tabs.length === 1 && ws.tabs[0].panes().length === 2, 'the same tab and split back');
    const [left, right] = ws.tabs[0].panes();
    eq([left.el.pid, right.el.pid], pids, 'the same two shells');
    assert(left.el.screenText().includes('READY-41'), 'with what they showed');
    left.el.write('echo SUM-$((X+1))\r');
    right.el.write('echo SUM-$((Y+1))\r');
    waitFor(() => left.el.screenText().includes('SUM-42') && right.el.screenText().includes('SUM-8'), 'and their state');
    runFrames(200, { stepMs: 16 });   // past the engine's grace for unadopted sessions
    for (const pid of pids) {
        let alive = true;
        try { process.kill(pid, 0); } catch (_) { alive = false; }
        assert(alive, 'shell ' + pid + ' still runs');
    }
    eq(ws.tabs.length, 1, 'no extra tab opened by the reload');
    console.log('test_reload_keeps PASSED');
}
