# Handover: keep working on the LSKC Maths website

Written 29 Dec 2026 by Claude Code. It is for the next AI: Codex, or a Claude with no
memory of earlier chats. Read it first. Then read `CLAUDE.md`, `AGENTS.md` and the newest
entries at the top of `PLAN.md`. When something below changes, update this file (see
section 13).

## 1. In one minute

- **What it is.** The Mathematics Department website of S.T.F.A. Lee Shau Kee College in
  Hong Kong. It has two parts:
  - **Web Apps:** interactive teaching tools, one per topic.
  - **Mistakes Book:** correction notes.

  Everything on the site is in English.
- **Who it is for.** Teachers project the apps in class at 1920 × 1080. Students open them
  on iPads, about 32 at once, and on phones.
- **Owner.** Tim, a secondary maths teacher (HKDSE) and a former engineer. He is not a
  professional programmer. He writes in English or Cantonese, often mixed. Reply in plain
  English with short sentences. "Explain in Chinese" means Traditional Chinese (Hong Kong).
- **Live site:** <https://lskc-maths.vercel.app>
- **Code:** <https://github.com/lautinkong-debug/lskc-maths>. The repository is
  **public**, so never put secrets or private links in it. Branch `main` is the truth.
- **A push to `main` goes live.** Vercel builds it for production in a few minutes. There
  is no staging step between the push and the students.
- **State on 30 Dec 2026.** `main` was `c8194a8`, with 16 Web Apps (section 7).

## 2. The owner's rules

Do not break these:

- **Commits and pushes.** Commit only when the owner says so. Never push unless the owner
  explicitly asks.
- **Show first.** When the owner asks to see a change, show it before committing: a local
  link, screenshots or a short demo.
- **Others publish too.** Codex also works on this PC and commits under the owner's name,
  so `main` can move without you. Before you say what is live, check it (section 9).
- **Checks.** Before calling work done, run the type check, lint, unit tests and the
  production build.
- **iPads.** Check the layout at iPad sizes, with no sideways scroll, and watch loading
  time: about 32 iPads load at once.
- **Teaching design:**
  - Teach every idea Concrete → Pictorial → Abstract (CPA), and name the three stages on
    screen.
  - Give the condition first, then the deduction.
  - Even the weakest student should be able to follow each reason and stay motivated.
  - Include assessment.
- **Reviews.** When asked for a review, critique as a student, a teacher, a bug finder, an
  engineer and a DSE curriculum designer.
- **Owner's notes.** Apply every comment in the owner's screenshots, annotated PDFs and
  Word comments.
- **Firebase.** Never write to, deploy to or change rules on the real Firebase project
  unless the owner asks in that session. Develop against the Firebase emulators.
- **Dependencies.** Ask before adding any npm dependency.
- **Wording.** All UI wording goes in `src/lib/copy.ts`.
- **Handover.** Leave notes so the next AI can continue: this file, the decision log at the
  top of `PLAN.md`, or a note in `docs/`.

## 3. Where the code is on the owner's PC

Since 30 Dec 2026 there is **one code folder**. Tim, Claude and Codex all work in it.

| Folder                                             | What it is                                                                                                                                         | Use it?                                                                                     |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `C:\Users\t28ltk\Projects\lskc-maths`              | The code folder: a clone of GitHub on `main`, with `node_modules` and the demo `.env.local`.                                                       | Yes. Start every piece of work here (see below).                                            |
| `C:\Users\t28ltk\Projects\lskc-maths-work\<task>`  | Optional extra copies (git worktrees of the folder above) for when another session is already busy in the code folder.                            | Make one only when you need it. Remove it once its work is on GitHub.                       |
| `C:\Users\t28ltk\Projects\lskc-maths-archive`      | Everything from the old folders that was not on GitHub, the owner's media and teaching files, and the old folders themselves in `old-folders\`. `README.txt` lists it all. | Read only. Never work in it. The owner decides when `old-folders\` is deleted (about 30 Jan 2027). |

**Old paths are retired.** Older notes and sessions may name
`C:\Users\t28ltk\Projects\lskc-maths (Chatgpt)` and its `out\` worktrees
(`circle-release-main`, `errors-in-measurement`, `circle-guided-preview`, `site-ux-preview`),
or the Codex worktrees in `C:\Users\t28ltk\.codex\worktrees\`. Their work is on GitHub or in
the archive, and the folders are moved into `old-folders\`. Do not recreate them.

### Start new work safely

In the code folder, check first that nobody else is working there:

```powershell
cd C:\Users\t28ltk\Projects\lskc-maths
git status
```

- **Clean and on `main`:** work here on a new branch.

  ```powershell
  git pull --ff-only
  git switch -c claude/my-task
  npm ci
  ```

  When the work is on GitHub, go back with `git switch main` and `git pull --ff-only`.

- **Not clean, or on another branch:** another session is working. Leave it alone and make
  your own copy:

  ```powershell
  git fetch origin
  git worktree add ..\lskc-maths-work\my-task -b claude/my-task origin/main
  cd ..\lskc-maths-work\my-task
  Copy-Item ..\..\lskc-maths\.env.local .env.local
  npm ci
  npm run build
  ```

  When its work is on GitHub, remove it from the code folder with
  `git worktree remove ..\lskc-maths-work\my-task`.

Rules for both:

- **`.env.local`** holds only the demo emulator settings (`demo-lskc-maths`), with no
  secrets. If no copy exists, make it from `.env.example`. A spare copy is in the archive:
  `settings\env.local.demo`.
- **Run `npm ci` in each new worktree.** Do not link `node_modules` from another folder.
  Turbopack refuses a `node_modules` junction that points outside the project ("Symlink
  [project]/node_modules is invalid").
- **Build before the type check.** `npx tsc --noEmit` fails on `PageProps` / `LayoutProps`
  in a fresh worktree until a build has made `.next/types`.
- **Other sessions.** Several AI sessions and Codex may work on this PC at the same time.
  Commit only the files you changed. Never stash, reset or switch branches under another
  session's uncommitted work.
- **Git identity.** This PC has no git name or email set. Commit as the owner, like the
  earlier commits, without changing the git config:
  `git -c user.name="Tin Kong Lau" -c user.email="t28ltk@lskc.edu.hk" commit ...`
- **Commit messages** are one plain sentence, for example "Add the Errors in Measurement
  studio to the F2 Web Apps". Claude adds a `Co-Authored-By` line at the end.
- **Two `.claude` folders** (`src\apps\.claude\` and `src\apps\circle-properties\.claude\`)
  hold the owner's preview settings. They are not in git, and this PC lists them in
  `.git/info/exclude`, so `git status` does not show them. Leave them; never commit them.

### The owner's source files outside the repository

| What                                          | Path                                                                                                                                                                                                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Teaching files (worksheets, scripts)          | `G:\My Drive\02_Mathematics\`                                                                                                                                                                                                                              |
| Errors in Measurement studio, original file   | `G:\My Drive\02_Mathematics\F2\04_AI Lesson Worksheet\2A01_Errors in Measurement\LW1.2C_WhyHalfAGap\Precision_Studio_AllInOne_v3.html`                                                                                                                     |
| Paper-folding worksheet (angle at the centre) | `C:\Users\t28ltk\OneDrive\02_PGDE_HKU\EDUC6750 Collaborative lesson inquiry [Section FBI, 2026]\Worksheet - Angle at Centre Twice Angle at Circumference.docx`. Beside it: `Paper folding - Angle at Centre Twice Angle at Circumference.html` and `.mp4`. |
| Stand-alone folding page and its video scripts | `C:\Users\t28ltk\Projects\lskc-maths-archive\media\paper-folding-animation\`                                                                                                                          |
| Circle Lab layout before/after screenshots    | `C:\Users\t28ltk\Projects\lskc-maths-archive\media\circle-calm-layout-screenshots\`                                                                                                                                              |

## 4. Map of the repository

```
src/app/                         Next.js pages (App Router)
  page.tsx                       Home
  forms/[level]/                 One page per form, F1–F6
  apps/page.tsx                  Web Apps index (filter and search)
  apps/[slug]/page.tsx           Hosts one app. Reads appRoutes.ts, never registry.ts
  apps/circle-properties/classroom/  Circle Lab's single-file class page
  challenges/ join/ boards/      Class challenges, student join, class boards
  mistakes-book/ manage/ admin/  Mistakes Book and teacher-only pages
  api/challenges/                Server routes that re-mark challenge answers
src/apps/<slug>/                 One folder per Web App
src/apps/registry.ts             THE list of apps: title, levels, chapter codes, loader
src/apps/appRoutes.ts            slug → title for the server route (a unit test keeps it equal to the registry)
src/apps/challenge-definitions.ts, challenge-runners.ts   Apps with class challenges (now: directed-numbers)
src/components/AppHost.tsx       Frames an app. `classroomPages` gives the "Student class link"
src/components/PresentationFrame.tsx   Presentation mode; apps read it with usePresentation()
src/lib/copy.ts                  All UI wording, one block per app (about 4,900 lines)
public/games/maths-rally/        Built Maths Rally page, served as a static file
public/studios/errors-in-measurement/  The Errors studio page, served as a static file
games/maths-rally/               Maths Rally source, build script and DESIGN.md
scripts/                         Circle Lab and Statistics single-file builds, rules build, seed
tests/unit/ tests/e2e/ tests/rules/ tests/challenges/   Tests
docs/                            One or more notes per app (section 7)
PLAN.md                          Decision log, newest entry at the top
HANDOFF_CIRCLE_LAB.md            Circle Lab handover from November 2026
```

## 5. Commands and checks

The project uses Node 24 (`package.json` pins 24.x). In Windows PowerShell, type `npm.cmd`
if `npm` is blocked.

| Command                                                        | What it does                                                                                                     |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                                  | Builds Circle Lab's single file, then starts the dev server at <http://localhost:3000>.                          |
| `npm run dev:all`                                              | Dev server plus the Firebase emulators (UI at <http://localhost:4000>). Needs Java.                              |
| `npm run build`                                                | Circle Lab single file, then the production build. Always run it before publishing.                              |
| `npm run typecheck`                                            | `tsc --noEmit`                                                                                                   |
| `npm run lint`                                                 | ESLint                                                                                                           |
| `npx prettier --check <your files>`                            | Format check. Check only the files you changed; some older files were never in Prettier style.                   |
| `npm run test`                                                 | Vitest unit tests: 104 files and 3,016 tests passed on `c3a6be1`.                                                |
| `npm run test:rules`, `npm run test:challenges`                | Security-rules and challenge tests. They start their own emulators.                                              |
| `npm run test:e2e`                                             | Main Playwright suite (Chrome; starts `dev:all`).                                                                |
| `npx playwright test --config playwright.<name>.config.ts`     | Per-app browser checks; there is one config per big app in the root folder.                                      |
| `npx playwright test --config playwright.circle-reason.config.ts` | Circle Lab single file, in Edge on port 3217 (builds and serves it itself).                                   |
| `npx playwright test --config playwright.circle-site.config.ts`   | Circle Lab inside the site, in Edge, on `next start -p 3310`. Run `npm run build` first.                      |
| `node scripts/build-circle-lab.mjs`                            | Writes `out/circle-properties/Circle-Lab.html`.                                                                  |
| `node scripts/serve-circle-lab.mjs <port>`                     | Serves that file.                                                                                                |
| `node games/maths-rally/build.cjs`                             | Rebuilds `public/games/maths-rally/index.html` from `games/maths-rally/`.                                        |

Check screens at these sizes:

- 1920 × 1080 (projector)
- 1280 × 800 (laptop)
- 1180 × 820 and 820 × 1180 (iPad)
- 375 × 812 (phone)

At each size, look for no sideways scroll and no console errors. If a browser on this PC
cannot reach `localhost`, use `127.0.0.1`.

## 6. How to add a Web App

### A. A React app (most apps)

1. Make the folder `src/apps/<slug>/`, with `index.tsx` (`"use client"`, default export) and
   `Thumbnail.tsx`.
2. Add one entry to `src/apps/registry.ts`: slug, title, `topicCodes` (textbook chapter
   codes from `docs/topics.md`), levels, strand, summary, thumbnail and
   `load: () => import("./<slug>")`.
3. Add the same slug and title to `src/apps/appRoutes.ts`.
4. Add a wording block to `src/lib/copy.ts`.
5. Add tests in `tests/unit/`, and in `tests/e2e/` when the app is interactive.
6. Add an entry at the top of `PLAN.md`. For a big app, also write a `docs/<slug>.md`.

An app can also offer class challenges: see "Web Apps pattern" in `CLAUDE.md`.

### B. A ready-made single HTML page (the owner's own studios and games)

Two examples: Maths Rally (`6770a57`) and Errors in Measurement (`c3a6be1`).

1. Read the whole file first. Note anything it loads from outside: scripts, styles, fonts
   or `fetch`.
2. Copy it, unchanged, to `public/<group>/<slug>/index.html`.
3. In `src/apps/<slug>/index.tsx`, frame the page in an `<iframe>` that grows taller in
   Presentation mode. Copy `src/apps/errors-in-measurement/index.tsx`.
4. Add the thumbnail, registry entry, `appRoutes.ts` entry and copy block, as in A.
5. Add the page to `classroomPages` in `src/components/AppHost.tsx`. The "Student class
   link" then opens it on its own, which works best on iPads.
6. Add a unit test like `tests/unit/errors-in-measurement.test.ts`. It checks that the page
   loads nothing from outside, and that the listing (form, chapter, title) is right.

**To update the Errors studio later:**

1. Copy the owner's new file over `public/studios/errors-in-measurement/index.html`.
2. Read the new file.
3. Run `npx vitest run tests/unit/errors-in-measurement.test.ts`, then `npm run build`.

## 7. The 16 Web Apps on `main`

| Slug                     | Form  | Chapter codes          | Notes                                                                                                                                          |
| ------------------------ | ----- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `classroom-games` | F1–F6 | 1A01 1A03 1A04 1A07 1A09 2A04 | Classroom game collection. Includes our own Tug of War for H.C.F./L.C.M. (`tug/`, published 30 Dec 2026). |
| `circle-properties`      | F5    | Ch16                   | Circle Lab, the biggest app (section 8).                                                                                                        |
| `linear-equations`       | F1    | 1A04                   | `docs/linear-equations.md`, `docs/linear-equations-pilot.md`                                                                                   |
| `equation-village`       | F1    | 1A04                   | `docs/equation-village-plan.md`, `docs/equation-village-verification.md`                                                                       |
| `algebra-simplification` | F1    | 1A03                   | `docs/algebra-simplification-plan.md`                                                                                                          |
| `polynomials`            | F1    | 1A10                   | `docs/polynomial*.md`, `docs/superpowers/plans/`                                                                                               |
| `surface-area`           | F1    | 1A09                   | `docs/surface-area-*.md`                                                                                                                       |
| `errors-in-measurement`  | F2    | 2A01                   | The owner's single-file studio (15 steps). Its source is on the G: drive (section 3). It has no dark mode.                                      |
| `congruence`             | F2    | 2A05                   | `docs/congruence-games-plan.md`, `docs/congruence-practice.md`                                                                                 |
| `similarity`             | F2    | 2B08                   | `docs/similarity-diagram-clarity.md`, plus many `PLAN.md` entries from October 2026                                                            |
| `statistical-charts`     | F2    | 2A06                   | `docs/statistical-charts-*.md`. Single-file build: `npm run build:statistics`.                                                                 |
| `maths-rally`            | F1    | 1A00 1A01 1A02         | Kart race. Read `games/maths-rally/DESIGN.md`. It keeps its own beach colours and Google Fonts; change that only if the owner asks.              |
| `directed-numbers`       | F1    | 1A02                   | `docs/directed-numbers-textbook.md`. The only app with class challenges.                                                                       |
| `quadratic-explorer`     | F4–F6 | Ch4                    | Early demo app.                                                                                                                                |
| `unit-circle`            | F4–F6 | Ch6                    | Early demo app.                                                                                                                                |
| `inequality-number-line` | F3–F6 | 3A03 Ch13              | Early demo app.                                                                                                                                |

## 8. Circle Lab (F5, Chapter 16)

The code is in `src/apps/circle-properties/`. Read these notes before changing it:

- `HANDOFF_CIRCLE_LAB.md` (root): iPad layout, loading speed, and traps.
- `docs/circle-mastery-path.md`: the Learn path, its stations, CPA and the Chapter test.
- `docs/circle-calm-layout.md`: the calm layout of Explore, Reasons Relay and Reasons Play.
  It says what moved where and why some tests changed.
- `docs/circle-reason-challenge.md`: Reasons Relay.

Where the code is:

- **Learn path:** `path/`. The stations are in `path/stations/` (`s1.ts` …), and the main
  views are `LearnPath.tsx` and `StationView.tsx`.
- **Paper folding** is activity 3 of 5 in Station 3 Discover. Its code is in `path/folding/`:
  - `model.ts`: geometry and timeline
  - `stage.ts`: canvas drawing
  - `FoldingTask.tsx`: controls

  Its wording is `circleFoldingCopy` in `copy.ts`. The browser tests are in
  `tests/e2e/circle-learn.spec.ts`.
- **Class link:** `/apps/circle-properties/classroom` serves the single-file build.
  `npm run build` makes that file first; a bare `next build` does not.

## 9. Publishing and checking what is live

Publish only when the owner asks you to push.

1. Run `git fetch origin`. If `origin/main` has moved, bring your branch up to date and run
   the checks again.
2. Run `git push origin HEAD:main`. It must be a fast-forward. Never force-push.
3. Vercel (project `lskc-maths`, team `lautinkong-4501`) builds the push from GitHub. Do not
   run `vercel deploy`.
4. Check that it is live:

   ```powershell
   git ls-remote origin refs/heads/main
   gh api repos/lautinkong-debug/lskc-maths/commits/<full sha>/status --jq .state
   gh api "repos/lautinkong-debug/lskc-maths/deployments?sha=<full sha>" --jq ".[0].environment"
   ```

   `success` and `Production` mean it is live.
5. Open the changed page on <https://lskc-maths.vercel.app> and check the browser console
   for errors.

## 10. Traps

- **The server route.** `src/app/apps/[slug]/page.tsx` must never import `registry.ts`. Its
  `load` imports would put every app on every app page.
- **`copy.ts`.** Nothing in it may run as it loads: no function calls and no tagged
  templates at the top level. One `String.raw` once put the whole file into every bundle.
- **Firebase on student pages.** A student's app page must not load Firebase. Do not import
  `@/lib/firebase`, `@/lib/authClient` or `@/lib/db/*` at the top of anything that
  `AppHost` or the header uses.
- **Circle Lab grids.** Single-column CSS grids need `grid-template-columns: minmax(0, 1fr)`.
- **Uploaded HTML** in the Mistakes Book is untrusted. Use a sandboxed `<iframe>` and never
  add `allow-same-origin`. The owner's own pages in `public/` are checked by reading them
  before adding them.
- **`AGENTS.md`.** `next dev` rewrites the block between the `nextjs-agent-rules` markers.
  Write your own lines outside that block.
- **Load times on this PC.** NordVPN on this PC distorts throttled measurements (see
  `HANDOFF_CIRCLE_LAB.md`). Running 32 browsers on this PC measures the PC, not iPads.
- **Large files.** A Bash heredoc of a very large file can fail. Write big files with a file
  tool.

## 11. Open items

These are good next jobs for polishing the site. Ask the owner before starting any of them.

- **Real devices.** Test on a real iPad and a real phone. So far, only Edge and Chrome
  emulation has been used.
- **Reasons Relay** still asks four decisions on one screen. Showing one step at a time
  would change how students work, so it is the owner's decision.
- **Reasons Play.** `ReasonPractice.tsx` still has hard-coded English strings. Move them
  into `copy.ts`.
- **Learn path contrast.** In `path/path.module.css`, the stage bands fade the two stages
  that are not current to 55% opacity. Their words are then about 2.7:1 against the
  background, which is below WCAG AA. The guided lessons already solve this: see `.bands li`
  in `lesson-steps.module.css`.
- **Not built yet in Circle Lab:** class results for the teacher, sound, and Chinese help for
  vocabulary.
- **Old labels in the lesson script.** The teacher's printed lesson script may still name
  labels that changed or went: "Settings", "Got it", and "Tools: measurements, snapping and
  sliders".
- **Errors in Measurement** has no dark mode. The frame shows the owner's file as it is.
- **Tug of War** (Classroom games, H.C.F./L.C.M.) was published on 30 Dec 2026. An older,
  uncommitted copy sits in the archive's `old-folders\`: never commit it. Its known trade-off: on a 600 px tall screen the wrong-answer working shrinks to about
  13 px (see the 08/12/2026 entries in `PLAN.md`).
- **Maths Rally test fails now and then.** About one run in five,
  `games/maths-rally/test-pri.cjs` (run by `tests/unit/maths-rally.test.ts`) builds a race in
  which one level shows the same kind of question twice, and fails with "repeated kind in
  level 2". Every answer is still right. Fix the race builder in `games/maths-rally/` so each
  level of three always has three kinds, then rebuild with `node games/maths-rally/build.cjs`.
- **Launch tasks** in the Phase 8 list of `PLAN.md` are still open:
  - Storage CORS
  - the seven `expireAt` TTL policies
  - a check of the join-page privacy notice
  - a full real class challenge on Vercel
  - the Blaze budget alert

  The owner does these in the Firebase console.

## 12. Recent history (newest first)

| Commit    | Date        | What                                                              |
| --------- | ----------- | ----------------------------------------------------------------- |
| `c8194a8` | 30 Dec 2026 | Tug of War for H.C.F./L.C.M. added to Classroom Games |
| `c2320a4` | 30 Dec 2026 | This handover note |
| `c3a6be1` | 17 Dec 2026 | Errors in Measurement studio added to the F2 Web Apps              |
| `6281bda` | 11 Dec 2026 | Maths Rally opens on + − × ÷ for a first visit                     |
| `562c191` | 11 Dec 2026 | Maths Rally third topic: + − × ÷                                   |
| `6770a57` | 11 Dec 2026 | Maths Rally added (directed numbers, H.C.F. and L.C.M.)            |
| `1a4edfa` | 26 Nov 2026 | Paper-folding animation in Circle Lab Station 3                    |
| `2e56dd1` | 16 Nov 2026 | Circle Lab Learn path and calm layout                              |
| `a85dc4a` | 9 Nov 2026  | Circle Lab given marks shown apart from conclusions                |
| `5d65d74` | 9 Nov 2026  | Website organised by form and classroom task                       |

For more, run `git log --oneline origin/main`, and read the top of `PLAN.md`.

## 13. Keep this file true

When you finish a piece of work:

- Keep section 3 true: one code folder. Remove any copy you made in `lskc-maths-work` once
  its work is on GitHub.
- Add any new app to section 7.
- Take finished items out of section 11.
- Add a line to section 12.
- Add an entry at the top of `PLAN.md`.

Write dates as "29 Dec 2026", so they cannot be read the wrong way round.
