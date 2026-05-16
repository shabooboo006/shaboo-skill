// codex-image-gen/tests/test_server.cjs
const assert = require('assert');
const s = require('../scripts/server.cjs');

// RFC6455 accept-key (known vector)
assert.strictEqual(
  s.computeAcceptKey('dGhlIHNhbXBsZSBub25jZQ=='),
  's3pPLMBiTxaQ9kYGzzhZRbK+xOo=');

// encode/decode round trip (server encodes unmasked, decodes masked client frame)
const payload = Buffer.from('{"hello":"world"}');
const frame = s.encodeFrame(s.OPCODES.TEXT, payload);
assert.ok(frame.length > payload.length);

// masked client frame decodes back
function maskedClientFrame(buf) {
  const mask = Buffer.from([1,2,3,4]);
  const masked = Buffer.alloc(buf.length);
  for (let i=0;i<buf.length;i++) masked[i]=buf[i]^mask[i%4];
  const head = Buffer.from([0x81, 0x80 | buf.length]);
  return Buffer.concat([head, mask, masked]);
}
const decoded = s.decodeFrame(maskedClientFrame(payload));
assert.strictEqual(decoded.payload.toString(), '{"hello":"world"}');
console.log('server.cjs unit tests passed');
