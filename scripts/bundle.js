// Requirements
import { execFileSync } from 'child_process';
import {
    cpSync, mkdirSync, readFileSync, rmSync, writeFileSync,
} from 'fs';


// Constants
const BUILD = 'build';

const COPIED = ['src', 'package.json', 'package-lock.json', 'LICENSE', 'NOTICE', 'README.md'];

const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';


// Main
const main = () => {
    const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'));
    rmSync(BUILD, { recursive: true, force: true });
    mkdirSync(BUILD);
    COPIED.forEach((path) => { cpSync(path, `${BUILD}/${path}`, { recursive: true }); });

    const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
    writeFileSync(`${BUILD}/manifest.json`, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);

    // The extension carries its own dependencies: the desktop app installs nothing
    execFileSync(NPM, ['ci', '--omit=dev', '--ignore-scripts'], { cwd: BUILD, stdio: 'inherit', shell: process.platform === 'win32' });
    execFileSync(NPM, ['exec', '--', 'mcpb', 'pack', BUILD, `${name}.mcpb`], { stdio: 'inherit', shell: process.platform === 'win32' });
    rmSync(BUILD, { recursive: true, force: true });
};


// Run
main();
