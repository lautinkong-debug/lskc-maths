/* Number Line Rally: H.C.F. and L.C.M. topic (Book 1A Chapter 1, section 1.1, plus the divisibility tests).
   Pure functions, no DOM. Question types follow the textbook; the wording and numbers are our own. */
(() => {
  const K = globalThis.RallyEngine, { rnd, pick, shuffle, kit, numberLine } = K;
  const SUPC = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const usup = n => String(n).split('').map(d => SUPC[d]).join('');
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b;
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const fac = n => { const m = {}; for (let d = 2; n > 1; d++) while (n % d === 0) { m[d] = (m[d] || 0) + 1; n /= d; } return m; };
  const val = m => Object.keys(m).reduce((p, b) => p * b ** m[b], 1);
  const primesOf = m => Object.keys(m).map(Number).filter(p => m[p] > 0).sort((a, b) => a - b);
  // Index form: plain text for buttons (2²×3×7), or HTML for questions and cards (2<sup>2</sup> × 3 × 7).
  const idx = (m, html) => primesOf(m).map(p => p + (m[p] > 1 ? (html ? `<sup>${m[p]}</sup>` : usup(m[p])) : '')).join(html ? '\u00a0×\u00a0' : '×');
  const expand = m => primesOf(m).flatMap(p => Array(m[p]).fill(p));
  const times = a => a.join(' × ');
  const minMap = (a, b) => { const m = {}; for (const p in a) if (b[p]) m[p] = Math.min(a[p], b[p]); return m; };
  const maxMap = (a, b) => { const m = { ...a }; for (const p in b) m[p] = Math.max(m[p] || 0, b[p]); return m; };
  const lpf = n => Math.max(...primesOf(fac(n))), spf = n => Math.min(...primesOf(fac(n)));
  const coprimePair = (lo, hi) => { for (;;) { const m = rnd(lo, hi), k = rnd(lo, hi); if (m !== k && gcd(m, k) === 1) return m < k ? [m, k] : [k, m]; } };
  const s_ = n => (n === 1 ? '' : 's');

  const SKILLS = ['Powers and primes', 'Prime factors', 'H.C.F.', 'L.C.M.', 'Word problems'];
  const LEVELS = ['Powers and primes', 'Prime factors', 'H.C.F.', 'L.C.M.', 'Word problems'];

  // Each wrong answer carries the mistake that makes it.
  const TAGS = {
    timesindex: { name: 'Power as times', tip: '3⁴ means 3 × 3 × 3 × 3, not 3 × 4.', kinds: ['pow', 'fromidx'] },
    swapbase: { name: 'Swapping base and index', tip: 'In 3⁴, 3 is the base (the number multiplied) and 4 is the index (how many times).', kinds: ['pow', 'fromidx'] },
    one: { name: '1 is not prime', tip: 'A prime number has exactly two factors. 1 has only one factor.', kinds: ['prime'] },
    oddcomp: { name: 'Odd is not the same as prime', tip: 'Many odd numbers are not prime: 51 = 3 × 17. Try dividing by 3, 7 and 11.', kinds: ['prime'] },
    lastdigit: { name: 'Looking at the last digit only', tip: 'For 3 and 9, add the digits. For 4, look at the last two digits.', kinds: ['divis'] },
    by3: { name: '3 is not 9', tip: 'For 9, the digit sum must be a multiple of 9, not just of 3.', kinds: ['divis'] },
    both6: { name: 'Divisible by 6', tip: 'Divisible by 6 needs both: even, and a digit sum that is a multiple of 3.', kinds: ['divis'] },
    missrep: { name: 'Missing a repeated prime', tip: 'A prime can appear more than once. Keep dividing until only primes are left.', kinds: ['pf'] },
    notprime: { name: 'Not a prime factor', tip: 'Every factor in the answer must be prime: 4 = 2 × 2 and 49 = 7 × 7 are not prime.', kinds: ['pf', 'lpf'] },
    smallest: { name: 'Largest or smallest?', tip: 'Read the question again: it asks for the largest prime factor.', kinds: ['lpf'] },
    nothighest: { name: 'Not the highest', tip: 'That is a common factor, but not the highest. Keep dividing by common primes.', kinds: ['hcf2', 'hcf3', 'hcfword'] },
    hcflcm: { name: 'Mixing up H.C.F. and L.C.M.', tip: 'The H.C.F. divides both numbers, so it is never bigger than the smaller one. The L.C.M. is a multiple of both, so it is never smaller than the bigger one.', kinds: ['hcf2', 'lcm2'] },
    hcfmax: { name: 'H.C.F.: the smaller index', tip: 'For the H.C.F., take the smaller index of each common prime.', kinds: ['hcfidx'] },
    notcommon: { name: 'Only common primes', tip: 'For the H.C.F., use only the primes that are in every number.', kinds: ['hcfidx'] },
    lcmmin: { name: 'L.C.M.: the larger index', tip: 'For the L.C.M., take the larger index of each prime.', kinds: ['lcmidx'] },
    allprimes: { name: 'L.C.M. uses every prime', tip: 'For the L.C.M., use every prime from any of the numbers.', kinds: ['lcmidx'] },
    allthree: { name: 'All three numbers', tip: 'With three numbers, the answer must work for all three, not just two.', kinds: ['hcf3', 'lcm3'] },
    product: { name: 'Just multiplying', tip: 'Multiplying the numbers gives a common multiple, but often not the least one.', kinds: ['lcm2', 'lcm3', 'hl', 'lcmword', 'remword'] },
    forgeth: { name: 'Leaving out the H.C.F.', tip: 'L.C.M. = H.C.F. × what is left of each number.', kinds: ['hl'] },
    whichone: { name: 'H.C.F. or L.C.M.?', tip: 'Cutting or sharing into equal groups: H.C.F. Waiting until things happen together again: L.C.M.', kinds: ['hcfword', 'lcmword'] },
    askedwhat: { name: 'Answering a different question', tip: 'Read the last sentence again. What does it ask for?', kinds: ['hcfword'] },
    remainder: { name: 'Forgetting the remainder', tip: 'The number is a common multiple plus the remainder.', kinds: ['remword'] },
  };

  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const OC = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 95];
  const COMP = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30];
  const find = (pred, lo = 100, hi = 999) => { for (let t = 0; t < 400; t++) { const n = rnd(lo, hi); if (pred(n)) return n; } return null; };
  // "6, 8 and 9": a list in plain English
  const list = w => a => (a.length < 3 ? a.join(` ${w} `) : a.slice(0, -1).join(', ') + ` ${w} ` + a[a.length - 1]), and = list('and'), or = list('or');
  const dsum = n => String(n).split('').reduce((s, d) => s + +d, 0);
  // A random factor map on the primes 2, 3, 5, 7.
  const randMap = (ps, lo, hi) => { const m = {}; for (const p of ps) m[p] = rnd(lo, hi); return m; };
  const clock = t => { const h = Math.floor(t / 60) % 24, mm = t % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };

  const KINDS = {
    pow: { lvl: 1, skill: 0, make() {
      const b = rnd(2, 6), n = rnd(2, b <= 3 ? 5 : b === 4 ? 4 : 3), sw = n ** b;
      if (b === n || sw > 999) return null;
      return { text: `What is the value of ${b}<sup>${n}</sup>?`, ans: b ** n, wrong: [[b * n, 'timesindex'], [sw, 'swapbase']], d: { b, n } };
    } },
    prime: { lvl: 1, skill: 0, make() {
      const p = Math.random() < 0.15 ? 2 : pick(PR.slice(4)), w1 = Math.random() < 0.3 ? [1, 'one'] : [pick(OC), 'oddcomp'], w2 = [pick(OC), 'oddcomp'];
      const nums = shuffle([p, w1[0], w2[0]]);
      return { text: `Which of these is a prime number: ${nums.join(', ')}?`, ans: p, wrong: [w1, w2], d: { p, nums } };
    } },
    divis: { lvl: 1, skill: 0, make() {
      const d = pick([3, 9, 4, 6]);
      let ans, w;
      if (d === 9) { ans = find(n => n % 9 === 0); w = [[find(n => n % 10 === 9 && n % 3), 'lastdigit'], [find(n => n % 3 === 0 && n % 9), 'by3']]; }
      else if (d === 3) { ans = find(n => n % 3 === 0 && n % 10 !== 3); w = [[find(n => n % 10 === 3 && n % 3), 'lastdigit'], [find(n => [6, 9].includes(n % 10) && n % 3), 'lastdigit']]; }
      else if (d === 4) { ans = find(n => n % 4 === 0); w = [[find(n => n % 10 === 4 && n % 4), 'lastdigit'], [find(n => n % 2 === 0 && n % 4 && n % 10 !== 4), 'lastdigit']]; }
      else { ans = find(n => n % 6 === 0); w = [[find(n => n % 3 === 0 && n % 2), 'both6'], [find(n => n % 2 === 0 && n % 3), 'both6']]; }
      if (!ans || w.some(x => !x[0])) return null;
      const nums = shuffle([ans, w[0][0], w[1][0]]);
      return { text: `Which number is divisible by ${d}: ${nums.join(', ')}?`, ans, wrong: w, d: { dv: d, nums } };
    } },
    fromidx: { lvl: 2, skill: 1, make() {
      const b = pick([2, 3]), e = b === 2 ? rnd(3, 4) : rnd(2, 3), others = shuffle([3, 5, 7].filter(p => p !== b)).slice(0, rnd(1, 2));
      const m = { [b]: e }; others.forEach(p => { m[p] = 1; });
      const rest = val(m) / b ** e, ans = val(m);
      if (ans > 600) return null;
      return { text: `What number is ${idx(m, true)}?`, ans, wrong: [[b * e * rest, 'timesindex'], [e ** b * rest, 'swapbase']], d: { m, b, e, rest } };
    } },
    pf: { lvl: 2, skill: 1, long: 1, make() {
      const ps = shuffle([2, 3, 5, 7]).slice(0, rnd(2, 3)), m = randMap(ps, 1, 3), n = val(m), rep = primesOf(m).filter(p => m[p] >= 2);
      if (!rep.length || n < 20 || n > 400) return null;
      const q = pick(rep), flat = {}; ps.forEach(p => { flat[p] = 1; });
      const parts = primesOf(m).flatMap(p => (p === q ? [q * q, ...(m[p] > 2 ? [p] : [])] : [m[p] > 1 ? p + usup(m[p]) : String(p)]));
      return { text: `Write ${n} as a product of prime factors.`, ans: idx(m), wrong: [[idx(flat), 'missrep'], [parts.join('×'), 'notprime']], d: { n, m, q } };
    } },
    lpf: { lvl: 2, skill: 1, make() {
      const P = pick([5, 7, 11, 13, 17, 19, 23]), s = pick([4, 6, 8, 9, 10, 12, 14, 15, 18].filter(x => lpf(x) < P)), n = P * s;
      if (n > 300) return null;
      return { text: `What is the largest prime factor of ${n}?`, ans: P, wrong: [[n / spf(n), 'notprime'], [spf(n), 'smallest']], d: { n, P } };
    } },
    hcf2: { lvl: 3, skill: 2, long: 1, make() {
      const h = pick(COMP), [m, k] = coprimePair(2, 7), a = h * m, b = h * k;
      if (b > 210) return null;
      return { text: `Find the H.C.F. of ${a} and ${b}.`, ans: h, wrong: [[h / spf(h), 'nothighest'], [h * m * k, 'hcflcm']], d: { a, b, h } };
    } },
    hcfidx: { lvl: 3, skill: 2, long: 1, make() {
      const com = shuffle([2, 3, 5]).slice(0, 2), ex = pick([2, 3, 5, 7].filter(p => !com.includes(p)));
      const A = randMap(com, 1, 4), B = randMap(com, 1, 4);
      A[ex] = rnd(1, 2);
      if (com.every(p => A[p] === B[p])) return null;
      const H = minMap(A, B), mx = {}, nc = { ...H };
      com.forEach(p => { mx[p] = Math.max(A[p], B[p]); });
      nc[ex] = A[ex];
      const [X, Y] = Math.random() < 0.5 ? [A, B] : [B, A];
      return { text: `Find the H.C.F. of ${idx(X, true)} and ${idx(Y, true)}.`, ans: idx(H), wrong: [[idx(mx), 'hcfmax'], [idx(nc), 'notcommon']], d: { A: X, B: Y, H } };
    } },
    hcf3: { lvl: 3, skill: 2, long: 1, make() {
      const h = pick([4, 6, 8, 9, 12, 15, 18]), x = rnd(2, 8), y = rnd(2, 8), z = rnd(2, 8);
      const g2 = gcd(x, y), nums = [h * x, h * y, h * z];
      if (new Set([x, y, z]).size < 3 || gcd(g2, z) !== 1 || g2 === 1 || Math.max(...nums) > 200) return null;
      return { text: `Find the H.C.F. of ${nums.join(', ')}.`, ans: h, wrong: [[h * g2, 'allthree'], [h / spf(h), 'nothighest']], d: { nums, h } };
    } },
    lcm2: { lvl: 4, skill: 3, long: 1, make() {
      const h = rnd(2, 12), [m, k] = coprimePair(2, 7), a = h * m, b = h * k, L = h * m * k;
      if (b > 120 || L > 400) return null;
      return { text: `Find the L.C.M. of ${a} and ${b}.`, ans: L, wrong: [[a * b, 'product'], [h, 'hcflcm']], d: { a, b, h, L } };
    } },
    lcmidx: { lvl: 4, skill: 3, long: 1, make() {
      const com = shuffle([2, 3, 5]).slice(0, 2), ex = pick([2, 3, 5, 7].filter(p => !com.includes(p)));
      const A = randMap(com, 1, 4), B = randMap(com, 1, 3);
      B[ex] = rnd(1, 2);
      if (com.every(p => A[p] === B[p])) return null;
      const L = maxMap(A, B), mn = {}, cm = {};
      for (const p of primesOf(L)) mn[p] = Math.min(A[p] || 9, B[p] || 9);
      com.forEach(p => { cm[p] = Math.max(A[p], B[p]); });
      const [X, Y] = Math.random() < 0.5 ? [A, B] : [B, A];
      return { text: `Find the L.C.M. of ${idx(X, true)} and ${idx(Y, true)}.`, ans: idx(L), wrong: [[idx(mn), 'lcmmin'], [idx(cm), 'allprimes']], d: { A: X, B: Y, L } };
    } },
    lcm3: { lvl: 4, skill: 3, long: 1, make() {
      const nums = shuffle([3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 18, 20]).slice(0, 3).sort((a, b) => a - b), [a, b, c] = nums;
      const L = lcm(lcm(a, b), c), P = a * b * c, L2 = lcm(a, b);
      if (L > 360 || P === L || L2 === L || P > 9999) return null;
      return { text: `Find the L.C.M. of ${nums.join(', ')}.`, ans: L, wrong: [[P, 'product'], [L2, 'allthree']], d: { nums, L } };
    } },
    hl: { lvl: 4, skill: 3, long: 1, make() {
      const h = rnd(2, 12), [m, k] = coprimePair(2, 9), a = h * m, b = h * k;
      if (b > 150 || a * b > 9999) return null;
      return { text: `The H.C.F. of ${a} and ${b} is ${h}. What is their L.C.M.?`, ans: h * m * k, wrong: [[a * b, 'product'], [m * k, 'forgeth']], d: { a, b, h, m, k } };
    } },
    hcfword: { lvl: 5, skill: 4, long: 1, make() {
      const v = pick(['ribbon', 'basket', 'packets']), h = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]), [m, k] = coprimePair(2, 7), a = h * m, b = h * k, small = h / spf(h);
      if (b > 200) return null;
      if (v === 'ribbon') return { text: `A red ribbon is ${a} cm long and a blue ribbon is ${b} cm long. Both are cut into pieces of the same length, with nothing left over. What is the longest possible length of each piece, in cm?`, ans: h, wrong: [[h * m * k, 'whichone'], [small, 'nothighest']], d: { v, a, b, h } };
      if (v === 'basket') return { text: `A shop has ${a} oranges and ${b} pears. It packs all of them into baskets, with the same numbers of oranges and pears in every basket. At most how many baskets can it pack?`, ans: h, wrong: [[h * m * k, 'whichone'], [small, 'nothighest']], d: { v, a, b, h } };
      return { text: `Tom has ${a} blue pens and ${b} red pens. He packs each colour in its own packets, with the same number of pens in every packet, as many as possible. How many packets are there?`, ans: m + k, wrong: [[h, 'askedwhat'], [(a + b) / small, 'nothighest']], d: { v, a, b, h, m, k } };
    } },
    lcmword: { lvl: 5, skill: 4, long: 1, make() {
      if (Math.random() < 0.5) {
        const h = rnd(2, 6), [m, k] = coprimePair(2, 6), a = h * m, b = h * k, L = h * m * k;
        if (L > 180) return null;
        return { text: `Light A flashes every ${a} seconds and light B flashes every ${b} seconds. They have just flashed together. After how many seconds will they next flash together?`, ans: L, wrong: [[h, 'whichone'], [a * b, 'product']], d: { v: 'lights', a, b, h, L } };
      }
      const [a, b] = shuffle([10, 12, 15, 20, 25, 30, 40, 45]).slice(0, 2).sort((x, y) => x - y), h = gcd(a, b), L = lcm(a, b), st = pick([7, 8, 9]) * 60;
      if (h === 1 || h === a || L > 240 || a * b + st > 1439) return null;
      return { text: `Bus A comes every ${a} minutes and bus B every ${b} minutes. Both buses came at ${clock(st)} When will they next come together?`, ans: clock(st + L), wrong: [[clock(st + h), 'whichone'], [clock(st + a * b), 'product']], d: { v: 'bus', a, b, h, L, st } };
    } },
    remword: { lvl: 5, skill: 4, long: 1, make() {
      const three = Math.random() < 0.5, pool = three ? [4, 6, 8, 9, 10, 12, 15] : [4, 6, 8, 9, 10, 12, 14, 15, 18, 20];
      const nums = shuffle(pool).slice(0, three ? 3 : 2).sort((a, b) => a - b), L = nums.reduce(lcm), P = nums.reduce((p, n) => p * n, 1), r = rnd(1, Math.min(...nums) - 1);
      if (L > 200 || P === L || P > 5000) return null;
      return { text: `When a number is divided by ${nums.join(three ? ', ' : ' or ').replace(/, (\d+)$/, ' or $1')}, the remainder is always ${r}. What is the smallest such number greater than ${r}?`, ans: L + r, wrong: [[L, 'remainder'], [P + r, 'product']], d: { nums, L, r } };
    } },
  };

  /* ---------- pictures (Pictorial stage) ---------- */
  // Short division, as in the textbook. mode 'hcf' rings the divisors; 'lcm' rings the divisors and the last row.
  function ladder(nums, mode) {
    const rows = [];
    let cur = nums.slice();
    if (nums.length === 1) {
      while (!isPrime(cur[0]) && cur[0] > 1) { const p = spf(cur[0]); rows.push([p, cur]); cur = [cur[0] / p]; }
    } else {
      for (;;) { const g = cur.reduce(gcd); if (g === 1) break; const p = spf(g); rows.push([p, cur]); cur = cur.map(n => n / p); }
    }
    const hiD = mode || nums.length === 1 ? ' hi' : '', hiQ = mode === 'lcm' || nums.length === 1 ? ' hi' : '';
    return `<table class="sd" aria-label="Short division">${rows.map(([p, ns]) => `<tr><td class="dv${hiD}">${p}</td>${ns.map(n => `<td>${n}</td>`).join('')}</tr>`).join('')}<tr><td></td>${cur.map(n => `<td class="lq${hiQ}">${n}</td>`).join('')}</tr></table>`;
  }
  const ladderParts = nums => { const ds = []; let cur = nums.slice(); for (;;) { const g = cur.reduce(gcd); if (g === 1) break; const p = spf(g); ds.push(p); cur = cur.map(n => n / p); } return { ds, last: cur }; };
  // Venn diagram of prime factors: the middle is the H.C.F.; everything together is the L.C.M.
  function venn(A, B, la, lb, mode) {
    const H = minMap(A, B), oa = {}, ob = {};
    for (const p in A) oa[p] = A[p] - (H[p] || 0);
    for (const p in B) ob[p] = B[p] - (H[p] || 0);
    const col = (arr, x) => { const L = arr.length ? arr : ['–']; const lines = []; for (let i = 0; i < L.length; i += 2) lines.push((i ? '× ' : '') + L.slice(i, i + 2).join(' × ')); const y0 = 112 - (lines.length - 1) * 13; return lines.map((t, i) => `<text x="${x}" y="${y0 + i * 26}" class="vf">${t}</text>`).join(''); };
    return `<svg viewBox="0 0 440 214" class="venn${mode ? ' v-' + mode : ''}" role="img" aria-label="Venn diagram of prime factors"><circle cx="160" cy="112" r="92" class="va"/><circle cx="280" cy="112" r="92" class="vb"/>`
      + `<text x="120" y="14" class="vl">${la}</text><text x="320" y="14" class="vl">${lb}</text>${col(expand(oa), 115)}${col(expand(H), 220)}${col(expand(ob), 325)}</svg>`;
  }
  // Two karts hop along a number line, a and b at a time, until they land together at L.
  function hops(a, b, L) {
    const R = 420, X = v => +(20 + (v * (R - 20)) / L).toFixed(1), arcs = (st, y, up, cls) => { let s = ''; for (let v = 0; v < L; v += st) { const x1 = X(v), x2 = X(v + st), h = Math.min(30, (x2 - x1) * 0.45); s += `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + (up ? -2 : 2) * h} ${x2} ${y}" class="${cls}"/>`; } return s; };
    let s = `<svg viewBox="0 0 440 150" class="nl hops" role="img" aria-label="Hops of ${a} and ${b} meet at ${L}"><line x1="10" y1="75" x2="430" y2="75" class="ax"/>`;
    s += arcs(a, 70, true, 'jp') + arcs(b, 80, false, 'gp');
    s += `<text x="20" y="100" class="t0">0</text><circle cx="${X(L)}" cy="75" r="8" class="d-ok"/><text x="${X(L)}" y="146" class="dl d-ok">${L}</text>`;
    s += `<text x="${X(a / 2)}" y="24" class="jpl">+${a}</text><text x="${X(b / 2)}" y="134" class="gpl">+${b}</text>`;
    return s + '</svg>';
  }
  // A ribbon or row of items cut into equal pieces of length h.
  function bars(a, b, h, unit) {
    const W = 330, sc = W / Math.max(a, b), row = (n, y, cls) => { let s = `<rect x="20" y="${y}" width="${(n * sc).toFixed(1)}" height="26" rx="5" class="${cls}"/>`; for (let v = h; v < n; v += h) s += `<line x1="${(20 + v * sc).toFixed(1)}" y1="${y - 3}" x2="${(20 + v * sc).toFixed(1)}" y2="${y + 29}" class="cut"/>`; return s + `<text x="${(28 + n * sc).toFixed(1)}" y="${y + 19}" class="bl bl-r">${n}${unit}</text>`; };
    return `<svg viewBox="0 0 440 104" class="nl bars" role="img" aria-label="Two bars cut into pieces of ${h}">${row(a, 10, 'ba')}${row(b, 56, 'bb')}<text x="${(20 + h * sc / 2).toFixed(1)}" y="102" class="gpl">${h}${unit}</text></svg>`;
  }
  // Dots in a rectangle: a composite number makes a rectangle; a prime makes only one row.
  function dots(n) {
    const r = n === 1 ? 1 : spf(n) === n ? 1 : spf(n), c = n / r, gap = Math.min(15, 400 / Math.max(c, 1));
    let s = `<svg viewBox="0 0 440 ${r * gap + 14}" class="nl dots" role="img" aria-label="${n} dots in ${r} row${s_(r)}">`;
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${(20 + j * gap).toFixed(1)}" cy="${(10 + i * gap).toFixed(1)}" r="${Math.min(5.2, gap * 0.36).toFixed(1)}" class="dd"/>`;
    return s + '</svg>';
  }
  const mults = (nums, L) => nums.map(n => { const k = L / n, list = k <= 7 ? [...Array(k)].map((_, i) => n * (i + 1)) : [n, 2 * n, 3 * n, '…', L]; return `<p class="ml">Multiples of ${n}: ${list.map(x => (x === L ? `<b>${x}</b>` : x)).join(', ')}</p>`; }).join('');
  const chain = (b, n) => { let s = `<span class="ch">${b}</span>`, v = b; for (let i = 1; i < n; i++) { v *= b; s += `<i>× ${b}</i><span class="ch">${v}</span>`; } return `<p class="chain">${s}</p>`; };

  function explain(q, ci) {
    const o = q.opts[ci], tag = o.tag, d = q.d, ans = q.opts[q.ans].v, k = q.kind;
    const out = { why: '', concrete: '', pictorial: '', abstract: '', fix: 'Your turn: tap the right answer.' };
    const say = t => { out.why += t; };
    const why = (t, def) => say(tag && TAGS[tag] ? t[tag] || TAGS[tag].tip : def);
    if (k === 'pow') {
      why({ timesindex: `${d.b}<sup>${d.n}</sup> means ${d.n} lots of ${d.b} multiplied together, not ${d.b} × ${d.n}.`, swapbase: `${d.b} is the base: it is the number multiplied. ${d.n} is the index: it says how many times.` }, `Multiply ${d.b} by itself ${d.n} times.`);
      out.concrete = `Start with 1 counter. Each round, every counter becomes ${d.b} counters. After ${d.n} rounds, count them.`;
      out.pictorial = chain(d.b, d.n);
      out.abstract = `${d.b}<sup>${d.n}</sup> = ${times(Array(d.n).fill(d.b))} = ${ans}`;
    } else if (k === 'prime') {
      const comps = d.nums.filter(n => n !== d.p);
      why({ one: '1 has only one factor, so it is not prime.', oddcomp: `${o.v} is odd, but ${o.v} = ${spf(o.v)} × ${o.v / spf(o.v)}, so it is not prime.` }, `${d.p} has only two factors: 1 and ${d.p}.`);
      out.concrete = `Try to arrange counters in a rectangle (more than one row). A prime number can only make one long row.`;
      out.pictorial = comps.filter(n => n > 1).map(n => `<p class="cap">${n} = ${spf(n)} rows of ${n / spf(n)}</p>${dots(n)}`).join('') + (d.p <= 40 ? `<p class="cap">${d.p}: one row only</p>${dots(d.p)}` : '');
      if (!out.pictorial) out.pictorial = `<p class="cap">1 is a single counter: only one factor.</p>${dots(1)}`;
      out.abstract = `${d.p} = 1 × ${d.p} only, so ${d.p} is prime. ${comps.map(n => (n === 1 ? '1 is not prime.' : `${n} = ${spf(n)} × ${n / spf(n)}.`)).join(' ')}`;
    } else if (k === 'divis') {
      const dv = d.dv, test = n => (dv === 4 ? `last two digits ${String(n).slice(-2)}: ${+String(n).slice(-2) % 4 === 0 ? 'divisible by 4 ✓' : 'not divisible by 4 ✗'}` : dv === 6 ? `${n % 2 ? 'odd ✗' : 'even ✓'}, digit sum ${dsum(n)} ${dsum(n) % 3 ? '✗' : '✓'}` : `digit sum ${String(n).split('').join(' + ')} = ${dsum(n)} ${dsum(n) % dv ? '✗' : '✓'}`);
      why({ lastdigit: dv === 4 ? `For 4, check the last two digits, not just the last one.` : `For ${dv}, the last digit does not tell you. Add the digits.`, by3: `${o.v} has digit sum ${dsum(o.v)}: a multiple of 3, but not of 9.`, both6: `${o.v} is ${o.v % 2 ? 'odd' : 'even'} and its digit sum is ${dsum(o.v)}. Divisible by 6 needs both tests.` }, `Use the test for ${dv}.`);
      out.concrete = dv === 4 ? '100 is divisible by 4, so only the last two digits matter.' : dv === 6 ? '6 = 2 × 3, so the number must pass the test for 2 and the test for 3.' : `10, 100, 1000 are each 1 more than a multiple of ${dv}, so only the digit sum matters.`;
      out.pictorial = d.nums.map(n => `<p class="ml">${n}: ${test(n)}</p>`).join('');
      out.abstract = `${ans} ÷ ${dv} = ${ans / dv}`;
    } else if (k === 'fromidx') {
      why({ timesindex: `${d.b}<sup>${d.e}</sup> means ${times(Array(d.e).fill(d.b))} = ${d.b ** d.e}, not ${d.b * d.e}.`, swapbase: `${d.b}<sup>${d.e}</sup> is ${d.b} multiplied ${d.e} times, not ${d.e} multiplied ${d.b} times.` }, 'Write the power out in full, then multiply.');
      out.pictorial = `<p class="grp"><span class="box"><span>${d.b}<sup>${d.e}</sup></span><small>= ${d.b ** d.e}</small></span><span>${d.b ** d.e} × ${d.rest} = ${ans}</span></p>`;
      out.abstract = `${idx(d.m, true)} = ${times(expand(d.m))} = ${ans}`;
    } else if (k === 'pf') {
      why({ missrep: `Multiply it back: ${times(primesOf(d.m))} = ${val(Object.fromEntries(primesOf(d.m).map(p => [p, 1])))}, not ${d.n}. A prime can appear more than once.`, notprime: `${d.q * d.q} is not prime: ${d.q * d.q} = ${d.q} × ${d.q}. Keep dividing until every factor is prime.` }, 'Divide by primes until only primes are left.');
      out.concrete = `Split ${d.n} into smaller and smaller factors, like breaking a chocolate bar, until no piece can be split again.`;
      out.pictorial = ladder([d.n]);
      out.abstract = `${d.n} = ${times(expand(d.m))} = ${idx(d.m, true)}`;
    } else if (k === 'lpf') {
      why({ notprime: `${o.v} is a factor, but it is not prime: ${o.v} = ${times(expand(fac(o.v)))}.`, smallest: `${o.v} is the smallest prime factor. The question asks for the largest.` }, 'Break the number into primes and pick the largest.');
      out.pictorial = ladder([d.n]);
      out.abstract = `${d.n} = ${idx(fac(d.n), true)}, so the largest prime factor is ${d.P}`;
    } else if (k === 'hcf2' || k === 'hcf3') {
      const nums = k === 'hcf2' ? [d.a, d.b] : d.nums, { ds } = ladderParts(nums);
      why({ nothighest: `${o.v} divides ${k === 'hcf2' ? 'both' : 'all three'}, but it is not the highest. Keep dividing by common primes.`, hcflcm: `${o.v} is the L.C.M. The H.C.F. divides both numbers, so it cannot be bigger than ${Math.min(...nums)}.`, allthree: `${o.v} divides ${nums[0]} and ${nums[1]}, but not ${nums[2]}.` }, 'Divide by common primes. Multiply the divisors.');
      out.concrete = `Cut ribbons of ${and(nums.map(n => n + ' cm'))} into equal pieces with nothing left over. The longest piece is ${d.h} cm.`;
      out.pictorial = (k === 'hcf2' ? bars(d.a, d.b, d.h, '') : '') + ladder(nums, 'hcf');
      out.abstract = `H.C.F. = ${times(ds)} = ${d.h}`;
    } else if (k === 'hcfidx') {
      why({ hcfmax: 'For the H.C.F., take the smaller index of each common prime.', notcommon: 'For the H.C.F., use only primes that are in both numbers.' }, 'Common primes only, smaller index.');
      out.concrete = 'The H.C.F. is the biggest set of prime factors that both numbers share.';
      out.pictorial = venn(d.A, d.B, idx(d.A), idx(d.B), 'hcf') + '<p class="cap">H.C.F. = the middle part</p>';
      out.abstract = `H.C.F. = ${idx(d.H, true)}`;
    } else if (k === 'lcm2') {
      const { ds, last } = ladderParts([d.a, d.b]), small = d.L / Math.min(d.a, d.b) <= 10;
      why({ product: `${d.a} × ${d.b} = ${o.v} is a common multiple, but not the least: ${d.a} and ${d.b} share the factor ${d.h}.`, hcflcm: `${o.v} is the H.C.F. The L.C.M. is a multiple of both, so it is at least ${Math.max(d.a, d.b)}.` }, 'Multiply the divisors and the last row.');
      out.concrete = `Two karts hop along a number line: one hops ${d.a}, the other hops ${d.b}. Where do they first land on the same number?`;
      out.pictorial = (small ? hops(d.a, d.b, d.L) : '') + ladder([d.a, d.b], 'lcm');
      out.abstract = `L.C.M. = ${times(ds.concat(last))} = ${d.L}`;
    } else if (k === 'lcmidx') {
      why({ lcmmin: 'For the L.C.M., take the larger index of each prime.', allprimes: 'For the L.C.M., use every prime from either number.' }, 'Every prime, larger index.');
      out.concrete = 'The L.C.M. must contain all the prime factors of each number.';
      out.pictorial = venn(d.A, d.B, idx(d.A), idx(d.B), 'lcm') + '<p class="cap">L.C.M. = everything in both circles</p>';
      out.abstract = `L.C.M. = ${idx(d.L, true)}`;
    } else if (k === 'lcm3') {
      why({ product: `${d.nums.join(' × ')} = ${o.v} is a common multiple, but not the least.`, allthree: `${o.v} is a multiple of ${d.nums[0]} and ${d.nums[1]}, but not of ${d.nums[2]}.` }, 'Take every prime with its largest index.');
      out.concrete = `Three karts hop ${and(d.nums)} at a time. Where do all three first land together?`;
      out.pictorial = d.nums.map(n => `<p class="ml">${n} = ${idx(fac(n), true)}</p>`).join('') + mults(d.nums, d.L);
      out.abstract = `L.C.M. = ${idx(fac(d.L), true)} = ${d.L}`;
    } else if (k === 'hl') {
      why({ product: `${d.a} × ${d.b} = H.C.F. × L.C.M. Divide by the H.C.F. to get the L.C.M.`, forgeth: `${d.m} × ${d.k} is what is left after taking out the H.C.F. Multiply it back: ${d.h} × ${d.m} × ${d.k}.` }, 'H.C.F. × L.C.M. = the product of the two numbers.');
      out.concrete = `${d.a} = ${d.h} × ${d.m} and ${d.b} = ${d.h} × ${d.k}. They share ${d.h}; the rest is not shared.`;
      out.pictorial = `<svg viewBox="0 0 440 214" class="venn" role="img" aria-label="Venn diagram"><circle cx="160" cy="112" r="92" class="va"/><circle cx="280" cy="112" r="92" class="vb"/><text x="120" y="14" class="vl">${d.a}</text><text x="320" y="14" class="vl">${d.b}</text><text x="115" y="118" class="vf">${d.m}</text><text x="220" y="118" class="vf">${d.h}</text><text x="325" y="118" class="vf">${d.k}</text></svg><p class="cap">H.C.F. = middle; L.C.M. = all three parts</p>`;
      out.abstract = `L.C.M. = ${d.a} × ${d.b} ÷ ${d.h} = ${d.h} × ${d.m} × ${d.k} = ${ans}`;
    } else if (k === 'hcfword') {
      const small = d.h / spf(d.h);
      why({ whichone: 'Cutting or sharing into equal groups with nothing left: the group size must divide both numbers, so use the H.C.F.', nothighest: `${small} works, but it is not the largest. Use the H.C.F.`, askedwhat: `${d.h} is the number of pens in each packet. The question asks how many packets.` }, 'Use the H.C.F.');
      out.concrete = d.v === 'ribbon' ? `Lay the two ribbons side by side and mark pieces of ${d.h} cm on both.` : d.v === 'basket' ? `Each basket gets ${d.a / d.h} oranges and ${d.b / d.h} pears.` : `Each packet has ${d.h} pens: ${d.a / d.h} blue packets and ${d.b / d.h} red packets.`;
      out.pictorial = bars(d.a, d.b, d.h, d.v === 'ribbon' ? ' cm' : '') + ladder([d.a, d.b], 'hcf');
      out.abstract = d.v === 'packets' ? `H.C.F. = ${d.h}; packets = ${d.a} ÷ ${d.h} + ${d.b} ÷ ${d.h} = ${d.m} + ${d.k} = ${ans}` : `H.C.F. of ${d.a} and ${d.b} = ${ans}`;
    } else if (k === 'lcmword') {
      why({ whichone: 'Waiting until two things happen together again: you need a common multiple, so use the L.C.M.', product: `${d.a} × ${d.b} is a common multiple, but not the first one.` }, 'Use the L.C.M.');
      out.concrete = d.v === 'lights' ? `List the flash times of each light. Find the first time on both lists.` : `List the times each bus comes. Find the first time on both lists.`;
      out.pictorial = (d.L / d.a <= 10 ? hops(d.a, d.b, d.L) : '') + mults([d.a, d.b], d.L);
      out.abstract = d.v === 'lights' ? `L.C.M. of ${d.a} and ${d.b} = ${d.L} seconds` : `L.C.M. of ${d.a} and ${d.b} = ${d.L} minutes; ${clock(d.st)} + ${d.L} minutes = ${ans}`;
    } else if (k === 'remword') {
      why({ remainder: `${d.L} divides exactly, with remainder 0. Add the remainder ${d.r}.`, product: `${d.nums.join(' × ')} is a common multiple, but not the least one.` }, 'Find the L.C.M., then add the remainder.');
      out.concrete = `${d.L} sweets share exactly into groups of ${or(d.nums)}. Add ${d.r} more sweet${d.r > 1 ? 's' : ''}: ${d.r} ${d.r > 1 ? 'are' : 'is'} left over each time.`;
      out.pictorial = mults(d.nums, d.L);
      out.abstract = `L.C.M. = ${d.L}; ${d.L} + ${d.r} = ${ans}`;
    }
    return out;
  }

  // Strategy tips: point at the method, never at the answer.
  function hint(q) {
    const k = q.kind, d = q.d;
    if (k === 'pow') return `Multiply ${d.b} by itself, ${d.n} times in all.`;
    if (k === 'prime') return 'A prime has exactly two factors: 1 and itself. Try dividing each number by 3, 7 and 11.';
    if (k === 'divis') return d.dv === 4 ? 'Divisible by 4: look at the last two digits.' : d.dv === 6 ? 'Divisible by 6: even, and digit sum a multiple of 3.' : `Divisible by ${d.dv}: add the digits.`;
    if (k === 'fromidx') return 'Work out the power first, then multiply.';
    if (k === 'pf') return 'Use short division: keep dividing by primes. Multiply your answer back to check.';
    if (k === 'lpf') return 'Divide by 2, 3, 5 … until only primes are left. Then pick the largest.';
    if (k === 'hcf2' || k === 'hcf3') return 'Short division: divide by primes that go into every number. Multiply the divisors.';
    if (k === 'hcfidx') return 'H.C.F.: primes in both numbers only, each with the smaller index.';
    if (k === 'lcm2') return 'Short division: multiply the divisors AND the numbers in the last row.';
    if (k === 'lcmidx') return 'L.C.M.: every prime from either number, each with the larger index.';
    if (k === 'lcm3') return 'List multiples of the biggest number. Find the first one the others divide.';
    if (k === 'hl') return 'H.C.F. × L.C.M. = the product of the two numbers.';
    if (k === 'hcfword') return 'Equal pieces or equal groups, nothing left over: is that H.C.F. or L.C.M.?';
    if (k === 'lcmword') return 'Happening together again: is that H.C.F. or L.C.M.?';
    if (k === 'remword') return 'Find the L.C.M. first. Then think about the remainder.';
    return 'Break the numbers into prime factors.';
  }

  // Level cards: the rule first, with a worked example.
  const CARDS = [
    { rule: '3<sup>4</sup> means 3 × 3 × 3 × 3. A <b>prime number</b> has exactly two factors: 1 and itself. 1 is not prime.', pic: chain(3, 4), ex: '7 = 1 × 7 is prime · 9 = 3 × 3 is not' },
    { rule: 'Short division: keep dividing by <b>primes</b> until a prime is left.', pic: ladder([84]), ex: '84 = 2 × 2 × 3 × 7 = 2<sup>2</sup> × 3 × 7', t: 4.6 },
    { rule: 'H.C.F.: divide by primes that go into <b>every</b> number. Multiply the <b>divisors</b>.', pic: ladder([56, 84], 'hcf'), ex: 'H.C.F. = 2 × 2 × 7 = 28', t: 4.6 },
    { rule: 'L.C.M.: multiply the divisors <b>and</b> the last row.', pic: ladder([12, 18], 'lcm'), ex: 'L.C.M. = 2 × 3 × 2 × 3 = 36', t: 4.6 },
    { rule: 'Equal pieces or groups, nothing left over → <b>H.C.F.</b> Happening together again → <b>L.C.M.</b>', ex: 'Ribbons of 12 cm and 18 cm → pieces of 6 cm<br>Lights every 4 s and 6 s → together at 12 s' },
  ];

  const LADDER = [['pow', 'pow', 'prime', 'prime', 'divis'], ['pf', 'pf', 'lpf', 'fromidx'], ['hcf2', 'hcf2', 'hcfidx', 'hcf3'], ['lcm2', 'lcm2', 'lcmidx', 'lcm3', 'hl']];
  function race() {
    const kinds = [];
    for (let l = 0; l < 4; l++) {
      let three = shuffle([...LADDER[l]]).slice(0, 3);
      for (let t = 0; t < 20 && new Set(three).size < 2; t++) three = shuffle([...LADDER[l]]).slice(0, 3);
      kinds.push(...three);
    }
    kinds.push(...shuffle(['hcfword', 'lcmword', pick(['remword', 'hcfword', 'lcmword'])]));
    return kinds.map(k => build(k));
  }
  const { build, practice, summary } = kit(KINDS, TAGS, SKILLS);

  globalThis.RallyHCF = { hint, KINDS, TAGS, SKILLS, LEVELS, CARDS, build, race, practice, summary, explain, numberLine, topic: 'hcf', NAME: 'H.C.F. and L.C.M.', gcd, lcm, fac, isPrime };
})();
