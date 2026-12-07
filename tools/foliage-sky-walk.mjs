#!/usr/bin/env node
// THE FOLIAGE AND THE SKY OF AN INFRARED RAW, HELD IN NODE.
//
//   node tools/foliage-sky-walk.mjs                     the check
//   node tools/foliage-sky-walk.mjs --plant=exchange    the same with the two names exchanged, under which check 2 must read FAIL
//
// WHAT IT HOLDS. The head of CLAUDE.md says that in an infrared photograph foliage is
// bright and a clear sky is dark, the reverse of a visible-light photograph. This walk
// decodes the infrared raw NIR_3742.NEF through the app's one door (tools/owner-images.mjs),
// reads the lightness of the photograph's own decode through placeDecode, the reader the
// test page's cues use, and holds that the places a person set on Foliage on the test
// page are brighter, on the mean, than the places set on Sky.
//
// WHY THIS PHOTOGRAPH. The places are the ones recorded for this frame in
// docs/research/2026-11-masks/notes/samples.json, first set, placed by a person on the
// test page. They are read from that file at run time and copied nowhere. Another raw of
// the index has places a worker's step set, with a bright cloud in its sky, which is not
// the clear sky the fact is about.
//
// HOW IT RUNS. It bundles the app's source for node with esbuild, as tools/facts-check.mjs
// does, drives no browser, starts no server and needs no build. It ignores every argument
// but --plant=exchange, the --port the promotion's sweep hands every walk among them.
// Exit 0 where every check read ok, 1 where one read FAIL, 2 with one line of why, printed
// last, where it could not run.
//
// WHAT IT DOES NOT HOLD. That bright foliage clips early; any other photograph; any place
// but those a person set; how the photograph looks under any balance, swap or look. It
// judges nothing of how a picture looks, so a FAIL says where to look and not what was
// seen: open the photograph in the app and look before anything is changed.
import { build } from "esbuild";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const plant = process.argv.slice(2).includes("--plant=exchange");
const NAME = "NIR_3742.NEF";
const stop = (why) => { console.log(`could not run: ${why}`); process.exit(2); };

let bad = 0;
const f3 = (v) => v.toFixed(3);
const check = (pass, label, figures) => {
  if (!pass) bad++;
  console.log(`${pass ? "ok    " : "FAIL  "}${label} (${figures})`);
};

try {
  const door = await import(pathToFileURL(join(repo, "tools/owner-images.mjs")).href);
  const ent = door.entry(NAME);
  if (!ent) stop(`${NAME} is not in the app's index`);
  const cached = join(door.CACHE, NAME);
  const wasWhole = existsSync(cached) && statSync(cached).size === ent.size;
  let path;
  try {
    path = await door.resolve(NAME);
  } catch (err) {
    stop(`${NAME} was not had through the app's door: ${String(err && err.message).replace(/\s+/g, " ")}`);
  }
  const onDisk = statSync(path).size;
  console.log(`photograph ${NAME}: ${onDisk} bytes on disk, ${ent.size} bytes in the index, ${wasWhole ? "stood whole in the cache" : "fetched in this run by its direct link"}`);
  if (onDisk !== ent.size) stop(`${NAME} on disk is ${onDisk} bytes and the index says ${ent.size}`);

  let samples;
  try {
    const rec = JSON.parse(readFileSync(join(repo, "docs/research/2026-11-masks/notes/samples.json"), "utf8"));
    samples = rec.frames.NIR_3742.sets[0].samples;
    if (!Array.isArray(samples)) throw new Error("not a list");
  } catch (err) {
    stop(`docs/research/2026-11-masks/notes/samples.json does not hold frames.NIR_3742.sets[0].samples (${err.message})`);
  }

  const dir = mkdtempSync(join(tmpdir(), "foliagesky-"));
  const entryFile = join(dir, "entry.ts");
  const src = (p) => JSON.stringify(join(repo, p));
  writeFileSync(entryFile, [
    `export { importFile } from ${src("src/import.ts")};`,
    `export { decode } from ${src("src/decode.ts")};`,
    `export { placeDecode } from ${src("src/placedecode.ts")};`,
  ].join("\n"));
  const out = join(dir, "bundle.mjs");
  await build({ entryPoints: [entryFile], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent", absWorkingDir: repo });
  const M = await import(pathToFileURL(out).href);

  const bytes = readFileSync(path);
  const imported = await M.importFile(new File([bytes], NAME));
  const img = await M.decode({ ...imported, bytes: imported.bytes.slice() });
  console.log(`decode: ${img.width} by ${img.height}, isRaw ${img.isRaw}`);

  const fromW = 700;
  const fromH = Math.round(700 * img.height / img.width);
  const own = M.placeDecode(img, { w: 1, h: 1, k: 1, fromW, fromH });
  const light = own.light;
  const radius = Math.min(fromW, fromH);

  const placed = [];
  for (const s of samples) {
    if (s.name !== "Foliage" && s.name !== "Sky") continue;
    const cx = s.x * fromW, cy = s.y * fromH, rr = s.r * radius;
    let sum = 0, n = 0;
    for (let row = 0; row < fromH; row++) {
      for (let col = 0; col < fromW; col++) {
        const dx = col + 0.5 - cx, dy = row + 0.5 - cy;
        if (dx * dx + dy * dy <= rr * rr) { sum += light[row * fromW + col]; n++; }
      }
    }
    const name = plant ? (s.name === "Foliage" ? "Sky" : "Foliage") : s.name;
    placed.push({ name, x: s.x, y: s.y, n, lightness: n ? sum / n / 255 : NaN });
  }
  for (const p of placed) console.log(`place ${p.name} x ${f3(p.x)} y ${f3(p.y)} lightness ${f3(p.lightness)} (${p.n} pixels)`);

  const fol = placed.filter((p) => p.name === "Foliage" && p.n > 0);
  const sky = placed.filter((p) => p.name === "Sky" && p.n > 0);
  const mean = (a) => a.reduce((t, p) => t + p.lightness, 0) / a.length;
  check(img.isRaw === true && fol.length >= 3 && sky.length >= 3, "the places are read", `isRaw ${img.isRaw}, ${fol.length} Foliage places, ${sky.length} Sky places`);
  const mf = fol.length ? mean(fol) : NaN, ms = sky.length ? mean(sky) : NaN;
  check(mf > ms, "foliage is bright and the sky is dark", `Foliage mean ${f3(mf)}, Sky mean ${f3(ms)}${plant ? ", names exchanged" : ""}`);
  if (bad) console.log("a FAIL says where to look and not what was seen: open NIR_3742.NEF in the app and look at the photograph before anything is changed");
} catch (err) {
  stop(`${String(err && err.message).replace(/\s+/g, " ")}`);
}
process.exit(bad ? 1 : 0);
