#!/usr/bin/env node
// THE INFRARED FACTS THIS APP'S INSTRUCTION FILE OPENS WITH, HELD ON AN INFRARED PRACTICE RAW.
//
//   node tools/facts-check.mjs                  the practice raw public/examples/NIR_1651.dng
//   node tools/facts-check.mjs NIR_1651.NEF     a file of the app's index, through tools/owner-images.mjs
//
// WHAT IT HOLDS. The head of CLAUDE.md says every photograph this app works on is
// infrared or a stacked macro. This check holds four of its infrared facts where
// they live in code: the three channels are one band with the red strongest, the
// white point is found from the photograph's own data and not from the camera's
// daylight pair, and a raw opens with red and blue exchanged. It reads the app's
// own unclipped channel means (grayWorldMeans), so clipped foliage cannot move it.
//
// WHY A PRACTICE COPY SERVES HERE THOUGH IT SERVES NO JUDGEMENT OF COLOUR. Hub
// lesson 369 and IR-SCIENCE.md section 7 hold the practice copies unfit for any
// conclusion about colour, a lens or a look, because they carry no EXIF. This
// check draws none of those. It holds facts of the decode and of where the
// opening balance comes from, which need no EXIF, and a check on every commit
// needs a fixture that is in the repository, which no raw of the owner's is.
//
// Bundled with esbuild for node, no browser, about the time of one decode.
import { build } from "esbuild";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, basename } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

// THE REPOSITORY THIS FILE SITS IN, found from the file's own location and never
// from the directory the process was started in.
const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "factscheck-"));
const entry = join(dir, "entry.ts");
const src = (p) => JSON.stringify(join(repo, p));
writeFileSync(entry, [
  `export { importFile } from ${src("src/import.ts")};`,
  `export { decode, grayWorldMeans, grayWorldWB } from ${src("src/decode.ts")};`,
  `export { freshBaseline } from ${src("src/tile.ts")};`,
].join("\n"));
const out = join(dir, "bundle.mjs");
await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent", absWorkingDir: repo });
const M = await import(pathToFileURL(out).href);

const arg = process.argv[2];
let path;
if (arg) {
  const { resolve } = await import(pathToFileURL(join(repo, "tools/owner-images.mjs")).href);
  path = await resolve(arg);
} else {
  path = join(repo, "public/examples/NIR_1651.dng");
}
const name = basename(path);
const bytes = readFileSync(path);
const imported = await M.importFile(new File([bytes], name));
const img = await M.decode({ ...imported, bytes: imported.bytes.slice() });
const m = M.grayWorldMeans(img);
const gains = M.grayWorldWB(img);
const base = M.freshBaseline(img);

let bad = 0;
const f3 = (v) => v.toFixed(3);
const report = (pass, label, figures) => {
  if (!pass) bad++;
  console.log(`${pass ? "ok    " : "FAIL  "}${label} (${figures})`);
};
const spread = (v) => Math.max(...v) / Math.min(...v);

report(
  img.isRaw === true && m.every((v) => Number.isFinite(v) && v > 0),
  "an infrared raw decodes",
  `isRaw ${img.isRaw}, means ${m.map(f3).join(" ")}`,
);
report(
  m[0] > m[1] && m[1] > m[2] && m[0] >= 1.5 * m[2],
  "the channels are one band, the red strongest",
  `red over blue ${f3(m[0] / m[2])}, red over green ${f3(m[0] / m[1])}, green over blue ${f3(m[1] / m[2])}`,
);
const balanced = m.map((v, i) => v * gains[i]);
report(
  base.wb.every((v, i) => v === gains[i]) && spread(balanced) <= 1.01,
  "the white point is found from the data",
  `baseline gains ${base.wb.map(f3).join(" ")}, balanced spread ${f3(spread(balanced))}`,
);
const daylight = [1.8574, 1, 1.4668];
const underDaylight = m.map((v, i) => v * daylight[i]);
report(
  spread(underDaylight) >= 1.5,
  "the camera's daylight pair is not this white point",
  `spread under the daylight pair ${f3(spread(underDaylight))}`,
);
report(base.swapRB === true, "a raw opens with red and blue exchanged", `swapRB ${base.swapRB}`);
console.log(`gains ${gains.map(f3).join(" ")} for ${name}`);
process.exit(bad ? 1 : 0);
