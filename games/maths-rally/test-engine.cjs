// Checks the Number Line Rally engine: answers are recomputed from the text students see.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { Math, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'), ctx);
const E = ctx.RallyEngine;
let fails = 0;
const bad = (msg, q) => { if (fails++ < 25) console.log('FAIL', msg, q ? JSON.stringify({ kind: q.kind, text: q.text, opts: q.opts.map(o => o.t + (o.tag ? '[' + o.tag + ']' : '*')) }) : ''); };
const num = s => Number(s.replace(/−/g, '-'));
const plain = s => s.replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '');

// Evaluate an expression exactly as displayed: −5<sup>2</sup> − 6, (−3) × 6, 12 ÷ (−4)
function evalShown(expr) {
  let js = expr.replace(/(\([^()]*\)|\d+)<sup>(\d)<\/sup>/g, '($1**$2)').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
  if (/[^-+*/() \d]/.test(js)) throw new Error('cannot evaluate ' + js);
  return Function('return ' + js)();
}
function truth(q) {
  const t = q.text, m = s => t.match(s);
  switch (q.kind) {
    case 'great': { const nums = t.split(':')[1].replace('?', '').split(',').map(num); return t.includes('greatest') ? Math.max(...nums) : Math.min(...nums); }
    case 'order': { const nums = t.split(':')[1].split(',').map(num).sort((a, b) => a - b); return t.includes('greatest to least') ? nums.reverse() : nums; }
    case 'jump': { const [, s, j, dir] = m(/Start at (\S+)\. Jump (\d+) to the (right|left)/); return num(s) + (dir === 'right' ? 1 : -1) * Number(j); }
    case 'fixadd': case 'fixsub': case 'fixmul': return evalShown(m(/says (.+) = \S+\. What/)[1]);
    case 'word2': {
      if (t.startsWith('It is')) { const [, a, f] = m(/It is (\d+) °C\. The temperature falls by (\d+)/); return a - f; }
      if (t.startsWith('A diver')) { const [, a, u] = m(/at (\S+) m\. She swims up (\d+)/); return num(a) + Number(u); }
      if (t.startsWith('A lift')) { const [, a, u] = m(/floor (\S+)\. It goes up (\d+)/); return num(a) + Number(u); }
      const [, hi, lo] = m(/flies (\d+) m above .* swims (\d+) m below/); return Number(hi) + Number(lo);
    }
    case 'word3': {
      if (t.startsWith('The top')) { const [, hi, lo] = m(/is (\d+) m above sea level\. The sea bed is at (\S+) m/); return hi - num(lo); }
      const [, lo, hi] = m(/it was (\S+) °C\. At noon it was (\d+) °C/); return hi - num(lo);
    }
    case 'mag': { const nums = t.split(':')[1].replace('?', '').split(',').map(num), mags = nums.map(Math.abs); const want = t.includes('greatest') ? Math.max(...mags) : Math.min(...mags); const hit = nums.filter(n => Math.abs(n) === want); return hit.length === 1 ? hit[0] : 'TIE'; }
    case 'integer': { const nums = t.split(':')[1].replace('?', '').split(',').map(num); const hit = nums.filter(n => Number.isInteger(n) && n < 0); return hit.length === 1 ? hit[0] : 'MANY'; }
    case 'meaning': { const g = num(m(/written as ([+−]\d+)/)[1]); const b = Number(t.split('how do you write')[1].match(/\d+/)[0]); return -Math.sign(g) * b; }
    case 'bank3': { if (t.startsWith('A lift')) { const [, u, d, u2] = m(/up (\d+) floors, then down (\d+) floors, then up (\d+) floors/).map(Number); return u - d + u2; } const [, x, y, z] = m(/by ([+−]\$?\d+)(?: °C)?, ([+−]\$?\d+)(?: °C)? and ([+−]\$?\d+)/); return [x, y, z].map(s => num(s.replace('$', ''))).reduce((a, b) => a + b); }
    case 'quiz': { const [, a, b, r, w] = m(/scores \+(\d+) and a wrong answer scores −(\d+)\. \w+ gets (\d+) right and (\d+) wrong/).map(Number); return r * a - w * b; }
    case 'brk': return evalShown(m(/same as (.+)\?$/)[1]);
    case 'read': { const lab = [...t.matchAll(/<text x="([\d.]+)" y="64" class="t[l0]">([^<]+)<\/text>/g)].map(r => [Number(r[1]), num(r[2])]); const px = Number(m(/<text x="([\d.]+)" y="20" class="ql">/)[1]); const [[x1, v1], [x2, v2]] = lab; return v1 + ((px - x1) * (v2 - v1)) / (x2 - x1); }
    case 'between': { const [, a, b] = m(/greater than (\S+) but less than (\S+)\?/); let c = 0; for (let n = num(a) + 1; n < num(b); n++) c++; return c; }
    case 'phrase': { const [, x, y] = m(/Subtract (\S+) from (\S+)\./); return num(y) - num(x); }
    case 'cards': { const [, p, r, act, n, col] = m(/scores \+(\d+)\. A red card scores −(\d+)\. \w+ (gives away|picks up) (\d+) (red|blue)/); return (act === 'gives away' ? -1 : 1) * Number(n) * (col === 'red' ? -Number(r) : Number(p)); }
    case 'sqbr': return evalShown(t.replace(' = ?', '').replace('[', '(').replace(']', ')'));
    case 'cool': { if (t.startsWith('A drink')) { const [, s, r, n] = m(/at (\d+) °C .* by (\d+) °C every minute\. .* after (\d+) minutes/).map(Number); return s - r * n; } const [, s, r, n] = m(/at (\S+) m\. She goes down (\d+) m every minute\. Where is she after (\d+)/); return num(s) - Number(r) * Number(n); }
    default: return evalShown(t.replace(' = ?', ''));
  }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const counts = {};
for (const kind of Object.keys(E.KINDS)) {
  for (let i = 0; i < 4000; i++) {
    const q = E.build(kind);
    const tagsHere = q.opts.map(o => o.tag);
    if (q.opts.length !== 3 || new Set(q.opts.map(o => o.t)).size !== 3) bad('options not 3 distinct', q);
    if (tagsHere.filter(t => t === null).length !== 1 || q.opts[q.ans].tag !== null) bad('answer index', q);
    const want = truth(q);
    if (q.kind === 'brk') { const vals = q.opts.map(o => evalShown(o.t)); if (vals[q.ans] !== want || vals.filter(v => v === want).length !== 1) bad('bracket options do not match ' + want, q); }
    else if (!same(want, q.opts[q.ans].v)) bad('wrong answer, expected ' + JSON.stringify(want), q);
    for (const o of q.opts) {
      const vals = Array.isArray(o.v) ? o.v : [o.v];
      if (q.kind !== 'brk' && vals.some(v => !(Number.isInteger(v) || (q.kind === 'integer' && Number.isInteger(v * 2))) || Math.abs(v) > 200)) bad('value not a small integer ' + o.t, q);
      if (o.tag && !E.TAGS[o.tag]) bad('unknown tag ' + o.tag, q);
      if (o.tag) (counts[kind + ':' + o.tag] = (counts[kind + ':' + o.tag] || 0) + 1);
    }
    if (/NaN|undefined|−0\b|\+ −|− −(?!\()/.test(q.text + q.opts.map(o => o.t).join())) bad('bad text', q);
    if (q.d.said !== undefined && !q.opts.some(o => o.tag && o.v === q.d.said)) bad('said answer missing', q);
    // Feedback for every option
    q.opts.forEach((o, ci) => {
      const ex = E.explain(q, ci);
      const all = ex.why + ex.concrete + ex.pictorial + ex.abstract;
      if (!ex.why || !ex.pictorial || !ex.abstract) bad('empty feedback part', q);
      if (/NaN|undefined|null|\[object/.test(all)) bad('feedback text ' + all.slice(0, 200), q);
      if (ex.pictorial.startsWith('<svg') && !/class="t0">0</.test(ex.pictorial)) bad('number line without 0', q);
      const tail = plain(ex.abstract).split('=').pop().trim();
      const wantEnd = q.kind === 'brk' ? want : q.opts[q.ans].v;
      if (!['great', 'order', 'mag', 'integer', 'meaning'].includes(q.kind) && num(tail) !== wantEnd) bad('abstract line ends with ' + tail, q);
      if (!E.hint(q) || /NaN|undefined/.test(E.hint(q))) bad('hint', q);
    });
  }
}
// Every tag a kind lists must be producible by that kind
for (const [tag, info] of Object.entries(E.TAGS)) for (const k of info.kinds) if (!counts[k + ':' + tag]) bad(`kind ${k} never produces tag ${tag}`);

// Races
for (let r = 0; r < 3000; r++) {
  const qs = E.race();
  if (qs.length !== 15) bad('race length ' + qs.length);
  const lv = qs.map(q => q.lvl).join('');
  if (lv !== '111222333444555') bad('levels ' + lv);
  const l1 = qs.slice(0, 3).map(q => q.kind).sort().join();
  const k1 = qs.slice(0, 3).map(q => q.kind);
  if (!(k1.filter(k => ['great', 'order', 'read'].includes(k)).length === 1 && k1.filter(k => ['mag', 'integer', 'meaning', 'between'].includes(k)).length === 1 && k1.filter(k => ['jump', 'add1'].includes(k)).length === 1)) bad('level 1 kinds ' + l1);
  for (let i = 2; i < qs.length; i++) if (qs[i].kind === 'order' && qs[i - 1].kind === 'order' && qs[i - 2].kind === 'order') bad('3 ordering in a row');
}
// Practice from random races with random wrong answers
for (let r = 0; r < 3000; r++) {
  const qs = E.race();
  const p = Math.random();
  const log = qs.map(q => { const ok = Math.random() < p; const ci = ok ? q.ans : q.opts.findIndex((o, i) => i !== q.ans && Math.random() < 0.5) >= 0 ? q.opts.findIndex((o, i) => i !== q.ans) : q.ans; return { kind: q.kind, skill: q.skill, tag: q.opts[ci].tag, ok: ci === q.ans }; });
  const pr = E.practice(log);
  const wrong = log.filter(e => !e.ok);
  if (!wrong.length) { if (pr !== null) bad('practice without mistakes'); continue; }
  if (!pr || pr.length !== 10) { bad('practice length ' + (pr && pr.length)); continue; }
  const cnt = {};
  wrong.forEach(e => { cnt[e.tag] = (cnt[e.tag] || 0) + 1; });
  const top = Math.max(...Object.values(cnt));
  if (!pr[0].focus || cnt[pr[0].focus] !== top) bad('practice does not start with the most common mistake ' + JSON.stringify(cnt) + ' first=' + pr[0].focus);
  if (!wrong.some(e => e.tag === pr[0].focus && e.kind === pr[0].kind)) bad('first practice question is not the kind where the mistake happened');
  for (let i = 2; i < pr.length; i++) if (pr[i].kind === pr[i - 1].kind && pr[i].kind === pr[i - 2].kind) bad('3 of one kind in a row: ' + pr[i].kind);
  for (const q of pr) if (q.focus && !q.opts.some(o => o.tag === q.focus)) bad('practice question lacks its mistake', q);
  const focused = pr.filter(q => q.focus).length;
  if (focused < 7) bad('too few targeted practice questions: ' + focused);
}
// Summary
const S = E.summary([{ skill: 0, ok: true, tag: null }, { skill: 0, ok: false, tag: 'digit' }, { skill: 3, ok: false, tag: 'signrule' }, { skill: 3, ok: false, tag: 'signrule' }]);
if (S.right !== 1 || S.total !== 4 || S.top[0].tag !== 'signrule' || S.top[0].n !== 2 || S.skills.length !== 2) bad('summary ' + JSON.stringify(S));

console.log(fails ? `${fails} failures` : 'All engine checks passed');
console.log('Sample questions:');
for (const k of Object.keys(E.KINDS)) { const q = E.build(k); console.log(' ', k.padEnd(8), plain(q.text), '|', q.opts.map((o, i) => (i === q.ans ? '*' : '') + o.t + (o.tag ? ` (${o.tag})` : '')).join('  ')); }
process.exit(fails ? 1 : 0);
