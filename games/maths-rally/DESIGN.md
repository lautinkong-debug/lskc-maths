# Number Line Rally: two-player design note

## Who plays, where
- Two students share one iPad (on a desk, landscape or portrait) or stand side by side at an interactive whiteboard.
- The class watches. Most students can't reach the top of a whiteboard, so everything a player taps sits in the bottom part of their half. Only the teacher's pause button sits at the top.

## Core loop (each round)
1. Both players get a question at the same moment. The two questions are the same type and level, with different numbers, so it's fair and they can't copy.
2. Each player taps A, B or C at the bottom of their half, and their kart steers into that lane. They can change their mind until the gates arrive.
3. "Go!" means "I'm sure". When both players have pressed Go, the gates come at once. Otherwise they arrive when the timer ends.
4. Right answer: star burst, turbo flames, the kart surges ahead. Wrong answer: the kart spins, and the Concrete, Pictorial and Abstract feedback card opens in that player's half only.
5. The next round starts when both players are ready. A player who is waiting sees "Waiting for Pip…".

## Fairness and motivation
- Distance comes only from right answers, so the winner is the player with more right answers. A tie is a "Photo finish! You both win!".
- There is no speed bonus, so a slower thinker is never punished for taking time.
- Every player leaves with something to be proud of. Badges include Perfect lap, Hot streak, Sign rule star, Getting stronger and Race finisher.
- One player: the podium message says how many more right answers would reach the podium.

## Characters
- There are 8 original animal racers, each with its own kart colour and a short line: Bao (panda), Pip (penguin), Mango (fox), Coco (cat), Zip (robot), Shelly (turtle), Rex (dinosaur), Lulu (bunny).
- The choice is only for looks, so nobody gets an advantage.
- Each racer's face reacts during the race: happy, yay (right), oops (wrong), and sunglasses on a streak of 3 or more.
- In two players, a racer taken by one player is marked for the other.

## Screens
- Start: choose 1 or 2 players, speed, sound and full screen.
- Choose racers: each half has its own grid, and the kart on the road behind it updates live. "Ready!" on both starts the race.
- Countdown: traffic lights, 3, 2, 1, GO!
- Race: split screen. The middle strip holds pause, sound and a race track with both faces moving towards the flag. The leader wears a crown.
- Lap banners: "Lap 2!" and "Final lap!". When the lead changes, the new leader sees "You take the lead!".
- Finish: the leader's finish line is nearer, so the leader really crosses first. Then confetti, a podium and a report card for each player.
- Practise our mistakes: each player gets 10 questions on their own mistakes. A player with no mistakes gets a Level 2 to 5 challenge set.

## iPad and whiteboard technical rules
- Buttons react on touch-down, not on release, so two students can tap at the same moment on a multi-touch board.
- Pinch zoom, double-tap zoom, long-press menus and text selection are blocked in the game area. Panels still scroll.
- Sizes are set from each half's own width and height, so a 1920 × 1080 board, an iPad half and a phone all scale correctly.
- The drawing resolution has a pixel budget, and quality drops automatically if frames run slow (for 4K boards and old Android boards).
- The screen is kept awake during a race where the browser allows it. The game auto-pauses when the tab is hidden.
- Keyboard for laptops: player 1 uses A S D to steer and W for Go or Got it. Player 2 uses J K L and I. One player uses ← → or A B C, Space and Enter. P pauses.


## Round 3 (2026-12-11): every tap does something, every mistake gets fixed

Why: in two-player mode Go only worked once both players had pressed it, so one press looked broken.

- **Go = zoom now.** Go sends only your own kart to the gates at once. Each player runs their own clock (the same time limit for both). Whoever answers first sees "Waiting for …".
- **Speed comes only from right answers.** Right +1.75, wrong +1. Right with Go: **Turbo** +0.35. Two players: a right answer by the player who is 1.5 or more behind adds **Slipstream** +0.35, so mixed-ability pairs stay close.
- **Steer by touch.** Tap a gate sign or a lane on your own road, or tap A, B or C.
- **💡 Help** on every question gives a strategy tip, never the answer, at no cost (`E.hint(q)`). Key H in one-player mode.
- **Fix it.** After a mistake the card shows Concrete and Pictorial. For sums, a kart drives on the number line: *add = face right, subtract = face left; positive = drive forwards, negative = drive backwards*. The student must tap the right answer; then the Abstract line and Got it appear. Keys: A S D / J K L (two players), A B C or 1 2 3 (one player). Reduced motion parks the kart at the answer.
- **Tips** for the first three questions of a session: steering and Go, then Turbo, then Help.
- **Badges:** Turbo driver (8 or more turbos), Mistake fixer (3 or more fixes).
- Tests: `keys3.cjs` (20 checks), `play2.cjs` (sizes), `auto.cjs` (whole races, both modes), `card.cjs` (feedback cards, reduced motion), `big.cjs` (4K board).

## Round 5 (2026-12-11): teach first, retry, chase a computer car

- **Level cards.** Before each level (questions 1, 4, 7, 10, 13) a card shows the rule and a worked example, with the kart driving for levels 2 and 3. About 3.6 s, or 4.6 s with the kart. One-player Go skips it. Not shown in practice rounds.
- **Try one like it.** After a mistake, the next question is the same kind with new numbers: once only, same level only, not in practice rounds.
- **Help adds 5 seconds** (unless Go was already pressed). Help works once per question.
- **Waiting banner** says "Pip is fixing a mistake. Help them think it through!" while the friend is on the feedback card.
- **One player:** "Up to 2nd!" when you pass a computer kart.
- **Computer car (two players, on by default; "Computer car: on/off" on the start menu, saved).** A racer neither player chose (Zip if free). It starts 0.6 ahead. Each round it scores like a right answer about 72% of the time (half with Turbo), 40% when more than 2.5 ahead of the best player and 92% when more than 2.5 behind. It drives on both roads and in the middle strip (CPU token). Ranks are 1st to 3rd; results show a podium of three and a "Beat Zip" badge.

## Round 6 (2026-12-11): question types from Chapter 2 (Book 1A)

Matched to the school's Lesson Worksheets 2.1 to 2.3 (same sections and contexts). Wording and numbers are our own: the textbook licence only allows teachers' notes shown in lessons, so its questions are not copied.

| New kind | Level | From | Mistake tags |
|---|---|---|---|
| \`mag\` greatest / smallest magnitude | 1 | WS 2.1 Part 0 | magvalue |
| \`integer\` which is a negative integer (with 0 and a decimal) | 1 | WS 2.1 Part 0/A | integer, zerosign |
| \`meaning\` opposite meanings (Octopus card, floors, °C, bank, marks, north/south) | 1 | WS 2.1 Part B | meaning |
| \`bank3\` overall change of three changes (bank, dolphins, °C) | 2 | WS 2.2 Lesson 3 | sign, direction |
| \`brk\` removing brackets: which is the same as a ± (±b)? | 3 | WS 2.2 Lesson 2 | brackets, firstnum |
| \`mul3\` product of three numbers | 4 | WS 2.3 Lesson 1 | count, wrongop |
| \`quiz\` total score with +a for right, −b for wrong | 5 | WS 2.3 Lesson 4 | signrule, sign |

Level 1 is now one of great/order, one of mag/integer/meaning, and one of jump/add1. \`test-engine.cjs\` recomputes every new answer from the question text (4000 per kind).

## Round 7 (2026-12-11): the rest of the Book 1A Chapter 2 question types

Read from the compressed textbook PDF (image-only; rendered with PyMuPDF and read with Tesseract OCR, scratch only). Question types, contexts and number ranges follow the textbook; wording and numbers are our own, never copied.

| New kind | Level | Textbook place | Mistake tags |
|---|---|---|---|
| `read` what number is at P? (a number line inside the question, only -5, 0, 5 labelled) | 1 | 2.1, Ex 2A Q11, Exam Corner Q1 | readleft, ticks |
| `between` how many integers are greater than a but less than b? | 1 | Ex 2A Q24-25 | ends, zeroint |
| `bank3` lift variant: up, down, up from G/F | 2 | Ex 2B Q30 | sign, direction |
| `add3` three bracketed terms, e.g. (-10) - (+12) + (+6) | 3 | Ex 2B Q21-22, Revision Q17 | brackets, sign |
| `phrase` "Subtract -5 from -15" | 3 | Ex 2B Q17 | fromorder, subneg, sign |
| `cards` blue card +p, red card -r, pick up or give away n cards | 4 | Ex 2C Q19 (removing a negative) | removeneg, signrule, wrongop |
| `sqbr` a - [b - (c)] | 5 | Ex 2B Q27, Revision Q28, Q31 | sqbrk, sign |
| `cool` freezer / diver: start + t x (-r) | 5 | Ex 2C Q37, Revision Q43 | direction, sign |

Race mix: level 1 = one of great/order/read, one of mag/integer/meaning/between, one of jump/add1. Ladder level 3 adds add3 and phrase; level 4 adds cards; level 5 adds sqbr and cool.
Not added (on purpose): decimals and fractions (Ex 2B Q23-26) and time zones (Rev Q46) — slow to do in your head at racing speed; better on paper.
Checks: `test-engine.cjs` recomputes every new answer from the text (for `read`, from the drawing's tick positions); `qshot.cjs` puts chosen kinds first and photographs five screen sizes.

## Round 8 (2026-12-11): a second topic, H.C.F. and L.C.M. (Book 1A Chapter 1)

- The start menu has a **Topic** choice: Directed numbers (Chapter 2) or H.C.F. and L.C.M. (Chapter 1). The choice, and a separate best score for each topic, are saved on the device.
- `engine-hcf.js` is a second engine with the same shape as `engine.js` (`build`, `race`, `practice`, `summary`, `explain`, `hint`, `KINDS`, `TAGS`, `SKILLS`, `LEVELS`, plus `CARDS` for its own level cards). `template.html` keeps `const TOPICS = { dn, hcf }` and swaps the engine. A new topic needs only a new engine file, one entry in `TOPICS`, one button and one `TOPIC_TEXT` entry.
- Questions follow the textbook's sections, question types, contexts and number ranges, in new wording (the textbook pages carry a licence notice, so nothing is copied):

| Level | Kinds | Book 1A Ch 1 section |
|---|---|---|
| 1 Powers and primes | `pow`, `prime`, `divis` | index notation, prime numbers, divisibility tests |
| 2 Prime factors | `fromidx`, `pf`, `lpf` | prime factorisation by short division |
| 3 H.C.F. | `hcf2`, `hcfidx`, `hcf3` | H.C.F. by short division and in index form |
| 4 L.C.M. | `lcm2`, `lcmidx`, `lcm3`, `hl` | L.C.M. by short division and in index form; H.C.F. × L.C.M. = product of the two numbers |
| 5 Word problems | `hcfword`, `lcmword`, `remword` | equal pieces or groups (H.C.F.), happening together again (L.C.M.), remainders |

The question types were matched against Ex 1A Q1–23, the Consolidation Corner, Revision Exercise Q29–34 and the multiple-choice questions.

- Every wrong option has a misconception tag (`timesindex`, `swapbase`, `missrep`, `nothighest`, `hcflcm`, `product`, `whichone`, `remainder`…). The feedback card names it, then shows Concrete (ribbons, counters, karts hopping), Pictorial (short-division ladder, Venn diagram of prime factors, bars, multiples lists) and Abstract (index form).
- `test-hcf.cjs` works every answer out again from the question text a student sees, checks tags, hints, feedback, cards and 3000 races.

## Round 9 (2026-12-11): bug hunt

- Number-line pictures grow upwards when a jump arc is tall, so the jump label (for example +7) is never cut off.
- Ready, the racer choices, the answer chips and Got it on the feedback card now act on a finished tap. A finger that starts on a chip and scrolls the card no longer picks that answer. The race buttons (lanes, Go!, Help) still act on touch-down so two players can tap together.
- Quitting from the pause menu clears the level card, coach tips, help tip and toast, so none of them shows over the menu or the racer picker.
- Long word problems get up to 6 more seconds of reading time (0.25 s for each word over 16).
- In 1 player mode, Go during a level card waits until the card has been up for 1.5 s.
- Player 1 can pick Player 2's racer in 1 player mode; going back to 2 players now gives Player 2 another racer.
- P1 and P2 labels sit on opposite sides of the race strip. The CPU label hides while the computer kart is level with a player (the strip is only 46 px wide on an iPad).
- A double tap on Race again or Practise starts one race.
- Full screen is hidden where the page may not use it (a phone, or a frame without permission).
- Fonts load without blocking the first paint, so slow school Wi-Fi shows the game at once with fallback fonts.
- On landscape screens the start menu drops the lede line so Choose racers fits on a 1024 × 768 iPad.
- Inside a web page frame (the department site), the game scrolls its frame fully on screen when racers are chosen and when a race starts. The site keeps the frame no taller than the screen.
- The menu stays hidden behind "Loading…" until the script has run (`html.booted`). On the live site the buttons arrived before the script, so a first tap on H.C.F. and L.C.M. was lost.

## Round 10 (2026-12-11): a third topic, + − × ÷ (Book 1A Chapter 0)

- The Topic choice has a third button, **+ − × ÷** (Chapter 0: whole numbers, decimals, fractions), for students who need the primary-school arithmetic again. `engine-pri.js` has the same shape as the other two engines and exports `globalThis.RallyPri`.
- All arithmetic is exact: decimals are fractions with a power of 10 below, so nothing is rounded. `work(ex)` works an expression out one operation at a time in the right order; it gives the worked lines, the numbered order of the operators (the Pictorial stage for order of operations) and the value.
- Question types follow Book 1A Chapter 0 (sections 0.1, 0.3 and 0.4, Exercises A, C and D, the Revision Exercise and the multiple-choice questions), in new wording and numbers:

| Level | Kinds | Book 1A Ch 0 section |
|---|---|---|
| 1 Whole numbers | `words`, `colsub`, `mult`, `quorem` | sum, difference, product, quotient; column subtraction; 2-digit × 2-digit; quotient and remainder |
| 2 Order of operations | `order`, `brackets`, `phrase` | left to right, × ÷ before + −, brackets first, word sentences into expressions |
| 3 Decimals | `decadd`, `decsub`, `decmul`, `dec10`, `decdiv` | line up the points, count decimal places, × ÷ by 10/100/1000, make the divisor whole |
| 4 Fractions + − | `fconv`, `fcompare`, `fadd`, `fsub` | mixed ↔ improper, comparing (same denominator), unlike denominators by L.C.M., regrouping mixed fractions |
| 5 Fractions × ÷ and problems | `fmul`, `fdiv`, `fword`, `money`, `mixword` | cancel, reciprocal, mixed fractions first; fraction of an amount, change from money, two-step stories |

- Every wrong option is a real mistake with a tag, for example `smallbig` (smaller digit from larger), `noborrow` (regrouped but the next column not made smaller), `placevalue` and `partial` (2-digit ×), `overshoot`, `multfirst`, `leftright`, `alignright`, `dpline`, `addzero`, `shiftboth`, `addtops`, `denomonly`, `regroup`, `borrowten`, `mixedmul`, `noflip`, `flipfirst`, `onepart`, `askedwhat`, `onestep`, `signs`.
- Feedback pictures: base-ten columns lined up on the decimal point (grey 0s fill empty places), an area model for 2-digit × 2-digit and for mixed × mixed (the 4 parts show what "wholes × wholes, fractions × fractions" misses), bags and left-overs for remainders, a 10 × 10 grid for 0.3 × 0.2, fraction bars cut into L.C.M. pieces, groups of pieces for whole ÷ fraction, bar models for fractions of an amount and for money.
- The topic buttons are in chapter order (+ − × ÷, H.C.F. and L.C.M., Directed numbers), and a first visit opens on + − × ÷. A device remembers the last topic it used. Directed numbers keeps its old best-score key (`best`), so earlier best scores still show.
- Fractions are shown stacked everywhere: in the question, on the answer buttons and chips (`E.fhtml`), and on the gate signs (`signText` in the template draws them on the canvas). Screen readers hear the plain text ("2 5/6").
- Mixed-fraction × and ÷ questions and two-step stories have `long: 2`: they get 40% of the short time on top of the long time (slow speed: 26 s).
- Answers stay short enough for a gate (fraction answers at most 8 characters; denominators of mixed × ÷ answers at most 12, as in the textbook's examples).
- `test-pri.cjs` works every answer out again with its own BigInt fractions from the text a student sees, checks every tag, hint, feedback picture (balanced HTML, the worked lines reach the answer), card and 3000 races, and the textbook's worked examples (48 ÷ 12 × 2 = 8, 5 1/6 − 3 3/4 = 1 5/12, 3 5/9 × 1 7/20 = 4 4/5, 3 3/7 ÷ 1 13/14 = 1 7/9, 2.35 × 1.6 = 3.76, 7.32 ÷ 0.24 = 30.5).

## On the department website

- Source: `games/maths-rally/` (`template.html`, `engine.js`, `engine-hcf.js`, `engine-pri.js`, `build.cjs`, the three engine tests and this note).
- `node games/maths-rally/build.cjs` writes the single page to `public/games/maths-rally/index.html`. Commit both. `tests/unit/maths-rally.test.ts` fails if the built page and the source differ, and runs all three engine tests.
- The Web App `src/apps/maths-rally/` shows the page in a frame; the Student class link opens the page on its own, which is best on iPads.
- The page loads Fredoka and Nunito from Google Fonts. Everything else is in the one file.
