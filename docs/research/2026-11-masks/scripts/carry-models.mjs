// Step 51 of the carrying page. Usage: node carry-models.mjs (no argument). Eight pairs of the eight infrared photographs, source then target. One MobileSAM encode of each photograph's colour decode picture (kept in memory), then for each subject both photographs' first sample sets hold:
// T the target's own mask (made on 30 November, not made here), P one point in and one point out from a mean likeness, M the source's samples carried by a two-way match of the model's own features. Masks go to <scratchpad>/carry/masks as P-/M-<source>-to-<target>-<slug>.png, 2,800 by 1,864, one byte a pixel, with one index file for each pair.
// This is a measurement of where a mask lies on infrared raws; it judges nothing of how a picture looks. Exits 0 whatever it finds.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

console.log('MADE TO FAIL: a planted prompt of one inside centre and two outside centres must give 4 points with labels 1 0 0 -1 (known figures 4 and the labels 1 0 0 -1)');
console.log('MADE TO FAIL: a planted grid of four features of three values, of which the forward match of the first query must be cell 2 (known figure 2)');
console.log('MADE TO FAIL: a planted row of four values 0.1, 0.9, -0.3 and 0.4 must give inside place 1 and outside place 2 (known figures 1 and 2)');
console.log('MADE TO FAIL: a self-carry on NIR_3705 must land every sample of its first set on its own cell, printed as plant self: N of N');
console.log('nothing below is trustworthy unless each plant line reads its known figure and each broken variant reads as failing');

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const WHOLE = SCRATCH + '/research/whole';
const IN = SCRATCH + '/inputs2';
const MASKS = SCRATCH + '/regions/masks';
const OUT = SCRATCH + '/carry/masks';
const MODELS = SCRATCH + '/models435/mobilesam';
const require = createRequire(SCRATCH + '/rt435/package.json');
const { readRGB, readGrey, writePNG } = await import(WHOLE + '/png.mjs');
mkdirSync(OUT, { recursive: true });

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function byteOf(l) { return Math.max(0, Math.min(255, Math.round(255 / (1 + Math.exp(-l))))); }
const fmt = (n) => Number(n).toLocaleString('en-US');
/** inside and outside are lists of [x, y]; gives the points and labels with the padding point (label minus one) last. */
function buildPrompt(inside, outside, pad) {
  const pts = inside.concat(outside).map((q) => [q[0], q[1]]);
  const labs = inside.map(() => 1).concat(outside.map(() => 0));
  if (pad) { pts.push([0, 0]); labs.push(-1); }
  return { pts, labs };
}
/** index of the best (or, broken, the least) likeness; the first of equals. */
function bestIndex(vals, broken) {
  let b = -1;
  for (let i = 0; i < vals.length; i++) if (b < 0 || (broken ? vals[i] < vals[b] : vals[i] > vals[b])) b = i;
  return b;
}
function worstIndex(vals, broken) { return bestIndex(vals, !broken); }
const dot = (a, ao, b, bo, n) => { let s = 0; for (let i = 0; i < n; i++) s += a[ao + i] * b[bo + i]; return s; };

// plants
{
  const p1 = buildPrompt([[0.5, 0.5]], [[0.1, 0.1], [0.9, 0.9]], true);
  const p2 = buildPrompt([[0.5, 0.5]], [[0.1, 0.1], [0.9, 0.9]], false);
  console.log('plant: prompt ' + p1.pts.length + ' points, labels ' + p1.labs.join(' ') + ' (broken variant, no padding: ' + p2.pts.length + ' points, labels ' + p2.labs.join(' ') + (p2.labs.join(' ') === '1 0 0 -1' ? ' NOT failing' : ' fails as made') + ')');
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const grid = [norm([0, 1, 0]), norm([0, 0, 1]), norm([0.9, 0.1, 0]), norm([-1, 0, 0])];
  const q = norm([1, 0, 0]);
  const likes = grid.map((g) => g[0] * q[0] + g[1] * q[1] + g[2] * q[2]);
  const f1 = bestIndex(likes, false), f2 = bestIndex(likes, true);
  console.log('plant: forward match ' + f1 + ' (broken variant, least like: ' + f2 + (f2 === 2 ? ' NOT failing' : ' fails as made') + ')');
  const row = [0.1, 0.9, -0.3, 0.4];
  const ins = bestIndex(row, false), outs = worstIndex(row, false);
  const insB = bestIndex(row, false), outsB = bestIndex(row, false);
  console.log('plant: row inside ' + ins + ', outside ' + outs + ' (broken variant, highest for both: ' + insB + ' and ' + outsB + (insB === 1 && outsB === 2 ? ' NOT failing' : ' fails as made') + ')');
}

const t00 = Date.now();
let ort;
try { ort = require('onnxruntime-node'); } catch (e) { console.log('not run: the runtime did not load: ' + String(e && e.message).split('\n')[0]); process.exit(0); }
let enc, dec1;
try {
  enc = await ort.InferenceSession.create(MODELS + '/mobile_sam_image_encoder.onnx', { executionProviders: ['cpu'] });
  dec1 = await ort.InferenceSession.create(MODELS + '/sam_mask_decoder_single.onnx', { executionProviders: ['cpu'] });
} catch (e) { console.log('not run: a model did not load: ' + String(e && e.message).split('\n')[0]); process.exit(0); }
console.log('models loaded: encoder, one-mask decoder');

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

const PAIRS = [
  ['NIR_3705', 'NIR_3710'], ['NIR_3461', 'NIR_3466'], ['NIR_3742', 'NIR_1873'], ['NIR_3710', 'NIR_3705'],
  ['NIR_3466', 'NIR_3461'], ['NIR_1827', 'NIR_1651'], ['NIR_3742', 'NIR_3461'], ['NIR_3461', 'NIR_3742'],
];
const SIDE_NOTE = 'cell side is 1,024 over G pixels of the picture';
const cache = {};
const samples = JSON.parse(readFileSync(WHOLE + '/samples.json', 'utf8'));
let dimsChecked = false, stopped = false;

/** One encode for each photograph, kept; gives { nh, nw, emb, G, C, side, F (unit features, cell index r*G+c), cells (list of picture cell indices), W, H, smp, names }. */
async function load(frame) {
  if (cache[frame]) return cache[frame];
  const meta = JSON.parse(readFileSync(WHOLE + '/frames/' + frame + '-open.json', 'utf8'));
  const W = meta.width, H = meta.height;
  const smp = samples.frames[frame].sets[0].samples;
  const names = []; for (const s of smp) if (!names.includes(s.name)) names.push(s.name);
  const im = readRGB(IN + '/' + frame + '-colour.png');
  if (im.width !== 1024 && im.height !== 1024) throw new Error('the decode picture of ' + frame + ' is not 1,024 on its longer side');
  const t0 = Date.now();
  const small = new Float32Array(im.data.length); for (let i = 0; i < small.length; i++) small[i] = im.data[i];
  const r0 = await enc.run({ input_image: new ort.Tensor('float32', small, [im.height, im.width, 3]) });
  const emb = r0.image_embeddings;
  const dims = emb.dims;
  if (!dimsChecked) {
    console.log('embedding dimensions: ' + dims.join(', '));
    dimsChecked = true;
  }
  if (dims.length !== 4 || dims[0] !== 1 || dims[2] !== dims[3]) { console.log('stopped: the embedding dimensions are ' + dims.join(', ') + ' and not 1, C, G, G'); stopped = true; throw new Error('shape'); }
  const C = dims[1], G = dims[2];
  const side = 1024 / G;
  const data = emb.data;
  const F = new Float32Array(G * G * C);
  for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) {
    let s = 0;
    for (let ch = 0; ch < C; ch++) { const v = data[(ch * G + r) * G + c]; s += v * v; }
    const l = Math.sqrt(s), o = (r * G + c) * C;
    if (l > 0) for (let ch = 0; ch < C; ch++) F[o + ch] = data[(ch * G + r) * G + c] / l;
  }
  const cells = [];
  for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if ((c + 0.5) * side < im.width && (r + 0.5) * side < im.height) cells.push(r * G + c);
  console.log(frame + ': encoded once, input ' + fmt(im.width) + ' by ' + fmt(im.height) + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s; grid ' + G + ' by ' + G + ', ' + fmt(C) + ' values a cell, ' + fmt(cells.length) + ' cells in the picture (' + SIDE_NOTE + ')');
  const e = { frame, nh: im.height, nw: im.width, emb, G, C, side, F, cells, W, H, smp, names };
  cache[frame] = e;
  return e;
}

/** Cells of the picture that are subject cells of a mask: the mean of the mask's bytes over the cell's own part of the frame is 128 or more. Gives a Set of cell indices. */
function subjectCells(e, frame, name) {
  const m = readGrey(MASKS + '/A-' + frame + '-' + slug(name) + '.png');
  if (m.width !== e.W || m.height !== e.H) throw new Error('mask ' + frame + ' ' + name + ' is ' + m.width + ' by ' + m.height + ' and not the frame\'s ' + e.W + ' by ' + e.H);
  const out = new Set();
  for (const ci of e.cells) {
    const r = Math.floor(ci / e.G), c = ci % e.G;
    const x0 = Math.floor(c * e.side / e.nw * e.W), x1 = Math.min(e.W - 1, Math.ceil((c + 1) * e.side / e.nw * e.W) - 1);
    const y0 = Math.floor(r * e.side / e.nh * e.H), y1 = Math.min(e.H - 1, Math.ceil((r + 1) * e.side / e.nh * e.H) - 1);
    let sum = 0, cnt = 0;
    for (let y = y0; y <= y1; y++) { const o = y * e.W; for (let x = x0; x <= x1; x++) { sum += m.data[o + x]; cnt++; } }
    if (cnt > 0 && sum / cnt >= 128) out.add(ci);
  }
  return out;
}
function shareOfMask(m, total) { let on = 0; for (let i = 0; i < total; i++) if (m[i] >= 128) on++; return on / total * 100; }
function cellOfSample(e, s) {
  let c = Math.floor(s.x * e.nw / e.side), r = Math.floor(s.y * e.nh / e.side);
  c = Math.max(0, Math.min(e.G - 1, c)); r = Math.max(0, Math.min(e.G - 1, r));
  // held inside the picture's cells
  let maxR = 0, maxC = 0; for (const ci of e.cells) { maxR = Math.max(maxR, Math.floor(ci / e.G)); maxC = Math.max(maxC, ci % e.G); }
  return Math.min(r, maxR) * e.G + Math.min(c, maxC);
}
const centreOf = (e, ci) => [((ci % e.G) + 0.5) * e.side / e.nw, (Math.floor(ci / e.G) + 0.5) * e.side / e.nh];
/** the cell of tgt's picture most like the feature of cell qi of src. */
function forward(src, qi, tgt) {
  let best = -1, bv = -Infinity;
  for (const ti of tgt.cells) { const v = dot(src.F, qi * src.C, tgt.F, ti * tgt.C, src.C); if (v > bv) { bv = v; best = ti; } }
  return best;
}

try {
  // the self-carry plant, on the first pair's source
  {
    const e = await load('NIR_3705');
    let ok = 0;
    for (const s of e.smp) { const ci = cellOfSample(e, s); if (forward(e, ci, e) === ci) ok++; }
    console.log('plant self: ' + ok + ' of ' + e.smp.length);
  }
  // the subjects, from samples.json
  const plan = [];
  let total = 0;
  for (const [src, tgt] of PAIRS) {
    const sn = [], tn = [];
    for (const s of samples.frames[src].sets[0].samples) if (!sn.includes(s.name)) sn.push(s.name);
    for (const s of samples.frames[tgt].sets[0].samples) if (!tn.includes(s.name)) tn.push(s.name);
    const subs = sn.filter((n) => tn.includes(n));
    plan.push({ src, tgt, subs });
    total += subs.length;
    console.log('pair ' + src + ' to ' + tgt + ': subjects ' + subs.join(', '));
  }
  console.log('pair-subjects in all: ' + total);
  if (total !== 22) { console.log('stopped: ' + total + ' pair-subjects and not 22'); process.exit(0); }

  for (const { src, tgt, subs } of plan) {
    const S = await load(src), T = await load(tgt);
    const W = T.W, H = T.H, tot = W * H;
    const idx = { source: src, target: tgt, width: W, height: H, subjects: [] };
    // source's subject cells for every name of the source
    const sub = {};
    for (const nm of S.names) sub[nm] = subjectCells(S, src, nm);
    // M: forward and back for every sample of the source's first set
    const kept = {}, dropped = {}, landed = {}; // by name
    for (const nm of S.names) { kept[nm] = 0; dropped[nm] = 0; landed[nm] = new Set(); }
    for (const s of S.smp) {
      const ci = cellOfSample(S, s);
      const tcell = forward(S, ci, T);
      const back = forward(T, tcell, S);
      if (sub[s.name].has(back)) { kept[s.name]++; landed[s.name].add(tcell); } else dropped[s.name]++;
    }
    // a target cell that kept points of two different names is dropped for both
    const owner = {};
    for (const nm of S.names) for (const c of landed[nm]) (owner[c] = owner[c] || []).push(nm);
    const conflict = new Set(Object.keys(owner).filter((c) => owner[c].length > 1).map(Number));
    const finalCells = {};
    for (const s of S.smp) { /* samples that landed on a conflicted cell move from kept to dropped */ }
    for (const nm of S.names) {
      const mine = S.smp.filter((q) => q.name === nm);
      let moved = 0;
      for (const q of mine) {
        const tc = forward(S, cellOfSample(S, q), T);
        if (conflict.has(tc) && landed[nm].has(tc) && sub[nm].has(forward(T, tc, S))) moved++;
      }
      kept[nm] -= moved; dropped[nm] += moved;
    }
    for (const nm of S.names) {
      finalCells[nm] = [...landed[nm]].filter((c) => !conflict.has(c));
      // samples whose cell was lost to a conflict count as dropped
      let lost = 0;
      for (const c of landed[nm]) if (conflict.has(c)) lost++;
      if (lost > 0) console.log('  ' + src + ' to ' + tgt + ' ' + nm + ': ' + lost + ' landing cells dropped as taken by two names');
    }
    for (const nm of subs) {
      const sl = slug(nm);
      const entry = { subject: nm, slug: sl, subjectCells: sub[nm].size };
      // T
      const tm = readGrey(MASKS + '/A-' + tgt + '-' + sl + '.png');
      entry.T = { share: shareOfMask(tm.data, tot) };
      // P
      if (sub[nm].size < 3) { entry.P = { notMade: 'under 3 subject cells' }; }
      else {
        const C = S.C, m = new Float32Array(C);
        for (const ci of sub[nm]) for (let ch = 0; ch < C; ch++) m[ch] += S.F[ci * C + ch];
        for (let ch = 0; ch < C; ch++) m[ch] /= sub[nm].size;
        const vals = T.cells.map((ti) => dot(T.F, ti * C, m, 0, C));
        const bi = bestIndex(vals, false), wi = worstIndex(vals, false);
        const inside = centreOf(T, T.cells[bi]), outside = centreOf(T, T.cells[wi]);
        const r = await runDec(dec1, T, H, W, buildPrompt([inside], [outside], true));
        const b = new Uint8Array(tot); for (let i = 0; i < tot; i++) b[i] = byteOf(r.masks[i]);
        writePNG(OUT + '/P-' + src + '-to-' + tgt + '-' + sl + '.png', W, H, 1, b);
        entry.P = { inside, outside, insideValue: vals[bi], outsideValue: vals[wi], share: shareOfMask(b, tot), predicted: r.iou[0] };
      }
      // M
      const inCells = finalCells[nm];
      const outCells = []; for (const o of S.names) if (o !== nm) for (const c of finalCells[o]) outCells.push(c);
      const keptCount = {}, dropCount = {};
      for (const o of S.names) { keptCount[o] = kept[o]; dropCount[o] = dropped[o]; }
      if (inCells.length === 0) { entry.M = { notMade: 'no point kept', kept: keptCount, dropped: dropCount }; }
      else {
        const ins = inCells.map((c) => centreOf(T, c)), outs = outCells.map((c) => centreOf(T, c));
        const r = await runDec(dec1, T, H, W, buildPrompt(ins, outs, true));
        const b = new Uint8Array(tot); for (let i = 0; i < tot; i++) b[i] = byteOf(r.masks[i]);
        writePNG(OUT + '/M-' + src + '-to-' + tgt + '-' + sl + '.png', W, H, 1, b);
        entry.M = { inside: ins, outside: outs, kept: keptCount, dropped: dropCount, share: shareOfMask(b, tot), predicted: r.iou[0] };
      }
      idx.subjects.push(entry);
      console.log('  ' + src + ' to ' + tgt + ' ' + nm + ': subject cells ' + fmt(entry.subjectCells) + '; T ' + entry.T.share.toFixed(2) + ' percent at a half; P ' + (entry.P.notMade ? 'not made (' + entry.P.notMade + ')' : entry.P.share.toFixed(2) + ' percent at a half, inside ' + entry.P.inside.map((v) => v.toFixed(3)).join(' ') + ' outside ' + entry.P.outside.map((v) => v.toFixed(3)).join(' ') + ' values ' + entry.P.insideValue.toFixed(3) + ' ' + entry.P.outsideValue.toFixed(3)) + '; M ' + (entry.M.notMade ? 'not made (' + entry.M.notMade + ')' : entry.M.share.toFixed(2) + ' percent at a half, ' + entry.M.inside.length + ' inside points, ' + entry.M.outside.length + ' outside points') + '; samples kept ' + S.names.map((o) => o + ' ' + keptCount[o]).join(', ') + '; dropped ' + S.names.map((o) => o + ' ' + dropCount[o]).join(', '));
    }
    writeFileSync(OUT + '/index-' + src + '-to-' + tgt + '.json', JSON.stringify(idx, null, 1));
    console.log(src + ' to ' + tgt + ': done, index written');
  }
  console.log('all eight pairs done in ' + ((Date.now() - t00) / 1000).toFixed(1) + ' s');
} catch (e) {
  if (!stopped) console.log('stopped: ' + (e && e.message ? e.message : e));
}
process.exit(0);
