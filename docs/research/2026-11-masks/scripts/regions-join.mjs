// regions-join.mjs: makes S/models435/mobilesam, joins the two encoder parts in order, copies the one-mask decoder in. Prints sizes against the known figures. Exits 0 whatever it finds.
// Kept in the research folder: the scratchpad S is taken from where the script sits (run it from S/scratch), where the first copy named the first session's scratchpad in full.
import { readFileSync, writeFileSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
console.log('MADE TO FAIL: the joined encoder must read 28,157,093 bytes and the one-mask decoder 16,501,323 bytes (known figures 28,157,093 and 16,501,323)');
console.log('nothing below is trustworthy unless the two size lines read those figures');
const S = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC = '/home/user/Jefferson-Photography-Studio/public/models/mobilesam';
const OUT = S + '/models435/mobilesam';
try {
  mkdirSync(OUT, { recursive: true });
  const a = readFileSync(SRC + '/mobile_sam_image_encoder.00.part');
  const b = readFileSync(SRC + '/mobile_sam_image_encoder.01.part');
  writeFileSync(OUT + '/mobile_sam_image_encoder.onnx', Buffer.concat([a, b]));
  const c = (n) => n.toLocaleString('en-US');
  console.log('joined encoder size: ' + c(statSync(OUT + '/mobile_sam_image_encoder.onnx').size) + ' (known 28,157,093); parts ' + c(a.length) + ' and ' + c(b.length));
  copyFileSync(SRC + '/sam_mask_decoder_single.onnx', OUT + '/sam_mask_decoder_single.onnx');
  console.log('one-mask decoder size: ' + c(statSync(OUT + '/sam_mask_decoder_single.onnx').size) + ' (known 16,501,323)');
} catch (e) {
  console.log('stopped: ' + (e && e.message ? e.message : e));
}
process.exit(0);
