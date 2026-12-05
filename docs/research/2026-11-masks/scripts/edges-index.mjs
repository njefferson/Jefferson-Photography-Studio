// Edges, the index of the pictures. Usage: node edges-index.mjs. Joins S/edges/pictures/index-<frame>.json (the whole pictures and places) and fine-index-<frame>.json (the magnified pictures) for the eight infrared frames
// into S/edges/pictures/index.json and index.txt, counts the frame-subjects (22), the mask lines (88), the places and the files named that do not stand. Exits 0 whatever it finds.
// S is the session's scratch folder: set the environment variable EDGES_SCRATCH to it in full before running.
console.log('MADE TO FAIL: a built-in list of two parts holding 2 and 3 frame-subjects must be counted as 5 (known figure 5), and a planted path that does not stand must be counted as 1 missing (known figure 1)');
console.log('nothing below is trustworthy unless the plant line reads 5 and 1');
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SCRATCH = process.env.EDGES_SCRATCH || 'S';
const D = SCRATCH + '/edges/pictures';
const FRAMES = ['NIR_3461', 'NIR_3466', 'NIR_1827', 'NIR_1651', 'NIR_3742', 'NIR_3705', 'NIR_3710', 'NIR_1873'];
const missing = (files) => files.filter((f) => !existsSync(f)).length;
console.log('plant: ' + ([[1, 2], [3, 4, 5]].flat().length) + ' frame-subjects in the planted parts, ' + missing([SCRATCH + '/does-not-stand.png']) + ' missing');

try {
  const all = [], fine = [];
  for (const f of FRAMES) {
    all.push(...JSON.parse(readFileSync(D + '/index-' + f + '.json', 'utf8')));
    fine.push(...JSON.parse(readFileSync(D + '/fine-index-' + f + '.json', 'utf8')));
  }
  const lines = ['Index of the edges pictures on the eight infrared frames. Each frame-subject has a whole picture and a magnified picture; each of the four masks (A, G, F48, F16) lists its three places by the centre in frame pixels.'];
  let miss = 0, maskLines = 0, placeCount = 0, noMask = 0;
  for (const e of all) {
    const fe = fine.find((x) => x.frame === e.frame && x.subject === e.subject);
    lines.push('');
    lines.push(e.frame + ' ' + e.subject);
    lines.push('  whole: ' + e.whole);
    miss += missing([e.whole]);
    if (!fe) { miss++; lines.push('  magnified: NOT IN THE FINE INDEX'); } else {
      for (const p of fe.pictures) { lines.push('  magnified: ' + p.file + ' (' + p.width + ' by ' + p.height + ')'); miss += missing([p.file]); }
    }
    for (const m of e.masks) {
      maskLines++; placeCount += m.places.length;
      if (m.places.length === 0 && /NO MASK/.test(m.edge)) noMask++; else if (m.places.length === 0) noMask += 0;
      if (!/NO MASK/.test(m.edge)) miss += missing([m.file]);
      lines.push('  ' + m.mask + ' (' + m.file + '): ' + (m.places.length ? m.places.map((p) => p.crop + ' at ' + p.centre.join(',')).join('; ') + ' (' + m.edge + ')' : 'no places, ' + m.edge));
    }
  }
  writeFileSync(D + '/index.json', JSON.stringify(all, null, 1));
  writeFileSync(D + '/index.txt', lines.join('\n') + '\n');
  console.log('real: ' + all.length + ' frame-subjects, ' + maskLines + ' mask lines, ' + placeCount + ' places, ' + noMask + ' with no mask, ' + miss + ' files missing');
  console.log('written ' + D + '/index.txt and ' + D + '/index.json');
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
