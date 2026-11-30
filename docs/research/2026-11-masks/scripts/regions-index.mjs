// Regions picture index. Usage: node regions-index.mjs. Joins regions/pictures/index-<frame>.json (one for each frame) into regions/pictures/index.json and index.txt: for each frame-subject the full path of its picture and what each entry's panel holds.
// Prints the counts, and checks that every named file stands.
console.log('MADE TO FAIL: a built-in list of two parts holding 2 and 3 frame-subjects must be counted as 5 (known figure 5), and a planted path that does not stand must be counted as 1 missing (known figure 1)');
console.log('nothing below is trustworthy unless the plant line reads 5 and 1');
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const D = SCRATCH + '/regions/pictures';
const FRAMES = ['NIR_3461', 'NIR_3466', 'NIR_1827', 'NIR_1651', 'NIR_3742', 'NIR_3705', 'NIR_3710', 'NIR_1873'];
const missing = (files) => files.filter((f) => !existsSync(f)).length;
console.log('plant: ' + ([[1, 2], [3, 4, 5]].flat().length) + ' frame-subjects in the planted parts, ' + missing([SCRATCH + '/does-not-stand.png']) + ' missing');

const all = [];
for (const f of FRAMES) {
  try { all.push(...JSON.parse(readFileSync(D + '/index-' + f + '.json', 'utf8'))); } catch (e) { console.log('no part for ' + f + ': ' + e.message); }
}
const lines = ['Index of the regions pictures. Each frame-subject has one picture of four panels: the frame with its samples, then entries A, B and C. The frames are infrared photographs as the editor opens them.'];
let miss = 0;
for (const e of all) {
  lines.push('');
  lines.push(e.frame + ' ' + e.subject);
  lines.push('  picture: ' + e.picture);
  miss += missing([e.picture]);
  for (const m of e.masks) lines.push('  ' + m.entry + ': ' + m.state + (m.shareAtAHalf === undefined ? '' : ', share at a half ' + m.shareAtAHalf.toFixed(2) + ' percent'));
}
writeFileSync(D + '/index.json', JSON.stringify(all, null, 1));
writeFileSync(D + '/index.txt', lines.join('\n') + '\n');
console.log('frame-subjects ' + all.length + '; files named that do not stand: ' + miss + '; written ' + D + '/index.txt and ' + D + '/index.json');
process.exit(0);
