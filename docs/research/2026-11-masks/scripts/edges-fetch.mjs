// Edges step 15: fetch the eight infrared raws and one camera JPEG of an infrared photograph through the app's one door (tools/owner-images.mjs), by the direct link, into S/owner-fetch/link.
// S is the session's scratch folder: set the environment variable EDGES_SCRATCH to it in full before running (the first session's own folder is not written here).
console.log('MADE TO FAIL: a name the index does not hold (NIR_9999.NEF) must come back REFUSED (known figure: 1 refusal of 1 planted name)');
console.log('MADE TO FAIL: the plant counts refusals; a count other than 1 means the instrument cannot be trusted');
console.log('nothing below is trustworthy unless the plant line reads REFUSED');
import { mkdirSync, existsSync, statSync } from 'node:fs';

const S = process.env.EDGES_SCRATCH || 'S';
const LINK = S + '/owner-fetch/link';
mkdirSync(LINK, { recursive: true });
mkdirSync(S + '/owner-fetch/connector', { recursive: true });
process.env.JPS_OWNER_CACHE = LINK;
const fmt = (n) => Number(n).toLocaleString('en-US');
try {
  const door = await import('/home/user/Jefferson-Photography-Studio/tools/owner-images.mjs');
  let refused = 0;
  try { await door.resolve('NIR_9999.NEF'); console.log('plant: NIR_9999.NEF was NOT refused'); }
  catch (e) { if (String(e.message).startsWith('REFUSED')) { refused++; console.log('plant: NIR_9999.NEF -> REFUSED (as it must)'); } else console.log('plant: other error ' + e.message); }
  console.log('plant refusals: ' + refused + ' of 1');
  if (refused !== 1) { console.log('STOPPED: the plant read wrong'); process.exit(0); }
  console.log('cache folder in use: ' + door.CACHE);
  const names = ['NIR_3461.NEF', 'NIR_3466.NEF', 'NIR_1827.NEF', 'NIR_1651.NEF', 'NIR_3742.NEF', 'NIR_3705.NEF', 'NIR_3710.NEF', 'NIR_1873.NEF', 'NIR_3719.JPG'];
  for (const n of names) {
    const e = door.entry(n);
    if (!e) { console.log(n + ': NOT IN THE INDEX'); continue; }
    const target = LINK + '/' + n;
    const before = existsSync(target) && statSync(target).size === e.size;
    const t0 = Date.now();
    try {
      const p = await door.resolve(n);
      const got = statSync(p).size;
      console.log(n + ': size on disk ' + fmt(got) + '; index ' + fmt(e.size) + '; equal ' + (got === e.size) + '; stood whole before this run ' + before + '; ' + (Date.now() - t0) + ' ms; path ' + p);
    } catch (err) {
      console.log(n + ': FETCH FAILED: ' + err.message);
    }
  }
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
