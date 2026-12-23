/**
 * Shared browser & CLI helpers for smoke-test and render-previews.
 * Automatically reuses system Chrome / Edge on Windows/macOS/Linux when available
 * so local runs never stall downloading chrome-headless-shell.
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');

export function detectBrowserExecutable() {
  const envPath = process.env.REMOTION_BROWSER_EXECUTABLE;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          ]
        : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];

  return candidates.find((p) => fs.existsSync(p)) || null;
}

export function runRemotionCli(args) {
  const cliJs = path.join(ROOT_DIR, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  const browserExec = detectBrowserExecutable();
  const fullArgs = [cliJs, ...args];
  if (browserExec && !args.some((a) => a.startsWith('--browser-executable='))) {
    fullArgs.push(`--browser-executable=${browserExec}`);
  }
  const res = spawnSync(process.execPath, fullArgs, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(`Remotion CLI failed (exit ${res.status}): ${args.join(' ')}`);
  }
}
