// Step 2 of the regions page. Usage: node regions-models.mjs <frame> [compare] [noC]. One MobileSAM encode of the frame's colour decode picture, then three entries from that one embedding:
// A the joint prompt (one prompt for each name), B one prompt for each sample with every other name's centres outside (one-mask decoder), C one prompt for each sample alone (multi-mask decoder, best-scored of the outputs that are not the single-mask index).
// Masks go to <scratchpad>/regions/masks as A-/B-/C-<frame>-<subject slug>.png, 2,800 by 1,864, one byte a pixel, round(255 x sigmoid). Exits 0 whatever it finds.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

console.log('MADE TO FAIL: a planted pair of masks with bytes 10 and 200 against 150 and 20 must join to 150 and 200 (known figures 150 and 200)');
console.log('MADE TO FAIL: a planted prompt of one inside centre and two outside centres must give 4 points with labels 1 0 0 -1 (known figures 4 and the labels 1 0 0 -1)');
console.log('MADE TO FAIL: a planted multi output of four scores 0.9 0.2 0.7 0.5 with index 0 excluded must pick index 2 (known figure 2)');
console.log('nothing below is trustworthy unless each plant line reads its known figure and each broken variant reads as failing');

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const WHOLE = SCRATCH + '/research/whole';
const IN = SCRATCH + '/inputs2';
const OUT = SCRATCH + '/regions/masks';
const MODELS = SCRATCH + '/models435/mobilesam';
const require = createRequire(SCRATCH + '/rt435/package.json');
const { readRGB, writePNG } = await import(WHOLE + '/png.mjs');
mkdirSync(OUT, { recursive: true });

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function byteOf(l) { return Math.max(0, Math.min(255, Math.round(255 / (1 + Math.exp(-l))))); }
function joinMax(a, b) { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] > b[i] ? a[i] : b[i]; return o; }
function joinMin(a, b) { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] < b[i] ? a[i] : b[i]; return o; }
/** inside and outside are lists of [x, y]; gives the points and labels with the padding point (label minus one) last. */
function buildPrompt(inside, outside, pad) {
  const pts = inside.concat(outside).map((q) => [q[0], q[1]]);
  const labs = inside.map(() => 1).concat(outside.map(() => 0));
  if (pad) { pts.push([0, 0]); labs.push(-1); }
  return { pts, labs };
}
/** gives the index of the best score among the indices that are not k; broken ignores k. */
function pickBest(scores, k, broken) {
  let best = -1;
  for (let i = 0; i < scores.length; i++) { if (!broken && i === k) continue; if (best < 0 || scores[i] > scores[best]) best = i; }
  return best;
}
const j1 = joinMax(Uint8Array.from([10, 200]), Uint8Array.from([150, 20]));
const j2 = joinMin(Uint8Array.from([10, 200]), Uint8Array.from([150, 20]));
console.log('plant: join ' + j1[0] + ' ' + j1[1] + ' (broken variant, min: ' + j2[0] + ' ' + j2[1] + (j2[0] === 150 && j2[1] === 200 ? ' NOT failing' : ' fails as made') + ')');
const p1 = buildPrompt([[0.5, 0.5]], [[0.1, 0.1], [0.9, 0.9]], true);
const p2 = buildPrompt([[0.5, 0.5]], [[0.1, 0.1], [0.9, 0.9]], false);
console.log('plant: prompt ' + p1.pts.length + ' points, labels ' + p1.labs.join(' ') + ' (broken variant, no padding: ' + p2.pts.length + ' points, labels ' + p2.labs.join(' ') + (p2.labs.join(' ') === '1 0 0 -1' ? ' NOT failing' : ' fails as made') + ')');
const sc = [0.9, 0.2, 0.7, 0.5];
console.log('plant: pick ' + pickBest(sc, 0, false) + ' (broken variant, no exclusion: ' + pickBest(sc, 0, true) + (pickBest(sc, 0, true) === 2 ? ' NOT failing' : ' fails as made') + ')');

const [frame, ...flags] = process.argv.slice(2);
if (!frame) { console.log('use: node regions-models.mjs <frame> [compare] [noC]'); process.exit(0); }
const compare = flags.includes('compare'), noC = flags.includes('noC');
let ort;
try { ort = require('onnxruntime-node'); } catch (e) { console.log('not run: the runtime did not load: ' + String(e && e.message).split('\n')[0]); process.exit(0); }
let enc, dec1, decM;
try {
  enc = await ort.InferenceSession.create(MODELS + '/mobile_sam_image_encoder.onnx', { executionProviders: ['cpu'] });
  dec1 = await ort.InferenceSession.create(MODELS + '/sam_mask_decoder_single.onnx', { executionProviders: ['cpu'] });
  if (!noC || compare) decM = await ort.InferenceSession.create(MODELS + '/sam_mask_decoder_multi.onnx', { executionProviders: ['cpu'] });
} catch (e) { console.log('not run: a model did not load: ' + String(e && e.message).split('\n')[0]); process.exit(0); }
console.log('models loaded: encoder, one-mask decoder' + (decM ? ', multi-mask decoder' : ''));

async function runDec(dec, e, outH, outW, p) {
  const n = p.pts.length;
  const pc = new Float32Array(n * 2), pl = new Float32Array(n);
  p.pts.forEach((q, i) => { pc[2 * i] = q[0] * e.nw; pc[2 * i + 1] = q[1] * e.nh; pl[i] = p.labs[i]; });
  const r = await dec.run({
    image_embeddings: e.emb, point_coords: new ort.Tensor('float32', pc, [1, n, 2]), point_labels: new ort.Tensor('float32', pl, [1, n]),
    mask_input: new ort.Tensor('float32', new Float32Array(65536), [1, 1, 256, 256]), has_mask_input: new ort.Tensor('float32', new Float32Array([0]), [1]),
    orig_im_size: new ort.Tensor('float32', new Float32Array([outH, outW]), [2]),
  });
  return { masks: r.masks.data, iou: Array.from(r.iou_predictions.data), dims: r.masks.dims.join('x') };
}
const diffCount = (a, ao, b, bo, n) => { let d = 0; for (let i = 0; i < n; i++) if ((a[ao + i] >= 0) !== (b[bo + i] >= 0)) d++; return d; };
const fmt = (n) => Number(n).toLocaleString('en-US');

try {
  const samples = JSON.parse(readFileSync(WHOLE + '/samples.json', 'utf8'));
  const meta = JSON.parse(readFileSync(WHOLE + '/frames/' + frame + '-open.json', 'utf8'));
  const W = meta.width, H = meta.height;
  const smp = samples.frames[frame].sets[0].samples;
  const names = []; for (const s of smp) if (!names.includes(s.name)) names.push(s.name);
  console.log(frame + ': first sample set of ' + samples.frames[frame].sets.length + ', ' + fmt(smp.length) + ' samples, subjects ' + names.join(', ') + '; frame ' + fmt(W) + ' by ' + fmt(H));
  const im = readRGB(IN + '/' + frame + '-colour.png');
  if (im.width !== 1024 && im.height !== 1024) throw new Error('the decode picture is not 1,024 on its longer side');
  const t0 = Date.now();
  const small = new Float32Array(im.data.length); for (let i = 0; i < small.length; i++) small[i] = im.data[i];
  const r0 = await enc.run({ input_image: new ort.Tensor('float32', small, [im.height, im.width, 3]) });
  const e = { nh: im.height, nw: im.width, emb: r0.image_embeddings };
  console.log(frame + ': encoded once, input ' + fmt(im.width) + ' by ' + fmt(im.height) + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');

  if (compare) {
    const n0 = smp[0];
    const others = []; for (const nm of names) if (nm !== n0.name) others.push(smp.find((s) => s.name === nm));
    const OH = e.nh, OW = e.nw, N = OH * OW;
    console.log('compare: frame ' + frame + ', first sample ' + n0.name + ' at ' + n0.x + ' ' + n0.y + ', output size ' + fmt(OW) + ' by ' + fmt(OH) + ' (' + fmt(N) + ' pixels), equal below 699 differing; other names given outside in prompt two: ' + others.map((s) => s.name).join(', '));
    const prompts = [
      ['one', buildPrompt([[n0.x, n0.y]], [], true)],
      ['two', buildPrompt([[n0.x, n0.y]], others.map((s) => [s.x, s.y]), true)],
    ];
    for (const [nm, p] of prompts) {
      const rs = await runDec(dec1, e, OH, OW, p);
      const rm = await runDec(decM, e, OH, OW, p);
      console.log('compare prompt ' + nm + ': ' + p.pts.length + ' points, one-mask output ' + rs.dims + ' score ' + rs.iou.map((v) => v.toFixed(4)).join(' ') + '; multi output ' + rm.dims + ' scores ' + rm.iou.map((v) => v.toFixed(4)).join(' '));
      const parts = [];
      for (let k = 0; k < 4; k++) parts.push('multi ' + k + ': ' + fmt(diffCount(rs.masks, 0, rm.masks, k * N, N)) + ' differing');
      console.log('compare prompt ' + nm + ': one-mask against ' + parts.join('; '));
      const bestNonZero = pickBest(rm.iou, 0, false);
      console.log('compare prompt ' + nm + ': best-scored multi output that is not index 0 is ' + bestNonZero);
      if (nm === 'one') console.log('compare agreement prompt one: one-mask against multi ' + bestNonZero + ': ' + fmt(diffCount(rs.masks, 0, rm.masks, bestNonZero * N, N)) + ' differing');
      else console.log('compare agreement prompt two: one-mask against multi 0: ' + fmt(diffCount(rs.masks, 0, rm.masks, 0, N)) + ' differing');
    }
  }

  const idx = { frame, width: W, height: H, subjects: [] };
  const total = W * H;
  const share = (b) => { let on = 0; for (let i = 0; i < total; i++) if (b[i] >= 128) on++; return on / total * 100; };
  const entries = noC ? ['A', 'B'] : ['A', 'B', 'C'];
  const perEntry = { B: {}, C: {} };
  const rec = {}; for (const nm of names) rec[nm] = { A: null, B: null, C: null };

  // A: the joint prompt, one for each name.
  for (const nm of names) {
    const mine = smp.filter((s) => s.name === nm), oth = smp.filter((s) => s.name !== nm);
    const p = buildPrompt(mine.map((s) => [s.x, s.y]), oth.map((s) => [s.x, s.y]), true);
    const r = await runDec(dec1, e, H, W, p);
    const b = new Uint8Array(total); for (let i = 0; i < total; i++) b[i] = byteOf(r.masks[i]);
    writePNG(OUT + '/A-' + frame + '-' + slug(nm) + '.png', W, H, 1, b);
    rec[nm].A = { share: share(b), inside: mine.length, outside: oth.length };
    perEntry.A = perEntry.A || {}; perEntry.A[nm] = b;
    console.log('  A ' + frame + ' ' + nm + ': inside ' + mine.length + ', outside ' + oth.length + ', predicted ' + r.iou[0].toFixed(3) + ', output ' + r.dims + ', ' + rec[nm].A.share.toFixed(2) + ' percent at a half');
  }
  // B and C: one prompt for each sample, a name's masks joined by the larger byte.
  for (const entry of entries.filter((x) => x !== 'A')) {
    const dec = entry === 'B' ? dec1 : decM;
    const joined = {}; const used = {};
    for (const s of smp) {
      const oth = smp.filter((q) => q.name !== s.name);
      const p = entry === 'B' ? buildPrompt([[s.x, s.y]], oth.map((q) => [q.x, q.y]), true) : buildPrompt([[s.x, s.y]], [], true);
      const r = await runDec(dec, e, H, W, p);
      let off = 0;
      if (entry === 'C') { const k = pickBest(r.iou, 0, false); off = k * total; used[s.name] = (used[s.name] || []).concat([k]); }
      const b = new Uint8Array(total); for (let i = 0; i < total; i++) b[i] = byteOf(r.masks[off + i]);
      joined[s.name] = joined[s.name] ? joinMax(joined[s.name], b) : b;
    }
    for (const nm of names) {
      writePNG(OUT + '/' + entry + '-' + frame + '-' + slug(nm) + '.png', W, H, 1, joined[nm]);
      rec[nm][entry] = { share: share(joined[nm]), samples: smp.filter((s) => s.name === nm).length, picks: used[nm] || null };
    }
    perEntry[entry] = joined;
    let both = 0, none = 0;
    for (let i = 0; i < total; i++) { let c = 0; for (const nm of names) if (joined[nm][i] >= 128) c++; if (c >= 2) both++; else if (c === 0) none++; }
    rec.__shares = rec.__shares || {};
    rec.__shares[entry] = { both: both / total * 100, none: none / total * 100 };
    for (const nm of names) console.log('  ' + entry + ' ' + frame + ' ' + nm + ': ' + rec[nm][entry].samples + ' samples, ' + rec[nm][entry].share.toFixed(2) + ' percent at a half' + (used[nm] ? ', outputs picked ' + used[nm].join(' ') : ''));
    console.log(frame + ' ' + entry + ': pixels two names both take ' + (both / total * 100).toFixed(2) + ' percent, pixels no name takes ' + (none / total * 100).toFixed(2) + ' percent');
  }
  if (noC) console.log(frame + ': C not made (noC given)');
  const bothA = (() => { let both = 0, none = 0; for (let i = 0; i < total; i++) { let c = 0; for (const nm of names) if (perEntry.A[nm][i] >= 128) c++; if (c >= 2) both++; else if (c === 0) none++; } return [both / total * 100, none / total * 100]; })();
  console.log(frame + ' A: pixels two names both take ' + bothA[0].toFixed(2) + ' percent, pixels no name takes ' + bothA[1].toFixed(2) + ' percent');
  for (const nm of names) idx.subjects.push({ subject: nm, slug: slug(nm), A: rec[nm].A, B: rec[nm].B, C: rec[nm].C });
  idx.both = { A: bothA[0], B: rec.__shares.B.both, C: rec.__shares.C ? rec.__shares.C.both : null };
  idx.none = { A: bothA[1], B: rec.__shares.B.none, C: rec.__shares.C ? rec.__shares.C.none : null };
  idx.cMade = !noC;
  writeFileSync(OUT + '/index-' + frame + '.json', JSON.stringify(idx, null, 1));
  console.log(frame + ': done, ' + names.length * entries.length + ' masks written, each ' + fmt(W) + ' by ' + fmt(H) + ' one byte a pixel, index written');
} catch (e) {
  console.log('stopped: ' + (e && e.message ? e.message : e));
}
process.exit(0);
