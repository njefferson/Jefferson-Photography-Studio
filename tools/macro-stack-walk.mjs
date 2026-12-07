#!/usr/bin/env node
// A FOCUS STACK MERGES THE WAY A STACK DOES: SHARP WHERE THE BEST FRAME IS SHARP,
// AVERAGED ON PURPOSE WHERE NO FRAME IS.
//
//   npm run build
//   node tools/macro-stack-walk.mjs [--plant=average|pick]
//
// WHAT IT HOLDS. Macro Studio's practice burst is thirteen frames of one subject, a
// stacked-macro burst, each frame sharp at a different depth. The walk opens
// Macro Studio from the build, presses "Try a practice set", presses Stack, and reads
// the stack against the thirteen frames in a grid of four cells by four. It holds the
// two stacked-macro lines of the head of CLAUDE.md:
//   1. no one frame is the photograph: different frames are the sharpest in different cells;
//   2. the stack is sharp where the best frame is sharp: in the cell whose best frame is
//      the sharpest of all, the stack's measure is at least 0.9 times that frame's;
//   3. the stack's background is an average on purpose: in the cell whose best frame is
//      the softest of all, the stack's measure is below that frame's. A focus or noise
//      measure made for single exposures reads a right stack as softer than its best
//      frame everywhere but on the subject, and this is that fact held as a number.
//
// THE MEASURE. The luma of a pixel is 0.2126 red, 0.7152 green, 0.0722 blue. A cell's
// measure is the mean, over the pixels of the cell that do not lie on its edge, of the
// absolute value of four times the luma less the lumas of the four neighbours.
//
// WHY IT EXISTS. The stacker runs on the processor and nothing the container runs held
// what a stack is. It is made to fail on two wrong stackers built inside this file from
// the walk's own decodes: --plant=average, the mean of the frames at every pixel (check 2
// must read FAIL), and --plant=pick, in each cell the pixels of that cell's best frame
// (check 3 must read FAIL). One plant a run, at most.
//
// WHAT IT DOES NOT HOLD. It judges nothing of how a picture looks, and a FAIL says where
// to look and not what was seen: open the practice set in Macro Studio and look at the
// stack. It does not hold alignment (the walk's own decodes of the frames are not shifted),
// the full-resolution export, another burst, or anything a graphics chip draws.
//
// HOW IT IS RUN. By its full path, in the foreground, after a build. It starts its own
// server on its own port and ignores the --port the sweep (tools/walk-all.mjs) hands every
// walk. Exit 0 where every check read ok, 1 where one read FAIL, 2 where it could not run.
import { requireFreshDist } from "./fresh-dist.mjs";
import { launchBrowser, startServer, portClosed } from "./launch.mjs";

requireFreshDist();

const PORT = 8141;
const LIMIT = 8 * 60 * 1000;
const PLANT = (process.argv.find((a) => a.startsWith("--plant=")) || "").split("=")[1] || "";

let failed = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "ok  " : "FAIL"}  ${n}${d ? " — " + d : ""}`); if (!ok) failed++; };

const timer = setTimeout(() => {
  console.log(`could not run: the walk reached its own limit of ${LIMIT / 60000} minutes`);
  process.exit(2);
}, LIMIT);

let browser = null, server = null, why = "";
try {
  server = await startServer(PORT);
  browser = await launchBrowser();
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 950 } })).newPage();
  await page.goto(`http://127.0.0.1:${PORT}/macro.html`);
  await page.waitForFunction(() => !document.getElementById("tryBurst")?.disabled, null, { timeout: 60000 });
  await page.click("#tryBurst");
  await page.waitForFunction(
    () => !document.getElementById("work")?.hidden && /13 frames loaded/.test(document.getElementById("status")?.textContent ?? ""),
    null, { timeout: 120000 });
  const t0 = Date.now();
  await page.click("#stackBtn");
  await page.waitForFunction(
    () => !document.getElementById("saveBtn")?.hidden && !document.getElementById("stackBtn")?.disabled,
    null, { timeout: 5 * 60 * 1000 });
  const stackSecs = ((Date.now() - t0) / 1000).toFixed(1);

  const m = await page.evaluate(async () => {
    const GRID = 4, N = 13;
    const res = document.getElementById("result");
    const W = res.width, H = res.height;
    const lumaOf = (d) => {
      const L = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) L[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
      return L;
    };
    const bounds = (c) => {
      const cx = c % GRID, cy = Math.floor(c / GRID);
      return [Math.floor((cx * W) / GRID), Math.floor(((cx + 1) * W) / GRID), Math.floor((cy * H) / GRID), Math.floor(((cy + 1) * H) / GRID)];
    };
    const cellMeasures = (L) => {
      const out = [];
      for (let c = 0; c < GRID * GRID; c++) {
        const [x0, x1, y0, y1] = bounds(c);
        let sum = 0, n = 0;
        for (let y = y0 + 1; y <= y1 - 2; y++) {
          for (let x = x0 + 1; x <= x1 - 2; x++) {
            const i = y * W + x;
            sum += Math.abs(4 * L[i] - L[i - 1] - L[i + 1] - L[i - W] - L[i + W]);
            n++;
          }
        }
        out.push(sum / n);
      }
      return out;
    };
    const stackL = lumaOf(res.getContext("2d").getImageData(0, 0, W, H).data);
    const frames = [], aspects = [];
    const sum = new Float32Array(W * H);
    for (let i = 1; i <= N; i++) {
      const blob = await (await fetch(`./examples/macro/focus-${String(i).padStart(2, "0")}.jpg`)).blob();
      const probe = await createImageBitmap(blob);
      aspects.push(probe.width / probe.height);
      probe.close();
      const bmp = await createImageBitmap(blob, { resizeWidth: W, resizeHeight: H, resizeQuality: "high" });
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(bmp, 0, 0);
      bmp.close();
      const L = lumaOf(ctx.getImageData(0, 0, W, H).data);
      frames.push(L);
      for (let k = 0; k < W * H; k++) sum[k] += L[k];
    }
    const frameCells = frames.map(cellMeasures);
    const best = [];
    for (let c = 0; c < GRID * GRID; c++) {
      let b = 0;
      for (let f = 1; f < N; f++) if (frameCells[f][c] > frameCells[b][c]) b = f;
      best.push(b);
    }
    for (let k = 0; k < W * H; k++) sum[k] /= N;
    const pick = new Float32Array(W * H);
    for (let c = 0; c < GRID * GRID; c++) {
      const [x0, x1, y0, y1] = bounds(c);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) pick[y * W + x] = frames[best[c]][y * W + x];
    }
    return { W, H, aspects, frameCells, stackCells: cellMeasures(stackL), avgCells: cellMeasures(sum), pickCells: cellMeasures(pick) };
  });

  const stackAspect = m.W / m.H;
  const off = m.aspects.findIndex((a) => Math.abs(a / stackAspect - 1) > 0.02);
  if (off >= 0) throw new Error(`frame ${off + 1} has a width over height of ${m.aspects[off].toFixed(3)} and the stack's is ${stackAspect.toFixed(3)}`);

  const cells = m.stackCells.length;
  const best = [], bestVal = [];
  for (let c = 0; c < cells; c++) {
    let b = 0;
    for (let f = 1; f < m.frameCells.length; f++) if (m.frameCells[f][c] > m.frameCells[b][c]) b = f;
    best.push(b); bestVal.push(m.frameCells[b][c]);
  }
  let cH = 0, cL = 0;
  for (let c = 1; c < cells; c++) { if (bestVal[c] > bestVal[cH]) cH = c; if (bestVal[c] < bestVal[cL]) cL = c; }
  const S = PLANT === "average" ? m.avgCells : PLANT === "pick" ? m.pickCells : m.stackCells;

  console.log(`stack ${m.W}x${m.H} in ${stackSecs}s; plant: ${PLANT || "none"}; best frame by cell: ${best.map((b) => b + 1).join(" ")}`);
  const distinct = new Set(best).size;
  check("no one frame is the photograph", distinct >= 3, `${distinct} different frames are the best of some cell`);
  check("the stack is sharp where the best frame is sharp", S[cH] >= 0.9 * bestVal[cH],
    `cell ${cH}: stack ${S[cH].toFixed(3)}, best frame ${bestVal[cH].toFixed(3)}, ratio ${(S[cH] / bestVal[cH]).toFixed(3)}`);
  check("the stack's background is an average", S[cL] < bestVal[cL],
    `cell ${cL}: stack ${S[cL].toFixed(3)}, best frame ${bestVal[cL].toFixed(3)}, ratio ${(S[cL] / bestVal[cL]).toFixed(3)}`);
} catch (err) {
  why = String(err && err.message ? err.message : err).split("\n")[0];
} finally {
  clearTimeout(timer);
  if (browser) await browser.close().catch(() => {});
  if (server) await server.stop().catch(() => false);
  console.log(`port ${PORT} read closed: ${await portClosed(PORT)}`);
}
if (why) {
  console.log(`could not run: ${why}`);
  process.exit(2);
}
console.log(failed ? `${failed} failed` : "all checks passed");
process.exit(failed ? 1 : 0);
