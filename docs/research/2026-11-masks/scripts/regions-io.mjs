// Step 1: prints the inputs and outputs of the three-mask decoder and of the one-mask decoder, then runs the three-mask decoder once on a planted all-zero embedding. Exits 0 whatever it finds.
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
console.log('MADE TO FAIL: the size of the three-mask file on disk must read 16496559 bytes (known figure 16496559)');
console.log('nothing below is trustworthy unless the size line reads 16496559');
const R = '/tmp/claude-0/-home-user-Jefferson-Photography-Studio/6019e6b6-e8e3-5c48-b5f6-55813cf8aa4d/scratchpad/regions';
const require = createRequire(R + '/rt/package.json');
const ort = require('onnxruntime-node');
console.log('size: ' + statSync(R + '/models/mobilesam/sam_mask_decoder_multi.onnx').size);
for (const f of ['sam_mask_decoder_multi.onnx', 'sam_mask_decoder_single.onnx']) {
  const s = await ort.InferenceSession.create(R + '/models/mobilesam/' + f, { executionProviders: ['cpu'] });
  console.log(f + ' inputs: ' + s.inputNames.join(', ') + '; outputs: ' + s.outputNames.join(', '));
  // a planted run with one point and a padding point
  const emb = new ort.Tensor('float32', new Float32Array(256 * 64 * 64), [1, 256, 64, 64]);
  const r = await s.run({
    image_embeddings: emb, point_coords: new ort.Tensor('float32', new Float32Array([500, 300, 0, 0]), [1, 2, 2]),
    point_labels: new ort.Tensor('float32', new Float32Array([1, -1]), [1, 2]),
    mask_input: new ort.Tensor('float32', new Float32Array(65536), [1, 1, 256, 256]), has_mask_input: new ort.Tensor('float32', new Float32Array([0]), [1]),
    orig_im_size: new ort.Tensor('float32', new Float32Array([682, 1024]), [2]),
  });
  for (const k of Object.keys(r)) console.log('  output ' + k + ' dims ' + r[k].dims.join('x') + ' type ' + r[k].type + (r[k].data.length <= 8 ? ' values ' + Array.from(r[k].data).join(' ') : ''));
}
process.exit(0);
