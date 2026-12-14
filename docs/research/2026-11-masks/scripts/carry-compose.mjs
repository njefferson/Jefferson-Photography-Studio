// Carry pictures. Usage: node carry-compose.mjs <source> <target>. For each subject of carry/masks/index-<source>-to-<target>.json it composes one picture, <source>-to-<target>-<slug>.png, under carry/pictures:
// four panels in two rows of two: 1 the source frame with its own mask of the subject and its samples, 2 the target frame with T (the mask made from samples placed on the target), 3 the target frame with P (one point in, one out), 4 the target frame with M (the source's samples matched both ways).
// Each mask is a magenta tint by weight with its outline at a half in yellow, and a white square with a black rim whose area is one hundredth of the frame stands on each mask panel. A carried point is a square with the letter I (inside) or O (outside).
// A panel whose entry was not made carries the target frame with the words NOT MADE and the reason. Writes carry/pictures/index-<source>-to-<target>.json. Exits 0 whatever it finds.
console.log('MADE TO FAIL: the layout of two columns on built-in sizes must give a picture 1566 pixels wide and 1130 high (40 for the head and two rows of 545), longer side under 1601 (known figures 1566, 1130); a broken layout of three columns must read 2344 wide and fail the bound');
console.log('MADE TO FAIL: the square of one hundredth on a 768 by 511 panel must have a side of 63 whose area over the panel reads 0.0101 (known figures 63 and 0.0101), and on a 2800 by 1864 frame a side of 228.5 pixels (known figure 228.5)');
console.log('MADE TO FAIL: a built-in mask of all 255 and one of all 0 must be drawn with no outline (known figures 0 and 0 outline pixels), and a 5 by 5 mask holding a 3 by 3 block of 255 must be drawn with an outline of 20 pixels, 8 inside and 12 outside (known figure 20)');
console.log('nothing below is trustworthy unless the plant lines read 1566 by 1130 and 2344, 63 and 0.0101 and 228.5, 0 0 20');
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const WHOLE = SCRATCH + '/research/whole';
const TMASKS = SCRATCH + '/regions/masks';
const CMASKS = SCRATCH + '/carry/masks';
const OUTD = SCRATCH + '/carry/pictures';
const { readRGB, readGrey, writePNG } = await import(WHOLE + '/png.mjs');
const { text, fillRect, blank, paste, circle, put } = await import(WHOLE + '/draw.mjs');
mkdirSync(OUTD, { recursive: true });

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
/** A carried point: a square of 24 pixels with a black rim, filled with a colour and holding a letter. Takes the panel, the point as fractions of the picture, the letter and the colour. */
function mark(panel, fx, fy, letter, colour) {
  const cx = Math.round(fx * PW), cy = Math.round(fy * PH), s = 24, x = cx - s / 2, y = cy - s / 2;
  fillRect(panel, x - 2, y - 2, s + 4, s + 4, [0, 0, 0]);
  fillRect(panel, x, y, s, s, colour);
  text(panel, x + 7, y + 5, letter, 2, [0, 0, 0]);
}
const label = (im, x, y, s, c, max) => text(im, x, y, String(s).length > max ? String(s).slice(0, max) : s, 2, c);

const NAME_COLOUR = { sky: [0, 220, 255], foliage: [60, 255, 60], 'built things': [255, 150, 0], water: [120, 120, 255] };
const IN_COLOUR = [0, 255, 255], OUT_COLOUR = [255, 60, 60];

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

const sourceName = process.argv[2], targetName = process.argv[3];
if (!sourceName || !targetName) { console.log('use: node carry-compose.mjs <source> <target>'); process.exit(0); }
try {
  const samplesFile = JSON.parse(readFileSync(WHOLE + '/samples.json', 'utf8'));
  const sSamples = samplesFile.frames[sourceName].sets[0].samples, tSamples = samplesFile.frames[targetName].sets[0].samples;
  const pairKey = sourceName + '-to-' + targetName;
  const ci = JSON.parse(readFileSync(CMASKS + '/index-' + pairKey + '.json', 'utf8'));
  const sFrame = readRGB(WHOLE + '/frames/' + sourceName + '-open.png'), tFrame = readRGB(WHOLE + '/frames/' + targetName + '-open.png');
  const sSmall = areaDown(sFrame.data, sFrame.width, sFrame.height, PW, PH, 3), tSmall = areaDown(tFrame.data, tFrame.width, tFrame.height, PW, PH, 3);
  console.log(pairKey + ': source frame ' + sFrame.width + ' by ' + sFrame.height + ', target frame ' + tFrame.width + ' by ' + tFrame.height + ', subjects ' + ci.subjects.map((q) => q.subject).join(', '));
  /** Reads a mask file for a frame of a given size; gives { data } or { reason }. */
  const loadMask = (file, W, H) => {
    if (!existsSync(file)) return { reason: 'MASK FILE NOT FOUND' };
    const g = readGrey(file);
    if (g.width !== W || g.height !== H) return { reason: 'SIZE ' + g.width + ' BY ' + g.height };
    return { data: g.data };
  };
  /** Draws a frame's samples on a panel. Takes the panel, the samples and the frame's size. */
  const drawSamples = (panel, samples, W, H) => {
    const sc = PW / W;
    for (const s of samples) {
      const c = NAME_COLOUR[s.name.toLowerCase()] || [255, 255, 255];
      const cx = s.x * W * sc, cy = s.y * H * sc;
      circle(panel, cx, cy, s.r * Math.min(W, H) * sc, c, 2);
      text(panel, Math.round(cx - 5), Math.round(cy - 7), s.name[0], 2, c);
    }
  };
  const index = [];
  for (const rec of ci.subjects) {
    const subject = rec.subject, sl = rec.slug;
    const pic = blank(WIDTH, HEIGHT, [20, 20, 20]);
    label(pic, GAP, 4, 'CARRY. ' + sourceName + ' TO ' + targetName + ' (INFRARED FRAMES AS THE EDITOR OPENS THEM). ' + subject + '. TINT = THE MASK BY WEIGHT. YELLOW LINE = ITS EDGE AT A HALF.', [255, 255, 255], 120);
    label(pic, GAP, 22, 'WHITE SQUARE WITH BLACK RIM = ONE HUNDREDTH OF THE FRAME. I = A POINT IN, O = A POINT OUT. NO SAMPLE WAS PLACED ON THE TARGET FOR P OR M.', [255, 255, 0], 120);
    const panels = [
      { id: 'S', title: 'SOURCE ' + sourceName + ': ITS OWN MASK OF ' + subject, frame: sSmall, W: sFrame.width, H: sFrame.height, file: TMASKS + '/A-' + sourceName + '-' + sl + '.png', samples: sSamples },
      { id: 'T', title: 'TARGET ' + targetName + ': T, FROM SAMPLES PLACED HERE', frame: tSmall, W: tFrame.width, H: tFrame.height, file: TMASKS + '/A-' + targetName + '-' + sl + '.png', samples: tSamples },
      { id: 'P', title: 'TARGET ' + targetName + ': P, CARRIED, ONE POINT IN AND ONE OUT', frame: tSmall, W: tFrame.width, H: tFrame.height, file: CMASKS + '/P-' + pairKey + '-' + sl + '.png', notMade: rec.P && rec.P.notMade },
      { id: 'M', title: 'TARGET ' + targetName + ': M, CARRIED, THE SAMPLES MATCHED BOTH WAYS', frame: tSmall, W: tFrame.width, H: tFrame.height, file: CMASKS + '/M-' + pairKey + '-' + sl + '.png', notMade: rec.M && rec.M.notMade },
    ];
    const made = [];
    panels.forEach((p, k) => {
      const col = k % 2, row = Math.floor(k / 2), x = GAP + col * (PW + GAP), y = HEAD + row * (TB + PH + GAP);
      let panel, share = null, state;
      let m = p.notMade ? { reason: p.notMade.toUpperCase() } : loadMask(p.file, p.W, p.H);
      if (!m.data) {
        panel = { width: PW, height: PH, data: Uint8Array.from(p.frame) };
        fillRect(panel, 0, PH / 2 - 40, PW, 88, [45, 45, 60]);
        text(panel, 20, PH / 2 - 32, 'NOT MADE', 4, [255, 255, 255]);
        text(panel, 20, PH / 2 + 16, m.reason, 2, [255, 200, 200]);
        state = 'not made: ' + m.reason;
      } else {
        panel = tintedWhole(p.frame, areaDown(m.data, p.W, p.H, PW, PH, 1), PW, PH);
        hundredth(panel);
        let hi = 0; for (let i = 0; i < m.data.length; i++) if (m.data[i] >= 128) hi++;
        share = (100 * hi) / m.data.length;
        state = 'drawn';
        if (p.samples) drawSamples(panel, p.samples, p.W, p.H);
        if (p.id === 'P') { mark(panel, rec.P.inside[0], rec.P.inside[1], 'I', IN_COLOUR); mark(panel, rec.P.outside[0], rec.P.outside[1], 'O', OUT_COLOUR); }
        if (p.id === 'M') {
          for (const q of rec.M.outside) mark(panel, q[0], q[1], 'O', OUT_COLOUR);
          for (const q of rec.M.inside) mark(panel, q[0], q[1], 'I', IN_COLOUR);
        }
        fillRect(panel, 0, 0, 230, 20, [0, 0, 0]);
        text(panel, 4, 3, share.toFixed(2) + ' PERCENT AT A HALF', 2, [255, 255, 255]);
      }
      label(pic, x + 4, y + 5, p.title, [255, 255, 255], 62);
      paste(pic, panel, 0, 0, PW, PH, x, y + TB);
      made.push({ entry: p.id, file: p.file, state, shareAtAHalf: share === null ? undefined : share });
    });
    const file = OUTD + '/' + pairKey + '-' + sl + '.png';
    writePNG(file, pic.width, pic.height, 3, pic.data);
    console.log('  ' + subject + ': ' + pic.width + ' by ' + pic.height + '; ' + made.map((q) => q.entry + ' ' + q.state + (q.shareAtAHalf === undefined ? '' : ' ' + q.shareAtAHalf.toFixed(2))).join(', '));
    console.log('    ' + file);
    index.push({ source: sourceName, target: targetName, subject, picture: file, width: pic.width, height: pic.height, masks: made });
  }
  writeFileSync(OUTD + '/index-' + pairKey + '.json', JSON.stringify(index, null, 1));
  console.log(pairKey + ': ' + index.length + ' pair-subjects composed');
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
