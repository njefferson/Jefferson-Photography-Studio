// Regions judgement counts. Usage: node regions-count.mjs. Reads regions/judgement/regions-judgement-one.md and regions-judgement-two.md and counts their MARK and WORD lines: for each judge and each entry, region met, not met, Uncertain and no mask; for B and C each word against A; the agreement of the two judges on the marks and on the words; and the frame-subjects where B (and where C) is marked met while A is not met, by both judges and by at least one.
console.log('MADE TO FAIL: a planted pair of files of 3 frame-subjects must be counted as 7 of 9 marks and 4 of 6 words agreeing (known figure 7 and 4), and a file read against itself must read 9 of 9, which is not 7');
console.log('nothing below is trustworthy unless the plant lines read 7 of 9 and 4 of 6');
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRATCH = dirname(dirname(fileURLToPath(import.meta.url)));
const MARK = /^MARK (NIR_\d+) (.+?) ([ABC]) region (not met|met|Uncertain|no mask)\b/;
const WORD = /^WORD (NIR_\d+) (.+?) ([BC]) (better|same|worse|broken|no mask)\b/;

const parse = (text) => {
  const marks = new Map();
  const words = new Map();
  for (const line of text.split('\n')) {
    let m = MARK.exec(line);
    if (m) { marks.set(m[1] + ' ' + m[2] + ' ' + m[3], m[4]); continue; }
    m = WORD.exec(line);
    if (m) words.set(m[1] + ' ' + m[2] + ' ' + m[3], m[4]);
  }
  return { marks, words };
};

const MARKWORDS = ['met', 'not met', 'Uncertain', 'no mask'];
const WORDWORDS = ['better', 'same', 'worse', 'broken', 'no mask'];

const tally = (map, entry, set) => {
  const c = {};
  for (const w of set) c[w] = 0;
  for (const [k, v] of map) if (k.endsWith(' ' + entry)) c[v] = (c[v] || 0) + 1;
  return c;
};
const show = (c, set) => set.map((w) => w + ' ' + c[w]).join(', ');
const agree = (a, b) => {
  let same = 0;
  for (const [k, v] of a) if (b.get(k) === v) same++;
  return { same, total: a.size };
};
const subjectsOf = (marks) => [...new Set([...marks.keys()].map((k) => k.slice(0, k.lastIndexOf(' '))))];
const betterThanA = (marks, entry) => subjectsOf(marks).filter((s) => marks.get(s + ' ' + entry) === 'met' && marks.get(s + ' A') === 'not met');
const both = (x, y) => x.filter((s) => y.includes(s));
const either = (x, y) => [...new Set([...x, ...y])];

// The plant: three frame-subjects, known counts, made to fail once.
const plantOne = [
  'MARK NIR_0001 Sky A region met', 'MARK NIR_0001 Sky B region met', 'MARK NIR_0001 Sky C region met',
  'WORD NIR_0001 Sky B same: x', 'WORD NIR_0001 Sky C same: x',
  'MARK NIR_0002 Built things A region not met', 'MARK NIR_0002 Built things B region met', 'MARK NIR_0002 Built things C region not met',
  'WORD NIR_0002 Built things B better: x', 'WORD NIR_0002 Built things C worse: x',
  'MARK NIR_0003 Foliage A region met', 'MARK NIR_0003 Foliage B region Uncertain', 'MARK NIR_0003 Foliage C region no mask',
  'WORD NIR_0003 Foliage B worse: x', 'WORD NIR_0003 Foliage C no mask: x',
].join('\n');
const plantTwo = [
  'MARK NIR_0001 Sky A region met', 'MARK NIR_0001 Sky B region met', 'MARK NIR_0001 Sky C region met',
  'WORD NIR_0001 Sky B same - x', 'WORD NIR_0001 Sky C same - x',
  'MARK NIR_0002 Built things A region not met', 'MARK NIR_0002 Built things B region not met', 'MARK NIR_0002 Built things C region not met',
  'WORD NIR_0002 Built things B worse - x', 'WORD NIR_0002 Built things C worse - x',
  'MARK NIR_0003 Foliage A region met', 'MARK NIR_0003 Foliage B region Uncertain', 'MARK NIR_0003 Foliage C region met',
  'WORD NIR_0003 Foliage B worse - x', 'WORD NIR_0003 Foliage C better - x',
].join('\n');
const px = parse(plantOne);
const py = parse(plantTwo);
const pm = agree(px.marks, py.marks);
const pw = agree(px.words, py.words);
console.log('plant: marks agree ' + pm.same + ' of ' + pm.total + ', words agree ' + pw.same + ' of ' + pw.total);
const selfMarks = agree(px.marks, px.marks);
console.log('plant, made to fail: a file read against itself reads ' + selfMarks.same + ' of ' + selfMarks.total + ' marks, which is not the known 7');
const pb1 = betterThanA(px.marks, 'B');
const pb2 = betterThanA(py.marks, 'B');
console.log('plant: B met where A is not met, by both ' + both(pb1, pb2).length + ', by at least one ' + either(pb1, pb2).length + ' (known 0 and 1)');

// The real files.
const dir = SCRATCH + '/regions/judgement';
const one = parse(readFileSync(dir + '/regions-judgement-one.md', 'utf8'));
const two = parse(readFileSync(dir + '/regions-judgement-two.md', 'utf8'));
const out = [];
const say = (s) => { out.push(s); console.log(s); };
for (const [name, j] of [['judge one', one], ['judge two', two]]) {
  say(name + ': ' + j.marks.size + ' MARK lines, ' + j.words.size + ' WORD lines');
  for (const e of ['A', 'B', 'C']) say('  region clause, entry ' + e + ': ' + show(tally(j.marks, e, MARKWORDS), MARKWORDS));
  for (const e of ['B', 'C']) say('  word against A, entry ' + e + ': ' + show(tally(j.words, e, WORDWORDS), WORDWORDS));
}
const am = agree(one.marks, two.marks);
const aw = agree(one.words, two.words);
say('agreement: the two judges wrote the same word on ' + am.same + ' of ' + am.total + ' marks and on ' + aw.same + ' of ' + aw.total + ' words');
for (const e of ['A', 'B', 'C']) {
  const a = { same: 0, total: 0 };
  for (const [k, v] of one.marks) if (k.endsWith(' ' + e)) { a.total++; if (two.marks.get(k) === v) a.same++; }
  say('  marks of entry ' + e + ': ' + a.same + ' of ' + a.total);
}
for (const e of ['B', 'C']) {
  const a = { same: 0, total: 0 };
  for (const [k, v] of one.words) if (k.endsWith(' ' + e)) { a.total++; if (two.words.get(k) === v) a.same++; }
  say('  words of entry ' + e + ': ' + a.same + ' of ' + a.total);
}
for (const e of ['B', 'C']) {
  const x = betterThanA(one.marks, e);
  const y = betterThanA(two.marks, e);
  say('entry ' + e + ' marked met where A is not met: judge one ' + x.length + ' [' + x.join('; ') + '], judge two ' + y.length + ' [' + y.join('; ') + ']; both judges ' + both(x, y).length + ' [' + both(x, y).join('; ') + '], at least one ' + either(x, y).length);
}
mkdirSync(SCRATCH + '/regions/judgement', { recursive: true });
writeFileSync(SCRATCH + '/regions/judgement/regions-counts.txt', out.join('\n') + '\n');
console.log('written ' + SCRATCH + '/regions/judgement/regions-counts.txt');
process.exit(0);
