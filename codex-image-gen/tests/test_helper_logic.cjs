// codex-image-gen/tests/test_helper_logic.cjs
const assert = require('assert');
const vm = require('vm');
const fs = require('fs'); const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../scripts/helper.js'), 'utf-8');
const sandbox = { window: {}, document: { addEventListener(){} },
  WebSocket: function(){ this.send=()=>{}; } };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const L = sandbox.window.CIG_LOGIC;

// normalize a pixel point against the rendered image box -> 0..1 coords
const p = L.normalizePoint({ x: 50, y: 20 }, { width: 200, height: 100 });
assert.strictEqual(p.x, 0.25);
assert.strictEqual(p.y, 0.2);

// build the annotations payload from the in-memory marks map
const stroke = [{ x: 0.1, y: 0.2 }, { x: 0.3, y: 0.4 }];
const marks = { 'g1-v1-001.png': { strokes: [stroke], note: 'greener',
  markedPng: 'data:image/png;base64,AAAA' } };
const payload = L.buildAnnotationsPayload(marks);
assert.strictEqual(payload.type, 'annotations');
assert.strictEqual(payload.items[0].image, 'g1-v1-001.png');
assert.strictEqual(payload.items[0].note, 'greener');
assert.deepStrictEqual(payload.items[0].strokes[0], stroke);
assert.strictEqual(payload.items[0].markedPng, 'data:image/png;base64,AAAA');
assert.strictEqual(payload.items.length, 1);

// a note alone (no strokes) is still included
assert.strictEqual(
  L.buildAnnotationsPayload({ 'n.png': { strokes: [], note: 'x' } })
    .items.length, 1);
// images with neither strokes nor note are excluded
assert.strictEqual(
  L.buildAnnotationsPayload({ 'x.png': { strokes: [], note: '' } })
    .items.length, 0);
console.log('helper logic tests passed');
