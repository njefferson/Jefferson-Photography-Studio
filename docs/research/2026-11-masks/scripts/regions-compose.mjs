// Regions pictures. Usage: node regions-compose.mjs <frame>. For each subject of the frame's first sample set it composes one picture, whole-<frame>-<subject slug>.png, under regions/pictures:
// four panels in two rows of two: 1 the frame with its samples marked, then 2 entry A, 3 entry B, 4 entry C. Each mask is a magenta tint by weight with its outline at a half in yellow, and a white square with a black
// rim whose area is one hundredth of the frame stands on each mask panel. A panel with no mask carries the words NO MASK and the reason. Writes regions/pictures/index-<frame>.json. Exits 0 whatever it finds.
console.log('MADE TO FAIL: the layout of two columns on built-in sizes must give a picture 1566 pixels wide and 1130 high (40 for the head and two rows of 545), longer side under 1601 (known figures 1566, 1130); a broken layout of three columns must read 2344 wide and fail the bound');
console.log('MADE TO FAIL: the square of one hundredth on a 768 by 511 panel must have a side of 63 whose area over the panel reads 0.0101 (known figures 63 and 0.0101), and on a 2800 by 1864 frame a side of 228.5 pixels (known figure 228.5)');
console.log('MADE TO FAIL: a built-in mask of all 255 and one of all 0 must be drawn with no outline (known figures 0 and 0 outline pixels), and a 5 by 5 mask holding a 3 by 3 block of 255 must be drawn with an outline of 20 pixels, 8 inside and 12 outside (known figure 20)');
console.log('nothing below is trustworthy unless the plant lines read 1566 by 1130 and 2344, 63 and 0.0101 and 228.5, 0 0 20');
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const WHOLE = SCRATCH + '/research/whole';
const MASKS = SCRATCH + '/regions/masks';
const OUTD = SCRATCH + '/regions/pictures';
const { readRGB, readGrey, writePNG } = await import(WHOLE + '/png.mjs');
const { text, fillRect, blank, paste, circle, put } = await import(WHOLE + '/draw.mjs');
mkdirSync(OUTD, { recursive: true });

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PW = 768, PH = 511, TB = 24, HEAD = 40, GAP = 10;
const TINT = [255, 0, 200], LINE = [255, 230, 0];
/** The picture's size for a number of columns of panels in two rows. Takes the columns; gives { w, h }. */
const layout = (cols) => ({ w: cols * PW + (cols + 1) * GAP, h: HEAD + 2 * (TB + PH + GAP) });
const WIDTH = layout(2).w, HEIGHT = layout(2).h;

/** Mean over the source pixels each result pixel covers; takes the bytes, source size, result size and channels; gives a Uint8Array. */
function areaDown(src, sw, sh, dw, dh, ch) {
  const out = new Uint8Array(dw * dh * ch), xs = new Int32Array(dw + 1), ys = new Int32Array(dh + 1);
  for (let i = 0; i <= dw; i++) xs[i] = Math.round((i * sw) / dw);
  for (let j = 0; j <= dh; j++) ys[j] = Math.round((j * sh) / dh);
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) {
    const x0 = xs[x], x1 = Math.max(xs[x + 1], x0 + 1), y0 = ys[y], y1 = Math.max(ys[y + 1], y0 + 1), area = (x1 - x0) * (y1 - y0);
    for (let c = 0; c < ch; c++) {
      let s = 0;
      for (let yy = y0; yy < y1; yy++) { let o = (yy * sw + x0) * ch + c; for (let xx = x0; xx < x1; xx++) { s += src[o]; o += ch; } }
      out[(y * dw + x) * ch + c] = Math.round(s / area);
    }
  }
  return out;
}
/** The pixels at 128 or more with a 4-neighbour under 128, a line one pixel wide. Takes bytes, width, height; gives a Uint8Array of 1 on the edge. */
function innerEdge(b, w, h) {
  const e = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (b[i] < 128) continue;
    if ((x > 0 && b[i - 1] < 128) || (x < w - 1 && b[i + 1] < 128) || (y > 0 && b[i - w] < 128) || (y < h - 1 && b[i + w] < 128)) e[i] = 1;
  }
  return e;
}
/** The tint by weight and the outline at a half over a picture: takes RGB bytes, a mask of the same size, width and height; gives { width, height, data, outline } with the count of outline pixels. */
function tintedWhole(frame, mask, w, h) {
  const im = { width: w, height: h, data: new Uint8Array(w * h * 3), outline: 0 };
  for (let i = 0; i < w * h; i++) { const a = 0.55 * (mask[i] / 255); for (let c = 0; c < 3; c++) im.data[3 * i + c] = Math.round(frame[3 * i + c] * (1 - a) + TINT[c] * a); }
  const e = innerEdge(mask, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, v = mask[i] >= 128;
    if (e[i] || (!v && ((x > 0 && mask[i - 1] >= 128) || (x < w - 1 && mask[i + 1] >= 128) || (y > 0 && mask[i - w] >= 128) || (y < h - 1 && mask[i + w] >= 128)))) { put(im, x, y, LINE); im.outline++; }
  }
  return im;
}
/** The white square with a black rim whose area is one hundredth of a PW by PH panel, at its bottom right. Takes the panel; gives the side in pixels. */
function hundredth(panel) {
  const s = Math.round(Math.sqrt(0.01 * PW * PH)), x = PW - 8 - s, y = PH - 8 - s;
  fillRect(panel, x - 2, y - 2, s + 4, s + 4, [0, 0, 0]);
  fillRect(panel, x, y, s, s, [255, 255, 255]);
  return s;
}
const label = (im, x, y, s, c, max) => text(im, x, y, String(s).length > max ? String(s).slice(0, max) : s, 2, c);

const ENTRIES = [
  { id: 'A', title: '2 A. ONE JOINT PROMPT FOR THE NAME' },
  { id: 'B', title: '3 B. A PROMPT FOR EACH SAMPLE, OTHERS OUT' },
  { id: 'C', title: '4 C. A PROMPT FOR EACH SAMPLE ALONE' },
];
const NAME_COLOUR = { sky: [0, 220, 255], foliage: [60, 255, 60], 'built things': [255, 150, 0], water: [120, 120, 255] };

{
  const two = layout(2), three = layout(3);
  console.log('plant: layout two columns ' + two.w + ' by ' + two.h + ' (longer side ' + Math.max(two.w, two.h) + ', within 1600 ' + (Math.max(two.w, two.h) <= 1600) + '); broken three columns ' + three.w + ' by ' + three.h + ' (within 1600 ' + (Math.max(three.w, three.h) <= 1600) + ')');
  const side = Math.round(Math.sqrt(0.01 * PW * PH));
  console.log('plant: square side ' + side + ', area over the panel ' + (side * side / (PW * PH)).toFixed(4) + '; on 2800 by 1864 the side is ' + Math.sqrt(0.01 * 2800 * 1864).toFixed(1));
  const frame5 = new Uint8Array(25 * 3).fill(100);
  const n255 = tintedWhole(frame5, new Uint8Array(25).fill(255), 5, 5).outline;
  const n0 = tintedWhole(frame5, new Uint8Array(25), 5, 5).outline;
  const blk = new Uint8Array(25);
  for (let y = 1; y <= 3; y++) for (let x = 1; x <= 3; x++) blk[y * 5 + x] = 255;
  console.log('plant: outline pixels, all 255 ' + n255 + ', all 0 ' + n0 + ', the 3 by 3 block ' + tintedWhole(frame5, blk, 5, 5).outline);
}

const frameName = process.argv[2];
if (!frameName) { console.log('use: node regions-compose.mjs <frame>'); process.exit(0); }
try {
  const samplesFile = JSON.parse(readFileSync(WHOLE + '/samples.json', 'utf8'));
  const samples = samplesFile.frames[frameName].sets[0].samples;
  const subjects = []; for (const s of samples) { const n = String(s.name).trim(); if (n && n !== 'rest' && !subjects.includes(n)) subjects.push(n); }
  const mi = JSON.parse(readFileSync(MASKS + '/index-' + frameName + '.json', 'utf8'));
  const frame = readRGB(WHOLE + '/frames/' + frameName + '-open.png'), W = frame.width, H = frame.height;
  const small = areaDown(frame.data, W, H, PW, PH, 3);
  console.log(frameName + ': frame ' + W + ' by ' + H + ', subjects ' + subjects.join(', '));
  const index = [];
  for (const subject of subjects) {
    const sl = slug(subject);
    const rec = (mi.subjects || []).find((q) => q.slug === sl) || {};
    const pic = blank(WIDTH, HEIGHT, [20, 20, 20]);
    label(pic, GAP, 4, 'REGIONS. ' + frameName + ' (INFRARED FRAME AS THE EDITOR OPENS IT). ' + subject + '. TINT = THE MASK BY WEIGHT. YELLOW LINE = ITS EDGE AT A HALF.', [255, 255, 255], 120);
    label(pic, GAP, 22, 'WHITE SQUARE WITH BLACK RIM = ONE HUNDREDTH OF THE FRAME, ON EACH MASK PANEL. SAMPLES: FIRST SET.', [255, 255, 0], 120);
    const panels = [{ title: '1 THE FRAME WITH ITS SAMPLES', samples: true }].concat(ENTRIES.map((en) => ({ title: en.title, en })));
    const made = [];
    panels.forEach((p, k) => {
      const col = k % 2, row = Math.floor(k / 2), x = GAP + col * (PW + GAP), y = HEAD + row * (TB + PH + GAP);
      let panel, share = null;
      if (p.samples) {
        panel = { width: PW, height: PH, data: Uint8Array.from(small) };
        const sc = PW / W;
        for (const s of samples) {
          const c = NAME_COLOUR[s.name.toLowerCase()] || [255, 255, 255];
          const cx = s.x * W * sc, cy = s.y * H * sc;
          circle(panel, cx, cy, s.r * Math.min(W, H) * sc, c, 2);
          text(panel, Math.round(cx - 5), Math.round(cy - 7), s.name[0], 2, c);
        }
      } else {
        const file = MASKS + '/' + p.en.id + '-' + frameName + '-' + sl + '.png';
        let reason = null, data = null;
        if (p.en.id === 'C' && mi.cMade === false) reason = 'C NOT MADE. SEE STEP 2 REPORT.';
        else if (!existsSync(file)) reason = 'MASK FILE NOT FOUND';
        else { const g = readGrey(file); if (g.width !== W || g.height !== H) reason = 'SIZE ' + g.width + ' BY ' + g.height; else data = g.data; }
        if (!data) {
          panel = blank(PW, PH, [45, 45, 60]);
          text(panel, 20, PH / 2 - 24, 'NO MASK', 4, [255, 255, 255]);
          text(panel, 20, PH / 2 + 16, reason, 2, [255, 200, 200]);
          made.push({ entry: p.en.id, file, state: 'no mask: ' + reason });
        } else {
          panel = tintedWhole(small, areaDown(data, W, H, PW, PH, 1), PW, PH);
          hundredth(panel);
          let hi = 0; for (let i = 0; i < data.length; i++) if (data[i] >= 128) hi++;
          share = (100 * hi) / data.length;
          made.push({ entry: p.en.id, file, state: 'drawn', shareAtAHalf: share });
        }
      }
      label(pic, x + 4, y + 5, p.title + (share === null ? '' : '. ' + share.toFixed(2) + ' PERCENT'), [255, 255, 255], 62);
      paste(pic, panel, 0, 0, PW, PH, x, y + TB);
    });
    const file = OUTD + '/whole-' + frameName + '-' + sl + '.png';
    writePNG(file, pic.width, pic.height, 3, pic.data);
    console.log('  ' + subject + ': ' + pic.width + ' by ' + pic.height + '; ' + made.map((m) => m.entry + ' ' + m.state + (m.shareAtAHalf === undefined ? '' : ' ' + m.shareAtAHalf.toFixed(2))).join(', '));
    console.log('    ' + file);
    index.push({ frame: frameName, subject, picture: file, width: pic.width, height: pic.height, masks: made });
  }
  writeFileSync(OUTD + '/index-' + frameName + '.json', JSON.stringify(index, null, 1));
  console.log(frameName + ': ' + index.length + ' frame-subjects composed');
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
