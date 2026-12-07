#!/usr/bin/env node
// THE ACCEPTED LOOK, HELD AS A REFERENCE RENDER: AEROCHROME, AS ITS BUTTON SHIPS.
//
//   npm run build
//   node tools/look-reference-walk.mjs [--digest | --record | --plant]
//
// WHAT IT HOLDS. Aerochrome is the look the record holds as accepted: its first choice
// was made off rendered sheets (tools/aerochrome-walk.mjs, lines 2 to 8); IR-SCIENCE.md
// section 9m settled on the button as it ships over the more saturated sheets; and decision
// 019, second outcome, landed the row's global saturation of 2.4 and foliage band of 1.3 on
// a yes with its cost named, as src/main.ts carries them. This walk pins what ships, as a
// line a change must cross knowingly. It opens NIR_1651.NEF, an infrared raw of the app's
// test set, through the app's one door (tools/owner-images.mjs), presses Aerochrome, exports
// a 16-bit TIFF at a quarter size, which the app computes and encodes itself, and compares
// a digest of the export's pixels with the recorded one in tools/fixtures/look-reference.json.
// A change that moves the look then fails the walk. That the pixels moved is all a FAIL says.
//
// WHAT THE DIGEST IS. SHA-256 over the pixel block of the export alone, from the offset TIFF
// tag 273 gives for the length tag 279 gives. Not the whole file: a photograph that carries
// camera data gets the time the file was written (src/exif.ts), so two exports never match
// as files. It is the export as src/export.ts computes it on the processor, where the app's
// bar is identity of bytes (decisions 036 and 055). It is one digest, for the one browser
// the structural walks run under, and neither a stored picture nor a hash of a drawn frame,
// both of which decision 106 rejects: no chip draws it and nothing a chip drew is compared
// with it. A hash answers identical or not and never how far.
//
// HOW IT MOVES. The reference is recorded again only with --record, after the photograph
// was opened in the app under the look and looked at, in a commit whose subject says what
// moved: the look, or the browser the reference was recorded under. A digest that differs is
// a look that moved until shown otherwise, with a browser of another version the first thing
// to rule out: the walk prints both versions. The commit that lands a change to how the look
// renders (roadmap items 013 and 087 would) records it again. Decision 011 would draw the
// export through the preview's shaders: the commit that lands it records this reference
// again or draws this walk again.
//
// WHAT IT DOES NOT HOLD. How the look looks (the hub's lesson 328: a number says where to
// look and not what was seen), how far a look moved, any other look, any other photograph,
// the full-size export, a drawn export, or anything a graphics chip draws.
//
//   --digest   print the digest and the size, write nothing
//   --record   write tools/fixtures/look-reference.json and print the digest
//   --plant    press Pink IR in Aerochrome's place; the comparison must then read FAIL
//   (none)     compare with the recorded reference
//
// HOW IT IS RUN. By its full path, in the foreground, after a build. It starts its own
// server on its own port and ignores the --port the sweep (tools/walk-all.mjs) hands every
// walk. Exit 0 where every check read ok, 1 where one read FAIL, 2 where it could not run;
// the last line printed is then the why.
import { readFileSync, writeFileSync, existsSync, statSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { requireFreshDist, REPO_ROOT } from "./fresh-dist.mjs";
import { launchBrowser, startServer, portClosed, outDir } from "./launch.mjs";
import { resolve as ownerImage, entry, CACHE } from "./owner-images.mjs";

requireFreshDist();
// THE COMMIT OF THE TREE THE BUILD WAS PROVEN FRESH AGAINST (the hub's lesson 177).
const COMMIT = execSync(`git -C ${REPO_ROOT} rev-parse HEAD`, { encoding: "utf8" }).trim();

const PORT = 8143;
const LIMIT = 8 * 60 * 1000;
const NAME = "NIR_1651.NEF";
const REF = join(REPO_ROOT, "tools", "fixtures", "look-reference.json");
const RECORD = process.argv.includes("--record");
const DIGEST_ONLY = process.argv.includes("--digest");
const PLANT = process.argv.includes("--plant");

let failed = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "ok  " : "FAIL"}  ${n}${d ? " — " + d : ""}`); if (!ok) failed++; };
const stop = (why) => { console.log(`could not run: ${why}`); process.exit(2); };

// THE PHOTOGRAPH, had through the door directly after the commit is read and before the server starts.
const e = entry(NAME);
const heldBefore = !!e && existsSync(join(CACHE, NAME)) && statSync(join(CACHE, NAME)).size === e.size;
let raw = "";
try {
  raw = await ownerImage(NAME);
} catch (err) {
  stop(`${NAME} was not had through the app's door: ${String(err && err.message ? err.message : err).split("\n")[0]}`);
}
const onDisk = statSync(raw).size;
console.log(`photograph ${NAME}: ${onDisk} bytes on disk, ${e.size} bytes in the index, ${heldBefore ? "stood whole in the cache" : "fetched in this run by its direct link"}`);
if (onDisk !== e.size) stop(`${NAME} is ${onDisk} bytes on disk and the index holds ${e.size}`);

let recorded = null;
if (!RECORD && !DIGEST_ONLY) {
  if (!existsSync(REF)) stop(`there is no reference at ${REF}; record one with --record`);
  recorded = JSON.parse(readFileSync(REF, "utf8"));
}

const timer = setTimeout(() => stop(`the walk reached its own limit of ${LIMIT / 60000} minutes`), LIMIT);

let browser = null, server = null, why = "";
let version = "";
try {
  server = await startServer(PORT);
  browser = await launchBrowser();
  version = browser.version();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(`http://127.0.0.1:${PORT}/ir.html`);
  await page.setInputFiles("#file", [raw]);
  await page.waitForFunction(() => document.getElementById("welcome")?.hidden, null, { timeout: 5 * 60 * 1000 });
  await page.waitForFunction(() => !document.getElementById("busy")?.hasAttribute("open"), null, { timeout: 5 * 60 * 1000 });
  await page.waitForTimeout(600);

  // THE LOOK, pressed after the photograph is open and before the export tab, as aerochrome-walk.mjs presses one.
  const lookId = PLANT ? "lookAero" : "lookEir";
  await page.evaluate((id) => document.getElementById(id)?.click(), lookId);
  await page.waitForFunction((id) => document.getElementById(id)?.getAttribute("aria-pressed") === "true", lookId, { timeout: 60000 });
  await page.waitForTimeout(600);

  // THE APP'S ORDER (the hub's lesson 316): the tab, the format, the scale, Export, Save.
  await page.click("#ptab-export", { timeout: 60000 });
  await page.evaluate(() => {
    for (const [id, v] of [["exFormat", "tiff"], ["exScale", "0.25"]]) {
      const el = document.getElementById(id);
      if (el) { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); }
    }
  });
  const inForce = await page.evaluate((id) => ({
    format: document.getElementById("exFormat")?.value,
    scale: document.getElementById("exScale")?.value,
    pressed: document.getElementById(id)?.getAttribute("aria-pressed"),
  }), lookId);
  const download = page.waitForEvent("download", { timeout: LIMIT });
  download.catch(() => {});
  await page.click("#exBtn", { timeout: 60000 });
  // THE STRIP'S OWN STATE: Save is offered (not hidden) when the export is ready, and the strip says so
  // when it failed. Either ends the wait, and a failure is named by the strip's own words.
  await page.waitForFunction(
    () => !document.getElementById("exportSave")?.hidden || /^Export failed/.test(document.getElementById("exportStripText")?.textContent ?? ""),
    null, { timeout: LIMIT }).catch(async (err) => {
    const t = await page.evaluate(() => document.getElementById("exportStripText")?.textContent ?? "no strip text").catch(() => "no strip text");
    throw new Error(`${String(err.message).split("\n")[0]} (the strip read: ${t})`);
  });
  const stripNow = await page.evaluate(() => document.getElementById("exportStripText")?.textContent ?? "");
  if (/^Export failed/.test(stripNow)) throw new Error(`the export failed: ${stripNow}`);
  await page.click("#exportSave");
  const dl = await download;
  const saved = join(outDir("look-reference-walk"), "export.tif");
  rmSync(saved, { force: true });
  await dl.saveAs(saved);
  const bytes = readFileSync(saved);
  rmSync(saved, { force: true });

  // THE FILE, read by its own offsets.
  const u16 = (o) => bytes.readUInt16LE(o);
  const u32 = (o) => bytes.readUInt32LE(o);
  const tags = {};
  const dir = u32(4);
  const count = u16(dir);
  for (let i = 0; i < count; i++) {
    const o = dir + 2 + i * 12;
    tags[u16(o)] = u16(o + 2) === 3 ? u16(o + 8) : u32(o + 8);
  }
  const width = tags[256], height = tags[257], offset = tags[273], length = tags[279];
  const whole = bytes[0] === 73 && bytes[1] === 73 && u16(2) === 42 && tags[259] === 1
    && length === width * height * 6 && offset + length <= bytes.length;
  const forced = inForce.format === "tiff" && inForce.scale === "0.25" && inForce.pressed === "true";
  check("the export is a whole TIFF at a quarter size", whole && forced,
    `${width}x${height}, block ${length} bytes at ${offset} of ${bytes.length}; at the press format ${inForce.format}, scale ${inForce.scale}, ${lookId} aria-pressed ${inForce.pressed}`);
  const digest = createHash("sha256").update(bytes.subarray(offset, offset + length)).digest("hex");

  if (DIGEST_ONLY) {
    console.log(`digest ${digest}`);
    console.log(`size ${width}x${height}`);
  } else if (RECORD) {
    writeFileSync(REF, JSON.stringify({ look: "Aerochrome", file: NAME, scale: 0.25, width, height, digest, commit: COMMIT, browser: version }, null, 2) + "\n");
    console.log(`recorded ${digest}`);
  } else {
    const same = digest === recorded.digest;
    check("Aerochrome, as its button ships, renders as recorded", same,
      `this ${digest.slice(0, 12)}, recorded ${String(recorded.digest).slice(0, 12)}; recorded at commit ${recorded.commit} under browser ${recorded.browser}; this browser ${version}`);
    if (!same) console.log("a digest that moved says where to look and not what was seen: open NIR_1651.NEF in the app, press Aerochrome and look at the photograph before this reference is recorded again");
  }
} catch (err) {
  why = String(err && err.message ? err.message : err).split("\n")[0];
} finally {
  clearTimeout(timer);
  if (browser) await browser.close().catch(() => {});
  if (server) await server.stop().catch(() => false);
  console.log(`port ${PORT} read closed: ${await portClosed(PORT)}`);
}
if (why) stop(why);
console.log(failed ? `${failed} failed` : "all checks passed");
process.exit(failed ? 1 : 0);
