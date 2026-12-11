// Checks the H.C.F. and L.C.M. engine: every answer is worked out again here from the text students see.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { Math, console };
vm.createContext(ctx);
for (const f of ['engine.js', 'engine-hcf.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
const E = ctx.RallyHCF;
let fails = 0;
const bad = (msg, q) => { if (fails++ < 25) console.log('FAIL', msg, q ? JSON.stringify({ kind: q.kind, text: q.text, opts: q.opts.map(o => o.t + (o.tag ? '[' + o.tag + ']' : '*')) }) : ''); };
const g = (a, b) => (b ? g(b, a % b) : a), l = (a, b) => (a * b) / g(a, b);
const prime = n => n > 1 && [...Array(Math.max(0, Math.floor(Math.sqrt(n)) - 1))].every((_, i) => n % (i + 2));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// "2²×3×7" or "2<sup>2</sup> × 3 × 7" -> [[2,2],[3,1],[7,1]]
const terms = s => s.replace(/<sup>(\d+)<\/sup>/g, (m, d) => d.split('').map(x => SUP[x]).join('')).split('×').map(t => t.trim()).map(t => { const m = t.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/); if (!m) throw new Error('term ' + t); return [Number(m[1]), m[2] ? Number(m[2].split('').map(c => SUP.indexOf(c)).join('')) : 1]; });
const ival = s => terms(String(s)).reduce((p, [b, e]) => p * b ** e, 1);
const allPrime = s => terms(String(s)).every(([b]) => prime(b));
const clock = t => { const h = Math.floor(t / 60) % 24, mm = t % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
const nums = t => (t.match(/\d+/g) || []).map(Number);
function truth(q) {
  const t = q.text, m = r => t.match(r);
  switch (q.kind) {
    case 'pow': { const [, b, n] = m(/value of (\d+)<sup>(\d+)<\/sup>\?/).map(Number); return b ** n; }
    case 'prime': { const p = t.split(':')[1].match(/\d+/g).map(Number).filter(prime); return p.length === 1 ? p[0] : 'MANY'; }
    case 'divis': { const [, d, rest] = m(/divisible by (\d+): (.+)\?/); const h = rest.split(', ').map(Number).filter(n => n % d === 0); return h.length === 1 ? h[0] : 'MANY'; }
    case 'fromidx': return ival(m(/What number is (.+)\?/)[1]);
    case 'pf': { const n = Number(m(/Write (\d+) as/)[1]); const ok = q.opts.filter(o => ival(o.v) === n && allPrime(o.v)); return ok.length === 1 ? ok[0].v : 'MANY'; }
    case 'lpf': { let n = Number(m(/factor of (\d+)\?/)[1]), best = 0; for (let d = 2; n > 1; d++) while (n % d === 0) { best = d; n /= d; } return best; }
    case 'hcf2': case 'hcf3': return nums(t).reduce(g);
    case 'lcm2': case 'lcm3': return nums(t).reduce(l);
    case 'hcfidx': case 'lcmidx': {
      const [, a, b] = m(/of (.+) and (.+)\.$/), va = ival(a), vb = ival(b), want = q.kind === 'hcfidx' ? g(va, vb) : l(va, vb);
      const ok = q.opts.filter(o => ival(o.v) === want && allPrime(o.v)); return ok.length === 1 ? ok[0].v : 'MANY';
    }
    case 'hl': { const [, a, b, h] = m(/H\.C\.F\. of (\d+) and (\d+) is (\d+)\./).map(Number); if (g(a, b) !== h) return 'BADH'; return l(a, b); }
    case 'hcfword': {
      const [a, b] = nums(t), h = g(a, b);
      return t.includes('How many packets') ? a / h + b / h : h;
    }
    case 'lcmword': {
      if (t.startsWith('Light')) { const [a, b] = nums(t); return l(a, b); }
      const [, a, b, hh, mm, ap] = m(/every (\d+) minutes and bus B every (\d+) minutes\. Both buses came at (\d+):(\d+) (a\.m\.|p\.m\.)/);
      const st = ((Number(hh) % 12) + (ap === 'p.m.' ? 12 : 0)) * 60 + Number(mm); return clock(st + l(Number(a), Number(b)));
    }
    case 'remword': {
      const [, list, r] = m(/divided by (.+), the remainder is always (\d+)\./), ds = list.split(/, | or /).map(Number), R = Number(r);
      for (let n = R + 1; n < 100000; n++) if (ds.every(d => n % d === R)) return n;
      return 'NONE';
    }
  }
  return 'UNKNOWN';
}
const counts = {};
for (const kind of Object.keys(E.KINDS)) {
  for (let i = 0; i < 4000; i++) {
    const q = E.build(kind);
    if (q.opts.length !== 3 || new Set(q.opts.map(o => o.t)).size !== 3) bad('options not 3 distinct', q);
    if (q.opts.filter(o => o.tag === null).length !== 1 || q.opts[q.ans].tag !== null) bad('answer index', q);
    const want = truth(q);
    if (want !== q.opts[q.ans].v) bad('wrong answer, expected ' + JSON.stringify(want), q);
    for (const o of q.opts) {
      if (o.tag && !E.TAGS[o.tag]) bad('unknown tag ' + o.tag, q);
      if (o.tag) counts[kind + ':' + o.tag] = (counts[kind + ':' + o.tag] || 0) + 1;
      if (typeof o.v === 'number' && (!Number.isInteger(o.v) || o.v < 0 || o.v > 9999)) bad('odd value ' + o.v, q);
      if (o.t.length > 12) bad('option too long for a gate: ' + o.t, q);
    }
    if (/NaN|undefined|null|\[object/.test(q.text + q.opts.map(o => o.t).join())) bad('bad text', q);
    const h = E.hint(q);
    if (!h || /NaN|undefined/.test(h)) bad('hint', q);
    q.opts.forEach((o, ci) => {
      const ex = E.explain(q, ci), all = ex.why + ex.concrete + ex.pictorial + ex.abstract;
      if (!ex.why || !ex.pictorial || !ex.abstract) bad('empty feedback part', q);
      if (/NaN|undefined|null|\[object|Infinity/.test(all)) bad('feedback text ' + all.slice(0, 160), q);
    });
  }
}
for (const [tag, info] of Object.entries(E.TAGS)) for (const k of info.kinds) if (!counts[k + ':' + tag]) bad(`kind ${k} never produces tag ${tag}`);
for (const k of Object.keys(E.KINDS)) if (!Object.values(E.TAGS).some(t => t.kinds.includes(k))) bad('kind with no practice tag ' + k);
for (let r = 0; r < 3000; r++) {
  const qs = E.race();
  const lv = qs.map(q => q.lvl).join('');
  if (lv !== '111222333444555') bad('levels ' + lv);
  const k5 = qs.slice(12).map(q => q.kind);
  if (!k5.includes('hcfword') || !k5.includes('lcmword')) bad('level 5 needs both word problems ' + k5);
}
const log = [{ kind: 'lcm2', skill: 3, tag: 'product', ok: false }, { kind: 'hcfword', skill: 4, tag: 'whichone', ok: false }, { kind: 'pow', skill: 0, tag: null, ok: true }];
const pr = E.practice(log);
if (!pr || pr.length !== 10 || pr.some(q => !q.opts.some(o => o.tag === 'product' || o.tag === 'whichone'))) bad('practice set');
const sm = E.summary(log);
if (sm.right !== 1 || sm.top.length !== 2) bad('summary');
for (let i = 0; i < E.CARDS.length; i++) if (!E.CARDS[i].rule || /NaN|undefined/.test(E.CARDS[i].rule + (E.CARDS[i].pic || '') + E.CARDS[i].ex)) bad('card ' + i);
console.log(fails ? `${fails} failures` : 'all HCF/LCM checks passed');
process.exitCode = fails ? 1 : 0;
for (const k of Object.keys(E.KINDS)) { const q = E.build(k); console.log('  ' + k.padEnd(8), q.text.replace(/<sup>(\d)<\/sup>/g, '^$1'), '|', q.opts.map(o => (o.tag ? '' : '*') + o.t + (o.tag ? ' (' + o.tag + ')' : '')).join('  ')); }
