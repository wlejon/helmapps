// The first page of test_reload_keeps.js: one tab split in two, a shell in each
// with a variable of its own.

import { app, waitFor, eq, writeSettings, requireApp } from './lib/harness.js';
import { reloadPage } from '/lib/test.js';

if (process.platform === 'win32') {
    skipTest('the shell steps are POSIX sh');
} else if (requireApp()) {
    writeSettings({ confirmClose: 'never', profiles: { list: [{ name: 'Sh', command: '/bin/sh', args: [] }] } });
    const ws = app.workspace;
    const first = ws.tabs[0];
    const t1 = ws.openTab({ profile: 'Sh' });
    const left = t1.panes()[0];
    ws.splitPane({ profile: 'Sh', direction: 'right' });
    const right = t1.panes()[1];
    ws.closeTab(first);
    eq(ws.tabs.length, 1, 'one tab, split in two');
    left.el.write('X=41; echo READY-$X\r');
    right.el.write('Y=7; echo READY-$Y\r');
    waitFor(() => left.el.screenText().includes('READY-41') && right.el.screenText().includes('READY-7'), 'both shells up');
    const pids = [left.el.pid, right.el.pid];
    assert(pids[0] > 0 && pids[1] > 0 && pids[0] !== pids[1], 'two shells: ' + pids);

    reloadPage({ pids });
}
