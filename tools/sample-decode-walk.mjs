#!/usr/bin/env node
// THE TEST PAGE COUNTS ITS SAMPLES FROM THE PHOTOGRAPH'S OWN DECODE, HELD AGAINST A COUNT MADE IN NODE.
//
//   npm run build
//   node tools/sample-decode-walk.mjs                  the check
//   node tools/sample-decode-walk.mjs --plant=swap     the same with red and blue exchanged on the node side, under which check 2 must read FAIL
//
// WHAT IT HOLDS. The head of CLAUDE.md says that a mask and every selection read the photograph's own
// decode (placeDecode in src/placedecode.ts) and never a picture an edit has drawn (record 032). The
// picture the test page draws carries the balance, the exposure and the red and blue swap; the cues the
// page counts must not. This walk opens the test page (debug.html) in the build, picks the infrared raw
// NIR_3742.NEF through the app's one door (tools/owner-images.mjs), puts on it, where the page keeps a
// photograph's samples, the samples a person placed on that frame in November (read at run time from
// docs/research/2026-11-masks/notes/samples.json, first set, and copied nowhere), presses the
// Separation check's first step and then the count of the samples, and reads the rows of words the
// page prints. It then counts the same rows in node from the photograph's own decode, through the
// app's own report function, and holds that the two agree: the count of pixels by label character for
// character, and each pair row's figures to within 0.002, the size of one printed step.
//
// WHY. That fact was broken on the test page for three releases, with the cues counted from the drawn
// picture, and nothing held it. Its first check holds that the page counted the planted samples on this
// photograph; its second that the page's pair rows are the figures counted from the decode. The plant
// shows the second can fail: exchanging red and blue on the node side is what the drawn picture does.
//
// HOW IT IS RUN. By its full path, in the foreground, after a build, with a ten minute limit set on
// the command. It starts its own server on its own port, ignores every argument but --plant=swap (the
// --port the promotion's sweep, tools/walk-all.mjs, hands every walk among them), carries its own
// limit of eight minutes over the whole run, and bundles the app's source for node with esbuild, as
// tools/foliage-sky-walk.mjs does. It reads rows of words off the page and draws and judges no picture.
// Exit 0 where every check read ok, 1 where one read FAIL, 2 with one line of why, printed last,
// where it could not run.
//
// WHAT IT DOES NOT HOLD. The editor's own Sky mask and every other selection; the masks' drawn
// pictures; any photograph but this one; any samples but those a person set on it; anything a device
// draws. It judges nothing of how a picture looks, so a FAIL says where to look and not what was
// seen: open the test page with this photograph and read its rows before anything is changed.
import { build } from "esbuild";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { requireFreshDist, REPO_ROOT } from "./fresh-dist.mjs";
import { launchBrowser, startServer, portClosed } from "./launch.mjs";

requireFreshDist();

const START = Date.now();
const PORT = 8159;
const LIMIT = 8 * 60 * 1000;
const NAME = "NIR_3742.NEF";
const FRAME = "NIR_3742";
const PLANT = process.argv.slice(2).includes("--plant=swap");
const ALLOW = 0.002;

const stop = (why) => { console.log(`could not run: ${why}`); process.exit(2); };
const remaining = () => LIMIT - (Date.now() - START);
const seconds = () => ((Date.now() - START) / 1000).toFixed(1);

// A BACKSTOP for a stretch of node that no wait covers: the run ends with the same words.
const backstop = setTimeout(() => stop(`the walk reached its own limit of ${LIMIT / 60000} minutes`), LIMIT + 30 * 1000);
backstop.unref();

let failed = 0;
const check = (name, pass, figures) => {
  if (!pass) failed++;
  console.log(`${pass ? "ok  " : "FAIL"}  ${name} (${figures})`);
};

// THE PHOTOGRAPH, had through the door.
const door = await import(pathToFileURL(join(REPO_ROOT, "tools", "owner-images.mjs")).href);
const ent = door.entry(NAME);
if (!ent) stop(`${NAME} is not in the app's index`);
const cached = join(door.CACHE, NAME);
const wasWhole = existsSync(cached) && statSync(cached).size === ent.size;
let rawPath = "";
try {
  rawPath = await door.resolve(NAME);
} catch (err) {
  stop(`${NAME} was not had through the app's door: ${String(err && err.message).replace(/\s+/g, " ")}`);
}
const onDisk = statSync(rawPath).size;
console.log(`photograph ${NAME}: ${onDisk} bytes on disk, ${ent.size} bytes in the index, ${wasWhole ? "stood whole in the cache" : "fetched in this run by its direct link"}`);
if (onDisk !== ent.size) stop(`${NAME} on disk is ${onDisk} bytes and the index says ${ent.size}`);

// THE SAMPLES, a person's, read at run time.
let samples = [];
try {
  const rec = JSON.parse(readFileSync(join(REPO_ROOT, "docs", "research", "2026-11-masks", "notes", "samples.json"), "utf8"));
  samples = rec.frames[FRAME].sets[0].samples;
  if (!Array.isArray(samples) || samples.length === 0) throw new Error("not a list");
} catch (err) {
  stop(`docs/research/2026-11-masks/notes/samples.json does not hold frames.${FRAME}.sets[0].samples (${err.message})`);
}

let browser = null, server = null, why = "";
try {
  // THE APP'S SOURCE FOR NODE.
  const dir = mkdtempSync(join(tmpdir(), "sampledecode-"));
  const entryFile = join(dir, "entry.ts");
  const src = (p) => JSON.stringify(join(REPO_ROOT, p));
  writeFileSync(entryFile, [
    `export { importFile } from ${src("src/import.ts")};`,
    `export { decode } from ${src("src/decode.ts")};`,
    `export { placeDecode } from ${src("src/placedecode.ts")};`,
    `export { PLACE_CUES, placeCueValues, placeReport } from ${src("src/placecues.ts")};`,
    `export { PLACE_STRUCTURE_CUES, placeStructureValues } from ${src("src/placestructure.ts")};`,
    `export { placeSampleNames, placeSampleLabels, placeSampleTargets, placeSamplesToText } from ${src("src/placesamples.ts")};`,
  ].join("\n"));
  const out = join(dir, "bundle.mjs");
  await build({ entryPoints: [entryFile], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent", absWorkingDir: REPO_ROOT });
  const M = await import(pathToFileURL(out).href);

  const bytes = readFileSync(rawPath);
  const imported = await M.importFile(new File([bytes], NAME));
  const img = await M.decode({ ...imported, bytes: imported.bytes.slice() });
  console.log(`decode: ${img.width} by ${img.height}, isRaw ${img.isRaw}`);
  const keptText = M.placeSamplesToText(samples);

  // THE PAGE, in the app's own order.
  const waitPage = async (page, fn, arg, where) => {
    const left = remaining();
    if (left < 1000) throw new Error(`the walk reached its own limit of ${LIMIT / 60000} minutes, standing at ${where}`);
    try {
      return await page.waitForFunction(fn, arg, { timeout: left, polling: 200 });
    } catch (err) {
      if (/Timeout/i.test(String(err && err.message))) throw new Error(`the walk reached its own limit of ${LIMIT / 60000} minutes, standing at ${where}`);
      throw err;
    }
  };
  server = await startServer(PORT);
  browser = await launchBrowser();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(`http://127.0.0.1:${PORT}/debug.html`, { waitUntil: "load" });
  await page.setInputFiles("#dPicFile", [rawPath]);
  await waitPage(page, () => (document.getElementById("dPicFileNote")?.textContent ?? "").startsWith("Picked NIR_3742.NEF"), null, "the photograph being picked");

  // THE SAMPLES, kept where the page keeps a photograph's samples, in the app's own text form.
  await page.evaluate(([key, name, text]) => { window.localStorage.setItem(key, JSON.stringify({ [name]: text })); }, ["ips-debug-separation-samples", NAME, keptText]);

  // STEP 1, as tools/a11y-walk.mjs presses it: the text of the progress line, and the buttons given back.
  await page.evaluate(() => document.getElementById("dSepStart")?.click());
  await waitPage(page, () => {
    const t = document.getElementById("dPicProgress")?.textContent ?? "";
    if (/^Stopped/.test(t)) return true;
    return /^The photograph is drawn/.test(t) && !document.getElementById("dSepStart")?.disabled && !document.getElementById("dSampleCount")?.disabled;
  }, null, "the first step drawing the photograph");
  const said = await page.evaluate(() => document.getElementById("dPicProgress")?.textContent ?? "");
  if (/^Stopped/.test(said)) throw new Error(`the test page stopped at its first step: ${said}`);

  // THE COUNT OF THE SAMPLES.
  await page.evaluate(() => document.getElementById("dSampleCount")?.click());
  await waitPage(page, () => {
    if (/^Stopped/.test(document.getElementById("dPicProgress")?.textContent ?? "")) return true;
    const rows = [...document.querySelectorAll("#dPicResults .dbg-row")].map((r) => ({ k: r.querySelector(".dbg-k")?.textContent ?? "", v: r.querySelector(".dbg-v")?.textContent ?? "" }));
    let last = -1;
    for (let i = 0; i < rows.length; i++) if (rows[i].k === "Count of the samples") last = i;
    if (last < 0) return false;
    if (rows[last].v === "not run") return true;
    return rows.slice(last + 1).some((r) => r.k === "Selections kept on this device");
  }, null, "the count of the samples");
  const countProgress = await page.evaluate(() => document.getElementById("dPicProgress")?.textContent ?? "");
  const read = await page.evaluate(() => {
    const rows = [...document.querySelectorAll("#dPicResults .dbg-row")].map((r) => ({ k: r.querySelector(".dbg-k")?.textContent ?? "", v: r.querySelector(".dbg-v")?.textContent ?? "" }));
    const label = document.querySelector("#dSampleSurface canvas")?.getAttribute("aria-label") ?? "";
    return { rows, label };
  });
  if (/^Stopped/.test(countProgress)) throw new Error(`the test page stopped at the count of the samples: ${countProgress}`);
  let lastCount = -1;
  read.rows.forEach((r, i) => { if (r.k === "Count of the samples") lastCount = i; });
  if (lastCount < 0) throw new Error("the row Count of the samples was not found on the page");
  if (read.rows[lastCount].v === "not run") throw new Error("the page's row Count of the samples reads not run");
  const afterCount = read.rows.slice(lastCount + 1);
  const keptAt = afterCount.findIndex((r) => r.k === "Selections kept on this device");
  if (keptAt < 0) throw new Error("the row Selections kept on this device was not found on the page");
  const own = afterCount.slice(0, keptAt);
  const pageCounted = own.find((r) => r.k === "Counted pixels by label");
  const pagePairs = own.filter((r) => r.k.includes(" against "));

  // THE GRID, from the page.
  const photoRow = read.rows.find((r) => r.k === "The photograph these checks run on");
  const sizeRow = read.rows.find((r) => r.k === "The photograph's drawn size");
  if (!photoRow) throw new Error("the row The photograph these checks run on was not found on the page");
  if (!sizeRow) throw new Error("the row The photograph's drawn size was not found on the page");
  const sizeMatch = /^(\d+) by (\d+)/.exec(sizeRow.v);
  if (!sizeMatch) throw new Error(`the row The photograph's drawn size does not open with two numbers: ${sizeRow.v.slice(0, 60)}`);
  const fromW = Number(sizeMatch[1]), fromH = Number(sizeMatch[2]);
  const shownMatch = /shown at (\d+) by (\d+) pixels/.exec(read.label);
  if (!shownMatch) throw new Error(`the sample surface's canvas label does not say shown at W by H pixels: ${read.label.slice(0, 80)}`);
  const w = Number(shownMatch[1]), h = Number(shownMatch[2]);
  const k = Math.floor(fromW / w);
  if (!(k >= 1) || Math.floor(fromW / k) !== w || Math.floor(fromH / k) !== h) throw new Error(`the page's grid does not read as a whole step: drawn ${fromW} by ${fromH}, shown ${w} by ${h}, step ${k}`);
  if (!pageCounted) throw new Error("the row Counted pixels by label was not found among the page's own rows");

  // THE NODE SIDE, from the decode alone.
  const n = w * h;
  const cols = new Int32Array(n), rows = new Int32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { cols[y * w + x] = x * k; rows[y * w + x] = y * k; }
  const dec = M.placeDecode(img, { w, h, k, fromW, fromH });
  if (PLANT) {
    for (let i = 0; i < n; i++) {
      const a = dec.pixels[4 * i]; dec.pixels[4 * i] = dec.pixels[4 * i + 2]; dec.pixels[4 * i + 2] = a;
      const b = dec.shares[3 * i]; dec.shares[3 * i] = dec.shares[3 * i + 2]; dec.shares[3 * i + 2] = b;
    }
  }
  const cues = M.placeCueValues(dec.pixels, dec.shares, dec.light, fromW, fromH, cols, rows);
  const structure = M.placeStructureValues(dec.light, fromW, fromH, cols, rows);
  const names = M.placeSampleNames(samples);
  const got = M.placeSampleLabels(samples, fromW, fromH, cols, rows);
  const targets = M.placeSampleTargets(names);
  const rep = M.placeReport([...cues, ...structure], got.labels, names, targets, new Uint8Array(n), `${NAME} (samples)`, [], [...M.PLACE_CUES, ...M.PLACE_STRUCTURE_CUES], ["height"]);
  const nodeRows = rep.rows.map((text) => {
    const at = text.indexOf(": ");
    return { k: at > 0 ? text.slice(0, at) : "The samples' report", v: at > 0 ? text.slice(at + 2) : text };
  });
  const nodeCounted = nodeRows.find((r) => r.k === "Counted pixels by label");
  const nodePairs = nodeRows.filter((r) => r.k.includes(" against "));
  console.log(`grid: ${w} by ${h} counted pixels, every ${k}th of a frame ${fromW} by ${fromH}${PLANT ? "; plant: red and blue exchanged on the node side" : ""}`);

  // CHECK 1.
  const countRow = read.rows[lastCount];
  const plural = samples.length === 1 ? "sample" : "samples";
  const photoOk = photoRow.v.startsWith(NAME) && photoRow.v.includes(`${img.width} by ${img.height}`);
  const countOk = countRow.v === `${NAME} · ${samples.length} ${plural}`;
  const labelOk = !!nodeCounted && nodeCounted.v === pageCounted.v;
  check("the page counted the planted samples on this photograph", photoOk && countOk && labelOk,
    `grid ${w} by ${h}, ${samples.length} samples; page photograph row "${photoRow.v.slice(0, 60)}" against node ${img.width} by ${img.height}; page count row "${countRow.v}"; counted pixels by label page "${pageCounted.v.slice(0, 90)}", node "${nodeCounted ? nodeCounted.v.slice(0, 90) : "none"}"`);

  // CHECK 2.
  const num = /-?\d+(?:\.\d+)?/g;
  let compared = 0, largest = 0, sameText = 0, shapeOk = pagePairs.length >= 1 && pagePairs.length === nodePairs.length;
  if (shapeOk) {
    for (let i = 0; i < pagePairs.length; i++) {
      const p = pagePairs[i], q = nodePairs[i];
      if (p.k !== q.k) { shapeOk = false; continue; }
      if (p.v === q.v) sameText++;
      const pn = p.v.match(num) ?? [], qn = q.v.match(num) ?? [];
      if (p.v.replace(num, "#") !== q.v.replace(num, "#") || pn.length !== qn.length) { shapeOk = false; continue; }
      for (let j = 0; j < pn.length; j++) {
        const d = Math.abs(Number(pn[j]) - Number(qn[j]));
        compared++;
        if (d > largest) largest = d;
      }
    }
  }
  const pairsOk = shapeOk && largest <= ALLOW;
  check("the test page's cues are counted from the photograph's own decode", pairsOk,
    `${pagePairs.length} pair rows on the page and ${nodePairs.length} in node, ${compared} numbers compared, largest difference ${largest.toFixed(4)} against ${ALLOW}, ${sameText === pagePairs.length && pagePairs.length > 0 ? "every pair row the same text character for character" : `${sameText} of ${pagePairs.length} pair rows the same text`}${shapeOk ? "" : ", names or shapes of the rows differ"}`);
  if (failed) console.log("a FAIL says where to look and not what was seen: open the test page with NIR_3742.NEF and read its rows before anything is changed");
  console.log(`seconds from the walk's own start: ${seconds()}`);
} catch (err) {
  why = String(err && err.message ? err.message : err).split("\n")[0];
} finally {
  if (browser) await browser.close().catch(() => {});
  if (server) await server.stop().catch(() => false);
  console.log(`port ${PORT} read closed: ${await portClosed(PORT)}`);
}
if (why) stop(why);
console.log(failed ? `${failed} failed` : "all checks passed");
process.exit(failed ? 1 : 0);
