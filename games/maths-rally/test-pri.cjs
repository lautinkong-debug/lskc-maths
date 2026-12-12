// Checks the + − × ÷ engine: every answer is worked out again here, with its own exact arithmetic, from the text students see.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { Math, console };
vm.createContext(ctx);
for (const f of ['engine.js', 'engine-pri.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
const E = ctx.RallyPri;
let fails = 0;
const plain = s => String(s).replace(/<span class="mx" role="img" aria-label="([^"]+)">(?:\d+)?<span class="fr"><span>\d+<\/span><span>\d+<\/span><\/span><\/span>/g, '$1');
const bad = (msg, q) => { if (fails++ < 25) console.log('FAIL', msg, q ? JSON.stringify({ kind: q.kind, text: plain(q.text), opts: q.opts.map(o => o.t + (o.tag ? '[' + o.tag + ']' : '*')) }) : ''); };

// Exact rationals with BigInt, written separately from the engine.
const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const R = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d === 0n) throw new Error('divide by 0'); if (d < 0n) { n = -n; d = -d; } const k = g(n, d) || 1n; return [n / k, d / k]; };
const plus = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), minus = (a, b) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const times = (a, b) => R(a[0] * b[0], a[1] * b[1]), over = (a, b) => R(a[0] * b[1], a[1] * b[0]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const less = (a, b) => a[0] * b[1] < b[0] * a[1];
// "2 5/6", "3/4", "3.76", "$24.2", "8 r 6" (not a number) -> rational
function num(t) {
  t = String(t).replace(/^\$/, '').trim();
  let m = t.match(/^(\d+) (\d+)\/(\d+)$/); if (m) return R(BigInt(m[1]) * BigInt(m[3]) + BigInt(m[2]), m[3]);
  m = t.match(/^(\d+)\/(\d+)$/); if (m) return R(m[1], m[2]);
  m = t.match(/^(\d+)(?:\.(\d+))?$/); if (m) return R(BigInt(m[1] + (m[2] || '')), 10n ** BigInt((m[2] || '').length));
  return null;
}
// Precedence climbing over + − × ÷ and brackets.
function calc(ex) {
  const toks = ex.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[()+−×÷]/g);
  let i = 0;
  const atom = () => { const t = toks[i++]; if (t === '(') { const v = sum(); if (toks[i++] !== ')') throw new Error('bracket'); return v; } const v = num(t); if (!v) throw new Error('token ' + t); return v; };
  const prod = () => { let v = atom(); while (toks[i] === '×' || toks[i] === '÷') { const o = toks[i++], w = atom(); v = o === '×' ? times(v, w) : over(v, w); } return v; };
  const sum = () => { let v = prod(); while (toks[i] === '+' || toks[i] === '−') { const o = toks[i++], w = prod(); v = o === '+' ? plus(v, w) : minus(v, w); } return v; };
  const v = sum();
  if (i !== toks.length) throw new Error('left over in ' + ex);
  return v;
}
// The canonical text of a value: whole number, simplest mixed fraction, or shortest decimal.
const mixedText = v => { const [n, d] = v; if (d === 1n) return String(n); const w = n / d, r = n - w * d; return w ? `${w} ${r}/${d}` : `${r}/${d}`; };
const decText = ([n, d]) => { for (let k = 0; k < 9; k++) { const p = 10n ** BigInt(k); if ((n * p) % d === 0n) { const s = String((n * p) / d).padStart(k + 1, '0'); return k ? `${s.slice(0, -k)}.${s.slice(-k)}` : s; } } return 'NOT A DECIMAL'; };

function truth(q) {
  const t = plain(q.text), m = r => t.match(r);
  switch (q.kind) {
    case 'words': {
      let x = m(/(sum|difference|product) (?:of|between) (\d+) and (\d+)\?/);
      if (x) { const a = R(x[2]), b = R(x[3]); return { sum: plus, difference: minus, product: times }[x[1]](a, b); }
      x = m(/quotient when (\d+) is divided by (\d+)\?/); return over(R(x[1]), R(x[2]));
    }
    case 'quorem': { const [, n, d] = m(/Divide (\d+) by (\d+)\./).map(Number); return `${Math.floor(n / d)} r ${n % d}`; }
    case 'phrase': {
      let x = m(/^Multiply (\d+) by the sum of (\d+) and (\d+)\.$/); if (x) return R(+x[1] * (+x[2] + +x[3]));
      x = m(/^Subtract (\d+) from the product of (\d+) and (\d+)\.$/); if (x) return R(+x[2] * +x[3] - +x[1]);
      x = m(/^Subtract (\d+) from (\d+), then multiply the difference by (\d+)\.$/); return R((+x[2] - +x[1]) * +x[3]);
    }
    case 'fconv': {
      let x = m(/Write (\d+) (\d+)\/(\d+) as an improper fraction\./); if (x) return `${+x[1] * +x[3] + +x[2]}/${x[3]}`;
      x = m(/Write (\d+)\/(\d+) as a mixed fraction\./); return mixedText(R(x[1], x[2]));
    }
    case 'fcompare': { const [, w, list] = m(/the (largest|smallest): (.+)\?$/), items = list.split(', '), best = items.reduce((b, s) => (w === 'largest' ? (less(num(b), num(s)) ? s : b) : less(num(s), num(b)) ? s : b)); return best; }
    case 'fword': {
      const Q = R(m(/(\d+)(?: students| m long| pages|\.)/)[1]), f = num(m(/ (\d+\/\d+) of /)[1]), part = times(Q, f), last = t.split('. ').pop();
      const v = /not wear|left/.test(last) ? minus(Q, part) : part; return (t.includes('$') ? '$' : '') + mixedText(v);
    }
    case 'money': { const [, M, n, p] = m(/\$(\d+)(?: and buys| for) (\d+) .+ at \$([\d.]+) each/); return '$' + decText(minus(R(M), times(R(n), num(p)))); }
    case 'mixword': { const fr = t.match(/\d+ \d+\/\d+|\d+\/\d+/g).map(num); return mixedText(plus(minus(fr[0], fr[1]), fr[2])); }
    default: {
      const ex = m(/^(.+) = \?$/)[1], v = calc(ex);
      return ['decadd', 'decsub', 'decmul', 'dec10', 'decdiv'].includes(q.kind) ? decText(v) : mixedText(v);
    }
  }
}
const asText = v => (Array.isArray(v) ? mixedText(v) : v);
const counts = {}, tagKinds = {};
for (const kind of Object.keys(E.KINDS)) {
  for (let i = 0; i < 3000; i++) {
    const q = E.build(kind);
    if (q.opts.length !== 3 || new Set(q.opts.map(o => o.t)).size !== 3) bad('options not 3 distinct', q);
    if (q.opts.filter(o => o.tag === null).length !== 1 || q.opts[q.ans].tag !== null) bad('answer index', q);
    let want;
    try { want = asText(truth(q)); } catch (e) { bad('could not check: ' + e.message, q); continue; }
    if (String(want) !== String(q.opts[q.ans].v)) bad('wrong answer, expected ' + JSON.stringify(want), q);
    const av = num(q.opts[q.ans].v);
    for (const o of q.opts) {
      if (o.tag && !E.TAGS[o.tag]) bad('unknown tag ' + o.tag, q);
      if (o.tag) { counts[kind + ':' + o.tag] = (counts[kind + ':' + o.tag] || 0) + 1; if (!E.TAGS[o.tag].kinds.includes(kind)) tagKinds[o.tag + ' from ' + kind] = 1; }
      if (/−|-|NaN|undefined|null|Infinity|\?/.test(o.t)) bad('odd option ' + o.t, q);
      if (o.t.length > 12) bad('option too long for a gate: ' + o.t, q);
      const ov = num(o.v);
      if (o.tag && av && ov && same(av, ov)) bad('a wrong option has the same value as the answer: ' + o.t, q);
      if (o.tag && kind === 'quorem' && o.v === q.opts[q.ans].v) bad('same quotient and remainder', q);
    }
    // Answers are in their simplest form: no improper fractions (except when asked for), no trailing zeros.
    const at = String(q.opts[q.ans].v);
    if (av && /\//.test(at) && kind !== 'fconv' && kind !== 'fcompare' && mixedText(av) !== at.replace(/^\$/, '')) bad('answer not in simplest form', q);
    if (/\.\d*0$/.test(at)) bad('trailing zero in answer', q);
    if (/NaN|undefined|null|\[object|Infinity/.test(q.text)) bad('bad text', q);
    if (plain(q.text).split(/\s+/).length > 40) bad('question too long', q);
    const h = E.hint(q);
    if (!h || /NaN|undefined/.test(h)) bad('hint', q);
    q.opts.forEach((o, ci) => {
      const ex = E.explain(q, ci), all = ex.why + ex.concrete + ex.pictorial + ex.abstract;
      if (!ex.why || !ex.pictorial || !ex.abstract) bad('empty feedback part', q);
      if (/NaN|undefined|null|\[object|Infinity|>\s*-\d|\?<\/text>.*\?<\/text>/.test(all.replace(/class="bl bc q">\?/g, ''))) bad('feedback text ' + all.slice(0, 200), q);
      for (const tg of ['span', 'p', 'svg', 'table', 'div', 'b', 'u']) { const open = (all.match(new RegExp(`<${tg}[ >]`, 'g')) || []).length, close = (all.match(new RegExp(`</${tg}>`, 'g')) || []).length; if (open !== close) bad(`unbalanced <${tg}> in feedback (${open} vs ${close})`, q); }
    });
    // The worked lines in the feedback end at the right answer.
    if (['order', 'brackets', 'phrase', 'colsub', 'decadd', 'decsub', 'decmul', 'dec10', 'decdiv', 'fadd', 'fsub', 'fmul', 'fdiv', 'mixword'].includes(kind)) {
      const ab = plain(E.explain(q, (q.ans + 1) % 3).abstract).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      if (!ab.includes(String(q.opts[q.ans].v))) bad('abstract does not reach the answer: ' + ab, q);
    }
  }
}
for (const x of Object.keys(tagKinds)) bad('tag not listed for its kind: ' + x);
for (const [tag, info] of Object.entries(E.TAGS)) for (const k of info.kinds) if (!counts[k + ':' + tag]) bad(`kind ${k} never produces tag ${tag}`);
for (const k of Object.keys(E.KINDS)) if (!Object.values(E.TAGS).some(t => t.kinds.includes(k))) bad('kind with no practice tag ' + k);
for (let r = 0; r < 3000; r++) {
  const qs = E.race(), lv = qs.map(q => q.lvl).join('');
  if (lv !== '111222333444555') bad('levels ' + lv);
  for (let l = 0; l < 4; l++) if (new Set(qs.slice(l * 3, l * 3 + 3).map(q => q.kind)).size < 3) bad('repeated kind in level ' + (l + 1));
  const k5 = qs.slice(12).map(q => q.kind);
  if (!k5.some(k => k === 'fmul' || k === 'fdiv') || !k5.some(k => ['fword', 'money', 'mixword'].includes(k)) || new Set(k5).size < 3) bad('level 5 mix ' + k5);
}
const log = [{ kind: 'fadd', skill: 3, tag: 'addtops', ok: false }, { kind: 'decmul', skill: 2, tag: 'dpline', ok: false }, { kind: 'words', skill: 0, tag: null, ok: true }];
const pr = E.practice(log);
if (!pr || pr.length !== 10 || pr.some(q => !q.opts.some(o => o.tag === 'addtops' || o.tag === 'dpline'))) bad('practice set');
const sm = E.summary(log);
if (sm.right !== 1 || sm.top.length !== 2) bad('summary');
for (let i = 0; i < E.CARDS.length; i++) if (!E.CARDS[i].rule || /NaN|undefined/.test(E.CARDS[i].rule + (E.CARDS[i].pic || '') + E.CARDS[i].ex)) bad('card ' + i);
// Spot checks against the textbook's own worked examples.
const ck = (ex, want) => { const v = mixedText(E.evalF(ex) && [BigInt(E.evalF(ex).n), BigInt(E.evalF(ex).d)]); if (v !== want) bad(`evalF(${ex}) = ${v}, want ${want}`); };
ck('48 ÷ 12 × 2', '8'); ck('17 + 6 × 4', '41'); ck('22 − (8 + 24 ÷ 4)', '8'); ck('5 1/6 − 3 3/4', '1 5/12'); ck('3 5/9 × 1 7/20', '4 4/5'); ck('3 3/7 ÷ 1 13/14', '1 7/9');
if (E.dt(E.evalF('2.35 × 1.6')) !== '3.76' || E.dt(E.evalF('7.32 ÷ 0.24')) !== '30.5' || E.dt(E.evalF('3 − 15.75 ÷ 21')) !== '2.25') bad('decimal examples');
console.log(fails ? `${fails} failures` : 'all + − × ÷ checks passed');
process.exitCode = fails ? 1 : 0;
for (const k of Object.keys(E.KINDS)) { const q = E.build(k); console.log('  ' + k.padEnd(9), plain(q.text), '|', q.opts.map(o => (o.tag ? '' : '*') + o.t + (o.tag ? ' (' + o.tag + ')' : '')).join('  ')); }
