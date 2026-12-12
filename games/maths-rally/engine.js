/* Number Line Rally: question engine. Pure functions, no DOM, so Node can test it. */
(() => {
  const MI = '−';
  const abs = Math.abs;
  const fmt = n => (n < 0 ? MI + -n : String(n));
  const br = n => (n < 0 ? `(${fmt(n)})` : fmt(n));
  const show = v => (Array.isArray(v) ? v.map(fmt).join(', ') : fmt(v));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const nz = (a, b) => rnd(a, b) * (Math.random() < 0.5 ? -1 : 1);
  const sup = n => `<sup>${n}</sup>`;
  const tail = c => `${c < 0 ? MI : '+'} ${abs(c)}`;
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const NAMES = ['Amy', 'Ben', 'Mia', 'Leo', 'Kit', 'Sam', 'Zoe', 'Max', 'Ivy', 'Tom'];
  const SKILLS = ['Compare', 'Add and subtract', 'Subtract a negative', 'Multiply and divide', 'Mixed'];
  const LEVELS = ['Number line', 'Add and subtract', 'Subtract a negative', 'Multiply and divide', 'Mixed'];
  const signs = () => pick([[-1, 1], [1, -1], [-1, -1]]);

  // Each wrong answer carries the mistake that makes it.
  const TAGS = {
    digit: { name: 'Comparing by the digit', tip: `With negatives, a bigger digit is further left: ${MI}8 is less than ${MI}3.`, kinds: ['great', 'order'] },
    zero: { name: 'Thinking 0 is the smallest', tip: 'Every negative number is less than 0.', kinds: ['great'] },
    compare: { name: 'Comparing negatives', tip: 'Further right on the number line is greater.', kinds: ['great'] },
    reverse: { name: 'Ordering the wrong way', tip: 'Least is furthest left. Start from the left end of the number line.', kinds: ['order'] },
    sign: { name: 'Wrong sign on the answer', tip: `Ask: does the answer end below zero? Then it needs a ${MI} sign.`, kinds: ['add2', 'sub2', 'fixadd', 'add1', 'jump', 'word2', 'subneg', 'bank3', 'quiz', 'add3', 'sqbr', 'cool'] },
    direction: { name: 'Moving the wrong way', tip: 'Adding a positive moves right. Subtracting a positive moves left.', kinds: ['sub2', 'jump', 'word2', 'bank3', 'cool'] },
    addsizes: { name: 'Adding the sizes', tip: 'Different signs: find the difference of the sizes, then use the sign of the bigger one.', kinds: ['add1', 'fixadd'] },
    addneg: { name: 'Adding a negative', tip: `Adding a negative moves left: 5 + (${MI}8) = 5 ${MI} 8.`, kinds: ['add2'] },
    gap: { name: 'Finding a gap across zero', tip: 'Count to zero, then past it: add the two sizes.', kinds: ['word3', 'word2'] },
    subneg: { name: 'Subtracting a negative', tip: `Subtracting a negative means adding: ${MI} (${MI}7) is the same as + 7.`, kinds: ['subneg', 'fixsub', 'bidmas2', 'phrase'] },
    signrule: { name: 'Sign rule for × and ÷', tip: `Same signs give +. Different signs give ${MI}.`, kinds: ['mul', 'div', 'fixmul', 'bidmas1', 'quiz', 'cards'] },
    wrongop: { name: 'Using the wrong operation', tip: 'Read the sign between the numbers first: × is not +, and ÷ is not −.', kinds: ['mul', 'fixmul', 'div', 'mul3', 'cards'] },
    lefttoright: { name: 'Working left to right', tip: `Do × and ÷ before + and ${MI}.`, kinds: ['bidmas1', 'bidmas2'] },
    power: { name: 'A negative with a power', tip: `${MI}5² means ${MI}(5 × 5) = ${MI}25. Only (${MI}5)² = 25.`, kinds: ['power'] },
    power2: { name: 'Power as times 2', tip: '5² means 5 × 5, not 5 × 2.', kinds: ['power'] },
    magvalue: { name: 'Magnitude and value', tip: `Magnitude is the distance from 0. Ignore the sign: ${MI}9 has magnitude 9.`, kinds: ['mag'] },
    integer: { name: 'What an integer is', tip: `Integers are whole numbers. ${MI}3.5 is negative, but it is not an integer.`, kinds: ['integer'] },
    zerosign: { name: 'The sign of 0', tip: '0 is neither positive nor negative.', kinds: ['integer'] },
    meaning: { name: 'Signs for opposite meanings', tip: `Opposite meanings take opposite signs. If up is +, then down is ${MI}.`, kinds: ['meaning'] },
    brackets: { name: 'Removing brackets', tip: `Look at the two signs that touch. Same signs give +. Different signs give ${MI}.`, kinds: ['brk', 'add3'] },
    firstnum: { name: 'Changing the first number', tip: 'Only the two signs that touch change. The first number keeps its sign.', kinds: ['brk'] },
    readleft: { name: 'Reading left of 0', tip: 'Left of 0 is negative. Right of 0 is positive.', kinds: ['read'] },
    ticks: { name: 'Counting marks, not jumps', tip: 'Count the jumps from 0, not the marks. 0 itself is not a jump.', kinds: ['read'] },
    ends: { name: 'Counting the end numbers', tip: `"Greater than ${MI}3" does not include ${MI}3. Leave out both ends.`, kinds: ['between'] },
    zeroint: { name: 'Forgetting 0', tip: '0 is an integer too. Count it.', kinds: ['between'] },
    fromorder: { name: 'Subtract A from B', tip: '"Subtract A from B" means B − A. Start with B.', kinds: ['phrase'] },
    sqbrk: { name: 'Square brackets', tip: 'Work out the inside of [ ] first. Then subtract the whole result.', kinds: ['sqbr'] },
    removeneg: { name: 'Taking away a negative', tip: `Taking away a negative raises the total: (${MI}4) × (${MI}3) = +12.`, kinds: ['cards'] },
    count: { name: 'Counting negative signs', tip: `An even number of negatives gives +. An odd number gives ${MI}.`, kinds: ['mul3'] },
  };


  // Opposite meanings, in the contexts of Lesson Worksheet 2.1.
  const MEAN = [
    ['adding $A to an Octopus card', 'spending $B'], ['going up A floors', 'going down B floors'], ['a rise of A °C', 'a drop of B °C'],
    ['putting $A into a bank account', 'taking out $B'], ['gaining A marks', 'losing B marks'], ['walking A m north', 'walking B m south'],
  ];
  // A number line inside the question. Only -5, 0 and 5 are labelled, so pupils count jumps.
  function ruler(v, L) {
    const X = n => 20 + (n + 8) * 25;
    let s = `<svg viewBox="0 0 440 66" class="nl qnl" role="img" aria-label="Number line from ${MI}8 to 8 with ${L} marked"><line x1="8" y1="40" x2="432" y2="40" class="ax"/>`;
    for (let n = -8; n <= 8; n++) {
      const z = !n, lab = n % 5 === 0;
      s += `<line x1="${X(n)}" y1="${40 - (z ? 9 : 6)}" x2="${X(n)}" y2="${40 + (z ? 9 : 6)}" class="${z ? 'tk0' : 'tk'}"/>`;
      if (lab) s += `<text x="${X(n)}" y="64" class="${z ? 't0' : 'tl'}">${fmt(n)}</text>`;
    }
    return s + `<path d="M${X(v) - 7} 23 L${X(v) + 7} 23 L${X(v)} 32 Z" class="qa"/><text x="${X(v)}" y="20" class="ql">${L}</text></svg>`;
  }
  const KINDS = {
    great: { lvl: 1, skill: 0, make() {
      const a = rnd(1, 4), c = rnd(6, 9), m = rnd(a + 1, c - 1);
      if (Math.random() < 0.5) {
        const nums = shuffle([-a, -c, -m]);
        return { text: `Which is the greatest: ${show(nums)}?`, ans: -a, wrong: [[-c, 'digit'], [-m, 'compare']], d: { mode: 'greatest', nums } };
      }
      const nums = shuffle([-c, -a, 0]);
      return { text: `Which is the smallest: ${show(nums)}?`, ans: -c, wrong: [[-a, 'digit'], [0, 'zero']], d: { mode: 'smallest', nums } };
    } },
    order: { lvl: 1, skill: 0, make() {
      const x = rnd(1, 9), y = rnd(1, 9);
      if (x === y) return null;
      const p = Math.random() < 0.3 ? 0 : rnd(1, 9), desc = Math.random() < 0.3;
      const nums = shuffle([-x, -y, p]);
      const asc = [...nums].sort((u, v) => u - v);
      const byDigit = nums.filter(n => n < 0).sort((u, v) => v - u); // the mistake: -3 before -6
      if (!desc) return { text: `Order from least to greatest: ${show(nums)}`, ans: asc, wrong: [[[...asc].reverse(), 'reverse'], [[...byDigit, p], 'digit']], d: { nums, desc } };
      return { text: `Order from greatest to least: ${show(nums)}`, ans: [...asc].reverse(), wrong: [[asc, 'reverse'], [[p, ...byDigit.reverse()], 'digit']], d: { nums, desc } };
    } },
    jump: { lvl: 1, skill: 1, make() {
      const s = nz(1, 8), m = rnd(abs(s) + 1, abs(s) + 7), right = s < 0, mv = right ? m : -m, end = s + mv;
      return { text: `Start at ${fmt(s)}. Jump ${m} to the ${right ? 'right' : 'left'}. Where do you land?`, ans: end, wrong: [[s - mv, 'direction'], [-end, 'sign']], d: { s, m: mv } };
    } },
    add1: { lvl: 1, skill: 1, make() {
      const a = -rnd(2, 9), b = rnd(2, 12), e = a + b;
      if (!e) return null;
      return { text: `${fmt(a)} + ${b} = ?`, ans: e, wrong: [[-e, 'sign'], [a - b, 'addsizes']], d: { a, b, op: '+' } };
    } },
    add2: { lvl: 2, skill: 1, make() {
      const a = nz(2, 12), c = rnd(2, 15), e = a - c;
      if (!e) return null;
      return { text: `${fmt(a)} + ${br(-c)} = ?`, ans: e, wrong: [[a + c, 'addneg'], [-e, 'sign']], d: { a, b: -c, op: '+' } };
    } },
    sub2: { lvl: 2, skill: 1, make() {
      const a = nz(2, 15), c = rnd(2, 15);
      if (a > 0 && c <= a) return null;
      const e = a - c;
      return { text: `${fmt(a)} ${MI} ${c} = ?`, ans: e, wrong: [[a + c, 'direction'], [-e, 'sign']], d: { a, b: c, op: MI } };
    } },
    fixadd: { lvl: 2, skill: 1, long: 1, make() {
      const a = nz(2, 12), b = -Math.sign(a) * rnd(2, 14), e = a + b;
      if (!e) return null;
      const w = [[-e, 'sign'], [Math.sign(e) * (abs(a) + abs(b)), 'addsizes']], said = pick(w)[0], name = pick(NAMES);
      return { text: `${name} says ${fmt(a)} + ${br(b)} = ${fmt(said)}. What is the correct answer?`, ans: e, wrong: w, d: { a, b, op: '+', name, said } };
    } },
    word2: { lvl: 2, skill: 1, long: 1, make() {
      const v = pick(['temp', 'diver', 'lift', 'gap']);
      if (v === 'temp') {
        const t = rnd(1, 8), f = rnd(t + 1, t + 9);
        return { text: `It is ${t} °C. The temperature falls by ${f} °C. What is the new temperature?`, ans: t - f, wrong: [[t + f, 'direction'], [f - t, 'sign']], d: { v, a: t, b: f, op: MI } };
      }
      if (v === 'diver') {
        const p = rnd(6, 20), u = rnd(2, p - 1);
        return { text: `A diver is at ${fmt(-p)} m. She swims up ${u} m. Where is she now?`, ans: u - p, wrong: [[-p - u, 'direction'], [p - u, 'sign']], d: { v, a: -p, b: u, op: '+' } };
      }
      if (v === 'lift') {
        const f = rnd(1, 4), u = rnd(f + 1, f + 6);
        return { text: `A lift is at floor ${fmt(-f)}. It goes up ${u} floors. Which floor is it on now?`, ans: u - f, wrong: [[-f - u, 'direction'], [f - u, 'sign']], d: { v, a: -f, b: u, op: '+' } };
      }
      const hi = rnd(3, 15), lo = rnd(2, 12);
      if (hi === lo) return null;
      return { text: `A gull flies ${hi} m above sea level. A fish swims ${lo} m below sea level. How far apart are they?`, ans: hi + lo, wrong: [[abs(hi - lo), 'gap'], [-(hi + lo), 'sign']], d: { v, hi, lo: -lo } };
    } },
    subneg: { lvl: 3, skill: 2, make() {
      const a = nz(2, 15), c = rnd(2, 12), e = a + c;
      if (!e) return null;
      return { text: `${fmt(a)} ${MI} ${br(-c)} = ?`, ans: e, wrong: [[a - c, 'subneg'], [-e, 'sign']], d: { a, b: -c, op: MI } };
    } },
    fixsub: { lvl: 3, skill: 2, long: 1, make() {
      const a = nz(2, 12), c = rnd(2, 12), e = a + c;
      if (!e) return null;
      const w = [[a - c, 'subneg'], [-e, 'sign']], said = (Math.random() < 0.7 ? w[0] : w[1])[0], name = pick(NAMES);
      return { text: `${name} says ${fmt(a)} ${MI} ${br(-c)} = ${fmt(said)}. What is the correct answer?`, ans: e, wrong: w, d: { a, b: -c, op: MI, name, said } };
    } },
    word3: { lvl: 3, skill: 2, long: 1, make() {
      const lo = -rnd(2, 12), hi = rnd(1, 10);
      if (hi === -lo) return null;
      const v = Math.random() < 0.4 ? 'cliff' : 'rise';
      const text = v === 'cliff'
        ? `The top of a cliff is ${hi} m above sea level. The sea bed is at ${fmt(lo)} m. How much higher is the cliff top?`
        : `At 6 am it was ${fmt(lo)} °C. At noon it was ${hi} °C. How many degrees did it rise?`;
      return { text, ans: hi - lo, wrong: [[abs(hi + lo), 'gap'], [lo - hi, 'sign']], d: { v, hi, lo } };
    } },
    mul: { lvl: 4, skill: 3, make() {
      const [sx, sy] = signs(), x = sx * rnd(2, 9), y = sy * rnd(2, 9);
      return { text: `${br(x)} × ${br(y)} = ?`, ans: x * y, wrong: [[-x * y, 'signrule'], [x + y, 'wrongop']], d: { x, y, op: '×' } };
    } },
    div: { lvl: 4, skill: 3, make() {
      const [sx, sy] = signs(), y = sy * rnd(2, 9), q = sx * sy * rnd(2, 9), x = q * y;
      return { text: `${br(x)} ÷ ${br(y)} = ?`, ans: q, wrong: [[-q, 'signrule'], [x - y, 'wrongop']], d: { x, y, op: '÷' } };
    } },
    fixmul: { lvl: 4, skill: 3, long: 1, make() {
      const [sx, sy] = signs(), x = sx * rnd(2, 9), y = sy * rnd(2, 9), p = x * y, name = pick(NAMES);
      return { text: `${name} says ${br(x)} × ${br(y)} = ${fmt(-p)}. What is the correct answer?`, ans: p, wrong: [[-p, 'signrule'], [x + y, 'wrongop']], d: { x, y, op: '×', name, said: -p } };
    } },
    bidmas1: { lvl: 5, skill: 4, long: 1, make() {
      const p = nz(1, 9), q = nz(2, 6), r = nz(2, 6);
      if (q > 0 && r > 0) return null;
      const plus = Math.random() < 0.6, pr = q * r;
      const ans = plus ? p + pr : p - pr, ltr = plus ? (p + q) * r : (p - q) * r, sw = plus ? p - pr : p + pr;
      return { text: `${fmt(p)} ${plus ? '+' : MI} ${br(q)} × ${br(r)} = ?`, ans, wrong: [[ltr, 'lefttoright'], [sw, !plus && pr < 0 ? 'subneg' : 'signrule']], d: { p, q, r, plus } };
    } },
    bidmas2: { lvl: 5, skill: 4, long: 1, make() {
      const r = nz(2, 6), m = nz(2, 6), n = nz(1, 5), q = m * r, p = (m + n) * r;
      if (!p || abs(p) > 40) return null;
      return { text: `${fmt(p)} ${MI} ${br(q)} ÷ ${br(r)} = ?`, ans: p - m, wrong: [[n, 'lefttoright'], [p + m, m < 0 ? 'subneg' : 'sign']], d: { p, q, r, m } };
    } },
    read: { lvl: 1, skill: 0, make() {
      const m = pick([1, 2, 3, 6, 7]), v = Math.random() < 0.65 ? -m : m, L = pick(['A', 'B', 'P', 'Q', 'R']);
      return { text: `What number is at ${L}?${ruler(v, L)}`, ans: v, wrong: [[-v, 'readleft'], [v < 0 ? v - 1 : v + 1, 'ticks']], d: { v, L } };
    } },
    between: { lvl: 1, skill: 0, make() {
      const a = -rnd(1, 5), b = rnd(1, 6), n = b - a - 1;
      return { text: `How many integers are greater than ${fmt(a)} but less than ${b}?`, ans: n, wrong: [[n + 2, 'ends'], [n - 1, 'zeroint']], d: { a, b } };
    } },
    mag: { lvl: 1, skill: 0, make() {
      const c = rnd(6, 12), p = rnd(2, c - 1), m = rnd(1, p - 1), big = Math.random() < 0.5;
      if (big) return { text: `Which number has the greatest magnitude: ${show(shuffle([-c, p, -m]))}?`, ans: -c, wrong: [[p, 'magvalue'], [-m, 'magvalue']], d: { big, nums: [-c, p, -m] } };
      const s = rnd(1, 3), q2 = rnd(s + 2, 9), n = -rnd(s + 1, 9);
      return { text: `Which number has the smallest magnitude: ${show(shuffle([-s, n, q2]))}?`, ans: -s, wrong: [[n, 'magvalue'], [q2, 'magvalue']], d: { big, nums: [-s, n, q2] } };
    } },
    integer: { lvl: 1, skill: 0, make() {
      const n = rnd(2, 9), h = rnd(1, 9) + 0.5;
      if (h === n + 0.5 || h === n - 0.5) return null;
      return { text: `Which of these is a negative integer: ${show(shuffle([-h, 0, -n]))}?`, ans: -n, wrong: [[-h, 'integer'], [0, 'zerosign']], d: { nums: [-h, 0, -n] } };
    } },
    meaning: { lvl: 1, skill: 0, plus: 1, make() {
      const [pos, neg] = pick(MEAN), a = rnd(3, 60), b = rnd(2, 40), flip = Math.random() < 0.35;
      if (a === b) return null;
      const say = (s, n) => s.replace(/A|B/, n), given = flip ? say(neg, a) : say(pos, a), asked = flip ? say(pos, b) : say(neg, b);
      const sg = flip ? -1 : 1;
      return { text: `If ${given} is written as ${sg > 0 ? '+' : MI}${a}, how do you write ${asked}?`, ans: -sg * b, wrong: [[sg * b, 'meaning'], [-sg * a, 'meaning']], d: { given, asked, a, b, sg } };
    } },
    brk: { lvl: 3, skill: 2, make() {
      const a = nz(1, 9), b = rnd(2, 9), op = pick(['+', MI]), inner = pick([1, -1]), same = (op === '+') === (inner > 0);
      const ex = (x, o) => `${fmt(x)} ${o} ${b}`;
      return { text: `Which is the same as ${fmt(a)} ${op} (${inner > 0 ? '+' : MI}${b})?`, ans: ex(a, same ? '+' : MI), wrong: [[ex(a, same ? MI : '+'), 'brackets'], [ex(-a, same ? '+' : MI), 'firstnum']], d: { a, b, op, inner, same } };
    } },
    bank3: { lvl: 2, skill: 1, long: 1, plus: 1, make() {
      const x = -rnd(2, 7) * 10, y = -rnd(1, 6) * 5, z = rnd(4, 9) * 10, t = x + y + z;
      if (!t) return null;
      const v = pick(['bank', 'dolphins', 'temp', 'lift']), sg = n => (n < 0 ? MI : '+');
      if (v === 'lift') {
        const u = rnd(3, 9), dn = rnd(u + 1, u + 7), u2 = rnd(2, 6), end = u - dn + u2;
        if (!end) return null;
        return { text: `A lift starts at G/F (0). It goes up ${u} floors, then down ${dn} floors, then up ${u2} floors. Which floor is it on now? (B1 is ${MI}1.)`, ans: end, wrong: [[-end, 'sign'], [u - dn - u2, 'direction']], d: { v, x: u, y: -dn, z: u2 } };
      }
      const f = n => (v === 'bank' ? `${sg(n)}$${abs(n)}` : `${sg(n)}${abs(n)}`);
      const text = v === 'bank' ? `A bank balance changes by ${f(x)}, ${f(y)} and ${f(z)} in three months. What is the overall change, in $?`
        : v === 'dolphins' ? `The number of dolphins in a marine park changes by ${f(x)}, ${f(y)} and ${f(z)} in three months. What is the overall change?`
        : `The temperature changes by ${f(x)} °C, ${f(y)} °C and ${f(z)} °C in three hours. What is the overall change, in °C?`;
      return { text, ans: t, wrong: [[-t, 'sign'], [x + y - z, 'direction']], d: { v, x, y, z } };
    } },
    add3: { lvl: 3, skill: 2, long: 1, make() {
      const a = nz(2, 12), b = nz(2, 12), c = nz(2, 12), o1 = pick(['+', MI]), o2 = pick(['+', MI]);
      const s = o => (o === '+' ? 1 : -1), pb = n => `(${n < 0 ? MI : '+'}${abs(n)})`;
      const ans = a + s(o1) * b + s(o2) * c, slip = a + s(o1) * abs(b) + s(o2) * abs(c);
      if (!ans || slip === ans) return null;
      return { text: `${pb(a)} ${o1} ${pb(b)} ${o2} ${pb(c)} = ?`, ans, wrong: [[slip, 'brackets'], [-ans, 'sign']], d: { a, b, c, o1, o2 } };
    } },
    phrase: { lvl: 3, skill: 2, make() {
      const x = Math.random() < 0.75 ? -rnd(2, 12) : rnd(2, 12), y = nz(2, 15), ans = y - x;
      if (!ans || abs(x) === abs(y)) return null;
      return { text: `Subtract ${fmt(x)} from ${fmt(y)}. What do you get?`, ans, wrong: [[x - y, 'fromorder'], [x < 0 ? y + x : -ans, x < 0 ? 'subneg' : 'sign']], d: { x, y } };
    } },
    cards: { lvl: 4, skill: 3, plus: 1, make() {
      const p = rnd(2, 6), r = rnd(2, 5), n = rnd(2, 6), name = pick(NAMES), give = Math.random() < 0.6, red = give ? Math.random() < 0.75 : Math.random() < 0.5;
      const val = red ? -r : p, cnt = give ? -n : n, ans = cnt * val, slip = cnt + val;
      if (abs(slip) === abs(ans) || !slip) return null;
      return { text: `A blue card scores +${p}. A red card scores ${MI}${r}. ${name} ${give ? 'gives away' : 'picks up'} ${n} ${red ? 'red' : 'blue'} cards. How does the total score change?`, ans, wrong: [[-ans, give && red ? 'removeneg' : 'signrule'], [slip, 'wrongop']], d: { p, r, n, name, give, red, val, cnt } };
    } },
    mul3: { lvl: 4, skill: 3, make() {
      const k = pick([1, 2, 2, 3]), vals = shuffle([...Array(k)].map(() => -rnd(1, 5)).concat([...Array(3 - k)].map(() => rnd(2, 5))));
      const [x, y, z] = vals, p = x * y * z, s = x + y + z;
      if (s === p || s === -p || abs(p) < 4) return null;
      return { text: `${br(x)} × ${br(y)} × ${br(z)} = ?`, ans: p, wrong: [[-p, 'count'], [s, 'wrongop']], d: { x, y, z, k } };
    } },
    quiz: { lvl: 5, skill: 4, long: 1, make() {
      const a = rnd(3, 5), b = rnd(1, 4), r = rnd(2, 7), w = rnd(1, 6), t = r * a - w * b, name = pick(NAMES);
      if (!t) return null;
      return { text: `In a quiz, a right answer scores +${a} and a wrong answer scores ${MI}${b}. ${name} gets ${r} right and ${w} wrong. What is the total score?`, ans: t, wrong: [[r * a + w * b, 'signrule'], [-t, 'sign']], d: { a, b, r, w, name } };
    } },
    sqbr: { lvl: 5, skill: 4, make() {
      const a = nz(2, 12), b = nz(2, 9), c = -rnd(2, 9), inner = b - c, ans = a - inner, slip = a - b - c;
      if (!ans || slip === -ans) return null;
      return { text: `${fmt(a)} ${MI} [${fmt(b)} ${MI} (${fmt(c)})] = ?`, ans, wrong: [[slip, 'sqbrk'], [-ans, 'sign']], d: { a, b, c, inner } };
    } },
    cool: { lvl: 5, skill: 4, long: 1, make() {
      const v = pick(['drink', 'drink', 'diver']), r = rnd(3, 6), t = rnd(3, 8);
      const s = v === 'drink' ? rnd(6, 24) : -rnd(2, 10), ans = s - t * r;
      if (!ans || abs(ans) > 50 || (v === 'drink' && ans > 0 && Math.random() < 0.7)) return null;
      const text = v === 'drink' ? `A drink at ${s} °C goes into a freezer. It cools by ${r} °C every minute. What is its temperature after ${t} minutes?`
        : `A diver is at ${fmt(s)} m. She goes down ${r} m every minute. Where is she after ${t} minutes?`;
      return { text, ans, wrong: [[s + t * r, 'direction'], [-ans, 'sign']], d: { v, s, r, t } };
    } },
    power: { lvl: 5, skill: 4, long: 1, make() {
      const cube = Math.random() < 0.25, n = cube ? 3 : 2, a = cube ? rnd(2, 3) : rnd(2, 7), brk = cube || Math.random() < 0.5, c = nz(1, 9);
      const base = brk && n === 2 ? a ** n : -(a ** n);
      const head = brk ? `(${fmt(-a)})${sup(n)}` : `${MI}${a}${sup(n)}`;
      return { text: `${head} ${tail(c)} = ?`, ans: base + c, wrong: [[-base + c, 'power'], [-n * a + c, 'power2']], d: { a, n, brk, c, base, head } };
    } },
  };


  // A full race: 3 questions per level, easy to hard. Level 1 has one of each kind,
  // so it is never all ordering.
  // Level 1 mixes comparing, the meaning of signs, and a first move on the number line.
  const LADDER = [null, ['add2', 'sub2', 'fixadd', 'word2', 'bank3'], ['subneg', 'subneg', 'fixsub', 'word3', 'brk', 'add3', 'phrase'], ['mul', 'div', 'fixmul', 'mul3', 'cards'], ['bidmas1', 'bidmas2', 'power', 'quiz', 'sqbr', 'cool']];
  function race() {
    const kinds = shuffle([pick(['great', 'order', 'read']), pick(['mag', 'integer', 'meaning', 'between']), pick(['jump', 'add1'])]);
    for (let l = 1; l < 5; l++) kinds.push(...shuffle([...LADDER[l]]).slice(0, 3));
    return kinds.map(k => build(k));
  }

  // Practice: questions whose wrong answers include the player's own mistakes,
  // most common first, starting with the kind of question where it happened.


  // Shared by every topic: build one question, a practice set from a player's mistakes, and a summary.
  function kit(KINDS, TAGS, SKILLS) {
    function build(kind, focus) {
      const K = KINDS[kind];
      for (let t = 0; t < 600; t++) {
        const r = K.make();
        if (!r) continue;
        const all = [[r.ans, null], ...r.wrong];
        if (new Set(all.map(o => show(o[0]))).size < 3) continue;
        if (focus && !r.wrong.some(o => o[1] === focus)) continue;
        const opts = shuffle(all.map(([v, tag]) => ({ v, t: K.plus && typeof v === 'number' && v > 0 ? '+' + v : show(v), tag })));
        return { kind, lvl: K.lvl, skill: K.skill, long: K.long || 0, text: r.text, opts, ans: opts.findIndex(o => o.tag === null), d: r.d, focus: focus || null };
      }
      throw new Error(`No ${kind} question for ${focus}`);
    }
    function practice(log, N = 10) {
      const cnt = {}, seen = {};
      for (const e of log) {
        if (e.ok || !e.tag) continue;
        cnt[e.tag] = (cnt[e.tag] || 0) + 1;
        const s = (seen[e.tag] = seen[e.tag] || []);
        if (!s.includes(e.kind)) s.push(e.kind);
      }
      const tags = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, N);
      if (!tags.length) return null;
      const tot = tags.reduce((s, t) => s + cnt[t], 0);
      const left = tags.map(t => ({ t, n: Math.max(1, Math.round((N * cnt[t]) / tot)) }));
      let sum = left.reduce((s, x) => s + x.n, 0);
      while (sum > N) {
        const x = [...left].reverse().find(y => y.n > 1);
        if (!x) break;
        x.n--; sum--;
      }
      while (sum < N) { left[0].n++; sum++; }
      const kinds = {}, idx = {};
      for (const t of tags) { kinds[t] = [...seen[t], ...TAGS[t].kinds.filter(k => !seen[t].includes(k))]; idx[t] = 0; }
      const most = live => live.reduce((b, x) => (x.n > b.n ? x : b));
      const out = [];
      let lastT = null, runT = 0;
      while (out.length < N) {
        const live = left.filter(x => x.n > 0);
        if (!live.length) break;
        let best = most(live);
        if (best.t === lastT && runT >= 2) {
          const alt = live.filter(x => x.t !== lastT);
          if (alt.length) best = most(alt);
        }
        best.n--;
        runT = best.t === lastT ? runT + 1 : 1;
        lastT = best.t;
        const ks = kinds[best.t], p1 = out[out.length - 1], p2 = out[out.length - 2];
        const third = k => !!(p1 && p2 && p1.kind === k && p2.kind === k); // never three of one kind in a row
        let kind = null;
        for (let j = 0; j < ks.length; j++) {
          const k = ks[(idx[best.t] + j) % ks.length];
          if (!third(k)) { kind = k; idx[best.t] = (idx[best.t] + j + 1) % ks.length; break; }
        }
        if (kind) out.push(build(kind, best.t));
        else {
          const sk = KINDS[ks[0]].skill;
          out.push(build(pick(Object.keys(KINDS).filter(k => KINDS[k].skill === sk && !third(k)))));
          best.n++;
        }
      }
      return out;
    }
    function summary(log) {
      const skills = SKILLS.map(name => ({ name, right: 0, total: 0 }));
      const cnt = {};
      for (const e of log) {
        const s = skills[e.skill];
        s.total++;
        if (e.ok) s.right++;
        else if (e.tag) cnt[e.tag] = (cnt[e.tag] || 0) + 1;
      }
      const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3)
        .map(t => ({ tag: t, n: cnt[t], name: TAGS[t].name, tip: TAGS[t].tip }));
      return { right: log.filter(e => e.ok).length, total: log.length, skills: skills.filter(s => s.total), top };
    }
    return { build, practice, summary };
  }
  const { build, practice, summary } = kit(KINDS, TAGS, SKILLS);

  // Number line as an SVG string. 0 is always labelled.
  let uid = 0;
  function numberLine(o) {
    const dots = o.dots || [], gaps = o.gaps || [], j = o.jump;
    const vals = [0, ...dots.map(d => d.v)];
    if (j) vals.push(j.from, j.to);
    gaps.forEach(g => vals.push(g.from, g.to));
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const raw = Math.max(hi - lo, 6);
    const step = raw <= 14 ? 1 : raw <= 30 ? 2 : raw <= 70 ? 5 : 10;
    lo = Math.floor((lo - step) / step) * step;
    hi = Math.ceil((hi + step) / step) * step;
    const Wd = 440, L = 20, R = Wd - 20, Yl = o.car ? 92 : 64, Hv = o.car ? 150 : 122, id = 'ah' + ++uid;
    const X = v => +(L + ((v - lo) * (R - L)) / (hi - lo)).toFixed(1);
    const every = (hi - lo) / step > 14 ? 2 : 1;
    let topY = 0, s = `<svg viewBox="__VB__" class="nl${o.car ? ' tall' : ''}" role="img" aria-label="Number line"><defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="ahd"/></marker></defs>`;
    s += `<line x1="${L - 12}" y1="${Yl}" x2="${R + 12}" y2="${Yl}" class="ax"/>`;
    for (let v = lo, i = 0; v <= hi; v += step, i++) {
      const x = X(v), z = v === 0;
      s += `<line x1="${x}" y1="${Yl - (z ? 10 : 6)}" x2="${x}" y2="${Yl + (z ? 10 : 6)}" class="${z ? 'tk0' : 'tk'}"/>`;
      if (z || i % every === 0) s += `<text x="${x}" y="${Yl + 27}" class="${z ? 't0' : 'tl'}">${fmt(v)}</text>`;
    }
    const arc = (a, b, label, cls) => {
      const x1 = X(a), x2 = X(b), h = Math.min(36, 14 + abs(x2 - x1) * 0.12), xm = (x1 + x2) / 2, y0 = Yl - (o.car ? 44 : 9);
      topY = Math.min(topY, y0 - h - 7 - 18);
      return `<path d="M${x1} ${y0} Q${xm} ${y0 - 2 * h} ${x2} ${y0}" class="${cls}" marker-end="url(#${id})"/><text x="${xm}" y="${y0 - h - 7}" class="${cls}l">${label}</text>`;
    };
    gaps.forEach(g => { s += arc(g.from, g.to, g.label, 'gp'); });
    if (j) s += arc(j.from, j.to, j.label, 'jp');
    const labs = dots.map(d => ({ x: X(d.v), d })).sort((a, b) => a.x - b.x);
    for (let i = 1; i < labs.length; i++) if (labs[i].x - labs[i - 1].x < 26) labs[i].lx = (labs[i - 1].lx || labs[i - 1].x) + 26;
    labs.forEach(l => { s += `<circle cx="${l.x}" cy="${Yl}" r="7" class="d-${l.d.c}"/><text x="${l.lx || l.x}" y="${Yl + 50}" class="dl d-${l.d.c}">${fmt(l.d.v)}</text>`; });
    if (o.car) {
      const c = o.car, x1 = X(c.from), x2 = X(c.to), dur = (1.6 + Math.min(1.6, abs(x2 - x1) / 220)).toFixed(2);
      s += `<g class="car" transform="translate(${x1} 0)"><animateTransform attributeName="transform" type="translate" values="${x1} 0;${x1} 0;${x2} 0" keyTimes="0;0.4;1" dur="${dur}s" begin="0.3s" fill="freeze"/>`
        + `<g transform="translate(0 ${Yl - 8}) scale(${c.face < 0 ? -1.3 : 1.3} 1.3)"><rect x="-13" y="-18" width="22" height="12" rx="4" class="kb"/><path d="M8 -17 L17 -10 L8 -7 Z" class="kb"/>`
        + `<circle cx="-4" cy="-22" r="5.5" class="kh"/><circle cx="-8" cy="-4.5" r="4.5" class="kw"/><circle cx="6" cy="-4.5" r="4.5" class="kw"/></g></g>`;
    }
    return s.replace('__VB__', `0 ${topY} ${Wd} ${Hv - topY}`) + '</svg>';
  }

  const rule = (x, op, y, r) => {
    const w = n => `<b class="${n < 0 ? 'neg' : 'pos'}">${n < 0 ? 'negative' : 'positive'}</b>`;
    return `<p class="rule">${w(x)} ${op} ${w(y)} = ${w(r)}</p>`;
  };
  // Pictorial for order of operations: the part done first sits in a box with its value under it.
  const boxed = (before, inner, note, after, then) =>
    `<p class="grp">${before ? `<span>${before}</span>` : ''}<span class="box"><span>${inner}</span><small>${note}</small></span>${after ? `<span>${after}</span>` : ''}</p>${then.map(t => `<p class="then">${t}</p>`).join('')}`;

  // Feedback for the option the player chose: why (matches the mistake),
  // then Concrete, Pictorial and Abstract.
  function explain(q, ci) {
    const o = q.opts[ci], tag = o.tag, d = q.d, ans = q.opts[q.ans].v, k = q.kind;
    const out = { why: '', concrete: '', pictorial: '', abstract: '', fix: 'Your turn: tap the right answer.' };
    const say = t => { out.why += t; };
    if (d.said !== undefined && o.v === d.said) say(`That is ${d.name}'s answer. `);
    if (k === 'great') {
      const g = d.mode === 'greatest', negs = d.nums.filter(v => v < 0).sort((a, b) => b - a);
      if (tag === 'digit') say(g ? `${fmt(o.v)} has the bigger digit, but it is further left. Further right is greater.` : `${fmt(o.v)} has the smaller digit, but ${fmt(ans)} is further left. Further left is smaller.`);
      else if (tag === 'zero') say(`Every negative number is less than 0. ${fmt(ans)} is the furthest left.`);
      else if (tag === 'compare') say(`${fmt(o.v)} is left of ${fmt(ans)} on the number line, so it is smaller.`);
      else say(g ? `${fmt(ans)} is the furthest right, so it is the greatest.` : `${fmt(ans)} is the furthest left, so it is the smallest.`);
      out.concrete = g ? `Think of temperatures: ${fmt(ans)} °C is warmer than ${fmt(negs[negs.length - 1])} °C.` : `Think of temperatures: ${fmt(ans)} °C is colder than ${fmt(negs[0])} °C.`;
      out.pictorial = numberLine({ dots: d.nums.map(v => ({ v, c: v === ans ? 'ok' : v === o.v && tag ? 'bad' : 'plain' })) });
      out.abstract = `${g ? 'Greatest' : 'Smallest'}: ${fmt(ans)}`;
    } else if (k === 'order') {
      const negs = d.nums.filter(v => v < 0).sort((a, b) => b - a);
      if (tag === 'reverse') say(d.desc ? 'Greatest is furthest right. Start from the right end of the number line.' : 'Least is furthest left. Start from the left end of the number line.');
      else if (tag === 'digit') say(`${fmt(negs[1])} has the bigger digit, but it is further left. So ${fmt(negs[1])} is less than ${fmt(negs[0])}.`);
      else say(d.desc ? 'Read the number line from right to left.' : 'Read the number line from left to right.');
      out.concrete = `Think of temperatures: ${fmt(negs[1])} °C is colder than ${fmt(negs[0])} °C.`;
      out.pictorial = numberLine({ dots: d.nums.map(v => ({ v, c: 'start' })) });
      out.abstract = `${d.desc ? 'Greatest to least' : 'Least to greatest'}: ${show(ans)}`;
    } else if (k === 'jump') {
      const end = d.s + d.m, op = d.m > 0 ? '+' : MI;
      if (tag === 'direction') say(`Jumping ${d.m > 0 ? 'right' : 'left'} means you ${d.m > 0 ? 'add' : 'subtract'}: ${fmt(d.s)} ${op} ${abs(d.m)}.`);
      else say(end > 0 ? 'You land above zero, so the answer is positive.' : 'You land below zero, so the answer is negative.');
      out.concrete = `Think of a lift: start at floor ${fmt(d.s)} and go ${d.m > 0 ? 'up' : 'down'} ${abs(d.m)} floors.`;
      out.pictorial = numberLine({ dots: [{ v: d.s, c: 'start' }, { v: end, c: 'ok' }, ...(tag ? [{ v: o.v, c: 'bad' }] : [])], jump: { from: d.s, to: end, label: op + abs(d.m) }, car: { from: d.s, to: end, face: d.m > 0 ? 1 : -1 } });
      out.fix = 'Where does the kart stop? Tap the answer.';
      out.abstract = `${fmt(d.s)} ${op} ${abs(d.m)} = ${fmt(end)}`;
    } else if ((k === 'word2' && d.v === 'gap') || k === 'word3') {
      const gap = d.hi - d.lo;
      if (tag === 'gap') {
        if (k === 'word2') say(`You worked out ${d.hi} ${MI} ${abs(d.lo)}. The fish is below zero, so count down to zero, then past it: ${d.hi} + ${abs(d.lo)} = ${gap}.`);
        else say(`From ${fmt(d.lo)} up to 0 is ${abs(d.lo)}. From 0 up to ${d.hi} is ${d.hi} more. ${abs(d.lo)} + ${d.hi} = ${gap}.`);
      } else if (tag === 'sign') say(k === 'word2' ? 'A distance is never negative.' : d.v === 'rise' ? 'It went up, so the rise is positive.' : 'The cliff top is higher, so the answer is positive.');
      else say('Count to zero, then past it.');
      out.pictorial = numberLine({ dots: [{ v: d.lo, c: 'start' }, { v: d.hi, c: 'start' }], gaps: [{ from: d.lo, to: 0, label: String(abs(d.lo)) }, { from: 0, to: d.hi, label: String(d.hi) }] });
      out.abstract = `${d.hi} ${MI} ${br(d.lo)} = ${d.hi} + ${abs(d.lo)} = ${gap}`;
    } else if (['add1', 'add2', 'sub2', 'fixadd', 'subneg', 'fixsub', 'word2'].includes(k)) {
      const move = d.op === '+' ? d.b : -d.b, end = d.a + move;
      if (tag === 'sign') {
        if (d.v === 'diver') say('She is still below sea level, so the answer is negative.');
        else if (d.v === 'lift') say('The lift ends above floor 0, so the answer is positive.');
        else say(end < 0 ? 'The jump ends below zero, so the answer is negative.' : 'The jump ends above zero, so the answer is positive.');
      } else if (tag === 'direction') {
        if (d.v === 'temp') say(`Falls means go down: ${d.a} ${MI} ${d.b}.`);
        else if (d.v === 'diver') say(`Swims up means go up: ${fmt(d.a)} + ${d.b}.`);
        else if (d.v === 'lift') say(`Goes up means add: ${fmt(d.a)} + ${d.b}.`);
        else say(`Subtracting ${d.b} moves ${d.b} to the left, not the right.`);
      } else if (tag === 'addsizes') say(`The signs are different, so do not add ${abs(d.a)} and ${abs(d.b)}. Find the difference: ${Math.max(abs(d.a), abs(d.b))} ${MI} ${Math.min(abs(d.a), abs(d.b))} = ${abs(end)}.`);
      else if (tag === 'addneg') say(`Adding a negative moves left: ${fmt(d.a)} + ${br(d.b)} = ${fmt(d.a)} ${MI} ${abs(d.b)}.`);
      else if (tag === 'subneg') say(`Subtracting a negative means adding: ${fmt(d.a)} ${MI} ${br(d.b)} = ${fmt(d.a)} + ${abs(d.b)}.`);
      else say('Follow the jump on the number line.');
      const isSubNeg = d.op === MI && d.b < 0, isAddNeg = d.op === '+' && d.b < 0;
      if (!d.v) out.concrete = `<b>Kart model.</b> Start at ${fmt(d.a)}. ${d.op === '+' ? 'Add, so face right' : 'Subtract, so face left'}. ${d.b < 0 ? `${br(d.b)} is negative, so drive <b>backwards</b> ${abs(d.b)}` : `${d.b} is positive, so drive forwards ${d.b}`}. Watch where it stops.`;
      out.fix = 'Where does the kart stop? Tap the answer.';
      const far = tag && abs(o.v - end) <= 30 && o.v !== d.a;
      out.pictorial = numberLine({ dots: [{ v: d.a, c: 'start' }, { v: end, c: 'ok' }, ...(far ? [{ v: o.v, c: 'bad' }] : [])], jump: { from: d.a, to: end, label: (move > 0 ? '+' : MI) + abs(move) }, car: { from: d.a, to: end, face: d.op === '+' ? 1 : -1 } });
      const mid = isSubNeg ? ` = ${fmt(d.a)} + ${abs(d.b)}` : isAddNeg ? ` = ${fmt(d.a)} ${MI} ${abs(d.b)}` : '';
      out.abstract = `${fmt(d.a)} ${d.op} ${br(d.b)}${mid} = ${fmt(end)}`;
    } else if (k === 'mul' || k === 'div' || k === 'fixmul') {
      const { x, y, op } = d, r = op === '×' ? x * y : x / y, same = (x < 0) === (y < 0);
      if (tag === 'wrongop') say(op === '×' ? `× means multiply, not add. ${abs(x)} × ${abs(y)} = ${abs(r)}, then use the sign rule.` : `÷ means divide, not subtract. ${abs(x)} ÷ ${abs(y)} = ${abs(r)}, then use the sign rule.`);
      else say(same ? 'Same signs give a positive answer.' : 'Different signs give a negative answer.');
      const pos = x > 0 ? x : y, neg = x > 0 ? y : x;
      if (op === '×' && !same && pos <= 5) out.concrete = `Think: ${pos} lots of ${br(neg)} is ${Array(pos).fill(br(neg)).join(' + ')} = ${fmt(r)}.`;
      else if (op === '×' && x < 0 && y < 0) out.concrete = `Look at the pattern: ${br(x)} × 1 = ${fmt(x)}, ${br(x)} × 0 = 0, ${br(x)} × (${MI}1) = ${fmt(-x)}. Each step goes up by ${abs(x)}.`;
      else if (op === '÷' && x < 0 && y > 0) out.concrete = `Think: share a debt of $${abs(x)} equally between ${y} people. Each person owes $${abs(r)}.`;
      // Repeated equal jumps from 0 when one number is a small positive count.
      const reps = op === '×' && !same && pos <= 5 && abs(r) <= 45 ? { n: pos, s: neg } : op === '÷' && x < 0 && y > 0 && y <= 6 && abs(x) <= 45 ? { n: y, s: r } : null;
      out.pictorial = reps
        ? numberLine({ dots: [{ v: reps.n * reps.s, c: 'ok' }], gaps: Array.from({ length: reps.n }, (_, i) => ({ from: i * reps.s, to: (i + 1) * reps.s, label: fmt(reps.s) })) }) + rule(x, op, y, r)
        : rule(x, op, y, r);
      out.abstract = `${br(x)} ${op} ${br(y)} = ${fmt(r)}`;
    } else if (k === 'bidmas1') {
      const { p, q: a, r: b, plus } = d, pr = a * b, op = plus ? '+' : MI, res = plus ? p + pr : p - pr;
      if (tag === 'lefttoright') say(`Do × before ${op}. Work out ${br(a)} × ${br(b)} first.`);
      else if (tag === 'signrule') say(`Check the sign: ${br(a)} × ${br(b)} = ${fmt(pr)}.`);
      else if (tag === 'subneg') say(`${fmt(p)} ${MI} ${br(pr)} means ${fmt(p)} + ${abs(pr)}.`);
      else say(`Do × first, then ${plus ? 'add' : 'subtract'}.`);
      out.pictorial = boxed(`${fmt(p)} ${op}`, `${br(a)} × ${br(b)}`, `= ${fmt(pr)} first`, '', [`then ${fmt(p)} ${op} ${br(pr)} = ${fmt(res)}`]);
      out.abstract = `${fmt(p)} ${op} ${br(a)} × ${br(b)} = ${fmt(res)}`;
    } else if (k === 'bidmas2') {
      const { p, q: a, r: b, m } = d;
      if (tag === 'lefttoright') say(`Do ÷ before ${MI}. Work out ${br(a)} ÷ ${br(b)} first.`);
      else if (tag === 'subneg') say(`${fmt(p)} ${MI} ${br(m)} means ${fmt(p)} + ${abs(m)}.`);
      else if (tag === 'sign') say(`Check the last step: ${fmt(p)} ${MI} ${m} = ${fmt(p - m)}.`);
      else say('Do ÷ first, then subtract.');
      out.pictorial = boxed(`${fmt(p)} ${MI}`, `${br(a)} ÷ ${br(b)}`, `= ${fmt(m)} first`, '', [`then ${fmt(p)} ${MI} ${br(m)} = ${fmt(p - m)}`]);
      out.abstract = `${fmt(p)} ${MI} ${br(a)} ÷ ${br(b)} = ${fmt(p - m)}`;
    } else if (k === 'read') {
      const { v, L } = d, side = v < 0 ? 'left' : 'right';
      if (tag === 'readleft') say(`${L} is to the ${side} of 0, so it is ${v < 0 ? 'negative' : 'positive'}.`);
      else if (tag === 'ticks') say(`Count the jumps from 0, not the marks. ${L} is ${abs(v)} jump${abs(v) === 1 ? '' : 's'} from 0.`);
      else say(`${L} is ${abs(v)} jump${abs(v) === 1 ? '' : 's'} to the ${side} of 0.`);
      out.concrete = `Lay a thermometer on its side: ${v < 0 ? 'left of 0 is below zero' : 'right of 0 is above zero'}.`;
      out.pictorial = numberLine({ dots: [{ v, c: 'ok' }], gaps: [{ from: 0, to: v, label: String(abs(v)) }] });
      out.abstract = `${L} = ${fmt(v)}`;
    } else if (k === 'between') {
      const { a, b } = d, list = []; for (let n = a + 1; n < b; n++) list.push(n);
      if (tag === 'ends') say(`"Greater than ${fmt(a)}" does not include ${fmt(a)}, and "less than ${b}" does not include ${b}.`);
      else if (tag === 'zeroint') say('0 is an integer too. Count it.');
      else say(`Start just after ${fmt(a)} and stop just before ${b}.`);
      out.concrete = `Stand on ${fmt(a)}. Step right one integer at a time, and stop before ${b}.`;
      out.pictorial = numberLine({ dots: [{ v: a, c: 'plain' }, ...list.map(v => ({ v, c: 'ok' })), { v: b, c: 'plain' }] });
      out.abstract = `${list.map(fmt).join(', ')}: count = ${list.length}`;
    } else if (k === 'add3') {
      const { a, b, c, o1, o2 } = d, rm = (o, n) => ((o === '+') === (n > 0) ? '+' : MI);
      const e1 = a + (o1 === '+' ? b : -b);
      if (tag === 'brackets') say(`Look at the two signs that touch, one pair at a time: ${o1} (${b < 0 ? MI : '+'}) and ${o2} (${c < 0 ? MI : '+'}).`);
      else if (tag === 'sign') say(`Check the sign: the answer is ${ans > 0 ? 'above' : 'below'} zero.`);
      else say('Remove the brackets one pair at a time.');
      out.concrete = `<b>Kart model.</b> Start at ${fmt(a)}. Make two moves, one for each bracket. Watch where it stops.`;
      out.pictorial = numberLine({ dots: [{ v: a, c: 'start' }, { v: ans, c: 'ok' }], gaps: [{ from: a, to: e1, label: rm(o1, b) + abs(b) }, { from: e1, to: ans, label: rm(o2, c) + abs(c) }] });
      out.abstract = `${fmt(a)} ${rm(o1, b)} ${abs(b)} ${rm(o2, c)} ${abs(c)} = ${fmt(ans)}`;
    } else if (k === 'phrase') {
      const { x, y } = d;
      if (tag === 'fromorder') say(`"Subtract ${fmt(x)} from ${fmt(y)}" means ${fmt(y)} ${MI} ${br(x)}. Start with ${fmt(y)}.`);
      else if (tag === 'subneg') say(`Subtracting a negative moves right: ${MI} (${fmt(x)}) is the same as + ${abs(x)}.`);
      else if (tag === 'sign') say(`Check the sign: ${fmt(y)} ${MI} ${x} is ${ans > 0 ? 'above' : 'below'} zero.`);
      else say(`Start with ${fmt(y)}, then subtract ${fmt(x)}.`);
      out.concrete = `<b>Kart model.</b> Start at ${fmt(y)}. Subtract, so face left. ${x < 0 ? `${fmt(x)} is negative, so drive <b>backwards</b>` : 'Drive forwards'} ${abs(x)}. Watch where it stops.`;
      out.pictorial = numberLine({ dots: [{ v: y, c: 'start' }, { v: ans, c: 'ok' }], jump: { from: y, to: ans, label: (ans > y ? '+' : MI) + abs(x) }, car: { from: y, to: ans, face: -1 } });
      out.abstract = x < 0 ? `${fmt(y)} ${MI} (${fmt(x)}) = ${fmt(y)} + ${abs(x)} = ${fmt(ans)}` : `${fmt(y)} ${MI} ${x} = ${fmt(ans)}`;
    } else if (k === 'cards') {
      const { n, give, red, val, cnt } = d, nm = red ? 'red' : 'blue';
      if (tag === 'removeneg') say(`Giving away a negative card takes away a loss, so the total goes up: (${MI}${n}) × (${fmt(val)}) = +${ans}.`);
      else if (tag === 'signrule') say(`${give ? `Giving away is ${MI}${n}` : `Picking up is +${n}`}. A ${nm} card is ${val < 0 ? '' : '+'}${fmt(val)}. Then use the sign rule.`);
      else if (tag === 'wrongop') say(`Each card changes the score by ${fmt(val)}, so multiply: ${n} cards × ${abs(val)}.`);
      else say(`${give ? 'Giving away' : 'Picking up'} ${n} ${nm} cards: ${br(cnt)} × ${br(val)}.`);
      out.concrete = give && red ? `Each red card takes ${abs(val)} points away. Giving it away gives the ${abs(val)} points back.` : `Each ${nm} card is worth ${val > 0 ? '+' : ''}${fmt(val)}. ${give ? 'Giving it away undoes that.' : 'Picking it up adds that.'}`;
      out.pictorial = numberLine({ dots: [{ v: ans, c: 'ok' }], gaps: [...Array(n)].map((_, i) => ({ from: i * (ans / n), to: (i + 1) * (ans / n), label: (ans > 0 ? '+' : MI) + abs(ans / n) })) });
      out.abstract = `(${cnt > 0 ? '+' : MI}${n}) × (${val > 0 ? '+' : MI}${abs(val)}) = ${ans > 0 ? '+' : MI}${abs(ans)}`;
    } else if (k === 'sqbr') {
      const { a, b, c, inner } = d;
      if (tag === 'sqbrk') say(`Work out the square bracket first: ${fmt(b)} ${MI} (${fmt(c)}) = ${fmt(inner)}. Then subtract all of it.`);
      else if (tag === 'sign') say(`Check the sign: ${fmt(a)} ${MI} ${br(inner)} is ${ans > 0 ? 'above' : 'below'} zero.`);
      else say('Work out the square bracket first.');
      out.pictorial = boxed(`${fmt(a)} ${MI}`, `[${fmt(b)} ${MI} (${fmt(c)})]`, `= ${fmt(inner)} first`, '', [`then ${fmt(a)} ${MI} ${br(inner)} = ${fmt(ans)}`]);
      out.abstract = `${fmt(a)} ${MI} [${fmt(b)} + ${abs(c)}] = ${fmt(a)} ${MI} ${br(inner)} = ${fmt(ans)}`;
    } else if (k === 'cool') {
      const { v, s, r, t } = d, u = v === 'drink' ? ' °C' : ' m';
      if (tag === 'direction') say(`${v === 'drink' ? 'Cooling' : 'Going down'} is negative: each minute is ${MI}${r}, so take ${t * r} away.`);
      else if (tag === 'sign') say(`Check the sign: ${fmt(s)} ${MI} ${t * r} is ${ans > 0 ? 'above' : 'below'} zero.`);
      else say(`Each minute is ${MI}${r}. Multiply first, then add.`);
      out.concrete = `Each minute takes ${r}${u} away. ${t} minutes take ${t * r}${u} away.`;
      out.pictorial = numberLine({ dots: [{ v: s, c: 'start' }, { v: ans, c: 'ok' }], gaps: [{ from: s, to: ans, label: `${t} × (${MI}${r})` }] });
      out.abstract = `${fmt(s)} + ${t} × (${MI}${r}) = ${fmt(s)} ${MI} ${t * r} = ${fmt(ans)}`;
    } else if (k === 'mag') {
      const g = d.big;
      if (tag === 'magvalue') say(`${fmt(o.v)} is ${o.v > ans ? 'the greater number' : 'a number'}, but magnitude means distance from 0. ${fmt(ans)} is ${abs(ans)} units from 0.`);
      else say(`Magnitude means distance from 0. Ignore the sign.`);
      out.concrete = `Think of steps from 0: ${d.nums.map(v => `${fmt(v)} is ${abs(v)} step${abs(v) === 1 ? '' : 's'} away`).join(', ')}.`;
      out.pictorial = numberLine({ dots: d.nums.map(v => ({ v, c: v === ans ? 'ok' : v === o.v && tag ? 'bad' : 'plain' })), gaps: [{ from: 0, to: ans, label: String(abs(ans)) }] });
      out.abstract = `${g ? 'Greatest' : 'Smallest'} magnitude: ${fmt(ans)} (${abs(ans)} from 0)`;
    } else if (k === 'integer') {
      if (tag === 'integer') say(`${fmt(o.v)} is negative, but it is not a whole number, so it is not an integer.`);
      else if (tag === 'zerosign') say('0 is neither positive nor negative.');
      else say('A negative integer is a whole number less than 0.');
      out.concrete = `Integers are whole numbers: ..., ${MI}3, ${MI}2, ${MI}1, 0, 1, 2, 3, ...`;
      out.pictorial = numberLine({ dots: d.nums.map(v => ({ v, c: v === ans ? 'ok' : v === o.v && tag ? 'bad' : 'plain' })) });
      out.abstract = `${fmt(ans)} is a negative integer.`;
    } else if (k === 'meaning') {
      say(tag ? `Opposite meanings take opposite signs. ${d.given[0].toUpperCase() + d.given.slice(1)} is ${d.sg > 0 ? '+' : MI}, so ${d.asked} is ${d.sg > 0 ? MI : '+'}. The size is ${d.b}.` : 'Opposite meanings take opposite signs.');
      out.concrete = `${d.given[0].toUpperCase() + d.given.slice(1)} and ${d.asked} go in opposite directions.`;
      out.pictorial = numberLine({ dots: [{ v: d.sg * d.a, c: 'start' }, { v: ans, c: 'ok' }] });
      out.abstract = `${d.asked[0].toUpperCase() + d.asked.slice(1)}: ${ans > 0 ? '+' : MI}${d.b}`;
    } else if (k === 'brk') {
      const s = d.inner > 0 ? '+' : MI, end = d.a + (d.same ? d.b : -d.b);
      if (tag === 'brackets') say(`Look at the two signs that touch: ${d.op} and ${s}. ${d.same ? 'Same signs give +' : `Different signs give ${MI}`}.`);
      else if (tag === 'firstnum') say(`Only the two signs that touch change. ${fmt(d.a)} keeps its sign.`);
      else say(`Look at the two signs that touch. ${d.same ? 'Same signs give +' : `Different signs give ${MI}`}.`);
      out.concrete = `<b>Kart model.</b> Start at ${fmt(d.a)}. ${d.op === '+' ? 'Add, so face right' : 'Subtract, so face left'}. ${d.inner < 0 ? `(${MI}${d.b}) is negative, so drive <b>backwards</b>` : `(+${d.b}) is positive, so drive forwards`} ${d.b}. Watch where it stops.`;
      out.pictorial = numberLine({ dots: [{ v: d.a, c: 'start' }, { v: end, c: 'ok' }], jump: { from: d.a, to: end, label: (d.same ? '+' : MI) + d.b }, car: { from: d.a, to: end, face: d.op === '+' ? 1 : -1 } });
      out.abstract = `${fmt(d.a)} ${d.op} (${s}${d.b}) = ${ans} = ${fmt(end)}`;
    } else if (k === 'bank3') {
      const { x, y, z } = d, t = x + y + z;
      if (tag === 'sign') say(`Add the three changes: the total is ${t > 0 ? 'above' : 'below'} zero, so the overall change is ${t > 0 ? 'positive' : 'negative'}.`);
      else if (tag === 'direction') say(`The last change is +${z}, so add it. Do not take it away.`);
      else say('Add the three changes. Keep each sign.');
      out.concrete = d.v === 'bank' ? 'Think of your money: two months it goes down, one month it goes up.' : d.v === 'lift' ? 'The floors make a number line standing up: G/F is 0, B1 is ' + MI + '1.' : 'Two changes go down and one goes up. Which is bigger?';
      out.pictorial = numberLine({ dots: [{ v: t, c: 'ok' }], gaps: [{ from: 0, to: x, label: fmt(x) }, { from: x, to: x + y, label: fmt(y) }, { from: x + y, to: t, label: '+' + z }] });
      out.abstract = `(${fmt(x)}) + (${fmt(y)}) + (+${z}) = ${fmt(t)}`;
    } else if (k === 'mul3') {
      const { x, y, z, k: neg } = d, p = x * y * z;
      if (tag === 'count') say(`Count the negative numbers: there ${neg === 1 ? 'is 1' : `are ${neg}`}. ${neg % 2 ? `An odd number of negatives gives ${MI}` : 'An even number of negatives gives +'}.`);
      else if (tag === 'wrongop') say(`× means multiply, not add. ${abs(x)} × ${abs(y)} × ${abs(z)} = ${abs(p)}, then count the negatives.`);
      else say('Multiply the sizes, then count the negative signs.');
      out.pictorial = boxed('', `${br(x)} × ${br(y)}`, `= ${fmt(x * y)} first`, `× ${br(z)}`, [`then ${br(x * y)} × ${br(z)} = ${fmt(p)}`]);
      out.abstract = `${br(x)} × ${br(y)} × ${br(z)} = ${fmt(p)}`;
    } else if (k === 'quiz') {
      const { a, b, r, w } = d, t = r * a - w * b;
      if (tag === 'signrule') say(`A wrong answer scores ${MI}${b}. ${w} × (${MI}${b}) = ${MI}${w * b}, not +${w * b}.`);
      else if (tag === 'sign') say(`Check the sign: ${r * a} ${MI} ${w * b} is ${t > 0 ? 'above' : 'below'} zero.`);
      else say('Multiply first, then add.');
      out.concrete = `${r} right answers win ${r * a} marks. ${w} wrong answers lose ${w * b} marks.`;
      out.pictorial = numberLine({ dots: [{ v: t, c: 'ok' }], gaps: [{ from: 0, to: r * a, label: '+' + r * a }, { from: r * a, to: t, label: MI + w * b }] });
      out.abstract = `${r} × (+${a}) + ${w} × (${MI}${b}) = ${r * a} ${MI} ${w * b} = ${fmt(t)}`;
    } else if (k === 'power') {
      const { a, n, brk, c, base, head } = d, res = base + c;
      if (tag === 'power') say(!brk ? `The power is only on the ${a}. The ${MI} sign stays outside: ${MI}${a}${sup(n)} = ${MI}(${a} × ${a}).` : n === 2 ? `The brackets mean all of ${fmt(-a)} is squared. Two negatives multiply to a positive.` : 'Three negatives multiplied give a negative.');
      else if (tag === 'power2') say(brk ? `(${fmt(-a)})${sup(n)} means ${Array(n).fill(br(-a)).join(' × ')}, not ${br(-a)} × ${n}.` : `${a}${sup(n)} means ${Array(n).fill(a).join(' × ')}, not ${a} × ${n}.`);
      else say('Work out the power first.');
      const first = brk ? `(${fmt(-a)})${sup(n)} = ${Array(n).fill(br(-a)).join(' × ')} = ${fmt(base)}` : `${MI}${a}${sup(n)} = ${MI}(${Array(n).fill(a).join(' × ')}) = ${fmt(base)}`;
      out.pictorial = boxed('', head, `= ${fmt(base)} first`, tail(c), [first, `then ${fmt(base)} ${tail(c)} = ${fmt(res)}`]);
      out.abstract = `${head} ${tail(c)} = ${fmt(res)}`;
    }
    return out;
  }

  function hint(q) {
    const d = q.d, k = q.kind;
    if (k === 'great') return d.mode === 'greatest' ? 'Picture a number line. The greatest number is furthest right.' : 'Picture a number line. The smallest number is furthest left.';
    if (k === 'order') return d.desc ? 'Greatest first: start from the right end of the number line.' : 'Least first: start from the most negative number, at the left end.';
    if (k === 'jump') return `Right means add. Left means subtract. Count ${abs(d.m)} steps from ${fmt(d.s)}.`;
    if ((k === 'word2' && d.v === 'gap') || k === 'word3') return 'Count up to zero, then past it. Add the two parts.';
    if (k === 'word2') return d.op === '+' ? 'Going up means add.' : 'Going down means subtract.';
    if (['add1', 'add2', 'sub2', 'fixadd', 'subneg', 'fixsub'].includes(k)) return `Kart model: start at ${fmt(d.a)}. ${d.op === '+' ? 'Add, so face right' : 'Subtract, so face left'}. ${d.b < 0 ? `${br(d.b)} is negative, so drive backwards` : `${d.b} is positive, so drive forwards`} ${abs(d.b)}.`;
    if (k === 'mul' || k === 'div' || k === 'fixmul') return `Size first: ${abs(d.x)} ${d.op} ${abs(d.y)}. Then the sign: same signs give +, different signs give ${MI}.`;
    if (k === 'bidmas1') return `Do × first: ${br(d.q)} × ${br(d.r)}. Then ${d.plus ? 'add' : 'subtract'}.`;
    if (k === 'bidmas2') return `Do ÷ first: ${br(d.q)} ÷ ${br(d.r)}. Then subtract.`;
    if (k === 'read') return 'Count the jumps from 0. Left of 0 is negative.';
    if (k === 'between') return 'Leave out both end numbers. Remember 0 is an integer.';
    if (k === 'add3') return `Remove the brackets one pair at a time: same signs give +, different signs give ${MI}.`;
    if (k === 'phrase') return '"Subtract A from B" means B − A. Start with B.';
    if (k === 'cards') return `Picking up is +, giving away is ${MI}. Multiply by the card's score.`;
    if (k === 'sqbr') return 'Work out the square bracket first.';
    if (k === 'cool') return `Each minute is a negative change. Multiply first, then add.`;
    if (k === 'mag') return 'Magnitude is the distance from 0. Ignore the signs and compare the sizes.';
    if (k === 'integer') return 'An integer is a whole number. Is 0 positive or negative?';
    if (k === 'meaning') return 'Opposite meanings take opposite signs.';
    if (k === 'brk') return `Look at the two signs that touch. Same signs give +. Different signs give ${MI}.`;
    if (k === 'bank3') return 'Start at 0 on the number line. Make the three moves, keeping each sign.';
    if (k === 'mul3') return `Multiply the sizes. Then count the negative signs: even gives +, odd gives ${MI}.`;
    if (k === 'quiz') return `Right answers: number × (+${d.a}). Wrong answers: number × (${MI}${d.b}). Then add.`;
    if (k === 'power') return d.brk ? `The brackets mean ${fmt(-d.a)} is multiplied by itself ${d.n} times.` : `The power is only on the ${d.a}. The ${MI} sign stays outside.`;
    return 'Picture the number line.';
  }

  globalThis.RallyEngine = { hint, MI, fmt, br, show, KINDS, TAGS, SKILLS, LEVELS, build, race, practice, summary, explain, numberLine, kit, rnd, pick, nz, shuffle, sup, topic: 'dn', NAME: 'Directed numbers' };
})();
