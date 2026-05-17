// codex-image-gen/tests/test_server_lifecycle.cjs
// Locks the gallery-server lifecycle (root-cause fix for the owner-PID bug):
//   A) never opened in a browser  -> frees the port after NOOPEN window
//   B) a browser tab is open (WS) -> stays alive past NOOPEN; closing the
//      tab frees the port within GRACE   (never dies mid-use)
//   C) a silent / half-open WS    -> reaped by heartbeat, port still freed
// Durations are env-tunable so the test runs in ~seconds; production
// defaults stay long.
const assert = require('assert');
const cp = require('child_process');
const net = require('net');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const os = require('os');

const SERVER = path.join(__dirname, '..', 'scripts', 'server.cjs');

function spawnServer(extraEnv) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cig-lc-'));
  fs.mkdirSync(path.join(dir, 'images'));
  const child = cp.spawn(process.execPath, [SERVER], {
    env: { ...process.env, CIG_DIR: dir, CIG_HOST: '127.0.0.1',
           CIG_PORT: String(50000 + Math.floor(Math.random() * 9000)),
           ...extraEnv },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const ready = new Promise((resolve) => {
    let out = '';
    child.stdout.on('data', (c) => {
      out += c;
      const m = out.match(/\{"type":"server-started"[^\n]*\}/);
      if (m) resolve(JSON.parse(m[0]).port);
    });
  });
  return { child, ready };
}

function exited(child) {
  return new Promise((resolve) => child.once('exit', (code) => resolve(code)));
}
function stillRunningAfter(child, ms) {
  return new Promise((resolve) => {
    let alive = true;
    child.once('exit', () => { alive = false; });
    setTimeout(() => resolve(alive), ms);
  });
}
function openWsClient(port) {
  return new Promise((resolve, reject) => {
    const sock = net.connect(port, '127.0.0.1', () => {
      const key = crypto.randomBytes(16).toString('base64');
      sock.write('GET / HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\n' +
        'Connection: Upgrade\r\nSec-WebSocket-Key: ' + key +
        '\r\nSec-WebSocket-Version: 13\r\n\r\n');
    });
    sock.once('data', (d) => {
      if (/101/.test(d.toString())) resolve(sock);
      else reject(new Error('no 101: ' + d));
    });
    sock.on('error', reject);
  });
}
// What a browser sends when the tab closes: a masked WebSocket CLOSE frame.
function closeWs(sock) {
  const mask = crypto.randomBytes(4);
  sock.write(Buffer.concat([Buffer.from([0x88, 0x80]), mask]));
}

async function scenarioA() {
  // No client ever connects -> server frees the port after NOOPEN.
  const { child, ready } = spawnServer({
    CIG_NOOPEN_MS: '400', CIG_LC_MS: '50' });
  await ready;
  const code = await Promise.race([
    exited(child),
    new Promise((_, rej) => setTimeout(() => rej(new Error(
      'A: server did NOT free the port when never opened')), 4000)),
  ]);
  assert.strictEqual(code, 0, 'A: clean exit');
  console.log('  A ok: never-opened server frees the port');
}

async function scenarioB() {
  // A connected WS client keeps the server alive PAST the no-open window
  // (without it the server would have died) -> never dies mid-use.
  // Closing the tab then frees the port within GRACE.
  const { child, ready } = spawnServer({
    CIG_NOOPEN_MS: '1500', CIG_GRACE_MS: '300', CIG_LC_MS: '50',
    CIG_HEARTBEAT_MS: '999999' });
  const port = await ready;
  const sock = await openWsClient(port);
  const aliveAfterNoopen = await stillRunningAfter(child, 2500);
  assert.strictEqual(aliveAfterNoopen, true,
    'B: open tab must keep server alive past the no-open window');
  closeWs(sock);                       // browser tab closes
  const code = await Promise.race([
    exited(child),
    new Promise((_, rej) => setTimeout(() => rej(new Error(
      'B: server did NOT free the port after the tab closed')), 4000)),
  ]);
  assert.strictEqual(code, 0, 'B: clean exit after tab closed');
  console.log('  B ok: open tab keeps it alive; closing frees the port');
}

async function scenarioC() {
  // A silent / half-open WS (never answers heartbeat PING) must be reaped
  // so it can never pin the port forever.
  const { child, ready } = spawnServer({
    CIG_NOOPEN_MS: '999999', CIG_GRACE_MS: '200', CIG_LC_MS: '50',
    CIG_HEARTBEAT_MS: '150' });
  const port = await ready;
  await openWsClient(port);            // connect, then stay totally silent
  const code = await Promise.race([
    exited(child),
    new Promise((_, rej) => setTimeout(() => rej(new Error(
      'C: zombie WS pinned the port; heartbeat did not reap it')), 5000)),
  ]);
  assert.strictEqual(code, 0, 'C: clean exit after zombie reaped');
  console.log('  C ok: silent/zombie WS reaped; port freed');
}

(async () => {
  await scenarioA();
  await scenarioB();
  await scenarioC();
  console.log('server lifecycle tests passed');
  process.exit(0);
})().catch((e) => { console.error(String(e && e.message || e)); process.exit(1); });
