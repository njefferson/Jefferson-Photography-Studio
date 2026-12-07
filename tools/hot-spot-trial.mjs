#!/usr/bin/env node
// THE HOT-SPOT CORRECTION OF EVERY SHIPPED LENS PROFILE, HELD IN NODE.
//
//   node tools/hot-spot-trial.mjs                     the four checks
//   node tools/hot-spot-trial.mjs --plant=subtract    the same with a wrong corrector that subtracts, under which check 2 must read FAIL
//   node tools/hot-spot-trial.mjs --plant=turn        the same with every gain turned over, under which check 1 must read FAIL
//
// WHAT IT HOLDS. Every photograph this app works on is infrared, and a lens hot spot is
// light the lens adds in the middle of the frame: it is not a vignette and not part of the
// scene, and it is corrected as a ratio from a measured profile (decision records 015, 021
// and 085). On every lens profile the app ships that corrects anything, this walk holds
// that the correction takes light away in the middle of the frame in the channel it moves
// most (each colour curve is normalised to the frame's mean, so another channel may rise a
// little there), that it is a ratio (a field twice as bright comes out twice as bright at
// every pixel), that its own inverse undoes it, and that no profile and no strength land
// nothing. The round trip is held today by tools/lens-order-walk.mjs alone, which reads a
// drawn picture and is left to the device; this walk holds it on the processor.
//
// WHY IT IS BUILT SO. The two plants are wrong correctors built inside this walk and not
// planted in the app's code: one that subtracts a fixed amount, the route record 015
// rejects because the added light scales with the scene's light, and one whose gains are
// turned over, so that it adds light in the middle where the lens already added it.
//
// HOW IT RUNS. It bundles the app's source for node with esbuild, as
// tools/lens-diagnostic-check.mjs does, drives no browser, starts no server, opens no
// photograph and needs no build. It ignores every argument but --plant=subtract and
// --plant=turn, the --port the promotion's sweep hands every walk among them. Exit 0 where
// every check read ok, 1 where one read FAIL, 2 with one line of why, printed last, where
// it could not run. The two tolerances are for the rounding of floats and for nothing else.
//
// WHAT IT DOES NOT HOLD. That a profile measures its lens truly; that the right profile is
// matched to a photograph; the strength a photograph opens at; how a corrected photograph
// looks; and the pass in the app's own order, which tools/lens-order-walk.mjs holds on the
// device. It judges nothing of how a picture looks, so a FAIL says where to look and not
// what was seen: open an infrared photograph under the profile and look at it before
// anything is changed.
import { build } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const plant = args.includes("--plant=subtract") ? "subtract" : args.includes("--plant=turn") ? "turn" : "";
const stop = (why) => { console.log(`could not run: ${why}`); process.exit(2); };

let bad = 0;
const f3 = (v) => v.toFixed(3);
const sci = (v) => v.toExponential(2);
const CH = ["red", "green", "blue"];
const W = 64, H = 48, TOL = 1e-5, FLAT = 1e-4;

try {
  const dir = mkdtempSync(join(tmpdir(), "hotspot-"));
  const entry = join(dir, "entry.ts");
  const src = (p) => JSON.stringify(join(repo, p));
  writeFileSync(entry, [
    `export { lensGains, applyLensFlat } from ${src("src/lensflat.ts")};`,
    `export { lensHalves } from ${src("src/hotspot.ts")};`,
    `export { SHIPPED_PROFILES } from ${src("src/hotspotProfiles.ts")};`,
  ].join("\n"));
  const out = join(dir, "bundle.mjs");
  await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent", absWorkingDir: repo });
  const M = await import(pathToFileURL(out).href);

  // THE GAINS THE CHECKS READ. Under --plant=turn each is turned over, one over the gain.
  const gainsOf = (curve, s) => {
    const g = M.lensGains(curve, s);
    if (!g || plant !== "turn") return g;
    const t = (a) => Float32Array.from(a, (v) => 1 / v);
    return { ...g, gr: t(g.gr), gg: t(g.gg), gb: t(g.gb) };
  };

  const field = (v) => { const f = new Float32Array(W * H * 4); for (let i = 0; i < f.length; i += 4) { f[i] = v; f[i + 1] = v; f[i + 2] = v; f[i + 3] = 1; } return f; };

  // THE PASS THE CHECKS DRIVE. Under --plant=subtract it is a corrector that takes from
  // each value the amount the app's pass took from a field of 0.2 at that pixel and
  // channel, and whose inverse puts that amount back.
  const amountOf = (g) => {
    const ref = field(0.2);
    M.applyLensFlat(ref, W, H, g, null);
    const d = new Float32Array(ref.length);
    for (let i = 0; i < ref.length; i++) d[i] = i % 4 === 3 ? 0 : 0.2 - ref[i];
    return d;
  };
  const pass = (f, next, prev) => {
    if (plant !== "subtract") { M.applyLensFlat(f, W, H, next, prev); return; }
    if (next && !prev) { const d = amountOf(next); for (let i = 0; i < f.length; i++) f[i] -= d[i]; return; }
    if (!next && prev) { const d = amountOf(prev); for (let i = 0; i < f.length; i++) f[i] += d[i]; return; }
    M.applyLensFlat(f, W, H, next, prev);
  };

  const profiles = [];
  let ship = 0;
  for (const p of M.SHIPPED_PROFILES) {
    ship++;
    const { colour, bump } = M.lensHalves(null, p);
    if (!colour && !bump) continue;
    const curve = { kr: colour?.kr, kb: colour?.kb, bump: bump ?? undefined };
    const g = gainsOf(curve, 1);
    if (!g) continue;
    const moves = [g.gr, g.gg, g.gb].some((a) => Array.from(a).some((v) => Math.abs(v - 1) > FLAT));
    if (!moves) continue;
    profiles.push({ key: p.key, curve, g });
  }
  console.log(`${ship} profiles ship, ${profiles.length} correct`);

  // One check: a result for each profile {key, ok, near, figures}; `near` is larger the
  // nearer the profile is to failing, and the line names the nearest, or up to five that failed.
  const report = (label, results) => {
    const failed = results.filter((r) => !r.ok);
    const nearest = results.reduce((a, r) => (a === null || r.near > a.near ? r : a), null);
    if (failed.length) bad++;
    const named = failed.length ? failed.slice(0, 5).map((r) => `${r.key}: ${r.figures}`).join("; ") : nearest ? `nearest ${nearest.key}: ${nearest.figures}` : "no profile";
    console.log(`${failed.length ? "FAIL  " : "ok    "}${label} (${results.length} profiles read; ${failed.length ? `${failed.length} failed, ` : ""}${named})`);
  };

  // 1. the correction takes light away in the middle, in the channel it moves most.
  const r1 = profiles.map(({ key, g }) => {
    const lists = [g.gr, g.gg, g.gb];
    let c = 0;
    for (let k = 1; k < 3; k++) if (Math.abs(lists[k][0] - 1) > Math.abs(lists[c][0] - 1)) c = k;
    const mid = lists[c][0], rim = lists[c][g.n - 1];
    const margin = Math.min(1 - mid, rim - mid);
    return { key, ok: mid < 1 && mid < rim, near: -margin, figures: `${CH[c]} ${f3(mid)} in the middle, ${f3(rim)} at the rim` };
  });
  report("the correction takes light away in the middle", profiles.length >= 1 ? r1 : [{ key: "none", ok: false, near: 1, figures: "no shipped profile corrects" }]);

  // 2. it is a ratio.
  const r2 = profiles.map(({ key, g }) => {
    const a = field(0.2), b = field(0.4);
    pass(a, g, null);
    pass(b, g, null);
    let err = 0, flat = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      err = Math.max(err, Math.abs(b[i] / a[i] / 2 - 1));
      flat = Math.max(flat, Math.abs(a[i] - 0.2) / 0.2);
    }
    const ok = err <= TOL && flat > FLAT;
    return { key, ok, near: Math.max(err / TOL, FLAT / Math.max(flat, 1e-12)), figures: `ratio off by ${sci(err)}, field moved by ${sci(flat)}` };
  });
  report("it is a ratio", r2);

  // 3. the pass is its own inverse.
  const r3 = profiles.map(({ key, g }) => {
    const a = field(0.2);
    pass(a, g, null);
    pass(a, null, g);
    let err = 0;
    for (let i = 0; i < a.length; i++) if (i % 4 !== 3) err = Math.max(err, Math.abs(a[i] - 0.2) / 0.2);
    return { key, ok: err <= TOL, near: err / TOL, figures: `back to 0.2 within ${sci(err)}` };
  });
  report("the pass is its own inverse", r3);

  // 4. no profile and no strength land nothing.
  const first = profiles[0];
  const nullNone = M.lensGains(null, 1) === null;
  const zeroNone = first ? M.lensGains(first.curve, 0) === null : false;
  const flat = field(0.2);
  const before = Float32Array.from(flat);
  pass(flat, null, null);
  let moved = 0;
  for (let i = 0; i < flat.length; i++) if (i % 4 !== 3) moved = Math.max(moved, Math.abs(flat[i] - before[i]));
  const r4 = [{ key: first ? first.key : "none", ok: nullNone && zeroNone && moved === 0, near: 0, figures: `no profile gives ${nullNone ? "null" : "gains"}, strength 0 gives ${zeroNone ? "null" : "gains"}, an empty pass moved a field by ${sci(moved)}` }];
  report("no profile and no strength land nothing", r4);

  if (bad) console.log("a FAIL says where to look and not what was seen: open an infrared photograph under the profile and look at it before anything is changed");
} catch (err) {
  stop(`${String(err && err.message).replace(/\s+/g, " ")}`);
}
process.exit(bad ? 1 : 0);
