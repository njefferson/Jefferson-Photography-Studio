// Carry judgement counts. Usage: node carry-count.mjs. Reads carry/judgement/carry-judgement-one.md and carry-judgement-two.md and counts their MARK and WORD lines (found anywhere in a line): for each judge and each entry T, P and M, the marks met, not met, Uncertain and not made; for P and M each word against T; the agreement of the two judges on the marks and on the words; the pair-subjects where both judges, and where at least one, mark an entry met; the pair-subjects where a judge marks P or M met and T not; and every count again over the eight pair-subjects of the first three pairs and over the fourteen of the other five.
console.log('MADE TO FAIL: a planted pair of files of 3 pair-subjects must be counted as 7 of 9 marks and 4 of 6 words agreeing (known figure 7 and 4), and a file read against itself must read 9 of 9, which is not 7');
console.log('nothing below is trustworthy unless the plant lines read 7 of 9 and 4 of 6');
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const MARKWORDS = ['met', 'not met', 'Uncertain', 'not made'];
const WORDWORDS = ['better', 'same', 'worse', 'broken', 'not made'];
const FIRST3 = ['NIR_3705 to NIR_3710', 'NIR_3461 to NIR_3466', 'NIR_3742 to NIR_1873'];

// Lines have the form: MARK | pair | subject | entry | mark | why, and WORD | pair | subject | entry against T | word | why.
const parse = (text) => {
  const marks = new Map();
  const words = new Map();
  for (const line of text.split('\n')) {
    const at = Math.min(...['MARK | ', 'WORD | '].map((t) => { const i = line.indexOf(t); return i < 0 ? 1e9 : i; }));
    if (at === 1e9) continue;
    const parts = line.slice(at).split(' | ').map((s) => s.trim());
    if (parts.length < 5) continue;
    const ps = parts[1] + ' | ' + parts[2];
    if (parts[0] === 'MARK') marks.set(ps + ' | ' + parts[3], parts[4]);
    else if (parts[0] === 'WORD') words.set(ps + ' | ' + parts[3].split(' ')[0], parts[4]);
  }
  return { marks, words };
};

const pairOf = (key) => key.split(' | ')[0];
const entryOf = (key) => key.slice(key.lastIndexOf(' | ') + 3);
const psOf = (key) => key.slice(0, key.lastIndexOf(' | '));
const keep = (map, pred) => new Map([...map].filter(([k]) => pred(pairOf(k))));

const tally = (map, entry, set) => {
  const c = {};
  for (const w of set) c[w] = 0;
  for (const [k, v] of map) if (entryOf(k) === entry) c[v] = (c[v] || 0) + 1;
  return c;
};
const show = (c, set) => set.map((w) => w + ' ' + c[w]).join(', ');
const agree = (a, b) => {
  let same = 0;
  for (const [k, v] of a) if (b.get(k) === v) same++;
  return { same, total: a.size };
};
const metSet = (marks, entry) => [...marks].filter(([k, v]) => entryOf(k) === entry && v === 'met').map(([k]) => psOf(k));
const metNotT = (marks, entry) => metSet(marks, entry).filter((s) => marks.get(s + ' | T') !== 'met');
const both = (x, y) => x.filter((s) => y.includes(s));
const either = (x, y) => [...new Set([...x, ...y])];

// The plant: three pair-subjects, known counts, made to fail once.
const plantOne = [
  'MARK | x to y | Sky | T | met | q', 'MARK | x to y | Sky | P | met | q', 'MARK | x to y | Sky | M | met | q',
  'WORD | x to y | Sky | P against T | same | q', 'WORD | x to y | Sky | M against T | same | q',
  'MARK | x to y | Built things | T | not met | q', 'MARK | x to y | Built things | P | met | q', 'MARK | x to y | Built things | M | not met | q',
  'WORD | x to y | Built things | P against T | better | q', 'WORD | x to y | Built things | M against T | worse | q',
  'MARK | x to y | Foliage | T | met | q', 'MARK | x to y | Foliage | P | Uncertain | q', 'MARK | x to y | Foliage | M | not made | q',
  'WORD | x to y | Foliage | P against T | worse | q', 'WORD | x to y | Foliage | M against T | not made | q',
].join('\n');
const plantTwo = [
  'MARK | x to y | Sky | T | met | q', 'MARK | x to y | Sky | P | met | q', 'MARK | x to y | Sky | M | met | q',
  'WORD | x to y | Sky | P against T | same | q', 'WORD | x to y | Sky | M against T | same | q',
  'MARK | x to y | Built things | T | not met | q', 'MARK | x to y | Built things | P | not met | q', 'MARK | x to y | Built things | M | not met | q',
  'WORD | x to y | Built things | P against T | worse | q', 'WORD | x to y | Built things | M against T | worse | q',
  'MARK | x to y | Foliage | T | met | q', 'MARK | x to y | Foliage | P | Uncertain | q', 'MARK | x to y | Foliage | M | met | q',
  'WORD | x to y | Foliage | P against T | worse | q', 'WORD | x to y | Foliage | M against T | better | q',
].join('\n');
const px = parse(plantOne);
const py = parse(plantTwo);
const pm = agree(px.marks, py.marks);
const pw = agree(px.words, py.words);
console.log('plant: marks agree ' + pm.same + ' of ' + pm.total + ', words agree ' + pw.same + ' of ' + pw.total);
const selfMarks = agree(px.marks, px.marks);
console.log('plant, made to fail: a file read against itself reads ' + selfMarks.same + ' of ' + selfMarks.total + ' marks, which is not the known 7');
const pb1 = metNotT(px.marks, 'P');
const pb2 = metNotT(py.marks, 'P');
console.log('plant: P met where T is not met, by both ' + both(pb1, pb2).length + ', by at least one ' + either(pb1, pb2).length + ' (known 0 and 1)');

// The real files.
const dir = SCRATCH + '/carry/judgement';
const oneAll = parse(readFileSync(dir + '/carry-judgement-one.md', 'utf8'));
const twoAll = parse(readFileSync(dir + '/carry-judgement-two.md', 'utf8'));
const out = [];
const say = (s) => { out.push(s); console.log(s); };
say('files read: judge one ' + oneAll.marks.size + ' MARK lines and ' + oneAll.words.size + ' WORD lines; judge two ' + twoAll.marks.size + ' MARK lines and ' + twoAll.words.size + ' WORD lines (each should be 66 and 44)');

const section = (label, pred) => {
  say('');
  say('== ' + label + ' ==');
  const one = { marks: keep(oneAll.marks, pred), words: keep(oneAll.words, pred) };
  const two = { marks: keep(twoAll.marks, pred), words: keep(twoAll.words, pred) };
  for (const [name, j] of [['judge one', one], ['judge two', two]]) {
    say(name + ': ' + j.marks.size + ' MARK lines, ' + j.words.size + ' WORD lines');
    for (const e of ['T', 'P', 'M']) say('  region clause, entry ' + e + ': ' + show(tally(j.marks, e, MARKWORDS), MARKWORDS));
    for (const e of ['P', 'M']) say('  word against T, entry ' + e + ': ' + show(tally(j.words, e, WORDWORDS), WORDWORDS));
  }
  const am = agree(one.marks, two.marks);
  const aw = agree(one.words, two.words);
  say('agreement: the two judges wrote the same word on ' + am.same + ' of ' + am.total + ' marks and on ' + aw.same + ' of ' + aw.total + ' words');
  for (const e of ['T', 'P', 'M']) {
    const a = { same: 0, total: 0 };
    for (const [k, v] of one.marks) if (entryOf(k) === e) { a.total++; if (two.marks.get(k) === v) a.same++; }
    say('  marks of entry ' + e + ': ' + a.same + ' of ' + a.total);
  }
  for (const e of ['P', 'M']) {
    const a = { same: 0, total: 0 };
    for (const [k, v] of one.words) if (entryOf(k) === e) { a.total++; if (two.words.get(k) === v) a.same++; }
    say('  words of entry ' + e + ': ' + a.same + ' of ' + a.total);
  }
  for (const e of ['T', 'P', 'M']) {
    const x = metSet(one.marks, e);
    const y = metSet(two.marks, e);
    say('entry ' + e + ' marked met: judge one ' + x.length + ', judge two ' + y.length + ', both judges ' + both(x, y).length + ', at least one ' + either(x, y).length);
  }
  for (const e of ['P', 'M']) {
    const x = metNotT(one.marks, e);
    const y = metNotT(two.marks, e);
    say('entry ' + e + ' marked met where T is not marked met: judge one ' + x.length + ' [' + x.join('; ') + '], judge two ' + y.length + ' [' + y.join('; ') + ']; both judges ' + both(x, y).length + ', at least one ' + either(x, y).length);
  }
};
section('all 22 pair-subjects', () => true);
section('the eight pair-subjects of the first three pairs (the pairs of 11 November)', (p) => FIRST3.includes(p));
section('the fourteen pair-subjects of the other five pairs', (p) => !FIRST3.includes(p));
mkdirSync(dir, { recursive: true });
writeFileSync(dir + '/carry-counts.txt', out.join('\n') + '\n');
console.log('written carry/judgement/carry-counts.txt');
process.exit(0);
