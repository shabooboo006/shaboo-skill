// codex-image-gen/tests/test_server_watch.cjs
const assert = require('assert');
const fs = require('fs'); const os = require('os'); const path = require('path');
const http = require('http');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cig-'));
fs.mkdirSync(path.join(dir, 'images'));
process.env.CIG_DIR = dir;
process.env.CIG_HOST = '127.0.0.1';
process.env.CIG_PORT = String(50000 + Math.floor(Math.random() * 9000));

const s = require('../scripts/server.cjs');
const server = s.startServer();

setTimeout(() => {
  // manifest reflects images dir
  http.get(`http://127.0.0.1:${process.env.CIG_PORT}/manifest.json`, (res) => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => {
      const m = JSON.parse(d);
      assert.ok(Array.isArray(m.images));
      // saveAnnotations writes annotations.json
      s.saveAnnotations({ items: [{ image: 'g1-v1-001.png',
        rects: [{ x: 0.1, y: 0.2, w: 0.3, h: 0.4 }], note: 'fix sky' }] });
      const saved = JSON.parse(fs.readFileSync(path.join(dir, 'annotations.json')));
      assert.strictEqual(saved.items[0].note, 'fix sky');
      console.log('server watch/annotation tests passed');
      process.exit(0);
    });
  });
}, 300);
setTimeout(() => { console.error('timeout'); process.exit(1); }, 5000);
