// Edges, the count of the two judgement files. Usage: node edges-count.mjs. Reads S/edges/judgement/edges-judgement-one.md and edges-judgement-two.md (eight infrared frames, 22 frame-subjects, four entries A, G, F48, F16),
// matches MARK, PLACE and WORD anywhere in a line (the second file puts a MARK after a sentence on the same line), and prints for each judge and entry the region and edge marks by word, the frame-subjects with both clauses met,
// each word's count, the agreement of the two judges on marks, places and words, the frame-subjects where both and where at least one judge marks both clauses met, and the same over Built things alone. Exits 0 whatever it finds.
// S is the session's scratch folder: set the environment variable EDGES_SCRATCH to it in full before running.
console.log('MADE TO FAIL: a planted pair of judgement texts of 3 frame-subjects must be counted as 6 marks with 4 agreeing, 3 places with 2 agreeing and 3 words with 2 agreeing (known figures 6, 4, 3, 2, 3, 2)');
console.log('nothing below is trustworthy unless the plant line reads 6 4 3 2 3 2 and its checks read as known');
import { readFileSync } from 'node:fs';

const SCRATCH = process.env.EDGES_SCRATCH || 'S';
const ENTRIES = ['A', 'G', 'F48', 'F16'];
const MARKRE = /MARK (NIR_\d+) \| ([^|]+?) \| (A|G|F48|F16) \| (region|edge) \| (not met|met|Uncertain|no mask)/;
const PLACERE = /PLACE (NIR_\d+) \| ([^|]+?) \| (A|G|F48|F16) \| ([123]) \| (in|out|Uncertain)/;
const WORDRE = /WORD (NIR_\d+) \| ([^|]+?) \| (F48 against G|F16 against F48) \| (better|same|worse|broken|no mask)/;

const parse = (text) => {
  const marks = new Map(), places = new Map(), words = new Map();
  for (const line of text.split('\n')) {
    let m = line.match(MARKRE);
    if (m) marks.set(m[1] + '|' + m[2] + '|' + m[3] + '|' + m[4], m[5]);
    m = line.match(PLACERE);
    if (m) places.set(m[1] + '|' + m[2] + '|' + m[3] + '|' + m[4], m[5]);
    m = line.match(WORDRE);
    if (m) words.set(m[1] + '|' + m[2] + '|' + m[3], m[4]);
  }
  return { marks, places, words };
};
const subjectsOf = (p) => [...new Set([...p.marks.keys()].map((k) => k.split('|').slice(0, 2).join('|')))];
const tally = (p, entry, clause) => {
  const c = { met: 0, 'not met': 0, Uncertain: 0, 'no mask': 0 };
  for (const [k, v] of p.marks) { const f = k.split('|'); if (f[2] === entry && f[3] === clause) c[v]++; }
  return c;
};
const bothMet = (p, entry, onlyBuilt) => {
  const out = new Set();
  for (const s of subjectsOf(p)) {
    if (onlyBuilt && s.split('|')[1] !== 'Built things') continue;
    if (p.marks.get(s + '|' + entry + '|region') === 'met' && p.marks.get(s + '|' + entry + '|edge') === 'met') out.add(s);
  }
  return out;
};
const agree = (a, b) => { let same = 0, total = 0; for (const [k, v] of a) { total++; if (b.get(k) === v) same++; } return { same, total }; };

// The plant: three frame-subjects, entry A only, with known counts. Judge X and judge Y.
const plantX = [
  'A: sentence one. MARK NIR_9001 | Built things | A | region | met',
  'PLACE NIR_9001 | Built things | A | 1 | in, near',
  'PLACE NIR_9001 | Built things | A | 2 | out, about 9 pixels',
  'PLACE NIR_9001 | Built things | A | 3 | Uncertain, why',
  'MARK NIR_9001 | Built things | A | edge | met',
  'MARK NIR_9002 | Foliage | A | region | met',
  'MARK NIR_9002 | Foliage | A | edge | not met',
  'MARK NIR_9003 | Sky | A | region | not met',
  'MARK NIR_9003 | Sky | A | edge | Uncertain',
  'WORD NIR_9001 | Built things | F48 against G | better, why',
  'WORD NIR_9002 | Foliage | F48 against G | same, why',
  'WORD NIR_9003 | Sky | F48 against G | worse, why'].join('\n');
const plantY = [
  'A: sentence one. MARK NIR_9001 | Built things | A | region | met',
  'PLACE NIR_9001 | Built things | A | 1 | in',
  'PLACE NIR_9001 | Built things | A | 2 | out',
  'PLACE NIR_9001 | Built things | A | 3 | out, why',
  'MARK NIR_9001 | Built things | A | edge | met',
  'MARK NIR_9002 | Foliage | A | region | not met',
  'MARK NIR_9002 | Foliage | A | edge | not met',
  'MARK NIR_9003 | Sky | A | region | not met',
  'MARK NIR_9003 | Sky | A | edge | not met',
  'WORD NIR_9001 | Built things | F48 against G | better | why',
  'WORD NIR_9002 | Foliage | F48 against G | same | why',
  'WORD NIR_9003 | Sky | F48 against G | same | why'].join('\n');
{
  const x = parse(plantX), y = parse(plantY);
  const am = agree(x.marks, y.marks), ap = agree(x.places, y.places), aw = agree(x.words, y.words);
  console.log('plant: ' + am.total + ' marks, ' + am.same + ' agree; ' + ap.total + ' places, ' + ap.same + ' agree; ' + aw.total + ' words, ' + aw.same + ' agree');
  const rx = tally(x, 'A', 'region'), ex = tally(x, 'A', 'edge');
  console.log('plant judge X region A met ' + rx.met + ' not met ' + rx['not met'] + ' (known 2 and 1); edge A met ' + ex.met + ' not met ' + ex['not met'] + ' Uncertain ' + ex.Uncertain + ' (known 1, 1, 1)');
  console.log('plant both clauses met, X ' + bothMet(x, 'A', false).size + ' and Y ' + bothMet(y, 'A', false).size + ' (known 1 and 1); over Built things alone X ' + bothMet(x, 'A', true).size + ' (known 1)');
  const ok = am.total === 6 && am.same === 4 && ap.total === 3 && ap.same === 2 && aw.total === 3 && aw.same === 2 && rx.met === 2 && ex.Uncertain === 1 && bothMet(x, 'A', false).size === 1 && bothMet(y, 'A', true).size === 1;
  console.log('plant read as known: ' + ok);
}

try {
  const one = parse(readFileSync(SCRATCH + '/edges/judgement/edges-judgement-one.md', 'utf8'));
  const two = parse(readFileSync(SCRATCH + '/edges/judgement/edges-judgement-two.md', 'utf8'));
  const J = { one, two };
  for (const [name, p] of Object.entries(J)) {
    console.log('judge ' + name + ': ' + p.marks.size + ' MARK, ' + p.places.size + ' PLACE, ' + p.words.size + ' WORD, ' + subjectsOf(p).length + ' frame-subjects');
    for (const e of ENTRIES) {
      const r = tally(p, e, 'region'), d = tally(p, e, 'edge');
      console.log('  ' + e + ': region met ' + r.met + ', not met ' + r['not met'] + ', Uncertain ' + r.Uncertain + ', no mask ' + r['no mask'] + '; edge met ' + d.met + ', not met ' + d['not met'] + ', Uncertain ' + d.Uncertain + ', no mask ' + d['no mask'] + '; both met ' + bothMet(p, e, false).size + '; both met over Built things ' + bothMet(p, e, true).size);
    }
    for (const w of ['F48 against G', 'F16 against F48']) {
      const c = { better: 0, same: 0, worse: 0, broken: 0, 'no mask': 0 };
      for (const [k, v] of p.words) if (k.split('|')[2] === w) c[v]++;
      console.log('  ' + w + ': better ' + c.better + ', same ' + c.same + ', worse ' + c.worse + ', broken ' + c.broken + ', no mask ' + c['no mask']);
    }
  }
  const am = agree(one.marks, two.marks), ap = agree(one.places, two.places), aw = agree(one.words, two.words);
  console.log('agreement: marks ' + am.same + ' of ' + am.total + ', places ' + ap.same + ' of ' + ap.total + ', words ' + aw.same + ' of ' + aw.total);
  const reg = { same: 0, total: 0 }, edg = { same: 0, total: 0 };
  for (const [k, v] of one.marks) { const t = k.endsWith('|region') ? reg : edg; t.total++; if (two.marks.get(k) === v) t.same++; }
  console.log('agreement by clause: region ' + reg.same + ' of ' + reg.total + ', edge ' + edg.same + ' of ' + edg.total);
  for (const e of ENTRIES) {
    const a = bothMet(one, e, false), b = bothMet(two, e, false);
    const both = [...a].filter((s) => b.has(s)).length, any = new Set([...a, ...b]).size;
    const a2 = bothMet(one, e, true), b2 = bothMet(two, e, true);
    const both2 = [...a2].filter((s) => b2.has(s)).length, any2 = new Set([...a2, ...b2]).size;
    let ma = 0, mt = 0, pa = 0, pt = 0;
    for (const [k, v] of one.marks) if (k.split('|')[2] === e) { mt++; if (two.marks.get(k) === v) ma++; }
    for (const [k, v] of one.places) if (k.split('|')[2] === e) { pt++; if (two.places.get(k) === v) pa++; }
    console.log('entry ' + e + ': both clauses met by both judges ' + both + ', by at least one ' + any + '; over Built things alone (5 frame-subjects) both ' + both2 + ', at least one ' + any2 + '; judges agree on ' + ma + ' of ' + mt + ' marks and ' + pa + ' of ' + pt + ' places');
  }
  for (const w of ['F48 against G', 'F16 against F48']) {
    let s = 0, t = 0;
    for (const [k, v] of one.words) if (k.split('|')[2] === w) { t++; if (two.words.get(k) === v) s++; }
    console.log('words ' + w + ': judges agree on ' + s + ' of ' + t);
  }
  // Frame-subjects where the two judges differ in kind on a mark: plain met against plain not met, and with an Uncertain on one side.
  let plain = 0, unc = 0;
  for (const [k, v] of one.marks) { const w = two.marks.get(k); if (w !== v) { if (v === 'Uncertain' || w === 'Uncertain') unc++; else plain++; } }
  console.log('marks on which the judges differ: ' + (plain + unc) + ', of which a plain met against a plain not met ' + plain + ' and with an Uncertain on one side ' + unc);
  // Built things alone, each judge, the frame-subjects with both clauses met, by entry, named.
  for (const e of ENTRIES) {
    console.log('named, both met on Built things, entry ' + e + ': one [' + [...bothMet(one, e, true)].join('; ') + '] two [' + [...bothMet(two, e, true)].join('; ') + ']');
  }
} catch (e) {
  console.log('stopped: ' + (e && e.stack ? e.stack : e));
}
process.exit(0);
