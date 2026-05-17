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

// minimal valid 1x1 PNG
const PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=';

// an image served with a ?cache-buster query must still resolve (the focus
// view requests /images/<f>?t=<ts>); otherwise the enlarged image 404s.
fs.writeFileSync(path.join(dir, 'images', 'p.png'),
  Buffer.from(PNG_B64, 'base64'));

setTimeout(() => {
  http.get(`http://127.0.0.1:${process.env.CIG_PORT}/images/p.png?t=9`, (ir) => {
    assert.strictEqual(ir.statusCode, 200, 'cache-busted image must be 200');
    assert.strictEqual(ir.headers['content-type'], 'image/png');
    ir.resume();
  http.get(`http://127.0.0.1:${process.env.CIG_PORT}/manifest.json`, (res) => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => {
      const m = JSON.parse(d);
      assert.ok(Array.isArray(m.images));

      // new contract: strokes + note + a flattened marked PNG (data URL)
      const stroke = [{ x: 0.1, y: 0.2 }, { x: 0.5, y: 0.6 }];
      s.saveAnnotations({ items: [{ image: 'g1-v1-001.png',
        strokes: [stroke], note: 'fix sky',
        markedPng: 'data:image/png;base64,' + PNG_B64 }] });

      const raw = fs.readFileSync(path.join(dir, 'annotations.json'), 'utf-8');
      const saved = JSON.parse(raw);
      assert.strictEqual(saved.items[0].note, 'fix sky');
      assert.deepStrictEqual(saved.items[0].strokes[0], stroke);

      // the big base64 must NOT bloat annotations.json
      assert.ok(!raw.includes('base64,'), 'annotations.json must not embed PNG');

      // flattened marked image persisted; path recorded for --ref-image
      const rel = saved.items[0].marked_image;
      assert.strictEqual(rel, path.join('.server', 'marks',
        'g1-v1-001.marked.png'));
      const bytes = fs.readFileSync(path.join(dir, rel));
      assert.deepStrictEqual(bytes, Buffer.from(PNG_B64, 'base64'));
      assert.strictEqual(bytes[1], 0x50); // 'P' of PNG signature

      console.log('server watch/annotation tests passed');
      process.exit(0);
    });
  });
  });
}, 300);
setTimeout(() => { console.error('timeout'); process.exit(1); }, 5000);
