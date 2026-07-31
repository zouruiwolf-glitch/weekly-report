import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';
const npxCmd = isWindows ? 'npx.cmd' : 'npx';
const baseUrl = 'http://127.0.0.1:8080';

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawnCommand(command, args, {
      cwd: process.cwd(),
      stdio: 'inherit',
      ...options,
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} ${args.join(' ')} exited with code ${code}`));
      }
    });
  });
}

function quoteWindowsArg(value) {
  return `"${String(value).replace(/"/g, '\\"')}"`;
}

function spawnCommand(command, args, options) {
  if (!isWindows) return spawn(command, args, options);

  const commandLine = [command, ...args.map(quoteWindowsArg)].join(' ');
  return spawn(commandLine, [], { ...options, shell: true });
}

async function waitForServer(url, timeoutMs = 60_000) {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) return;
    } catch {
      // Preview server is still starting.
    }

    await delay(500);
  }

  throw new Error(`Timed out waiting for ${url}`);
}

function stopProcessTree(child) {
  if (!child?.pid || child.killed) return;

  if (isWindows) {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
}

await run(npmCmd, ['run', 'build']);

const server = spawnCommand(npxCmd, ['vite', 'preview', '--host', '127.0.0.1', '--port', '8080'], {
  cwd: process.cwd(),
  stdio: 'inherit',
});

try {
  await waitForServer(baseUrl);
  await run(npxCmd, ['playwright', 'test', '-c', 'tests/e2e/playwright.config.ts']);
} finally {
  stopProcessTree(server);
}
