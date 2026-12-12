/* Maths Rally: + − × ÷ topic (Book 1A Chapter 0, Revision on Fundamental Arithmetic).
   Whole numbers, decimals and fractions, as learnt in primary school. Pure functions, no DOM.
   Question types follow the textbook chapter; the wording and numbers are our own. */
(() => {
  const K = globalThis.RallyEngine, { rnd, pick, shuffle, kit } = K;
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), lcm = (a, b) => (a / gcd(a, b)) * b;
  const ten = k => 10 ** k;

  // Exact fractions {n, d}: lowest terms, d > 0. Decimals are fractions too, so nothing is ever rounded.
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(Math.abs(n), d) || 1; return { n: n / g, d: d / g }; };
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => F(a.n * b.n, a.d * b.d), div = (a, b) => F(a.n * b.d, a.d * b.n);
  const lt = (a, b) => a.n * b.d < b.n * a.d;
  const M = (w, n, d) => F(w * d + n, d);
  // Plain text forms: "1 3/4" (mixed, simplest), "7/4" (improper), "3.76" (decimal).
  const ft = f => { if (f.d === 1) return String(f.n); const w = Math.floor(f.n / f.d), r = f.n - w * f.d; return w ? `${w} ${r}/${f.d}` : `${r}/${f.d}`; };
  const fi = f => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);
  const dt = f => { for (let k = 0; k < 9; k++) { const m = f.n * ten(k); if (m % f.d === 0) { const s = String(Math.abs(m / f.d)).padStart(k + 1, '0'); return (f.n < 0 ? '−' : '') + (k ? `${s.slice(0, -k)}.${s.slice(-k)}` : s); } } return '?'; };
  const D = s => { const [i, p = ''] = String(s).split('.'); return F(Number(i + p), ten(p.length)); };
  const dp = s => (String(s).split('.')[1] || '').length;
  const val = t => { let m = t.match(/^(\d+) (\d+)\/(\d+)$/); if (m) return M(+m[1], +m[2], +m[3]); m = t.match(/^(\d+)\/(\d+)$/); return m ? F(+m[1], +m[2]) : D(t); };

  // Stacked fractions for the page. Plain "2 5/6" in, HTML out; screen readers hear the plain text.
  const frh = (top, bot) => `<span class="fr"><span>${top}</span><span>${bot}</span></span>`;
  const fhtml = s => String(s).replace(/(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)/g, (m, w, a, b, c, e) => `<span class="mx" role="img" aria-label="${m}">${w ? w + frh(a, b) : frh(c, e)}</span>`);

  // Work an expression out one operation at a time, in the right order.
  // Returns the lines (the operation done next is in <u>), the order each operator was used in, and the value.
  const OPS = { '+': add, '−': sub, '×': mul, '÷': div };
  const lex = ex => ex.match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[()+−×÷]/g).map((t, id) => (/\d/.test(t) ? { t, v: val(t) } : OPS[t] ? { o: t, id } : t));
  function work(ex, show) {
    const ts = lex(ex), lines = [], order = [];
    const txt = (a, b) => ts.map((t, i) => (i === a ? '<u>' : '') + (typeof t === 'string' ? t : t.o || t.t) + (i === b ? '</u>' : '') + (i + 1 < ts.length && t !== '(' && ts[i + 1] !== ')' ? ' ' : '')).join('');
    for (let g = 0; g < 30; g++) {
      for (let i = 0; i + 2 < ts.length; i++) if (ts[i] === '(' && ts[i + 1].v && ts[i + 2] === ')') { ts.splice(i, 3, ts[i + 1]); i = -1; }
      if (ts.length === 1) break;
      const close = ts.indexOf(')'), lo = close < 0 ? 0 : ts.lastIndexOf('(', close) + 1, seg = ts.slice(lo, close < 0 ? ts.length : close);
      let k = seg.findIndex(t => t.o === '×' || t.o === '÷');
      if (k < 0) k = seg.findIndex(t => t.o === '+' || t.o === '−');
      const i = lo + k - 1;
      lines.push(txt(i, i + 2));
      order.push(ts[i + 1].id);
      const v = OPS[ts[i + 1].o](ts[i].v, ts[i + 2].v);
      ts.splice(i, 3, { t: show(v), v });
    }
    lines.push(txt(-1, -1));
    return { lines, order, v: ts[0].v };
  }
  const evalF = ex => work(ex, ft).v;
  const stepsHTML = (ex, show) => `<div class="steps">${work(ex, show).lines.map((l, i) => `<p>${i ? '= ' : ''}${fhtml(l)}</p>`).join('')}</div>`;
  const oneLine = (ex, show) => fhtml(work(ex, show).lines.map(l => l.replace(/<\/?u>/g, '')).join(' = '));
  // The expression with a number over each operator: 1 is done first.
  function orderFlags(ex) {
    const { order } = work(ex, ft), ts = lex(ex);
    return `<p class="flags">${ts.map((t, i) => (typeof t === 'string' ? t : t.o ? `<span class="op"><sup>${order.indexOf(t.id) + 1}</sup>${t.o}</span>` : fhtml(t.t)) + (i + 1 < ts.length && t !== '(' && ts[i + 1] !== ')' ? ' ' : '')).join('')}</p>`;
  }

  // Column subtraction done two wrong ways: the smaller digit from the larger in each column,
  // and borrowing without making the next column 1 smaller.
  function subWays(a, b) {
    const x = String(a).split('').reverse().map(Number), y = String(b).split('').reverse().map(Number);
    let sb = 0, nb = 0, p = 1;
    for (let i = 0; i < x.length; i++) { const u = x[i], v = y[i] || 0; sb += Math.abs(u - v) * p; nb += (u >= v ? u - v : u + 10 - v) * p; p *= 10; }
    return { sb, nb };
  }
  // Column addition that never carries (the last column is written in full).
  function noCarry(a, b) {
    const x = String(a).split('').reverse().map(Number), y = String(b).split('').reverse().map(Number), n = Math.max(x.length, y.length);
    let s = 0, p = 1;
    for (let i = 0; i < n; i++) { const c = (x[i] || 0) + (y[i] || 0); s += (i === n - 1 ? c : c % 10) * p; p *= 10; }
    return s;
  }
  const prop = d => { for (;;) { const n = rnd(1, d - 1); if (gcd(n, d) === 1) return n; } };
  const PD = [2, 3, 4, 5, 6, 8, 9, 10, 12];

  const SKILLS = ['Whole numbers', 'Order of operations', 'Decimals', 'Fractions + −', 'Fractions × ÷'];
  const LEVELS = ['Whole numbers', 'Order of operations', 'Decimals', 'Fractions + −', 'Fractions × ÷ and problems'];

  // Each wrong answer carries the mistake that makes it.
  const TAGS = {
    vocab: { name: 'Maths words', tip: 'Sum: add (+). Difference: subtract (−). Product: multiply (×). Quotient: divide (÷).', kinds: ['words', 'phrase'] },
    smallbig: { name: 'Smaller from larger', tip: 'Always take the bottom digit from the top digit. If the top digit is smaller, regroup first.', kinds: ['colsub', 'decsub'] },
    noborrow: { name: 'Regrouping', tip: 'When you take 1 from the next column, or 1 whole from the whole number, that number becomes 1 smaller.', kinds: ['colsub', 'decsub', 'fsub'] },
    placevalue: { name: 'Place value in ×', tip: 'In 23 × 14, the 1 is 1 ten: work out 23 × 10 = 230, not 23 × 1.', kinds: ['mult'] },
    partial: { name: 'Every part × every part', tip: 'Split both numbers into tens and ones. There are 4 parts to multiply, not 2.', kinds: ['mult'] },
    overshoot: { name: 'Too big a quotient', tip: 'Divisor × quotient must not be more than the number you divide.', kinds: ['quorem'] },
    remtoobig: { name: 'Remainder too big', tip: 'The remainder must be smaller than the divisor.', kinds: ['quorem'] },
    multfirst: { name: '× ÷ before + −', tip: 'Do × and ÷ before + and −, inside brackets too.', kinds: ['order', 'brackets'] },
    leftright: { name: 'Left to right', tip: 'When the operations are only × and ÷ (or only + and −), work from left to right.', kinds: ['order'] },
    nobrackets: { name: 'Brackets first', tip: 'Work out the brackets first.', kinds: ['brackets'] },
    phrase: { name: 'Reading the sentence', tip: 'Do the steps in the order the sentence gives. Work out “the sum of …” or “the product of …” as one number first.', kinds: ['phrase'] },
    alignright: { name: 'Line up the points', tip: 'Line up the decimal points, not the last digits.', kinds: ['decadd'] },
    nocarry: { name: 'Carrying', tip: 'If a column adds up to 10 or more, carry 1 to the next column on the left.', kinds: ['decadd'] },
    dpline: { name: 'Decimal places in ×', tip: 'In ×, do not line up the points. The answer has as many decimal places as both numbers together.', kinds: ['decmul'] },
    dpcount: { name: 'Counting decimal places', tip: 'Count the decimal places in the first number, add those in the second number.', kinds: ['decmul'] },
    addzero: { name: 'Adding zeros after the point', tip: '3.4 and 3.400 are the same number. × 100 moves every digit 2 places to the left.', kinds: ['dec10'] },
    wrongway: { name: 'Moving the point the wrong way', tip: '× 10, 100, 1000 makes a number bigger. ÷ makes it smaller.', kinds: ['dec10'] },
    places: { name: 'How many places?', tip: 'Count the zeros: 10 → 1 place, 100 → 2 places, 1000 → 3 places.', kinds: ['dec10'] },
    shiftboth: { name: 'Making the divisor whole', tip: 'Move the decimal point the same number of places in both numbers.', kinds: ['decdiv'] },
    mixedconv: { name: 'Mixed to improper', tip: 'Whole number × denominator, then add the numerator. The denominator stays the same.', kinds: ['fconv'] },
    addwhole: { name: 'Wholes into pieces', tip: `Each whole is a full set of pieces: 2 wholes = 2 × 6 = 12 sixths.`, kinds: ['fconv'] },
    swapqr: { name: 'Quotient and remainder', tip: 'Divide: the quotient is the whole number, the remainder is the new numerator.', kinds: ['fconv'] },
    digits: { name: 'Splitting the digits', tip: 'Divide the numerator by the denominator. Do not just split up the digits.', kinds: ['fconv'] },
    bignums: { name: 'Bigger numbers, bigger fraction?', tip: 'Bigger numbers do not mean a bigger fraction. Change to the same denominator, then compare.', kinds: ['fcompare'] },
    compare: { name: 'Comparing fractions', tip: 'Change to the same denominator (use the L.C.M.). Then compare the numerators.', kinds: ['fcompare'] },
    addtops: { name: 'Adding the denominators', tip: 'Never add the denominators. Make them the same first, then add the numerators.', kinds: ['fadd'] },
    denomonly: { name: 'Change the top as well', tip: 'When you change the denominator, multiply the numerator by the same number.', kinds: ['fadd'] },
    regroup: { name: 'Regrouping a whole', tip: 'If the first fraction is smaller, change 1 whole into pieces first (or use improper fractions).', kinds: ['fsub'] },
    borrowten: { name: 'A whole is not 10 pieces', tip: `1 whole = ${fhtml('12/12')} when you work in twelfths, not 10 pieces.`, kinds: ['fsub'] },
    wholeonly: { name: 'Take away the fraction too', tip: 'Take away the whole number and the fraction part.', kinds: ['fsub'] },
    wholebottom: { name: 'Fraction × whole number', tip: 'Multiply the numerator by the whole number. The denominator stays the same.', kinds: ['fmul'] },
    expand: { name: 'Top and bottom', tip: 'Multiplying the top and bottom by the same number gives an equal fraction, not a bigger amount.', kinds: ['fmul'] },
    mixedmul: { name: 'Mixed fractions first', tip: 'Change mixed fractions into improper fractions before you × or ÷.', kinds: ['fmul', 'fdiv'] },
    flipwrong: { name: 'Flipping in ×', tip: 'Only use the reciprocal when you divide.', kinds: ['fmul'] },
    noflip: { name: 'Dividing by a fraction', tip: '÷ a fraction = × its reciprocal. Flip the second fraction, then multiply.', kinds: ['fdiv'] },
    flipfirst: { name: 'Flip the second one', tip: 'Flip the fraction you divide by (the second one), not the first.', kinds: ['fdiv'] },
    onepart: { name: 'One part or all of them?', tip: 'Dividing by the denominator gives one part. Multiply by the numerator to get all the parts you need.', kinds: ['fword'] },
    flipfrac: { name: 'Fraction of an amount', tip: 'Divide by the denominator, then multiply by the numerator.', kinds: ['fword'] },
    askedwhat: { name: 'Answering a different question', tip: 'Read the last sentence again. What does it ask for?', kinds: ['fword', 'money'] },
    onlyone: { name: 'Counting every item', tip: 'The cost of all the items is number × price.', kinds: ['money'] },
    onestep: { name: 'Every step', tip: 'Do every step in the story, not just the first one.', kinds: ['mixword'] },
    signs: { name: 'Add or subtract?', tip: 'Ask: does the amount go up or down? Going down is −, going up is +.', kinds: ['mixword'] },
  };

  // Shapes of the returned questions.
  const mk = (ex, wrong, d) => (wrong.some(w => w[0] === null || w[0] < 0 || !Number.isInteger(w[0])) ? null : { text: `${ex} = ?`, ans: evalF(ex).n, wrong, d: { ex, ...d } });
  const mkp = (text, ex, wrong) => (wrong.some(w => w[0] < 0) ? null : { text, ans: evalF(ex).n, wrong, d: { ex } });
  const mkd = (ex, wrong, d) => ({ text: `${ex} = ?`, ans: dt(evalF(ex)), wrong, d: { ex, ...d } });
  // Fraction answers stay short enough to read on a gate.
  const mkf = (ex, wrong, d) => { const ans = ft(evalF(ex)); return [ans, ...wrong.map(w => w[0])].some(t => t.length > 8 || t.includes('-')) ? null : { text: `${fhtml(ex)} = ?`, ans, wrong, d: { ex, ...d } }; };

  const WORDS = { sum: ['+', 'sum'], difference: ['−', 'difference'], product: ['×', 'product'], quotient: ['÷', 'quotient'] };
  const KINDS = {
    words: { lvl: 1, skill: 0, make() {
      const op = pick(['sum', 'difference', 'product', 'quotient']), b = rnd(3, 9), a = op === 'quotient' ? b * rnd(4, 15) : rnd(13, 60);
      const V = { sum: a + b, difference: a - b, product: a * b, quotient: a % b ? null : a / b };
      const text = { sum: `What is the sum of ${a} and ${b}?`, difference: `What is the difference between ${a} and ${b}?`, product: `What is the product of ${a} and ${b}?`, quotient: `What is the quotient when ${a} is divided by ${b}?` }[op];
      const w = shuffle(Object.keys(V).filter(o => o !== op && V[o] !== null)).slice(0, 2);
      return { text, ans: V[op], wrong: w.map(o => [V[o], 'vocab']), d: { op, a, b, V } };
    } },
    colsub: { lvl: 1, skill: 0, make() {
      const a = rnd(3, 9) * 100 + (Math.random() < 0.5 ? 0 : rnd(1, 9) * 10) + rnd(0, 9), b = rnd(105, a - 40), { sb, nb } = subWays(a, b);
      if (sb === a - b || nb === a - b) return null;
      return { text: `${a} − ${b} = ?`, ans: a - b, wrong: [[sb, 'smallbig'], [nb, 'noborrow']], d: { ex: `${a} − ${b}`, a: String(a), b: String(b) } };
    } },
    mult: { lvl: 1, skill: 0, long: 1, make() {
      const a = rnd(12, 49), b = rnd(12, 39);
      if (a % 10 === 0 || b % 10 === 0) return null;
      const at = a - (a % 10), ao = a % 10, bt = b - (b % 10), bo = b % 10;
      return { text: `${a} × ${b} = ?`, ans: a * b, wrong: [[a * bo + a * (bt / 10), 'placevalue'], [at * bt + ao * bo, 'partial']], d: { a, b, at, ao, bt, bo } };
    } },
    quorem: { lvl: 1, skill: 0, make() {
      const dv = rnd(3, 9), q = rnd(5, 15), r = rnd(1, dv - 1), n = dv * q + r;
      return { text: `Divide ${n} by ${dv}. What are the quotient and the remainder?`, ans: `${q} r ${r}`, wrong: [[`${q + 1} r ${dv - r}`, 'overshoot'], [`${q - 1} r ${r + dv}`, 'remtoobig']], d: { n, dv, q, r } };
    } },
    order: { lvl: 2, skill: 1, long: 1, make() {
      const f = rnd(0, 2);
      if (f === 0) {
        const c = rnd(2, 9), d = rnd(2, 9), b = rnd(2, 20), lo = b + c * d + 1;
        if (lo > 95) return null;
        const a = rnd(lo, Math.min(99, lo + 40));
        return mk(`${a} − ${b} + ${c} × ${d}`, [[(a - b + c) * d, 'multfirst'], [a - (b + c * d), 'leftright']]);
      }
      if (f === 1) {
        const b = rnd(2, 6), c = rnd(2, 6), a = b * c * rnd(2, 9), d = rnd(2, 20);
        return mk(`${a} ÷ ${b} × ${c} + ${d}`, [[a / (b * c) + d, 'leftright'], [(a / b) * (c + d), 'multfirst']]);
      }
      const c = rnd(2, 6), d = rnd(2, 6), b = c * d * rnd(2, 8), a = rnd(2, 30);
      return mk(`${a} + ${b} ÷ ${c} × ${d}`, [[a + b / (c * d), 'leftright'], [((a + b) / c) * d, 'multfirst']]);
    } },
    brackets: { lvl: 2, skill: 1, long: 1, make() {
      const f = rnd(0, 2);
      if (f === 0) {
        const d = rnd(2, 6), c = d * rnd(2, 9), b = c + d * rnd(1, 8), a = rnd(2, 9);
        return mk(`${a} × (${b} − ${c} ÷ ${d})`, [[a * b - c / d, 'nobrackets'], [a * ((b - c) / d), 'multfirst']]);
      }
      if (f === 1) {
        const a = rnd(2, 20), b = rnd(2, 20), c = rnd(4, 9), d = rnd(1, c - 1);
        return mk(`(${a} + ${b}) × ${c} − ${d}`, [[a + b * c - d, 'nobrackets'], [(a + b) * (c - d), 'multfirst']]);
      }
      const b = rnd(2, 9), c = rnd(2, 9), d = rnd(2, 6), a = rnd((b + c) * d + 1, (b + c) * d + 40);
      return mk(`${a} − (${b} + ${c}) × ${d}`, [[a - b + c * d, 'nobrackets'], [(a - (b + c)) * d, 'multfirst']]);
    } },
    phrase: { lvl: 2, skill: 1, long: 1, make() {
      const f = rnd(0, 2);
      if (f === 0) { const A = rnd(2, 9), B = rnd(2, 15), C = rnd(2, 15); return mkp(`Multiply ${A} by the sum of ${B} and ${C}.`, `${A} × (${B} + ${C})`, [[A * B + C, 'phrase'], [A + B + C, 'vocab']]); }
      if (f === 1) { const A = rnd(3, 9), B = rnd(4, 12), Dd = rnd(2, B - 1); return mkp(`Subtract ${Dd} from the product of ${A} and ${B}.`, `${A} × ${B} − ${Dd}`, [[A * (B - Dd), 'phrase'], [A + B - Dd, 'vocab']]); }
      const A = rnd(2, 9), C = rnd(2, 6), B = rnd(A * C + 1, A * C + 30);
      return mkp(`Subtract ${A} from ${B}, then multiply the difference by ${C}.`, `(${B} − ${A}) × ${C}`, [[B - A * C, 'phrase'], [(B + A) * C, 'vocab']]);
    } },
    decadd: { lvl: 3, skill: 2, make() {
      const X = rnd(101, 999), Y = rnd(11, 99);
      if (X % 10 === 0 || Y % 10 === 0) return null;
      const nc = noCarry(X, Y * 10);
      if (nc === X + Y * 10) return null;
      const x = dt(F(X, 100)), y = dt(F(Y, 10)), [p, q] = Math.random() < 0.5 ? [x, y] : [y, x];
      return mkd(`${p} + ${q}`, [[dt(F(X + Y, 100)), 'alignright'], [dt(F(nc, 100)), 'nocarry']], { a: p, b: q, X, Y });
    } },
    decsub: { lvl: 3, skill: 2, make() {
      let A, x;
      if (Math.random() < 0.4) { const W = rnd(2, 9); A = W * 100; x = String(W); } else { const X = rnd(21, 99); if (X % 10 === 0) return null; A = X * 10; x = dt(F(X, 10)); }
      const B = rnd(101, A - 30);
      if (B % 10 === 0) return null;
      const y = dt(F(B, 100)), { sb, nb } = subWays(A, B);
      if (sb === A - B || nb === A - B) return null;
      return mkd(`${x} − ${y}`, [[dt(F(sb, 100)), 'smallbig'], [dt(F(nb, 100)), 'noborrow']], { a: x, b: y });
    } },
    decmul: { lvl: 3, skill: 2, long: 1, make() {
      let X, Y, p = 1, q = 1;
      const f = Math.random();
      if (f < 0.35) { X = rnd(2, 9); Y = rnd(2, 9); } else if (f < 0.7) { X = rnd(12, 99); Y = rnd(12, 49); } else { X = rnd(101, 499); p = 2; Y = rnd(12, 39); }
      if (X % 10 === 0 || Y % 10 === 0) return null;
      const P = X * Y, x = dt(F(X, ten(p))), y = dt(F(Y, ten(q)));
      return mkd(`${x} × ${y}`, [[dt(F(P, ten(Math.max(p, q)))), 'dpline'], [dt(F(P, ten(p + q + 1))), 'dpcount']], { X, Y, p, q, P, a: x, b: y });
    } },
    dec10: { lvl: 3, skill: 2, make() {
      const p = rnd(1, 2), X = p === 1 ? rnd(12, 599) : rnd(101, 999);
      if (X % 10 === 0) return null;
      const xf = F(X, ten(p)), x = dt(xf);
      if (Math.random() < 0.5) { const k = rnd(1, 3); return mkd(`${x} × ${ten(k)}`, [[x + '0'.repeat(k), 'addzero'], [dt(div(xf, F(ten(k)))), 'wrongway']], { a: x, k, op: '×' }); }
      const k = rnd(2, 3);
      return mkd(`${x} ÷ ${ten(k)}`, [[dt(div(xf, F(ten(k - 1)))), 'places'], [dt(mul(xf, F(ten(k)))), 'wrongway']], { a: x, k, op: '÷' });
    } },
    decdiv: { lvl: 3, skill: 2, long: 1, make() {
      const q = rnd(1, 2), Y = rnd(12, 49), Z = rnd(12, 99);
      if (Y % 10 === 0 || Z % 10 === 0) return null;
      const y = F(Y, ten(q)), z = F(Z, 10), x = mul(y, z);
      if (!dp(dt(x))) return null;
      return mkd(`${dt(x)} ÷ ${dt(y)}`, [[dt(div(z, F(ten(q)))), 'shiftboth'], [dt(q === 2 ? div(z, F(10)) : mul(z, F(10))), 'shiftboth']], { a: dt(x), b: dt(y), q });
    } },
    fconv: { lvl: 4, skill: 3, make() {
      if (Math.random() < 0.5) {
        const w = rnd(2, 6), d = rnd(3, 12), n = rnd(1, d - 1);
        if (gcd(n, d) !== 1) return null;
        return { text: `Write ${fhtml(`${w} ${n}/${d}`)} as an improper fraction.`, ans: `${w * d + n}/${d}`, wrong: [[`${w * n + d}/${d}`, 'mixedconv'], [`${w + n}/${d}`, 'addwhole']], d: { dir: 'imp', w, n, dd: d } };
      }
      const d = rnd(3, 9), q = rnd(2, 6), r = rnd(1, d - 1), N = q * d + r;
      if (gcd(r, d) !== 1 || N < 10 || N % 10 === 0 || N % 10 >= d) return null;
      return { text: `Write ${fhtml(`${N}/${d}`)} as a mixed fraction.`, ans: `${q} ${r}/${d}`, wrong: [[`${r} ${q}/${d}`, 'swapqr'], [`${Math.floor(N / 10)} ${N % 10}/${d}`, 'digits']], d: { dir: 'mix', N, q, r, dd: d } };
    } },
    fcompare: { lvl: 4, skill: 3, long: 1, make() {
      const ds = shuffle([3, 4, 5, 6, 8, 9, 10, 12]).slice(0, 3), fr = ds.map(d => F(prop(d), d)), L = ds.reduce(lcm);
      if (L > 72) return null;
      const big = Math.random() < 0.5, so = fr.slice().sort((a, b) => (lt(a, b) ? -1 : 1));
      if (!lt(so[0], so[1]) || !lt(so[1], so[2])) return null;
      const ans = big ? so[2] : so[0], bn = fr.reduce((m, f) => (big ? (f.d > m.d ? f : m) : f.d < m.d ? f : m));
      if (bn === ans) return null;
      const other = fr.find(f => f !== ans && f !== bn);
      return { text: `Which fraction is the ${big ? 'largest' : 'smallest'}: ${fr.map(f => fhtml(fi(f))).join(', ')}?`, ans: fi(ans), wrong: [[fi(bn), 'bignums'], [fi(other), 'compare']], d: { big, fr, L } };
    } },
    fadd: { lvl: 4, skill: 3, long: 1, make() {
      const b = pick(PD), d = pick(PD);
      if (b === d) return null;
      const a = prop(b), c = prop(d), L = lcm(b, d);
      if (L > 40) return null;
      const mix = Math.random() < 0.45, w1 = mix ? rnd(1, 5) : 0, w2 = mix ? rnd(1, 4) : 0;
      const sx = mix ? `${w1} ${a}/${b}` : `${a}/${b}`, sy = mix ? `${w2} ${c}/${d}` : `${c}/${d}`;
      return mkf(`${sx} + ${sy}`, [[ft(add(F(w1 + w2), F(a + c, b + d))), 'addtops'], [ft(add(F(w1 + w2), F(a + c, L))), 'denomonly']], { a, b, c, d, w1, w2, L });
    } },
    fsub: { lvl: 4, skill: 3, long: 1, make() {
      if (Math.random() < 0.3) {
        const W = rnd(3, 9), w = rnd(1, W - 1), d = pick([3, 4, 5, 6, 8]), c = prop(d);
        return mkf(`${W} − ${w} ${c}/${d}`, [[ft(add(F(W - w), F(c, d))), 'wholeonly'], [ft(add(F(W - w), F(d - c, d))), 'noborrow']], { W, w, c, d, form: 'whole' });
      }
      const b = pick(PD), d = pick(PD);
      if (b === d) return null;
      const a = prop(b), c = prop(d), L = lcm(b, d);
      if (L > 40 || L === 10 || !lt(F(a, b), F(c, d))) return null;
      const w2 = rnd(1, 5), w1 = w2 + rnd(1, 4), A = (a * L) / b, C = (c * L) / d;
      if (A + 10 - C <= 0) return null;
      return mkf(`${w1} ${a}/${b} − ${w2} ${c}/${d}`, [[ft(add(F(w1 - w2), sub(F(c, d), F(a, b)))), 'regroup'], [ft(add(F(w1 - 1 - w2), F(A + 10 - C, L))), 'borrowten']], { a, b, c, d, w1, w2, L, A, C, form: 'mixed' });
    } },
    fmul: { lvl: 5, skill: 4, long: 2, make() {
      const f = rnd(0, 2);
      if (f === 0) {
        const b = pick([3, 4, 5, 6, 8, 9, 10, 12]), a = prop(b), W = rnd(2, 12);
        return mkf(`${a}/${b} × ${W}`, [[ft(F(a, b * W)), 'wholebottom'], [`${a * W}/${b * W}`, 'expand']], { a, b, W, form: 'whole' });
      }
      const b = pick([2, 3, 4, 5, 6, 7, 8, 9]), d = pick([2, 3, 4, 5, 6, 8, 9, 10]), a = prop(b), c = prop(d);
      const w1 = f === 2 ? rnd(1, 4) : 0, w2 = rnd(1, 3), X = M(w1, a, b), Y = M(w2, c, d);
      const sx = w1 ? `${w1} ${a}/${b}` : `${a}/${b}`;
      if (mul(X, Y).d > 12) return null;
      return mkf(`${sx} × ${w2} ${c}/${d}`, [[ft(add(F(w1 * w2), mul(F(a, b), F(c, d)))), 'mixedmul'], [ft(div(X, Y)), 'flipwrong']], { X, Y, form: 'mixed' });
    } },
    fdiv: { lvl: 5, skill: 4, long: 2, make() {
      const f = rnd(0, 2);
      if (f === 0) {
        const b = pick([2, 3, 4, 5, 6, 8]), a = prop(b), W = rnd(2, 9), X = F(W), Y = F(a, b);
        return mkf(`${W} ÷ ${a}/${b}`, [[ft(mul(X, Y)), 'noflip'], [ft(F(a, b * W)), 'flipfirst']], { X, Y, W, a, b, form: 'whole' });
      }
      const b = pick([3, 4, 5, 6, 7, 8, 9, 10, 11]), d = pick([3, 4, 5, 6, 7, 8, 9, 12, 14]), a = prop(b), c = prop(d);
      if (f === 1) {
        const X = F(a, b), Y = F(c, d);
        if ((X.n === Y.n && X.d === Y.d) || div(X, Y).d > 50) return null;
        return mkf(`${a}/${b} ÷ ${c}/${d}`, [[ft(mul(X, Y)), 'noflip'], [ft(div(Y, X)), 'flipfirst']], { X, Y, form: 'frac' });
      }
      const w1 = rnd(2, 5), w2 = rnd(1, w1 - 1), X = M(w1, a, b), Y = M(w2, c, d);
      if (div(X, Y).d > 12) return null;
      return mkf(`${w1} ${a}/${b} ÷ ${w2} ${c}/${d}`, [[ft(mul(X, Y)), 'noflip'], [ft(add(F(w1, w2), div(F(a, b), F(c, d)))), 'mixedmul']], { X, Y, form: 'mixed' });
    } },
    fword: { lvl: 5, skill: 4, long: 1, make() {
      const d = pick([3, 4, 5, 6, 8, 10]), n = rnd(2, d - 1);
      if (gcd(n, d) !== 1) return null;
      const Q = lcm(d, n) * rnd(2, 30);
      if (Q > 1500) return null;
      const part = (Q / d) * n, one = Q / d, f = fhtml(`${n}/${d}`), left = Math.random() < 0.4;
      const S = pick([
        { t: `There are ${Q} students in a school. ${f} of them wear glasses. How many students wear glasses?`, l: `There are ${Q} students in a school. ${f} of them wear glasses. How many students do not wear glasses?`, u: '', what: 'students' },
        { t: `Tom has $${Q}. Tom spends ${f} of it on a game. How much does the game cost?`, l: `Tom has $${Q}. Tom spends ${f} of it on a game. How much money is left?`, u: '$', what: 'dollars' },
        { t: `A rope is ${Q} m long. ${f} of it is cut off. How long is the piece cut off, in metres?`, l: `A rope is ${Q} m long. ${f} of it is cut off. How many metres of rope are left?`, u: '', what: 'metres' },
        { t: `A book has ${Q} pages. Amy has read ${f} of them. How many pages has Amy read?`, l: `A book has ${Q} pages. Amy has read ${f} of them. How many pages are left to read?`, u: '', what: 'pages' },
      ]);
      const ans = left ? Q - part : part, wrong = left ? [[S.u + part, 'askedwhat'], [S.u + (Q - one), 'onepart']] : [[S.u + one, 'onepart'], [S.u + (Q / n) * d, 'flipfrac']];
      return { text: left ? S.l : S.t, ans: S.u + ans, wrong, d: { Q, n, dd: d, part, one, left, u: S.u, what: S.what } };
    } },
    money: { lvl: 5, skill: 2, long: 1, make() {
      const Mo = pick([20, 50, 100]), n = rnd(2, 4), P = rnd(15, Math.floor((Mo * 10) / n) - 5);
      if (P % 10 === 0) return null;
      const p = F(P, 10), cost = mul(p, F(n)), left = sub(F(Mo), cost), [items, one] = pick([['notebooks', 'notebook'], ['cups of milk tea', 'cup'], ['pens', 'pen'], ['bus tickets', 'ticket']]), who = pick(['Mia', 'Ken', 'Ali', 'Joy']);
      const text = Math.random() < 0.5 ? `${who} has $${Mo} and buys ${n} ${items} at $${dt(p)} each. How much money is left?` : `${who} pays $${Mo} for ${n} ${items} at $${dt(p)} each. How much change does ${who} get?`;
      return { text, ans: '$' + dt(left), wrong: [['$' + dt(sub(F(Mo), p)), 'onlyone'], ['$' + dt(cost), 'askedwhat']], d: { Mo, n, p: dt(p), cost: dt(cost), left: dt(left), one, ex: `${Mo} − ${n} × ${dt(p)}` } };
    } },
    mixword: { lvl: 5, skill: 3, long: 2, make() {
      const b = pick([2, 3, 4]), d = pick([3, 4, 6, 8]), g = pick([2, 3, 4, 5, 6]), a = prop(b), c = prop(d), e = prop(g), w = rnd(1, 3);
      const I = M(w, a, b), x = F(c, d), y = F(e, g);
      if ([b, d, g].reduce(lcm) > 24 || !lt(x, I)) return null;
      const s = pick([
        (P, Q, R) => `A bottle has ${P} L of water. Amy drinks ${Q} L, then pours in ${R} L more. How much water is in the bottle now, in litres?`,
        (P, Q, R) => `Ben has ${P} m of ribbon. Ben uses ${Q} m, then buys ${R} m more. How many metres of ribbon does Ben have now?`,
        (P, Q, R) => `A jug has ${P} L of juice. Kim pours out ${Q} L, then adds ${R} L. How much juice is in the jug now, in litres?`,
      ]);
      return { text: s(fhtml(ft(I)), fhtml(ft(x)), fhtml(ft(y))), ans: ft(add(sub(I, x), y)), wrong: [[ft(sub(I, x)), 'onestep'], [ft(add(add(I, x), y)), 'signs']], d: { ex: `${ft(I)} − ${ft(x)} + ${ft(y)}`, I, x, y } };
    } },
  };

  // ---------- Pictures (the Pictorial stage) ----------
  // Place-value columns lined up on the decimal point. rows: [[sign, "7.3"], …]; the last row is the answer.
  function cols(rows) {
    const parts = rows.map(([, s]) => { const [i, f = ''] = String(s).split('.'); return [i, f]; }), last = rows.length - 1;
    const I = Math.max(...parts.map(p => p[0].length)), P = Math.max(...parts.map(p => p[1].length)), INT = ['O', 'T', 'H', 'Th', 'TTh'], DEC = ['t', 'h', 'th'];
    const head = `<tr class="ph"><th></th>${[...Array(I)].map((_, k) => `<th>${INT[I - 1 - k]}</th>`).join('')}${P ? `<th></th>${DEC.slice(0, P).map(h => `<th>${h}</th>`).join('')}` : ''}</tr>`;
    const body = rows.map(([sg], r) => {
      const [i, f] = parts[r], pad = r === last ? '' : '0';
      const dec = P ? `<td>${f.length ? '.' : r === last ? '' : '<span class="z">.</span>'}</td>${[...Array(P)].map((_, k) => (k < f.length ? `<td>${f[k]}</td>` : `<td class="z">${pad}</td>`)).join('')}` : '';
      return `<tr${r === last ? ' class="cr"' : ''}><td>${sg}</td>${i.padStart(I, ' ').split('').map(c => `<td>${c.trim()}</td>`).join('')}${dec}</tr>`;
    }).join('');
    return `<table class="cols" aria-label="Column method">${head}${body}</table>`;
  }
  // Area model: the top parts × the side parts. Every cell is one part of the product.
  function area(tl, ll, cells, label) {
    const ws = [190, 100], hs = ll.length === 2 ? [84, 54] : [96], x0 = 76, y0 = 40, xs = [x0, x0 + ws[0]], H = hs.reduce((a, b) => a + b, 0), cls = [['a1', 'a2'], ['a2', 'a3']];
    let s = `<svg viewBox="0 0 440 ${y0 + H + 6}" class="nl area" role="img" aria-label="${label}">` + sfrac(xs[0] + ws[0] / 2, 18, tl[0]) + sfrac(xs[1] + ws[1] / 2, 18, tl[1]);
    let y = y0;
    for (let r = 0; r < hs.length; r++) {
      s += sfrac(x0 - 30, y + hs[r] / 2, ll[r]);
      for (let c = 0; c < 2; c++) s += `<rect x="${xs[c]}" y="${y}" width="${ws[c]}" height="${hs[r]}" class="${cls[r][c]}"/>` + sfrac(xs[c] + ws[c] / 2, y + hs[r] / 2, cells[r][c]);
      y += hs[r];
    }
    return s + '</svg>';
  }
  // q bags of dv, and r left over.
  function bags(d) {
    const per = Math.min(34, 390 / (d.q + 1.8));
    let s = `<svg viewBox="0 0 440 76" class="nl bags" role="img" aria-label="${d.q} groups of ${d.dv}, ${d.r} left over">`;
    for (let i = 0; i < d.q; i++) s += `<rect x="${(8 + i * per).toFixed(1)}" y="8" width="${(per - 4).toFixed(1)}" height="34" rx="6" class="ba"/><text x="${(8 + i * per + (per - 4) / 2).toFixed(1)}" y="31" class="gv">${d.dv}</text>`;
    const x1 = 8 + d.q * per + 8;
    for (let j = 0; j < d.r; j++) s += `<circle cx="${(x1 + 6 + (j % 4) * 11).toFixed(1)}" cy="${16 + Math.floor(j / 4) * 12}" r="4.5" class="dd"/>`;
    return s + `<text x="8" y="68" class="bl">${d.q} groups of ${d.dv}</text><text x="${x1.toFixed(1)}" y="68" class="bl">${d.r} left</text></svg>`;
  }
  // 10 × 10 grid: 0.a × 0.b is a columns of b rows = ab hundredths.
  function grid100(a, b) {
    const c = 15, x0 = 145;
    let s = `<svg viewBox="0 0 440 ${10 * c + 6}" class="nl g100" role="img" aria-label="${a * b} squares out of 100 are shaded twice">`;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) s += `<rect x="${x0 + j * c}" y="${3 + i * c}" width="${c}" height="${c}" class="${j < a && i < b ? 'g2' : j < a || i < b ? 'g1' : 'g0'}"/>`;
    return s + '</svg>';
  }
  // A small stacked fraction (or a whole number) drawn in SVG, centred at (x, y).
  function sfrac(x, y, s) {
    const m = String(s).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
    if (!m) return `<text x="${x}" y="${y + 6}" class="sf">${s}</text>`;
    const fx = m[1] ? x + 7 : x, w = Math.max(m[2].length, m[3].length) * 6 + 4;
    return (m[1] ? `<text x="${x - 8}" y="${y + 6}" class="sf">${m[1]}</text>` : '') + `<text x="${fx}" y="${y - 3}" class="sf sm">${m[2]}</text><line x1="${fx - w}" y1="${y + 1}" x2="${fx + w}" y2="${y + 1}" class="fl"/><text x="${fx}" y="${y + 15}" class="sf sm">${m[3]}</text>`;
  }
  // Fraction bars. Each row: whole bars of the same length, cut into 'cut' pieces, with 'fill' pieces shaded.
  // 'take' pieces at the end of the shading are crossed out (taken away).
  function fbars(rows, note) {
    const x0 = 92, W = 330, H = 26, G = 14;
    let y = 6, s = '';
    for (const r of rows) {
      const units = r.units || Math.max(1, Math.ceil(r.fill / r.cut)), uw = (W - (units - 1) * 8) / units, pw = uw / r.cut;
      s += sfrac(46, y + H / 2, r.lab);
      for (let u = 0; u < units; u++) {
        const ux = x0 + u * (uw + 8);
        for (let k = 0; k < r.cut; k++) {
          const idx = u * r.cut + k, on = idx < r.fill, tk = on && idx >= r.fill - (r.take || 0), grp = r.group ? Math.floor(idx / r.group) % 2 : 0;
          s += `<rect x="${(ux + k * pw).toFixed(1)}" y="${y}" width="${pw.toFixed(1)}" height="${H}" class="${tk ? 'fb tk' : on ? (grp ? 'fb on2' : 'fb on') : 'fb'}"/>`;
        }
        s += `<rect x="${ux.toFixed(1)}" y="${y}" width="${uw.toFixed(1)}" height="${H}" class="fo"/>`;
      }
      y += H + G;
    }
    return `<svg viewBox="0 0 440 ${y - G + 8}" class="nl fbars" role="img" aria-label="Fraction bars">${s}</svg>` + (note ? `<p class="cap">${note}</p>` : '');
  }
  // Bar model: a whole amount cut into equal parts, some shaded.
  function partBar(total, parts, shade, lab, ask) {
    const x0 = 20, W = 400, pw = W / parts;
    let s = `<svg viewBox="0 0 440 92" class="nl pbar" role="img" aria-label="${total} split into ${parts} equal parts">`;
    s += `<text x="220" y="16" class="bl bc">${total}</text><path d="M20 26 V22 H420 V26" class="br"/>`;
    const inBar = pw > 8 * String(lab).length && !String(lab).includes('/');
    for (let k = 0; k < parts; k++) s += `<rect x="${(x0 + k * pw).toFixed(1)}" y="30" width="${pw.toFixed(1)}" height="30" class="${k < shade ? 'fb on' : 'fb'}"/>${inBar ? `<text x="${(x0 + (k + 0.5) * pw).toFixed(1)}" y="51" class="bl bc sm">${lab}</text>` : ''}`;
    const ax = x0 + (ask === 'left' ? shade * pw : 0), aw = (ask === 'left' ? parts - shade : shade) * pw;
    return s + `<path d="M${ax.toFixed(1)} 66 V70 H${(ax + aw).toFixed(1)} V66" class="br"/><text x="${(ax + aw / 2).toFixed(1)}" y="88" class="bl bc q">?</text></svg>` + (inBar ? '' : `<p class="cap">Each part is ${fhtml(lab)}.</p>`);
  }
  // Money bar: n items of price p, and what is left of M.
  function moneyBar(d) {
    const W = 400, sc = W / d.Mo, iw = +d.p * sc;
    let s = `<svg viewBox="0 0 440 92" class="nl pbar" role="img" aria-label="$${d.Mo}: ${d.n} items of $${d.p} and the change">`;
    s += `<text x="220" y="16" class="bl bc">$${d.Mo}</text><path d="M20 26 V22 H420 V26" class="br"/>`;
    for (let k = 0; k < d.n; k++) s += `<rect x="${(20 + k * iw).toFixed(1)}" y="30" width="${iw.toFixed(1)}" height="30" class="fb on"/>${iw > 44 ? `<text x="${(20 + (k + 0.5) * iw).toFixed(1)}" y="51" class="bl bc sm">$${d.p}</text>` : ''}`;
    const lx = 20 + d.n * iw;
    return s + `<rect x="${lx.toFixed(1)}" y="30" width="${(420 - lx).toFixed(1)}" height="30" class="fb"/><path d="M${lx.toFixed(1)} 66 V70 H420 V66" class="br"/><text x="${((lx + 420) / 2).toFixed(1)}" y="88" class="bl bc q">?</text></svg>`;
  }
  const box = (top, small) => `<span class="box"><span>${top}</span><small>${small}</small></span>`;
  const flow = (...xs) => `<p class="grp flow">${xs.map(x => (x.startsWith('<') ? x : `<span>${x}</span>`)).join('')}</p>`;
  const imp = f => fhtml(fi(f)), mix = f => fhtml(ft(f));
  // a/b × c/d with common factors cancelled first, as in the textbook.
  function cancelLine(X, Y) {
    const g1 = gcd(X.n, Y.d), g2 = gcd(Y.n, X.d), n1 = X.n / g1, d2 = Y.d / g1, n2 = Y.n / g2, d1 = X.d / g2;
    return g1 > 1 || g2 > 1 ? ` = ${frh(`${n1} × ${n2}`, `${d1} × ${d2}`)}` : ` = ${frh(`${X.n} × ${Y.n}`, `${X.d} × ${Y.d}`)}`;
  }

  // ---------- Feedback: why, then Concrete → Pictorial → Abstract ----------
  function explain(q, ci) {
    const o = q.opts[ci], tag = o.tag, d = q.d, k = q.kind, ans = q.opts[q.ans].v, A = fhtml(ans), Y = fhtml(o.v);
    const out = { why: '', concrete: '', pictorial: '', abstract: '', fix: 'Your turn: tap the right answer.' };
    const why = (t, def) => { out.why = tag && TAGS[tag] ? t[tag] || TAGS[tag].tip : def; };
    if (k === 'words') {
      const was = Object.keys(d.V).find(x => d.V[x] === o.v), [sym, word] = WORDS[d.op];
      why({ vocab: was ? `${o.v} is the ${was} of ${d.a} and ${d.b} (${d.a} ${WORDS[was][0]} ${d.b}). The ${word} means ${sym}.` : '' }, `The ${word} means ${sym}.`);
      out.concrete = { sum: `Put ${d.a} counters and ${d.b} counters together.`, difference: `Start with ${d.a} counters and take ${d.b} away.`, product: `Make ${d.b} rows of ${d.a} counters.`, quotient: `Share ${d.a} counters into ${d.b} equal groups.` }[d.op];
      out.pictorial = `<table class="vocab"><tr><td>sum</td><td>+</td><td>difference</td><td>−</td></tr><tr><td>product</td><td>×</td><td>quotient</td><td>÷</td></tr></table>`;
      out.abstract = `${d.a} ${sym} ${d.b} = ${ans}`;
    } else if (k === 'colsub') {
      why({ smallbig: `In some columns you took the top digit from the bottom digit. Regroup instead: change 1 from the next column into 10.`, noborrow: 'You regrouped, but the column you took from must become 1 smaller.' }, 'Regroup when the top digit is smaller.');
      out.concrete = `Use base-ten blocks for ${d.a}. When a column has too few, swap 1 block from the next column for 10 smaller blocks.`;
      out.pictorial = cols([['', d.a], ['−', d.b], ['', String(ans)]]);
      out.abstract = `${d.a} − ${d.b} = ${ans}. Check: ${ans} + ${d.b} = ${d.a}`;
    } else if (k === 'mult') {
      why({ placevalue: `The ${d.bt / 10} in ${d.b} means ${d.bt}. ${d.a} × ${d.bt} = ${d.a * d.bt}, not ${d.a * (d.bt / 10)}.`, partial: `${d.at} × ${d.bt} + ${d.ao} × ${d.bo} misses ${d.at} × ${d.bo} and ${d.ao} × ${d.bt}. There are 4 parts.` }, 'Multiply every part by every part.');
      out.concrete = `${d.a} × ${d.b} is ${d.b} rows of ${d.a}. Split the rectangle into tens and ones.`;
      out.pictorial = area([d.at, d.ao], [d.bt, d.bo], [[d.at * d.bt, d.ao * d.bt], [d.at * d.bo, d.ao * d.bo]], `Area model: ${d.a} times ${d.b}`);
      out.abstract = `${d.at * d.bt} + ${d.ao * d.bt} + ${d.at * d.bo} + ${d.ao * d.bo} = ${ans}`;
    } else if (k === 'quorem') {
      why({ overshoot: `${d.dv} × ${d.q + 1} = ${d.dv * (d.q + 1)}, which is more than ${d.n}. Use ${d.dv} × ${d.q} = ${d.dv * d.q}.`, remtoobig: `The remainder ${d.r + d.dv} is bigger than ${d.dv}, so one more group of ${d.dv} fits.` }, 'Find the biggest multiple that fits.');
      out.concrete = `Pack ${d.n} sweets into bags of ${d.dv}. How many full bags? How many sweets are left?`;
      out.pictorial = bags(d);
      out.abstract = `${d.dv} × ${d.q} = ${d.dv * d.q}, and ${d.n} − ${d.dv * d.q} = ${d.r}. So ${d.n} ÷ ${d.dv} = ${d.q} r ${d.r} (r means remainder).`;
    } else if (k === 'order' || k === 'brackets' || k === 'phrase') {
      why({
        multfirst: 'You did + or − before × or ÷. Do × and ÷ first, inside brackets too.',
        leftright: 'You worked from the right. When only × and ÷ (or only + and −) are left, go from left to right.',
        nobrackets: 'You did not work out the brackets first.',
        phrase: k === 'phrase' && q.text.startsWith('Multiply') ? 'The sum must be found first, so it goes in brackets.' : k === 'phrase' && q.text.startsWith('Subtract ' ) && q.text.includes('product') ? 'Find the product first, then subtract from it.' : 'Do the steps in the order the sentence gives.',
        vocab: 'Check each maths word: sum +, difference −, product ×, quotient ÷.',
      }, 'Follow the order: brackets, then × ÷, then + −.');
      const ts = lex(d.ex), fi0 = ts.findIndex(t => t.id === work(d.ex, ft).order[0]), La = ts[fi0 - 1].t, Rb = ts[fi0 + 1].t;
      out.concrete = k === 'phrase' ? `Write the sentence as maths: ${fhtml(d.ex)}` : d.ex.includes('(') ? 'Brackets are like a lunch box: open it and deal with what is inside before anything else.'
        : ts[fi0].o === '×' ? `Think of a shop: ${La} × ${Rb} is ${La} packs at $${Rb} each. Find what the packs cost before you add or take away.` : `${La} ÷ ${Rb}: share ${La} sweets equally among ${Rb} friends first. Then use one share.`;
      out.pictorial = orderFlags(d.ex) + '<p class="cap">Do the operations in the order of the numbers.</p>';
      out.abstract = stepsHTML(d.ex, ft);
    } else if (k === 'decadd' || k === 'decsub') {
      const add_ = k === 'decadd';
      why({ alignright: 'You lined up the last digits. Line up the decimal points.', nocarry: 'A column added to 10 or more. Carry 1 to the next column.', smallbig: 'In some columns you took the top digit from the bottom digit. Write 0 in the empty places, then regroup.', noborrow: 'You regrouped, but the column you took from must become 1 smaller.' }, 'Line up the decimal points.');
      out.concrete = add_ ? `Think of money: $${d.a} + $${d.b}. Add dollars to dollars and 10-cent coins to 10-cent coins.` : `Think of money: $${d.a} − $${d.b}. Change a dollar into ten 10-cent coins when you need to.`;
      out.pictorial = cols([['', d.a], [add_ ? '+' : '−', d.b], ['', ans]]) + '<p class="cap">Grey 0s fill the empty places.</p>';
      out.abstract = `${d.ex} = ${ans}`;
    } else if (k === 'decmul') {
      const pl = d.p + d.q;
      why({ dpline: `In ×, the answer has ${d.p} + ${d.q} = ${pl} decimal places, not ${Math.max(d.p, d.q)}.`, dpcount: `Count again: ${d.a} has ${d.p} decimal place${d.p > 1 ? 's' : ''}, ${d.b} has ${d.q}. ${d.p} + ${d.q} = ${pl}.` }, 'Count the decimal places in both numbers.');
      out.concrete = d.X < 10 && d.Y < 10 ? `${d.a} × ${d.b} means ${d.X} tenths of ${d.b}: a small part of a small part, so the answer is smaller than both.` : `Multiply as whole numbers first: ${d.X} × ${d.Y} = ${d.P}. Then put back the decimal places.`;
      out.pictorial = d.X < 10 && d.Y < 10 ? grid100(d.X, d.Y) + `<p class="cap">${d.X} tenths × ${d.Y} tenths = ${d.P} hundredths</p>` : flow(box(d.a, `${d.p} place${d.p > 1 ? 's' : ''}`), '×', box(d.b, `${d.q} place`), '→', box(ans, `${pl} places`));
      out.abstract = `${d.X} × ${d.Y} = ${d.P}; ${d.p} + ${d.q} = ${pl} decimal places, so ${d.ex} = ${ans}`;
    } else if (k === 'dec10') {
      const big = d.op === '×', dir = big ? 'left' : 'right';
      why({ addzero: `${o.v} is the same number as ${d.a}. × ${ten(d.k)} moves every digit ${d.k} places to the left.`, wrongway: big ? `× ${ten(d.k)} makes the number bigger, not smaller.` : `÷ ${ten(d.k)} makes the number smaller, not bigger.`, places: `${ten(d.k)} has ${d.k} zeros, so move ${d.k} places, not ${d.k - 1}.` }, `Move ${d.k} places.`);
      out.concrete = big ? `× 10: each 10-cent coin becomes a dollar coin. Every digit is worth 10 times more.` : `÷ 10: each dollar coin becomes a 10-cent coin. Every digit is worth 10 times less.`;
      out.pictorial = cols([['', d.a], ['=', ans]]) + `<p class="cap">Every digit moves ${d.k} place${d.k > 1 ? 's' : ''} to the ${dir}.</p>`;
      out.abstract = `${d.ex} = ${ans}`;
    } else if (k === 'decdiv') {
      const m = ten(d.q), X = dt(mul(D(d.a), F(m))), Yv = dt(mul(D(d.b), F(m)));
      why({ shiftboth: `Make the divisor whole: × ${m} for both numbers. ${d.a} × ${m} = ${X} and ${d.b} × ${m} = ${Yv}.` }, 'Move the point the same number of places in both numbers.');
      out.concrete = `How many ${d.b}s fit into ${d.a}? Count in smaller units (× ${m}): how many ${Yv}s fit into ${X}?`;
      out.pictorial = flow(box(`${d.a} ÷ ${d.b}`, `both × ${m}`), '→', box(`${X} ÷ ${Yv}`, 'same answer'));
      out.abstract = `${d.a} ÷ ${d.b} = ${X} ÷ ${Yv} = ${ans}`;
    } else if (k === 'money') {
      why({ onlyone: `${d.n} ${d.one}s cost ${d.n} × $${d.p} = $${d.cost}, not $${d.p}.`, askedwhat: `$${d.cost} is what the ${d.one}s cost. The question asks how much is left.` }, 'Find the total cost, then subtract.');
      out.concrete = `Pay for ${d.n} ${d.one}s one by one from $${d.Mo}. What is left?`;
      out.pictorial = moneyBar(d);
      out.abstract = `$${d.Mo} − ${d.n} × $${d.p} = $${d.Mo} − $${d.cost} = $${d.left}`;
    } else if (k === 'fconv') {
      if (d.dir === 'imp') {
        why({ mixedconv: `Multiply the whole number by the denominator: ${d.w} × ${d.dd}, not ${d.w} × ${d.n}.`, addwhole: `${d.w} wholes are ${d.w} × ${d.dd} = ${d.w * d.dd} pieces, not ${d.w}.` }, 'Whole number × denominator + numerator.');
        out.concrete = `Cut ${d.w} whole pizzas into ${d.dd} slices each, then add ${d.n} more slice${d.n > 1 ? 's' : ''}. Count the slices.`;
        out.pictorial = fbars([{ lab: `${d.w} ${d.n}/${d.dd}`, cut: d.dd, fill: d.w * d.dd + d.n, units: d.w + 1 }], `${d.w * d.dd + d.n} pieces, each ${fhtml(`1/${d.dd}`)}`);
        out.abstract = `${fhtml(`${d.w} ${d.n}/${d.dd}`)} = ${frh(`${d.w} × ${d.dd} + ${d.n}`, d.dd)} = ${A}`;
      } else {
        why({ swapqr: `${d.N} ÷ ${d.dd} = ${d.q} r ${d.r}: the quotient ${d.q} is the whole number and the remainder ${d.r} is the numerator.`, digits: `Do not split the digits of ${d.N}. Divide ${d.N} by ${d.dd}.` }, 'Divide the numerator by the denominator.');
        out.concrete = `${d.N} slices, ${d.dd} slices make 1 whole pizza. How many whole pizzas, and how many slices left?`;
        out.pictorial = fbars([{ lab: `${d.N}/${d.dd}`, cut: d.dd, fill: d.N, units: d.q + 1 }], `${d.q} whole bars and ${d.r} more piece${d.r > 1 ? 's' : ''}`);
        out.abstract = `${d.N} ÷ ${d.dd} = ${d.q} r ${d.r}, so ${fhtml(`${d.N}/${d.dd}`)} = ${A}`;
      }
    } else if (k === 'fcompare') {
      why({ bignums: `${Y} has ${d.big ? 'bigger' : 'smaller'} numbers, but that does not make it ${d.big ? 'bigger' : 'smaller'}. Its pieces are ${d.big ? 'smaller' : 'bigger'}.`, compare: 'Change all three to the same denominator, then compare the numerators.' }, 'Use the same denominator.');
      out.concrete = 'Bars of the same length: the more of the bar that is shaded, the bigger the fraction.';
      out.pictorial = fbars(d.fr.map(f => ({ lab: fi(f), cut: f.d, fill: f.n })));
      out.abstract = d.fr.map(f => `${imp(f)} = ${fhtml(`${(f.n * d.L) / f.d}/${d.L}`)}`).join(', ') + `, so the ${d.big ? 'largest' : 'smallest'} is ${A}.`;
    } else if (k === 'fadd') {
      const A1 = (d.a * d.L) / d.b, C1 = (d.c * d.L) / d.d;
      why({ addtops: 'You added the denominators. The pieces must be the same size first: change both to the same denominator.', denomonly: `You changed the denominators to ${d.L} but not the numerators. Multiply the numerator by the same number.` }, 'Same denominator first.');
      out.concrete = `You can only add pieces of the same size. Cut both into ${d.L} equal pieces per whole.`;
      const un = Math.ceil((A1 + C1) / d.L);
      out.pictorial = fbars([{ lab: `${d.a}/${d.b}`, cut: d.L, fill: A1, units: un }, { lab: `${d.c}/${d.d}`, cut: d.L, fill: C1, units: un }, { lab: `${A1 + C1}/${d.L}`, cut: d.L, fill: A1 + C1, units: un }], d.w1 ? 'Fraction parts only; add the whole numbers too.' : '');
      const L1 = d.w1 ? `${d.w1} ${A1}/${d.L} + ${d.w2} ${C1}/${d.L}` : `${A1}/${d.L} + ${C1}/${d.L}`, L2 = d.w1 ? `${d.w1 + d.w2} ${A1 + C1}/${d.L}` : `${A1 + C1}/${d.L}`;
      out.abstract = `${fhtml(d.ex)} = ${fhtml(L1)} = ${fhtml(L2)}${L2 === ans ? '' : ` = ${A}`}`;
    } else if (k === 'fsub') {
      if (d.form === 'whole') {
        why({ wholeonly: `${d.W} − ${d.w} = ${d.W - d.w}, but you still need to take away ${fhtml(`${d.c}/${d.d}`)}.`, noborrow: `You changed 1 whole into ${fhtml(`${d.d}/${d.d}`)}, so only ${d.W - 1} wholes are left, not ${d.W}.` }, 'Change 1 whole into pieces.');
        out.concrete = `You have ${d.W} whole cakes. Cut one cake into ${d.d} slices, then take away ${d.w} cake${d.w > 1 ? 's' : ''} and ${d.c} slice${d.c > 1 ? 's' : ''}.`;
        out.pictorial = fbars([{ lab: '1', cut: d.d, fill: d.d, take: d.c }], `${fhtml(`${d.d}/${d.d}`)} − ${fhtml(`${d.c}/${d.d}`)} = ${fhtml(`${d.d - d.c}/${d.d}`)}`);
        out.abstract = `${fhtml(d.ex)} = ${fhtml(`${d.W - 1} ${d.d}/${d.d}`)} − ${fhtml(`${d.w} ${d.c}/${d.d}`)} = ${A}`;
      } else {
        const { A: A1, C: C1, L } = d;
        why({ regroup: `You took ${fhtml(`${d.a}/${d.b}`)} from ${fhtml(`${d.c}/${d.d}`)}. The first fraction is smaller, so change 1 whole into ${fhtml(`${L}/${L}`)} first.`, borrowten: `1 whole is ${fhtml(`${L}/${L}`)}, not 10 pieces.` }, 'Regroup 1 whole first.');
        out.concrete = `${fhtml(`${A1}/${L}`)} is too small to take ${fhtml(`${C1}/${L}`)} away. Break 1 whole into ${L} pieces first.`;
        out.pictorial = fbars([{ lab: `1 ${A1}/${L}`, cut: L, fill: L + A1, units: 2, take: C1 }], `${L + A1} pieces − ${C1} pieces = ${L + A1 - C1} pieces`);
        out.abstract = `${fhtml(d.ex)} = ${fhtml(`${d.w1} ${A1}/${L}`)} − ${fhtml(`${d.w2} ${C1}/${L}`)} = ${fhtml(`${d.w1 - 1} ${L + A1}/${L}`)} − ${fhtml(`${d.w2} ${C1}/${L}`)} = ${A}`;
      }
    } else if (k === 'fmul') {
      if (d.form === 'whole') {
        why({ wholebottom: `× ${d.W} makes the amount bigger. Multiply the numerator: ${d.a} × ${d.W}.`, expand: `${Y} = ${fhtml(`${d.a}/${d.b}`)}: multiplying the top and bottom does not change the size.` }, 'Multiply the numerator by the whole number.');
        out.concrete = `${fhtml(`${d.a}/${d.b}`)} × ${d.W} is ${fhtml(`${d.a}/${d.b}`)} of ${d.W}: cut ${d.W} into ${d.b} equal parts and take ${d.a}.`;
        out.pictorial = partBar(d.W, d.b, d.a, ft(F(d.W, d.b)), 'part');
        out.abstract = `${fhtml(d.ex)} = ${frh(`${d.a} × ${d.W}`, d.b)} = ${imp(F(d.a * d.W, d.b))}${fi(F(d.a * d.W, d.b)) === ans ? '' : ` = ${A}`}`;
      } else {
        why({ mixedmul: 'Change mixed fractions into improper fractions first. You cannot multiply the whole numbers and the fractions separately.', flipwrong: 'You used the reciprocal. Only flip when you divide.' }, 'Improper fractions first.');
        const w1 = Math.floor(d.X.n / d.X.d), w2 = Math.floor(d.Y.n / d.Y.d), fx = sub(d.X, F(w1)), fy = sub(d.Y, F(w2)), cell = (p, r) => ft(mul(p, r));
        out.concrete = `A mixed fraction is a whole number and a fraction. Every part of the first number multiplies every part of the second.`;
        out.pictorial = (w1 ? area([w2, ft(fy)], [w1, ft(fx)], [[cell(F(w1), F(w2)), cell(F(w1), fy)], [cell(fx, F(w2)), cell(fx, fy)]], 'Area model with 4 parts') : area([w2, ft(fy)], [ft(fx)], [[cell(fx, F(w2)), cell(fx, fy)]], 'Area model with 2 parts'))
          + `<p class="cap">${w1 ? '4 parts' : '2 parts'}. Improper fractions keep every part.</p>`;
        out.abstract = `${imp(d.X)} × ${imp(d.Y)}${cancelLine(d.X, d.Y)} = ${A}`;
      }
    } else if (k === 'fdiv') {
      const R = F(d.Y.d, d.Y.n);
      why({ noflip: `You multiplied without flipping. ÷ ${imp(d.Y)} = × ${imp(R)}.`, flipfirst: `Flip the second fraction (the one you divide by), not the first.`, mixedmul: 'Change mixed fractions into improper fractions first. You cannot divide the whole numbers and the fractions separately.' }, 'Multiply by the reciprocal.');
      if (d.form === 'whole') {
        out.concrete = `How many pieces of size ${fhtml(`${d.a}/${d.b}`)} fit into ${d.W}?`;
        const all = d.W * d.b, gN = Math.floor(all / d.a), rest = all % d.a, gp = fhtml(`${d.a}/${d.b}`);
        out.pictorial = all <= 48 ? fbars([{ lab: String(d.W), cut: d.b, fill: all, units: d.W, group: d.a }], `${all} pieces make ${gN} group${gN === 1 ? '' : 's'} of ${gp}${rest ? `, and ${rest} of the ${d.a} pieces of one more group` : ''}.`) : flow(box(`${d.W}`, `${d.W * d.b} pieces`), '÷', box(fhtml(`${d.a}/${d.b}`), `${d.a} pieces`));
      } else {
        out.concrete = `÷ ${imp(d.Y)} asks how many ${imp(d.Y)}s fit. It is the same as × ${imp(R)}.`;
        out.pictorial = flow(box(imp(d.X), ''), '÷', box(imp(d.Y), ''), '=', box(imp(d.X), 'same'), '×', box(imp(R), 'flipped'));
      }
      out.abstract = `${d.form === 'mixed' ? `${fhtml(d.ex)} = ${imp(d.X)} ÷ ${imp(d.Y)} = ` : `${fhtml(d.ex)} = `}${imp(d.X)} × ${imp(R)}${cancelLine(d.X, R)} = ${A}`;
    } else if (k === 'fword') {
      const f = fhtml(`${d.n}/${d.dd}`), u = d.u;
      why({ onepart: d.left ? `${u}${d.Q} − ${u}${d.one} takes away only one part. ${f} is ${d.n} parts.` : `${u}${d.Q} ÷ ${d.dd} = ${u}${d.one} is one part. You need ${d.n} parts.`, flipfrac: `Divide by the denominator ${d.dd} and multiply by the numerator ${d.n}, not the other way round.`, askedwhat: `${u}${d.part} is the part in ${f}. The question asks how much is left.` }, 'Divide by the denominator, multiply by the numerator.');
      out.concrete = `Share ${u}${d.Q} into ${d.dd} equal parts. Each part is ${u}${d.one}.`;
      out.pictorial = partBar(`${u}${d.Q}`, d.dd, d.n, `${u}${d.one}`, d.left ? 'left' : 'part');
      out.abstract = d.left ? `${u}${d.Q} − ${u}${d.Q} ÷ ${d.dd} × ${d.n} = ${u}${d.Q} − ${u}${d.part} = ${ans}` : `${u}${d.Q} ÷ ${d.dd} × ${d.n} = ${u}${d.one} × ${d.n} = ${ans}`;
    } else if (k === 'mixword') {
      why({ onestep: `${Y} is after the first step only. Then ${fhtml(ft(d.y))} is added.`, signs: `Some of it went out, so subtract ${fhtml(ft(d.x))}. Then add ${fhtml(ft(d.y))}.` }, 'Out is −, in is +.');
      out.concrete = 'Act it out: start with the amount, take some out, then put some in.';
      out.pictorial = flow(box(mix(d.I), 'start'), '−', box(mix(d.x), 'out'), '+', box(mix(d.y), 'in'), '=', box('?', 'now'));
      out.abstract = oneLine(d.ex, ft);
    }
    return out;
  }

  // Strategy tips: point at the method, never at the answer.
  function hint(q) {
    const k = q.kind, d = q.d;
    if (k === 'words') return 'Sum +, difference −, product ×, quotient ÷.';
    if (k === 'colsub' || k === 'decsub') return 'Line up the columns. If the top digit is smaller, regroup from the next column.';
    if (k === 'mult') return 'Split into tens and ones: 4 small products, then add them.';
    if (k === 'quorem') return `Which multiple of ${d.dv} is just below ${d.n}?`;
    if (k === 'order' || k === 'brackets' || k === 'phrase') return 'Brackets first. Then × ÷ from left to right. Then + − from left to right.';
    if (k === 'decadd') return 'Line up the decimal points. Fill empty places with 0.';
    if (k === 'decmul') return 'Multiply as whole numbers. Then count the decimal places in both numbers.';
    if (k === 'dec10') return 'Count the zeros. × moves the digits left, ÷ moves them right.';
    if (k === 'decdiv') return 'Make the divisor a whole number. Move the point in both numbers.';
    if (k === 'money') return 'Total cost = number × price. Then subtract.';
    if (k === 'fconv') return d.dir === 'imp' ? 'Whole number × denominator + numerator.' : 'Divide the numerator by the denominator. The remainder is the new numerator.';
    if (k === 'fcompare') return 'Change them to the same denominator (use the L.C.M.).';
    if (k === 'fadd' || k === 'fsub') return 'Make the denominators the same first. Regroup 1 whole if you need to.';
    if (k === 'fmul') return 'Change mixed fractions to improper. Top × top, bottom × bottom. Cancel first.';
    if (k === 'fdiv') return 'Flip the second fraction, then multiply.';
    if (k === 'fword') return 'Divide by the denominator, then multiply by the numerator.';
    if (k === 'mixword') return 'Going out: −. Coming in: +.';
    return 'Take it one step at a time.';
  }

  // Level cards: the rule first, with a worked example.
  const CARDS = [
    { rule: 'Sum <b>+</b> · difference <b>−</b> · product <b>×</b> · quotient <b>÷</b>. In columns, if the top digit is smaller, <b>regroup</b> first.', pic: cols([['', '503'], ['−', '278'], ['', '225']]), ex: '62 ÷ 7 = 8 r 6, because 7 × 8 = 56 and 62 − 56 = 6', t: 4.6 },
    { rule: '<b>Brackets</b> first. Then <b>× ÷</b>, then <b>+ −</b>, each from left to right.', pic: orderFlags('50 − (8 + 12) ÷ 4'), ex: '50 − (8 + 12) ÷ 4 = 50 − 20 ÷ 4 = 50 − 5 = 45', t: 4.6 },
    { rule: '+ −: line up the <b>decimal points</b>. ×: count the decimal places in <b>both</b> numbers. ÷: make the divisor a <b>whole number</b>.', pic: cols([['', '7.3'], ['−', '5.43'], ['', '1.87']]), ex: '2.4 × 1.5 = 3.6 (1 + 1 = 2 places) · 5.44 ÷ 1.6 = 54.4 ÷ 16 = 3.4', t: 5.2 },
    { rule: 'Make the denominators the <b>same</b> (use the L.C.M.). Then add or subtract the numerators.', pic: fbars([{ lab: '2/3', cut: 12, fill: 8, units: 1 }, { lab: '3/4', cut: 12, fill: 9, units: 1 }]), ex: fhtml('2/3 + 3/4 = 8/12 + 9/12 = 17/12 = 1 5/12'), t: 5.2 },
    { rule: '×: top × top, bottom × bottom. ÷: × the <b>reciprocal</b> (flip the second fraction). Change mixed fractions to <b>improper</b> first.', ex: `${fhtml('5/8 ÷ 3/4 = 5/8 × 4/3 = 5/6')}<br>${fhtml('2/5')} of 40 = 40 ÷ 5 × 2 = 16`, t: 5.2 },
  ];

  const LADDER = [['words', 'colsub', 'colsub', 'mult', 'quorem'], ['order', 'order', 'brackets', 'brackets', 'phrase'], ['decadd', 'decsub', 'decmul', 'dec10', 'decdiv'], ['fconv', 'fcompare', 'fadd', 'fsub', 'fsub']];
  function race() {
    const kinds = [];
    for (let l = 0; l < 4; l++) {
      let three = shuffle([...LADDER[l]]).slice(0, 3);
      for (let t = 0; t < 20 && new Set(three).size < 3; t++) three = shuffle([...LADDER[l]]).slice(0, 3);
      kinds.push(...three);
    }
    const calc = pick(['fmul', 'fdiv']), word = pick(['fword', 'money', 'mixword']), third = pick(['fmul', 'fdiv', 'fword', 'money', 'mixword'].filter(x => x !== calc && x !== word));
    kinds.push(...shuffle([calc, word, third]));
    return kinds.map(k => build(k));
  }
  const { build, practice, summary } = kit(KINDS, TAGS, SKILLS);

  globalThis.RallyPri = { hint, KINDS, TAGS, SKILLS, LEVELS, CARDS, build, race, practice, summary, explain, numberLine: K.numberLine, fhtml, topic: 'pri', NAME: '+ − × ÷', F, ft, dt, val, evalF };
})();
