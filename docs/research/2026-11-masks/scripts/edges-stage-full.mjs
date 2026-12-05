// Edges step 16 (entries F48 and F16: the cue stage reading the decode at full size). Usage: node edges-stage-full.mjs <frame>. Child of the step 452 runner.
// S is the session's scratch folder: set the environment variable EDGES_SCRATCH to it in full before running.
// Written from edges-stage-guide.mjs (the stage of 12 November, entry G). Every photograph here is an infrared raw (none a stacked macro, none an ordinary visible-light photograph); the guide's arithmetic is read at every frame pixel with no box, under the gains the file itself gives (grayWorldWB), and nothing is read from how a visible-light photograph would look.
// The full-size reading: at each frame pixel the balanced linear value q (linearAt times the gains); red share, blue share = each channel over the sum of the three (each held at nothing or more, the sum at least 1e-9) clamped 0 to 1; green = 1 less red less blue held at nothing or more; lightness = (Rec. 709 luma of q) to the power 1 over 2.2, over the value at the 0.995 place of the sorted lightnesses of the frame, held at 1 or less; the light byte = round(255 times lightness); a counted pixel's four bytes = each share over the largest share times the light byte, rounded, and 255.
// Entries: F48 (band 48, sure pixels within 144 of the map's edge counted on every third pixel of every third row) and F16 (band 16, within 48). The band is every pixel that is not sure and every one is counted. Labels: sure taken 0, sure left 1, band 2. sampleMaskFit with the cue height left out, then sampleMaskWeights; each band pixel takes its own weight; each sure pixel the map's value; then the plain guided filter, radius 8, regularisation 0.001, guide = the full-size light over 255.
console.log('MADE TO FAIL: the plain guided filter of a step edge under a guide holding the same step must read 0.00 and 1.00 five pixels either side of it (known figures 0.00 and 1.00), and the weighted filter with every weight one must equal the plain filter (known figure 0.0000 largest difference)');
console.log('MADE TO FAIL: a planted wrong expectation, that the weighted filter leaves the cut at a half where a ramp misplaced by 10 pixels put it, column 110, must be reported as failing (the guide changes at column 100)');
console.log('MADE TO FAIL: a planted map whose edge is misplaced by 20 pixels (half at column 220) over a planted frame whose light and shares step at column 200 must come back from the full-size stage cut at a half at column 200 to within 3 pixels at the band of 48 and at the band of 16 (known column 200)');
console.log('MADE TO FAIL: the full-size arithmetic box-averaged over the guide source blocks of the frame given, with the gains the file gives, must match the red share and the blue share of buildSkyGuide to within 0.0005 at every guide pixel (known figure 0.0005), and the same with gains of one must not');
console.log('nothing below is trustworthy unless the plant lines read 0.00 and 1.00, 0.0000, the planted wrong expectation is reported as failing, the stage plant reads within 3 of 200 at both band widths, the arithmetic plant reads within 0.0005 with the gains and not within with gains of one');
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const SCRATCH = process.env.EDGES_SCRATCH || 'S';
process.env.JPS_OWNER_CACHE = SCRATCH + '/owner-fetch/link';
const WHOLE = SCRATCH + '/research/whole';
const OUT = SCRATCH + '/edges/masks';
const M = await import(SCRATCH + '/scratch/step452-bundle.mjs');
const P = await import(WHOLE + '/png.mjs');
const { distanceTo } = await import(WHOLE + '/edt.mjs');
mkdirSync(OUT, { recursive: true });

const LEAVE_OUT = ['height'];
const RADIUS = 8, EPS = 0.001;
const REC = [0.2126, 0.7152, 0.0722];
const ENTRIES = [{ id: 'F48', cell: 48 }, { id: 'F16', cell: 16 }];
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
const fmt = (v) => Number(v).toLocaleString('en-US');
const secs = (ms) => (ms / 1000).toFixed(1);

// ---- copied from edges-stage-guide.mjs (which copied them from refine-lib.mjs) ----
function boxMean(src, W, H, r, out) {
  const tmp = new Float64Array(W * H);
  const pre = new Float64Array(W + 1);
  for (let y = 0; y < H; y++) {
    const o = y * W;
    for (let x = 0; x < W; x++) pre[x + 1] = pre[x] + src[o + x];
    for (let x = 0; x < W; x++) tmp[o + x] = pre[Math.min(W, x + r + 1)] - pre[Math.max(0, x - r)];
  }
  const cx = new Float64Array(W);
  for (let x = 0; x < W; x++) cx[x] = Math.min(W, x + r + 1) - Math.max(0, x - r);
  const acc = new Float64Array(W);
  for (let y = 0; y <= Math.min(H - 1, r); y++) { const o = y * W; for (let x = 0; x < W; x++) acc[x] += tmp[o + x]; }
  for (let y = 0; y < H; y++) {
    const cy = Math.min(H, y + r + 1) - Math.max(0, y - r), o = y * W;
    for (let x = 0; x < W; x++) out[o + x] = acc[x] / (cx[x] * cy);
    const add = y + r + 1, sub = y - r;
    if (add < H) { const a = add * W; for (let x = 0; x < W; x++) acc[x] += tmp[a + x]; }
    if (sub >= 0) { const s = sub * W; for (let x = 0; x < W; x++) acc[x] -= tmp[s + x]; }
  }
  return out;
}
function guided(I, p, W, H, r, eps) {
  const n = W * H, t = new Float64Array(n);
  const mI = boxMean(I, W, H, r, new Float64Array(n));
  const mp = boxMean(p, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = I[i] * p[i];
  const mIp = boxMean(t, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = I[i] * I[i];
  const mII = boxMean(t, W, H, r, new Float64Array(n));
  const a = mIp, b = mII;
  for (let i = 0; i < n; i++) {
    let v = mII[i] - mI[i] * mI[i];
    if (v < 0) v = 0;
    const ai = (mIp[i] - mI[i] * mp[i]) / (v + eps);
    a[i] = ai;
    b[i] = mp[i] - ai * mI[i];
  }
  const mA = boxMean(a, W, H, r, mI), mB = boxMean(b, W, H, r, mp);
  const q = new Float64Array(n);
  for (let i = 0; i < n; i++) q[i] = clamp01(mA[i] * I[i] + mB[i]);
  return q;
}
function weightedGuided(I, p, c, W, H, r, eps) {
  const n = W * H, t = new Float64Array(n);
  const mc = boxMean(c, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = c[i] * I[i];
  const mI = boxMean(t, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = c[i] * p[i];
  const mp = boxMean(t, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = c[i] * I[i] * p[i];
  const mIp = boxMean(t, W, H, r, new Float64Array(n));
  for (let i = 0; i < n; i++) t[i] = c[i] * I[i] * I[i];
  const mII = boxMean(t, W, H, r, new Float64Array(n));
  const wa = mIp, wb = mII;
  for (let i = 0; i < n; i++) {
    const w = mc[i];
    if (!(w > 1e-9)) { wa[i] = 0; wb[i] = 0; continue; }
    const eI = mI[i] / w, ep = mp[i] / w;
    let v = mII[i] / w - eI * eI;
    if (v < 0) v = 0;
    const ai = (mIp[i] / w - eI * ep) / (v + eps);
    wa[i] = w * ai;
    wb[i] = w * (ep - ai * eI);
  }
  const sA = boxMean(wa, W, H, r, mI), sB = boxMean(wb, W, H, r, mp), sW = boxMean(mc, W, H, r, t);
  const q = new Float64Array(n);
  for (let i = 0; i < n; i++) q[i] = sW[i] > 1e-12 ? clamp01((sA[i] * I[i] + sB[i]) / sW[i]) : clamp01(p[i]);
  return q;
}
function sureOf(p, W, H, cell) {
  const n = W * H;
  const dh = distanceTo(W, H, (i) => !(p[i] >= 0.9));
  const dl = distanceTo(W, H, (i) => !(p[i] <= 0.1));
  const hi = new Uint8Array(n), lo = new Uint8Array(n);
  let nh = 0, nl = 0;
  for (let i = 0; i < n; i++) {
    if (dh[i] > cell) { hi[i] = 1; nh++; }
    if (dl[i] > cell) { lo[i] = 1; nl++; }
  }
  return { hi, lo, nh, nl };
}
function toBytes(q) {
  const b = new Uint8Array(q.length);
  for (let i = 0; i < q.length; i++) b[i] = Math.round(255 * clamp01(q[i]));
  return b;
}
function edgeDistance(p, W, H) {
  const seed = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, s = p[i] >= 0.5;
    if ((x > 0 && (p[i - 1] >= 0.5) !== s) || (x < W - 1 && (p[i + 1] >= 0.5) !== s) || (y > 0 && (p[i - W] >= 0.5) !== s) || (y < H - 1 && (p[i + W] >= 0.5) !== s)) seed[i] = 1;
  }
  return distanceTo(W, H, (i) => seed[i] === 1);
}
// ---- end of the copies ----

/** The arithmetic of buildSkyGuide at one place. Takes the balanced linear channels qr, qg, qb and an out array of three; writes the red share, the blue share and the lightness before its normalisation into it. */
function shareInto(qr, qg, qb, out) {
  const sum = Math.max(1e-9, Math.max(0, qr) + Math.max(0, qg) + Math.max(0, qb));
  out[0] = Math.min(1, Math.max(0, qr / sum));
  out[1] = Math.min(1, Math.max(0, qb / sum));
  out[2] = Math.pow(Math.max(0, REC[0] * qr + REC[1] * qg + REC[2] * qb), 1 / 2.2);
}
/** Takes a Float32Array of lightnesses; divides each by the value at its sorted 0.995 place (1 where that is nothing) and holds it at 1 or less, in place. */
function normaliseLight(l) {
  const sorted = Float32Array.from(l).sort();
  const hi = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.995))] || 1;
  for (let i = 0; i < l.length; i++) l[i] = Math.min(1, l[i] / hi);
}
/** Takes a decoded photograph and the gains; gives the full-size reading { W, H, r, b, lf, light }: for every frame pixel its red share, blue share, lightness (0 to 1) and light byte. */
function fullReading(img, gains) {
  const W = img.width, H = img.height, n = W * H;
  const r = new Float32Array(n), b = new Float32Array(n), lf = new Float32Array(n), t = new Float64Array(3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = M.linearAt(img, x, y), qr = q[0] * gains[0], qg = q[1] * gains[1], qb = q[2] * gains[2];
    if (!Number.isFinite(qr) || !Number.isFinite(qg) || !Number.isFinite(qb)) continue;
    shareInto(qr, qg, qb, t);
    const i = y * W + x;
    r[i] = t[0]; b[i] = t[1]; lf[i] = t[2];
  }
  normaliseLight(lf);
  const light = new Uint8Array(n);
  for (let i = 0; i < n; i++) light[i] = Math.round(255 * clamp01(lf[i]));
  return { W, H, r, b, lf, light };
}
/** Takes a decoded photograph and gains; gives the same arithmetic box-averaged over the guide's own source blocks { w, h, r, b, l } (the plant against buildSkyGuide). */
function boxedReading(img, gains) {
  const srcW = img.width, srcH = img.height;
  const s = Math.min(1, 1024 / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * s)), h = Math.max(1, Math.round(srcH * s));
  const r = new Float32Array(w * h), b = new Float32Array(w * h), l = new Float32Array(w * h), t = new Float64Array(3);
  for (let y = 0; y < h; y++) {
    const y0 = Math.floor((y * srcH) / h), y1 = Math.max(y0 + 1, Math.floor(((y + 1) * srcH) / h));
    for (let x = 0; x < w; x++) {
      const x0 = Math.floor((x * srcW) / w), x1 = Math.max(x0 + 1, Math.floor(((x + 1) * srcW) / w));
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) {
        const q = M.linearAt(img, sx, sy), qr = q[0] * gains[0], qg = q[1] * gains[1], qb = q[2] * gains[2];
        if (!Number.isFinite(qr) || !Number.isFinite(qg) || !Number.isFinite(qb)) continue;
        sr += qr; sg += qg; sb += qb; n++;
      }
      if (n === 0) continue;
      shareInto(sr / n, sg / n, sb / n, t);
      const i = y * w + x;
      r[i] = t[0]; b[i] = t[1]; l[i] = t[2];
    }
  }
  normaliseLight(l);
  return { w, h, r, b, l };
}

/**
 * The full-size stage. Takes the full-size reading, the coarse map p (0 to 1), its sure pixels at the band width `cell`, the distance of each pixel to the map's edge, and cell.
 * Gives { q, reason, nSubject, nOther, nBand, counted }: q the refined map (Float64Array) or null with the fit's reason in words; nSubject and nOther the counted sure pixels each side; nBand the band pixels (all counted).
 * What the result must satisfy: every band pixel is counted, a sure pixel is counted only within three band widths of the map's edge on every third pixel of every third row, each sure pixel of the frame keeps the map's value before the filter, each band pixel takes its own weight, the last step is the plain guided filter under the light over 255.
 */
function fullStage(full, p, sure, dEdge, cell) {
  const { W, H, r, b, light } = full;
  const NEAR = 3 * cell, N = W * H;
  let n = 0;
  for (let i = 0; i < N; i++) {
    if (sure.hi[i] || sure.lo[i]) { const x = i % W, y = (i - x) / W; if (dEdge[i] <= NEAR && x % 3 === 0 && y % 3 === 0) n++; } else n++;
  }
  const idx = new Int32Array(n), cols = new Int32Array(n), rows = new Int32Array(n), labels = new Uint8Array(n);
  const shares = new Float32Array(n * 3), pixels = new Uint8ClampedArray(n * 4);
  let k = 0, nSubject = 0, nOther = 0, nBand = 0;
  for (let i = 0; i < N; i++) {
    const x = i % W, y = (i - x) / W;
    let l;
    if (sure.hi[i] || sure.lo[i]) {
      if (!(dEdge[i] <= NEAR && x % 3 === 0 && y % 3 === 0)) continue;
      if (sure.hi[i]) { l = 0; nSubject++; } else { l = 1; nOther++; }
    } else { l = 2; nBand++; }
    idx[k] = i; cols[k] = x; rows[k] = y; labels[k] = l;
    const rr = r[i], bb = b[i], gg = Math.max(0, 1 - rr - bb), top = Math.max(rr, gg, bb), v = light[i];
    shares[3 * k] = rr; shares[3 * k + 1] = gg; shares[3 * k + 2] = bb;
    pixels[4 * k] = top > 0 ? Math.round((v * rr) / top) : 0;
    pixels[4 * k + 1] = top > 0 ? Math.round((v * gg) / top) : 0;
    pixels[4 * k + 2] = top > 0 ? Math.round((v * bb) / top) : 0;
    pixels[4 * k + 3] = 255;
    k++;
  }
  const eight = M.placeCueValues(pixels, shares, light, W, H, cols, rows);
  const structure = M.placeStructureValues(light, W, H, cols, rows);
  const cues = [...eight, ...structure], cueNames = [...M.PLACE_CUES, ...M.PLACE_STRUCTURE_CUES];
  const rec = M.sampleMaskFit(cues, cueNames, labels, ['subject', 'other', 'rest'], 'subject', 'cue edge', LEAVE_OUT);
  if (typeof rec === 'string' || !rec) return { q: null, reason: 'the fit gave no recipe: ' + String(rec), nSubject, nOther, nBand, counted: n };
  const wt = M.sampleMaskWeights(rec, cues, cueNames);
  if (typeof wt === 'string' || !wt) return { q: null, reason: 'the weights gave no result: ' + String(wt), nSubject, nOther, nBand, counted: n };
  const mid = new Float64Array(N);
  for (let i = 0; i < N; i++) if (sure.hi[i] || sure.lo[i]) mid[i] = p[i];
  for (let j = 0; j < n; j++) if (labels[j] === 2) mid[idx[j]] = wt[j];
  const I = new Float64Array(N);
  for (let i = 0; i < N; i++) I[i] = light[i] / 255;
  return { q: guided(I, mid, W, H, RADIUS, EPS), reason: '', nSubject, nOther, nBand, counted: n };
}

// ---- the plants that need no photograph ----
let plantsOk = true;
{
  const W = 60, H = 20, I = new Float64Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) I[y * W + x] = x >= 30 ? 1 : 0;
  const q = guided(I, I, W, H, 4, 0.001);
  const a = q[10 * W + 25].toFixed(2), b = q[10 * W + 34].toFixed(2);
  console.log('plant step: ' + a + ' ' + b);
  if (a !== '0.00' || b !== '1.00') plantsOk = false;
}
{
  const W = 50, H = 40, I = new Float64Array(W * H), p = new Float64Array(W * H), c = new Float64Array(W * H).fill(1);
  for (let i = 0; i < W * H; i++) { I[i] = ((i * 37) % 101) / 100; p[i] = ((i * 53) % 89) / 88; }
  const a = guided(I, p, W, H, 5, 0.01), b = weightedGuided(I, p, c, W, H, 5, 0.01);
  let d = 0;
  for (let i = 0; i < W * H; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
  console.log('plant weights one: largest difference ' + d.toFixed(4));
  if (d.toFixed(4) !== '0.0000') plantsOk = false;
}
{
  const W = 200, H = 20, I = new Float64Array(W * H), p = new Float64Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    I[y * W + x] = x >= 100 ? 0.8 : 0.2;
    p[y * W + x] = Math.min(1, Math.max(0, (x - 80) / 60));
  }
  const sure = sureOf(p, W, H, 8), c = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) c[i] = sure.hi[i] || sure.lo[i] ? 1 : 0;
  const q = weightedGuided(I, p, c, W, H, 64, 0.001);
  let col = -1;
  for (let x = 0; x < W; x++) if (q[10 * W + x] >= 0.5) { col = x; break; }
  console.log('PLANT: expected (known wrong) the cut at a half at column 110; read column ' + col + '; reported as ' + (col === 110 ? 'NOT FAILING, the instrument cannot be trusted' : 'failing (as it must)'));
  if (col === 110) plantsOk = false;
}
{
  // A planted frame, 500 by 40: the light, the red share and the blue share step at column 200 with a little fixed texture; the planted map's half lies at column 220.
  const W = 500, H = 40, n = W * H, p = new Float64Array(n);
  const r = new Float32Array(n), b = new Float32Array(n), lf = new Float32Array(n), light = new Uint8Array(n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, tex = ((i * 37) % 101) / 101;
    p[i] = Math.min(1, Math.max(0, (x - 210) / 20));
    lf[i] = (x >= 200 ? 0.8 : 0.2) + tex * 0.04;
    r[i] = (x >= 200 ? 0.55 : 0.35) + tex * 0.05;
    b[i] = (x >= 200 ? 0.15 : 0.3) + tex * 0.03;
    light[i] = Math.round(255 * lf[i]);
  }
  const full = { W, H, r, b, lf, light };
  const dEdge = edgeDistance(p, W, H);
  for (const e of ENTRIES) {
    const sure = sureOf(p, W, H, e.cell);
    const res = fullStage(full, p, sure, dEdge, e.cell);
    let col = -1;
    if (res.q) for (let x = 0; x < W; x++) if (res.q[20 * W + x] >= 0.5) { col = x; break; }
    const good = res.q && Math.abs(col - 200) <= 3;
    console.log('plant full-size stage band ' + e.cell + ': known column 200; map misplaced to 220; column read ' + col + (res.q ? '' : ' (' + res.reason + ')') + '; counted ' + fmt(res.counted) + ' (band ' + fmt(res.nBand) + ', sure ' + fmt(res.nSubject) + ' and ' + fmt(res.nOther) + '); ' + (good ? 'within 3' : 'NOT within 3'));
    if (!good) plantsOk = false;
  }
}
if (!plantsOk) {
  console.log('STOPPED: a plant read wrong; no mask is made. Nothing is tuned.');
  process.exit(0);
}

const frame = process.argv[2];
if (!frame) { console.log('use: node edges-stage-full.mjs <frame>'); process.exit(0); }
try {
  const tAll = Date.now();
  const meta = JSON.parse(readFileSync(WHOLE + '/frames/' + frame + '-open.json', 'utf8'));
  const { resolve } = await import('/home/user/Jefferson-Photography-Studio/tools/owner-images.mjs');
  const path = await resolve(meta.file);
  const imported = await M.importFile(new File([readFileSync(path)], meta.file));
  const img = await M.decode({ ...imported, bytes: imported.bytes.slice() });
  const W = img.width, H = img.height;
  if (W !== meta.width || H !== meta.height) throw new Error('the decode of ' + frame + ' is ' + W + ' by ' + H + ' and the kept picture is ' + meta.width + ' by ' + meta.height);
  const gains = M.grayWorldWB(img);
  console.log(frame + ' (an infrared raw): decoded; ' + fmt(W) + ' by ' + fmt(H) + '; gains ' + gains.map((v) => v.toFixed(3)).join(', '));
  // The arithmetic plant on this frame.
  {
    const guide = M.buildSkyGuide((x, y) => M.linearAt(img, x, y), W, H, gains);
    const own = boxedReading(img, gains), one = boxedReading(img, [1, 1, 1]);
    const diff = (a) => { let d = 0; for (let i = 0; i < guide.r.length; i++) d = Math.max(d, Math.abs(a.r[i] - guide.r[i]), Math.abs(a.b[i] - guide.b[i])); return d; };
    let dl = 0;
    for (let i = 0; i < guide.l.length; i++) dl = Math.max(dl, Math.abs(own.l[i] - guide.l[i]));
    const dOwn = diff(own), dOne = diff(one);
    const ok = own.w === guide.w && own.h === guide.h && dOwn <= 0.0005 && dOne > 0.0005;
    console.log('plant arithmetic on ' + frame + ': guide ' + guide.w + ' by ' + guide.h + '; largest red or blue share difference with the file\'s gains ' + dOwn.toFixed(6) + ' (must be within 0.0005); with gains of one ' + dOne.toFixed(6) + ' (must not be); largest lightness difference ' + dl.toFixed(6) + '; ' + (ok ? 'as known' : 'NOT as known'));
    if (!ok) { console.log('STOPPED: the arithmetic plant read wrong; no mask is made. Nothing is tuned.'); process.exit(0); }
  }
  let t0 = Date.now();
  const full = fullReading(img, gains);
  const tRead = Date.now() - t0;
  console.log(frame + ': the full-size reading made in ' + secs(tRead) + ' seconds');
  const samplesFile = JSON.parse(readFileSync(WHOLE + '/samples.json', 'utf8'));
  const names = M.placeSampleNames(samplesFile.frames[frame].sets[0].samples);
  const subjects = names.slice(0, names.length - 1);
  console.log(frame + ': subjects ' + subjects.join(', '));
  const index = [];
  for (const subject of subjects) {
    const sl = slug(subject);
    const mapFile = SCRATCH + '/regions/masks/A-' + frame + '-' + sl + '.png';
    if (!existsSync(mapFile)) { console.log('  ' + subject + ': the coarse map ' + mapFile + ' does not stand'); for (const e of ENTRIES) index.push({ frame, subject, id: e.id, file: null, reason: 'the coarse map does not stand' }); continue; }
    const g = P.readGrey(mapFile);
    if (g.width !== W || g.height !== H) { console.log('  ' + subject + ': the coarse map is ' + g.width + ' by ' + g.height); for (const e of ENTRIES) index.push({ frame, subject, id: e.id, file: null, reason: 'the coarse map is ' + g.width + ' by ' + g.height }); continue; }
    const p = new Float64Array(W * H);
    for (let i = 0; i < p.length; i++) p[i] = g.data[i] / 255;
    t0 = Date.now();
    const dEdge = edgeDistance(p, W, H);
    const tEdge = Date.now() - t0;
    for (const e of ENTRIES) {
      t0 = Date.now();
      const sure = sureOf(p, W, H, e.cell);
      const res = fullStage(full, p, sure, dEdge, e.cell);
      const ms = Date.now() - t0;
      let entry;
      if (!res.q) {
        entry = { frame, subject, id: e.id, band: e.cell, file: null, reason: res.reason, sureTaken: sure.nh, sureLeft: sure.nl, bandPixels: res.nBand, counted: res.counted, fitSubject: res.nSubject, fitOther: res.nOther, seconds: Number(secs(ms)) };
        console.log('  ' + subject + ' ' + e.id + ': NO MASK. ' + res.reason + '; sure ' + fmt(sure.nh) + ' and ' + fmt(sure.nl) + '; band ' + fmt(res.nBand) + '; counted ' + fmt(res.counted) + '; ' + secs(ms) + ' seconds');
      } else {
        const file = OUT + '/' + e.id + '-' + frame + '-' + sl + '.png';
        const bytes = toBytes(res.q);
        P.writePNG(file, W, H, 1, bytes);
        let ge = 0;
        for (let i = 0; i < bytes.length; i++) if (bytes[i] >= 128) ge++;
        const share = 100 * ge / bytes.length;
        entry = { frame, subject, id: e.id, band: e.cell, file, reason: '', sureTaken: sure.nh, sureLeft: sure.nl, bandPixels: res.nBand, counted: res.counted, fitSubject: res.nSubject, fitOther: res.nOther, shareAtHalf: Number(share.toFixed(2)), seconds: Number(secs(ms)) };
        console.log('  ' + subject + ' ' + e.id + ': ' + file + '; sure ' + fmt(sure.nh) + ' taken and ' + fmt(sure.nl) + ' left; band ' + fmt(res.nBand) + '; counted ' + fmt(res.counted) + ' (fit pixels ' + fmt(res.nSubject) + ' subject and ' + fmt(res.nOther) + ' other); share at a half ' + share.toFixed(2) + ' percent; ' + secs(ms) + ' seconds');
      }
      index.push(entry);
    }
    console.log('  ' + subject + ': the edge distance took ' + secs(tEdge) + ' seconds');
  }
  writeFileSync(OUT + '/index-F-' + frame + '.json', JSON.stringify(index, null, 1));
  console.log(frame + ': ' + index.filter((e) => e.file).length + ' masks written, ' + index.filter((e) => !e.file).length + ' without a mask; total ' + secs(Date.now() - tAll) + ' seconds; index ' + OUT + '/index-F-' + frame + '.json');
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
