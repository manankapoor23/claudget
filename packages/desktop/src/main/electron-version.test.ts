import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

// electron-builder.yml pins electronVersion by hand (workspaces hoist electron
// out of its sight). It drifted once: the devDependency was bumped for a
// security fix while builds kept packaging the old Electron.
describe('the Electron that gets packaged', () => {
  const root = path.resolve(__dirname, '../..');
  const pinned = /^electronVersion:\s*(\S+)\s*$/m.exec(
    fs.readFileSync(path.join(root, 'electron-builder.yml'), 'utf8'),
  )?.[1];
  const installed = (
    createRequire(path.join(root, 'package.json'))('electron/package.json') as { version: string }
  ).version;

  it('is the installed electron, so a dependency bump reaches the app', () => {
    expect(pinned).toBe(installed);
  });
});
