#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const modified = path => stat(path).then(file => file.mtimeMs, () => 0);
const newestIn = async directory => {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const times = await Promise.all(entries.filter(entry => entry.isFile()).map(entry => modified(join(entry.parentPath, entry.name))));
  return Math.max(0, ...times);
};
const onPath = command => spawnSync('which', [command]).status === 0;

const helper = `target/release/einsager-transcribe${process.platform === 'win32' ? '.exe' : ''}`;
const bundle = `release/einsager-${process.platform}-${process.arch}`;
const [built, source, helperBuilt, helperSource, packaged] = await Promise.all([
  modified('apps/desktop/dist/main.cjs'), newestIn('apps/desktop/src'),
  modified(helper), newestIn('crates/transcription/src'), modified(bundle),
]);

const required = [
  ['Electron is installed', await modified('node_modules/electron/package.json') > 0, 'pnpm install --frozen-lockfile'],
  [`${helper} is newer than crates/transcription/src`, helperBuilt > helperSource, 'pnpm build'],
  ['apps/desktop/dist is newer than apps/desktop/src', built > source, 'pnpm build:ui'],
  ...(process.platform === 'linux' ? [['A display is available', Boolean(process.env.DISPLAY) || onPath('xvfb-run'), 'install xvfb, then prefix the test with xvfb-run -a']] : []),
];
const optional = [
  [`${bundle} is newer than apps/desktop/dist (pnpm test:packaged)`, packaged > built, 'pnpm package'],
  ...(process.platform === 'linux' ? [['xdotool is installed (pnpm test:linux)', onPath('xdotool'), 'sudo apt-get install -y xdotool']] : []),
];
for (const [name, passed, fix] of required) console.log(`${passed ? 'ok  ' : 'FAIL'} ${name}${passed ? '' : `. Run: ${fix}`}`);
for (const [name, passed, fix] of optional) console.log(`${passed ? 'ok  ' : 'skip'} ${name}${passed ? '' : `. Run: ${fix}`}`);
process.exitCode = required.every(([, passed]) => passed) ? 0 : 1;
