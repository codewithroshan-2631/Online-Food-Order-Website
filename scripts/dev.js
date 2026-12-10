const { spawn } = require('child_process');

const isWindows = process.platform === 'win32';
const shell = isWindows
  ? (process.env.ComSpec || 'C:\\Windows\\System32\\cmd.exe')
  : '/bin/sh';
const shellArgs = isWindows ? ['/d', '/s', '/c'] : ['-c'];

const commands = [
  ['server', 'npm run dev --prefix server'],
  ['client', 'npm run dev --prefix client'],
];

let stopping = false;
const children = commands.map(([name, command]) => {
  const child = spawn(shell, [...shellArgs, command], {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
  });

  child.on('error', (error) => {
    console.error(`[${name}] Failed to start: ${error.message}`);
    stop(1);
  });

  child.on('exit', (code, signal) => {
    if (!stopping) {
      console.error(`[${name}] exited${signal ? ` (${signal})` : ` with code ${code}`}`);
      stop(code || 1);
    }
  });

  return child;
});

function stop(exitCode) {
  if (stopping) return;
  stopping = true;
  children.forEach((child) => {
    if (!child.killed) child.kill();
  });
  process.exitCode = exitCode;
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
