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

// normalize a pixel rect against a rendered image box -> 0..1 coords
const r = L.normalizeRect({x:50,y:20,w:100,h:40}, {width:200,height:100});
assert.strictEqual(r.x, 0.25);
assert.strictEqual(r.y, 0.2);
assert.strictEqual(r.w, 0.5);
assert.strictEqual(r.h, 0.4);

// build the annotations payload from the in-memory marks map
const marks = { 'g1-v1-001.png': { rects:[r], note:'greener' } };
const payload = L.buildAnnotationsPayload(marks);
assert.strictEqual(payload.type, 'annotations');
assert.strictEqual(payload.items[0].image, 'g1-v1-001.png');
assert.strictEqual(payload.items[0].note, 'greener');
assert.strictEqual(payload.items.length, 1);

// images with no marks are excluded
assert.strictEqual(L.buildAnnotationsPayload({ 'x.png': { rects:[], note:'' } }).items.length, 0);
console.log('helper logic tests passed');
