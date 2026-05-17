const crypto = require('crypto');
const http = require('http');
const fs = require('fs');
const path = require('path');

const OPCODES = { TEXT: 0x01, CLOSE: 0x08, PING: 0x09, PONG: 0x0A };
const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function computeAcceptKey(k) {
  return crypto.createHash('sha1').update(k + WS_MAGIC).digest('base64');
}
function encodeFrame(opcode, payload) {
  const fin = 0x80, len = payload.length;
  let header;
  if (len < 126) { header = Buffer.alloc(2); header[1] = len; }
  else if (len < 65536) { header = Buffer.alloc(4); header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  header[0] = fin | opcode;
  return Buffer.concat([header, payload]);
}
function decodeFrame(buffer) {
  if (buffer.length < 2) return null;
  const b1 = buffer[1], opcode = buffer[0] & 0x0F, masked = (b1 & 0x80) !== 0;
  let len = b1 & 0x7F, off = 2;
  if (!masked) throw new Error('Client frames must be masked');
  if (len === 126) { if (buffer.length < 4) return null; len = buffer.readUInt16BE(2); off = 4; }
  else if (len === 127) { if (buffer.length < 10) return null; len = Number(buffer.readBigUInt64BE(2)); off = 10; }
  const dataOff = off + 4, total = dataOff + len;
  if (buffer.length < total) return null;
  const mask = buffer.slice(off, dataOff), data = Buffer.alloc(len);
  for (let i = 0; i < len; i++) data[i] = buffer[dataOff + i] ^ mask[i % 4];
  return { opcode, payload: data, bytesConsumed: total };
}

const PORT = process.env.CIG_PORT || (49152 + Math.floor(Math.random() * 16383));
const HOST = process.env.CIG_HOST || '127.0.0.1';
const URL_HOST = HOST === '127.0.0.1' ? 'localhost' : HOST;
const SESSION_DIR = process.env.CIG_DIR || process.cwd();
const IMAGES_DIR = path.join(SESSION_DIR, 'images');
const STATE_DIR = path.join(SESSION_DIR, '.server');
const MARKS_DIR = path.join(STATE_DIR, 'marks');
const ANNOTATIONS_FILE = path.join(SESSION_DIR, 'annotations.json');

// --- lifecycle: the gallery lives as long as a browser tab is watching it.
// No owner-PID anchor (the launching shell is ephemeral under agents and
// would kill the server instantly). Anchored on live WebSocket clients:
//   * >=1 client            -> stay up (never die mid-use)
//   * last client gone      -> exit after GRACE_MS (free the port)
//   * never opened          -> exit after NOOPEN_MS (free the port)
//   * silent/half-open WS    -> reaped by PING/PONG heartbeat
// All windows are env-tunable; production defaults are long.
const GRACE_MS = Number(process.env.CIG_GRACE_MS || 90000);
const NOOPEN_MS = Number(process.env.CIG_NOOPEN_MS || 1800000);
const HEARTBEAT_MS = Number(process.env.CIG_HEARTBEAT_MS || 30000);
const LC_MS = Number(process.env.CIG_LC_MS || 10000);

const MIME = { '.html':'text/html', '.js':'application/javascript',
  '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.webp':'image/webp' };

const galleryTemplate = fs.readFileSync(path.join(__dirname, 'gallery-template.html'), 'utf-8');
const helperScript = '<script>\n' + fs.readFileSync(path.join(__dirname, 'helper.js'), 'utf-8') + '\n</script>';

function listImages() {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs.readdirSync(IMAGES_DIR)
    .filter(f => /\.(png|jpe?g|webp)$/i.test(f))
    .map(f => ({ name: f,
      mtime: fs.statSync(path.join(IMAGES_DIR, f)).mtime.getTime() }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function handleRequest(req, res) {
  if (req.method === 'GET' && req.url === '/') {
    const html = galleryTemplate.replace('</body>', helperScript + '\n</body>');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }
  if (req.method === 'GET' && req.url === '/manifest.json') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ images: listImages() }));
  }
  if (req.method === 'GET' && req.url.startsWith('/images/')) {
    const rel = req.url.slice(8).split('?')[0];   // drop ?cache-buster
    const fp = path.join(IMAGES_DIR, path.basename(decodeURIComponent(rel)));
    if (!fs.existsSync(fp)) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    return res.end(fs.readFileSync(fp));
  }
  res.writeHead(404); res.end('Not found');
}

const clients = new Set();
let everConnected = false;
let lastClientGoneAt = null;

function dropClient(sock) {
  if (clients.delete(sock)) { try { sock.destroy(); } catch (_) {} }
  if (clients.size === 0 && everConnected && lastClientGoneAt === null)
    lastClientGoneAt = Date.now();
}
function broadcast(msg) {
  const frame = encodeFrame(OPCODES.TEXT, Buffer.from(JSON.stringify(msg)));
  for (const sock of clients) { try { sock.write(frame); } catch (_) { dropClient(sock); } }
}
function handleUpgrade(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key) return socket.destroy();
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n' +
    'Connection: Upgrade\r\nSec-WebSocket-Accept: ' + computeAcceptKey(key) + '\r\n\r\n');
  let buf = Buffer.alloc(0);
  socket._cigAlive = true;
  clients.add(socket);
  everConnected = true;
  lastClientGoneAt = null;
  socket.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length) {
      let r; try { r = decodeFrame(buf); } catch (_) { return dropClient(socket); }
      if (!r) break;
      buf = buf.slice(r.bytesConsumed);
      socket._cigAlive = true;
      if (r.opcode === OPCODES.TEXT) handleMessage(r.payload.toString());
      else if (r.opcode === OPCODES.CLOSE) { try { socket.end(); } catch (_) {} return dropClient(socket); }
      else if (r.opcode === OPCODES.PING) socket.write(encodeFrame(OPCODES.PONG, r.payload));
      // PONG: liveness already refreshed above.
    }
  });
  socket.on('close', () => dropClient(socket));
  socket.on('error', () => dropClient(socket));
}
function handleMessage(text) {
  let ev; try { ev = JSON.parse(text); } catch (_) { return; }
  if (ev.type === 'annotations') {
    const f = saveAnnotations(ev);
    console.log(JSON.stringify({ type: 'annotations-saved',
      count: (ev.items || []).length, file: f }));
  }
}

function saveAnnotations(ev) {
  if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });
  const items = (ev.items || []).map((it) => {
    const out = { image: it.image, strokes: it.strokes || [],
      note: (it.note || '').trim() };
    const m = /^data:image\/png;base64,(.+)$/.exec(it.markedPng || '');
    if (m && it.image) {
      if (!fs.existsSync(MARKS_DIR)) fs.mkdirSync(MARKS_DIR, { recursive: true });
      const base = path.basename(String(it.image)).replace(/\.[^.]+$/, '');
      const rel = path.join('.server', 'marks', base + '.marked.png');
      fs.writeFileSync(path.join(SESSION_DIR, rel), Buffer.from(m[1], 'base64'));
      out.marked_image = rel;   // pass THIS to codex_image.py --ref-image
    }
    return out;
  });
  fs.writeFileSync(ANNOTATIONS_FILE,
    JSON.stringify({ savedAt: Date.now(), items }, null, 2));
  return ANNOTATIONS_FILE;
}
function startServer() {
  if (!fs.existsSync(STATE_DIR)) fs.mkdirSync(STATE_DIR, { recursive: true });
  const server = http.createServer(handleRequest);
  server.on('upgrade', handleUpgrade);
  server.listen(PORT, HOST, () => {
    const info = { type: 'server-started', port: Number(PORT),
      url: 'http://' + URL_HOST + ':' + PORT, session_dir: SESSION_DIR };
    console.log(JSON.stringify(info));
    fs.writeFileSync(path.join(STATE_DIR, 'server-info'), JSON.stringify(info) + '\n');
  });
  if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });
  const debounce = new Map();
  const watcher = fs.watch(IMAGES_DIR, (_e, fn) => {
    if (!fn) return;
    clearTimeout(debounce.get(fn));
    debounce.set(fn, setTimeout(() => {
      debounce.delete(fn);
      console.log(JSON.stringify({ type: 'images-changed' }));
      broadcast({ type: 'reload' });
    }, 120));
  });
  watcher.on('error', () => {});

  const startedAt = Date.now();
  let hb, lc, down = false;
  function shutdown() {
    if (down) return;
    down = true;
    clearInterval(hb); clearInterval(lc);
    try { watcher.close(); } catch (_) {}
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  }
  hb = setInterval(() => {
    for (const s of clients) {
      if (s._cigAlive === false) { dropClient(s); continue; }
      s._cigAlive = false;
      try { s.write(encodeFrame(OPCODES.PING, Buffer.alloc(0))); }
      catch (_) { dropClient(s); }
    }
  }, HEARTBEAT_MS);
  hb.unref();
  lc = setInterval(() => {
    if (clients.size > 0) return;            // a tab is watching -> stay up
    const now = Date.now();
    if (!everConnected) {
      if (now - startedAt > NOOPEN_MS) shutdown();   // never opened
    } else if (lastClientGoneAt !== null && now - lastClientGoneAt > GRACE_MS) {
      shutdown();                                     // tab closed -> free port
    }
  }, LC_MS);
  lc.unref();
  return server;
}
if (require.main === module) startServer();
module.exports = { computeAcceptKey, encodeFrame, decodeFrame, OPCODES,
  listImages, startServer, saveAnnotations };
