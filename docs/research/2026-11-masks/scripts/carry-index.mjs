// Carry picture index. Usage: node carry-index.mjs. Joins carry/pictures/index-<source>-to-<target>.json (one for each pair) into carry/pictures/index.json and index.txt: for each pair-subject the full path of its picture and which of T, P and M were made.
// Prints the counts, and checks that every named file stands.
console.log('MADE TO FAIL: a built-in list of two parts holding 2 and 3 pair-subjects must be counted as 5 (known figure 5), and a planted path that does not stand must be counted as 1 missing (known figure 1)');
console.log('nothing below is trustworthy unless the plant line reads 5 and 1');
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const D = SCRATCH + '/carry/pictures';
const PAIRS = [['NIR_3705', 'NIR_3710'], ['NIR_3461', 'NIR_3466'], ['NIR_3742', 'NIR_1873'], ['NIR_3710', 'NIR_3705'], ['NIR_3466', 'NIR_3461'], ['NIR_1827', 'NIR_1651'], ['NIR_3742', 'NIR_3461'], ['NIR_3461', 'NIR_3742']];
const missing = (files) => files.filter((f) => !existsSync(f)).length;
console.log('plant: ' + ([[1, 2], [3, 4, 5]].flat().length) + ' pair-subjects in the planted parts, ' + missing([SCRATCH + '/does-not-stand.png']) + ' missing');

const all = [];
for (const [s, t] of PAIRS) {
  try { all.push(...JSON.parse(readFileSync(D + '/index-' + s + '-to-' + t + '.json', 'utf8'))); } catch (e) { console.log('no part for ' + s + ' to ' + t + ': ' + e.message); }
}
const lines = ['Index of the carry pictures. Each pair-subject has one picture of four panels: the source photograph with its own mask, then the target photograph with T (made from samples placed on the target), P and M (carried, no sample on the target). The photographs are infrared photographs as the editor opens them.'];
let miss = 0, pMade = 0, mMade = 0;
for (const e of all) {
  lines.push('');
  lines.push(e.source + ' to ' + e.target + ' ' + e.subject);
  lines.push('  picture: ' + e.picture);
  miss += missing([e.picture]);
  for (const m of e.masks) {
    lines.push('  ' + m.entry + ': ' + m.state + (m.shareAtAHalf === undefined ? '' : ', share at a half ' + m.shareAtAHalf.toFixed(2) + ' percent'));
    if (m.entry === 'P' && m.state === 'drawn') pMade++;
    if (m.entry === 'M' && m.state === 'drawn') mMade++;
  }
}
writeFileSync(D + '/index.json', JSON.stringify(all, null, 1));
writeFileSync(D + '/index.txt', lines.join('\n') + '\n');
console.log('pair-subjects ' + all.length + '; P made ' + pMade + '; M made ' + mMade + '; files named that do not stand: ' + miss + '; written ' + D + '/index.txt and ' + D + '/index.json');
process.exit(0);
