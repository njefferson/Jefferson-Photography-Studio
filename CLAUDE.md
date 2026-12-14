# CLAUDE.md — Jefferson-Photography-Studio

## Facts first

Every photograph this app works on is a stacked macro photograph or an infrared photograph, and none is an ordinary visible-light photograph, so a model, a method, a threshold or a figure made on visible-light photographs is untested on these until it is measured on them. This is permanent.

The lines below are what differs from visible light. Each line ends with what fails when it is broken.

1. Infrared: the three channels are not red, green and blue. All three record near-infrared through the converted camera's fixed filter, as three overlapping samples of one band, the red channel the strongest, so a colour in the picture is put there by the balance, the channel swap and the look, and is no evidence of what a thing is (`IR-SCIENCE.md` section 1). Held by `tools/facts-check.mjs`, on an infrared practice raw.
2. Infrared: the white balance the camera recorded is not an infrared white point. On these files it is the camera's daylight default, and a raw developed at it comes out magenta with its green at nothing. The white point is found from the photograph's own data (`IR-SCIENCE.md` section 3). Held by `tools/facts-check.mjs`.
3. Infrared: a raw opens with its balance found from the data and its red and blue exchanged after it. A file the camera rendered opens as the camera made it, and a file with one colour band cannot carry a false-colour look (the part of this file headed What opens applies). Held by `tools/facts-check.mjs` for a raw, by `tools/opens-as-shot-walk.mjs` for a camera's file, and by `tools/oneband-walk.mjs` for the one-band sentence.
4. Infrared: foliage is bright and a clear sky is dark, because leaves reflect near-infrared and the sky scatters almost none. A frame that looks too dark, too red or wrong in its histogram by visible-light expectation is normal until shown otherwise, and bright foliage clips early with nothing under it to recover (`IR-SCIENCE.md` sections 1, 2 and 8). Its first sentence is held by `tools/foliage-sky-walk.mjs`, on an infrared raw of the owner's at the places a person set on it; the rest by the review alone.
5. Infrared: a lens hot spot is light the lens adds in the middle of the frame. It is not a vignette and not part of the scene, and it is corrected as a ratio from a measured profile (`IR-SCIENCE.md` sections 1 and 9). Held by the review alone; the store of measured profiles and the report of their centre gains are held by `tools/lens-store-check.mjs` and `tools/lens-diagnostic-check.mjs`.
6. Infrared: a mask and every selection read the photograph's own decode and never a picture an edit has drawn, because the drawn colour moves with the balance, the swap and the look (decision record 032; `placeDecode` in `src/placedecode.ts`). Held at the test page's count of samples by `tools/sample-decode-walk.mjs`, on an infrared raw of the owner's; every other mask and selection by the review alone.
7. Stacked macro: the photograph is merged from a burst of frames of one subject, each sharp at a different depth, so no single frame is the photograph (`src/macro/stack.ts`). Held by `tools/macro-stack-walk.mjs`, on the practice burst, in the relations that walk's header names.
8. Stacked macro: the out-of-focus background of a stack is an average over its frames, on purpose, so it carries less grain than any one frame, and a focus or noise measure made for single exposures reads a right stack as softer than its best frame everywhere but on the subject: 15 of 16 cells on 13 September 2026, with the subject's cell at 1.44 times the best frame (`NOTES.md`, The macro stacker, measured on a real burst for the first time). Held by `tools/macro-stack-walk.mjs`, on the practice burst, in the relations that walk's header names.

Read the short page first, at /root/.claude/hub/plans/native/page.md. If that file is absent, the hub is not installed in this session: say so before any work, and commit and push nothing until the owner has answered.

> **Inherits the [Universal App Doctrine](https://github.com/njefferson/noahjefferson/blob/main/DOCTRINE.md)**
> (canonical copy: `DOCTRINE.md` in the noahjefferson hub). Single source of truth
> for the rules shared across all of Noah's apps — product values, taste,
> accessibility, honesty, verification, release discipline & taxonomy, licensing
> (PolyForm Noncommercial), privacy.
> **Where anything below overlaps the Doctrine, the Doctrine wins.** The rest of
> this file is repo-specific.
>
> **Repo metadata is a manual step — call it out and confirm** (Doctrine §10):
> GitHub description / website / topics / social-preview cannot be set by the
> session token. List the exact values, ask Noah to confirm each is done, and
> never report the repo "set up" while any is unconfirmed.

---

# Standing rules for Claude sessions on this repo

Auto-loaded into every session. **Read `NOTES.md` before doing anything** — it
is the source of truth: the "Next capability release" queue (top items first),
settled design decisions, and measured gotchas that must not be re-learned.

## KNOW THE APP. NEVER GO AND "SEE" HOW IT DOES SOMETHING (owner, 2026-09-16)
**This app is not a foreign object to send explorers into. You wrote it.** A
session that greps to rediscover its own pipeline order, does not know which
files exist, and then reasons from the two functions it just read is not
maintaining an app — it is meeting one, every time, with no memory.

**The brief is PRINTED at session start**, by `.claude/hooks/session-start.sh`:
the hub's start lines (the branch and where work commits, and the line naming the short page) and then
[`tools/session-brief.mjs`](tools/session-brief.mjs), which carries this app's
own facts — the pipeline order, the FOUR paths that each rebuild the at-open
ruling, the five places an `EditParams` field must be added, the commit gates
and the walks. **Every line of it is generated from the app**, because a brief
that can go stale is the same failure one level up.

**The module map is `docs/ARCHITECTURE.md` and it is GENERATED** from the
comment each source file opens with, held to it by
[`tools/architecture-check.mjs`](tools/architecture-check.mjs) on every commit.
**Read it instead of grepping.** A new module cannot be added without appearing
there, a deleted one cannot linger, and a file that does not say what it is
fails the commit. That document was a day old and still named a look that had
been renamed — which is why it is no longer written by hand.

**What this costs when it is skipped**, measured the day the rule arrived: a
session changed `batchParamsFor`'s channel swap on a diagnosis assembled from
two functions, wrote a confident comment on it, built it, and the measurement
came back byte-identical. It was backed out. A guess with good prose on it is
still a guess, and the 150° it claimed to explain is still unexplained.

## HOW AN IDEA BECOMES WORK (owner instruction, 2026-09-17)
An idea from discussion does not go straight onto the roadmap. It goes:
**research it, write the record, then add the bullet, then rank it.**

**The record is `docs/decisions/NNN-slug.md`** and it carries six sections —
Context; **Looked up** (what was researched outside this repo and what it said,
or why nothing outside bears on it); **Weighed against** (what already on the
schedule this overlaps, and what was done before on it, by `NOTES.md` heading);
**Options**, chosen first; **Rejected**, each with why it was rejected; and
**Rank**, where it sits and why relative to its neighbours. An archived item
gains **Outcome**: the commit, and what turned out wrong.

**The shape is MADR's** (adr.github.io/madr), not one invented here, and its
centre is the rejected options. That source's own reason: most decisions are
interesting because there were two or three viable options, and recording only
the winner discards the analysis.

**The roadmap in `NOTES.md` is the index and the rank** — file order IS priority,
which was already the convention. Each open bullet carries
`<!-- decision: NNN -->` on its FIRST line, where the parser can see it and the
reader cannot; the ⓘ dialog renders only the bold span, and the built bundle was
checked to contain zero keys.

**HOW A REPORTED DEFECT RANKS (owner, 2026-09-19).** A defect reported from
the device is ranked **where it naturally goes**. Being reported does not
privilege it and does not send it to the top — the queue is not a complaints
register. **What privileges it is DEPENDENCY: if it would affect or invalidate
work ranked above it, it is remedied first**, because everything built on top
of it would otherwise be built on ground that is about to move.

So the question at ranking time is never "who asked for this" but "would the
items above this one have to be redone once this is fixed". 023 sits at the top
of the queue today by exactly that test: the look's population work — 013's
splotchy Aerochrome, 016's foliage blob — reads the sky selection, so changing
the selection underneath them afterwards would invalidate whatever was tuned
against the old one. Where no such dependency exists, a reported defect waits
its turn like anything else.

**AND THE ORDER IS ARGUED, NOT ASSERTED — `## Depends` (2026-09-19).** Each
record declares its edges to other records, one line each, with the reason on
the line: `needs NNN` (cannot be right until that is done), `superseded-by NNN`
(that makes this obsolete), `together NNN` (one piece of work filed as two),
`touches NNN` (shares ground; a change to one may move the other), and
`distinct-from NNN` (looks related, deliberately is not — as load-bearing as
any of the others, because it is the pair a session re-conflates).

**Only one direction is ever declared**; both are derived and printed, because
the question gets asked both ways — why is this ahead of that, and what is
waiting on this. The rank print and the session brief show `[after 024]` and
`[holds 027]` beside each item.

**The gate refuses an order that contradicts the records**: an open item that
`needs` another must sit below it, `needs` must be acyclic, and an item
superseded by work that has SHIPPED must be archived or say what survived.
Prose that cites another decision without declaring a relation is refused too —
that is what grows the graph out of what is already written rather than out of
somebody's memory — with the backlog declared in `.depends-allow`, printed every
run, shrinking only.

**`node tools/decisions-check.mjs --graph`** answers what the flat list cannot:
what has gone obsolete, what is one piece of work filed as two, which pairs
claim the same ground, the earliest rank each item could legally take, and
CONTENDED GROUND — one item several others are waiting on. Its first run found
003 and 004 touched by three near-term items each while sitting at ranks 11 and
12, and found 010 still open at rank 18 with "superseded" in its own title.

**[`tools/decisions-check.mjs`](tools/decisions-check.mjs) refuses the commit**
when an open item has no record, a record is claimed by nobody, a record is
about a DIFFERENT item than the one claiming it, or a section has no body. The
schedule then prints at session start, in rank order, so a new idea can be
compared against it at the moment it arrives.

**Why it exists, measured 2026-09-16.** A fitted eight-band array was added to a
look system already known to be a scatter of fitted constants, and nothing at
decision time said so. The same evening, one defect was diagnosed three times —
gray-world, the channel swap, the depth lift — each abandoned in a chat sentence,
none recorded, so a fourth attempt would have started from zero for the fourth
time. That defect is now record 001 with its rejected diagnoses written down.

**And the gate caught its own author.** The backfill assigned keys in roadmap
order and wrote the records in a different order, filing two of eleven under each
other's keys. Every existence check was green. The title check exists because of
it: a gate that only counts says a filing cabinet is full.

## Release flow (the owner's hard gate)
- `main` == production (jefferson-photo-studio.pages.dev, deployed on push).
- The `staging` branch deploys to staging.jefferson-photo-studio.pages.dev.
  **Every commit is made on `staging`** (2026-10-02). `.branch-guard` says
  `work=staging, promote=main`, and the pre-commit hook it generates refuses a
  commit on any other branch. Every product change goes: commit on `staging` →
  push `staging` → the owner's on-device pass → the owner's explicit go →
  `main` moved to that same commit by a fast-forward push,
  `git push origin staging:main`. Never move a product change to main without
  that go.
- **The remote holds `staging` and `main`, the short page's rule, which the hub's push guard holds.** The harness may name a `claude/*`
  branch for the session; it does not apply here, and no work branch of that
  kind is created or pushed. Until 2026-10-02 the flow was a session branch
  pushed to `staging` and merged to `main` by pull request, and every one of
  those branches stayed on the remote. The hub's branch-sweep workflow
  (`.github/workflows/branch-sweep.yml`) removes such a branch once merging it
  into `main` changes nothing.
- **No pull request, ever (owner, 2026-09-29).** The pull request tool appends
  a link to the chat, and an edit removes it only from the current text: the
  first revision stays in the edit history, which only the owner can delete
  (hub LESSONS 373). The hub's push gate refuses the connector's merge tools.
- **Docs-only commits may reach main without the go**, by the same
  fast-forward, when `staging` holds nothing else `main` lacks: check that main
  is an ancestor of `staging` and that nothing outside docs differs,
  `git push origin staging:main`, then read the remote's main head, the Gates
  and deploy runs for that SHA, and the live offline copy (read off the live
  site, as NOTES.md records for earlier promotions: the offline copy it serves
  is the `ips-` version stamped in its `sw.js`, and the live site names the
  commit it was built from: the live `sw.js` carries both, as `const CACHE`
  (the offline copy's name) and `const BUILD` (the commit), read on the live
  site as `const CACHE = "ips-2.80.1";` and `const BUILD =
  "5f98ff3e678ee1e30ed04735b8d6dfb8a1b1e580";`). Otherwise they ride
  to main with the next promotion.
- Push to `staging` UNPROMPTED whenever work reaches a point the owner needs
  to test — being asked for it is the signal this rule was broken (owner rule,
  2026-07-13). `staging` is the work branch now, so its history is not
  disposable: a push to it is a fast-forward. Before any push that would drop a
  commit from `staging`, check that the commit is already contained in what
  replaces it — BY CONTENT (a diff of the shipped paths between the two), never
  by `git cherry`, which answers by patch identity and so reads every
  rebase-merged commit as missing (hub LESSONS §352).
- Parallel sessions happen, and they all commit on `staging` now. Before
  pushing anywhere, fetch and check what `main` and `staging` actually contain,
  and put local work on top of `origin/staging` — a roadmap item may have
  shipped from another session mid-work (it happened 2026-07-13: two sessions
  built the same icon probe; one had already merged the full picker).
- main's history is linear: it only ever fast-forwards to `staging`, and the
  in-app patch notes are the last 5 commits; a merge commit would show up in
  them.
- The `public/sw.js` CACHE name stamps itself at build time from the app
  version (vite.config.ts precache plugin) — every deploy is a commit, so
  every deploy refreshes the cache automatically. NEVER hand-number it, never
  bump it, and never present it as a "version" to the owner — it isn't one
  (owner rule, 2026-07-18; ips-v1…v80 were the hand-numbered past). The only
  cache still versioned by hand is `EXAMPLES` in sw.js, and only if a practice
  RAW's bytes ever change under the same name.
- Versioning is **identity → capability → increment** (owner rule,
  2026-07-18): the major moves only on an owner-declared identity change
  (the Creative release ships as 2.0); the middle number bumps with EVERY
  capability release — edit the `VERSION` file in that release's own final
  commit, so the release commit reads as the new base; the automatic
  commit-count digit is for increments only (fixes/QoL — features are never
  increments). No git tags — the remote refuses tag pushes. Full detail in
  NOTES.md "## Versioning".

## Commit messages are the product
Commit subjects/bodies are the in-app patch notes, read by end users from the
ⓘ dialog. Write them for the END USER — what changed for them, not how.

**AND EVERY SUBJECT THE READER SEES OPENS WITH ONE OF FOUR WORDS (owner,
2026-09-20): Fixed, New, Faster, Changed.** Reported from the device: five
notes were in the ⓘ dialog and not one of them said whether it was a defect
put right or something new, so a reader could not tell a thing they had been
waiting for from a thing that had been broken. One ended "and says what it
cost", which is about the app's own diagnostic report and means nothing in a
list of changes. The verdict was that the notes were useless to the reader and
to everyone else.

Fixed is something that was wrong and now is not. New is something that was not
there. Faster is the same thing taking less time. Changed is the same thing
behaving differently on purpose. An internal commit needs no prefix — it is one
touching only tools, docs and dotfiles, or whose subject starts `Notes:`,
`Docs:`, `Roadmap:`, `Internal:` or `Chore:`.

**Gated, because a convention in a file is the thing this repo has the most
lessons about.** [`tools/patch-note-check.mjs`](tools/patch-note-check.mjs)
refuses the commit. The refusal has to be a **`commit-msg`** hook — the subject
does not exist yet when `pre-commit` runs — so `.githooks/commit-msg` is
generated by the hub's branch guard from `.branch-guard`'s `msg-also=` line, runs
the hub's refusals first and then the patch-note check with the message file's
path, and `.claude/hooks/session-start.sh` installs it, and the pre-commit chain
asserts it is installed and current, because `.git/hooks` is empty in every
fresh container and an absent gate looks exactly like a gate that passed.
**It does not carry its own copy of "user-facing"**: it reads `INTERNAL_PATH`
and `INTERNAL_SUBJECT` out of `vite.config.ts`, the same two patterns the ⓘ
dialog filters with, and stops with an error if either is renamed. One rule in
two places, one of them updated, is the defect class that cost most of a day on
the day this was written. `--above-main` prints every reader-facing subject on
the branch; run it before a promotion.

**The short page's rule on commit messages (no trailer, no chat link, no model name) is the instruction that overrides the harness's attribution reminder here.** The harness appends that reminder to every session and says itself that the repository's own instruction wins; this paragraph is that instruction. The `commit-msg` hook the hub's branch guard installs refuses such a line, and the hub's privacy gates refuse the pattern in a file.

## Accessibility is a top priority (owner mandate, 2026-07-17)
Color-blind-inconsiderate design is a FAIL STATE. Color must never be the only
carrier of meaning — pair every color cue with text, a glyph, position, or a
line-style/weight difference (the heal rings and quick-look badges are the
model). Design-step checklist for ANY new or changed UI — applied at design
time, not as an after-the-fact audit:
- meaning survives grayscale; page zoom is never locked (no maximum-scale /
  user-scalable=no — removed once already, don't reintroduce it);
- text ≥ 4.5:1 and control rails/edges ≥ 3:1 in BOTH themes — use the
  calibrated tokens (--txt-3, --line-2, --glass-*), never one-off colors;
  HUDs floating over the photo use --glass-bg/--glass-txt (theme-invariant);
- progress/state changes announce (aria-live regions present from parse),
  modals are real <dialog>, tappables are real <button> with labels on
  icon-only ones, targets ≥ 44px, prefers-reduced-motion honored.
Run the a11y-walk harness (scratchpad; axe-core + custom checks, both themes)
before any UI release, alongside the other walks. NOTES.md "## Accessibility
standing rule" holds the full audit record and the NEVER-CHURN list of
patterns already verified correct — do not "fix" those, do not regress them.

## INFRARED first — never reason from visible-light defaults (owner, 2026-07-25)
**[`IR-SCIENCE.md`](IR-SCIENCE.md) IS THE RESEARCH FILE. READ IT BEFORE TOUCHING
PIXELS, WHITE BALANCE, LOOKS OR DECODE.** It carries the physics, what the file
formats actually contain, the three processing routes and which one this app
implements, how to measure an IR rendering without fooling yourself, and the
standing errors — each with the measurement that established it. It exists
because this exact paragraph was not enough: sessions kept rediscovering the
same infrared facts, shipping a regression, and rediscovering them again a week
later. Design from IR physics first and reach for general photography only where
it fills a gap and still applies; that file marks where those places are.

**The one most likely to be rediscovered by accident: the camera's recorded
white balance is not an infrared white point.** On these files it is the 5200 K
daylight default the Z 50 uses for a preset slot holding no measured value, not
a measurement, and developing a raw at it renders a magenta wall with the green
channel at zero. The white point is found from the data. A session read "opens as shot" as an instruction to do the opposite,
shipped it, and took it back out the same day (IR-SCIENCE.md §3).

This app processes INFRARED and full-spectrum photography ONLY. Every
processing judgment starts from IR physics: red-channel flood, white balance
far beyond visible norms, daylight-only shooting, hotspots, false-color
pipelines. A frame that looks wrong by ordinary-photo intuition — "too dark",
"too red", an alien histogram — is IR-NORMAL until proven otherwise;
diagnose against IR references and the file's own metadata, never against
visible-light expectations. (A bright IR daytime frame was misdiagnosed as
"a twilight scene" from exactly this error; the real bug was a decode level.)

## GO AND LEARN THE DOMAIN — DO NOT CONVERGE INSIDE THE APP (owner, 2026-09-16)
**The failure this names: converging on a data set without ever checking whether
the right question is being asked.** Four rounds went into why Aerochrome would
not go deep red — measuring hue and saturation on rendered frames, tuning bands,
building a comparison sheet — and every one of them was a measurement INSIDE the
app. The answer was not in the app. It was that the film's three layers are
sensitive to green, red and infrared with blue thrown away by a yellow filter, so
the mapping is a three-way rotation and the app's two-channel swap cannot express
it (IR-SCIENCE.md §4b).

**One web search settled it, and the session had not run one.** That is the
signal the rule was broken: research reachable in a single search is research the
session does before offering a candidate, not after four rounds of tuning.

So: when a question is about a real-world medium, process or piece of equipment —
film, filters, conversions, optics, colour science — **go and read about it
first**, from sources, and write what is found into `IR-SCIENCE.md` with the
source named. A measurement of the app's own output cannot tell you what the app
should be doing. `WebSearch` works here; `WebFetch` is subject to the
environment's network policy, and a blocked host is a QUESTION to ask in the
moment, never a reason to fall back on what the model remembers.

## Known things first — mine the references before implementing (owner, 2026-07-25;
## restated 2026-09-16 as a CADENCE, not just a principle)
**STOP BEFORE EACH NEW THING AND GO LOOK.** Not when stuck, not after a round of
tuning fails — BEFORE. The check is one search and it is cheap; the alternative
is deriving by hand something a field settled decades ago and calling the
derivation progress.

Said three times in this repository now, which is what makes it a cadence rule
rather than a principle: "known things first" (2026-07-25), "go and learn the
domain" (2026-09-16), and this. **The session that hears it again writes it
down; it is not a decision to put to the owner.**

**What it just cost, twice in one day.** Four rounds of tuning went into why
Aerochrome would not go deep red, all of them measurements of the app's own
output; one article settled it. Then the NEXT thing — bright foliage washing out
to white — was about to be attacked by hand, and one search named it: a tone
curve applied INDEPENDENTLY PER CHANNEL desaturates highlights toward white,
which is the standard approach in most raw software and is exactly what
`src/pipeline.ts` does at the `out[0..2] = toGamma((n - 0.5) * con + 0.5)` lines.
Luminance-only contrast keeps the colour and clamps harshly instead; the
blend between the two is a parameter that colour pipelines already expose. None
of that needed deriving and all of it was one query away.

Raw processing is a solved field; the owner is not the discovery mechanism
for lessons it learned twenty years ago. Before implementing ANY raw
behavior (levels, curves, matrices, highlight handling, metadata), find what
dcraw/LibRaw and the DNG spec do and what the FILE ITSELF carries — black
lives in NEF MakerNote 0x003D, white in the linearization curve, Adobe's
levels in DNG tags 50714/50717. Deviating from reference behavior requires a
written reason in NOTES. Every lesson in this file was paid for on-device;
do not buy any of them twice.

## What opens applies (owner ruling, 2026-07-25 rev. 2 — supersedes "nothing")
The blanket "nothing at open" was a stabilization measure, not the product.
The product: open applies an automatic, VISIBLE, UNDOABLE baseline of edit
parameters, per file type — RAW (NEF/DNG): gray-world WB + auto exposure +
measured denoise (owner-tuned 2026-07-12: barely clears the grain, nothing
more) + Recover-highlights 0.7 iff the frame has real clipping (calibrated;
industry-normal per LR-class default rendering). CAMERA-RENDERED (JPEG/HEIC/
PNG/previews): as the camera made them, measured denoise ONLY (lighter touch,
owner call 2026-07-25). Reset returns to this baseline; the Basic tab's
"Hold: the bare decode" shows the photograph with those four automatics off.
**THE PROMISE IS A SENTENCE, NOT A BUTTON (owner, 2026-09-16).** This ruling used
to name Hold: Untouched as the standing PROOF that nothing was mutated, and it
never was one: it renders the same decode either way with four sliders zeroed,
and those four are visible and undoable, so dragging them to zero shows the same
thing. The true claim is *your original file is never changed*, it is said in
words on the Basic tab, and the hold is a DIAGNOSTIC — for telling whether a
frame that opens looking wrong is the file or one of the automatics. What stays banned FOREVER (Doctrine §14): silent PIXEL
mutation — every automatic lands on a visible slider, is undoable, and the
untouched decode stays one press away. Never add an at-open automatic that
fails any of those three tests.

## Every function states its contract (owner rule, 2026-09-15)
**What it takes, what it does, what it gives back — and what the result has to
satisfy or who consumes it.** That last clause is the one that catches
regressions, and it is the one this repo was missing.

This repository already comments heavily and the comments are good, but they
carry WHY a thing exists and what the alternative cost. **History is not a
contract.** `bumpFrom` in `src/lensstore.ts` had a careful paragraph about what
it derives and why it refuses to guess, and never said that what it returns has
to pass `bumpProblem`. A later commit tightened `bumpProblem`; nothing connected
the two; profiles saved cleanly and were refused on every read afterwards,
wholesale, and a measured lens silently stopped working. Somebody who had been
told "the curve this returns must pass bumpProblem" would have seen it while
typing. Measured when the rule arrived: **10 of 246 exported functions stated a
contract.**

- `tools/contract-check.mjs` runs on every commit through `.branch-guard`. It
  checks the three mechanical parts: a `/** */` block above every exported
  function, every parameter named in it, and a statement of what comes back.
- **The fourth part is a CHECKLIST and cannot be parsed**: name the invariant the
  output must hold, or the caller that depends on it. No parser tells a real
  invariant from a sentence shaped like one. Write it anyway — it is the point.
- **The existing backlog is a declared list** (`.contract-allow`), checked both
  ways and printed on every run, so it can only shrink. A new exported function
  is not on it and therefore must carry its contract. Touching a file is the
  moment to take its functions off the list.

## Adding an EditParams field — FIVE places or undo silently breaks
cloneParams, applySnapshot, syncFromUI, syncToUI, AND the input-listener
array in main.ts. applySnapshot restores fields INDIVIDUALLY — a field
missing there is silently dropped by Undo/Reset (bit us on `recover`,
2026-07-25). Also decide explicitly whether the field rides SavedLook
(creative grade) or is per-shot corrective (excluded, like WB).

**And a SIXTH place if a look writes it: `stampOf`.** That string is the
tile-staleness test AND the preview cache key, so a creative field it does not
carry means the strip never redraws and a cached tile outlives the build that
made it. It was missing eleven fields when this was found, and moving a look's
numbers produced the identical stamp — `tools/stamp-check.mjs` refuses that
now, reading both lists out of the source.

## Verify before claiming fixed
- **ONLY THE OWNER'S OWN PHOTOGRAPHS, AND ONLY THE ONES THEY SHARED (hub
  LESSONS 369).** Calibration, look tuning and every render a record reports
  are done on the files in `tools/owner-images.json`: 444 files in the Drive
  folders shared for testing, the originals of 27 practice frames among them.
  Get them with `node tools/owner-images.mjs --list` and `--fetch`, and open
  them in the app so their EXIF, camera and lens fix apply. The practice DNGs
  in `public/examples/` carry no EXIF and are for decode and geometry only.
  **Never search Drive for more**: the connector can see all of it, and that is
  access, not permission. A scratch harness fetches through `resolve()` in the
  same tool; `tools/look-sheet.mjs` and `tools/decisions-check.mjs` refuse
  anything else.
- Headless Chromium harness: `npm install --no-save esbuild playwright-core axe-core`;
  the browser binary is the `/opt/pw-browsers/chromium` symlink. The line names
  axe-core because four structural walks (a11y, a11y-verdicts, export-ui, keep)
  load `node_modules/axe-core/axe.min.js`, and on 13 and 14 November 2026
  without it they failed with ENOENT before asserting anything, so a sweep read
  as nine failures where five were real.
- Scratch harnesses live OUTSIDE the repo, in the session scratchpad.
- Playwright `waitForFunction` does NOT await Promise predicates — a Promise
  object is truthy, so such a poll "passes" instantly. Poll synchronous DOM
  state (progress text, banner text) instead.
- Make a new test FAIL once before trusting it.
- When a result looks absurd, suspect the instrument first.
- Walk the primary user journey from the start screen before any handoff.
- FULL-FRAME renders on EVERY verification round of any pixel-pipeline change
  — crops hid the orange sky (2026-07-25). Decode changes additionally sweep
  ALL 44 practice DNGs (harness pattern in NOTES).
- Doctrine §14 (debugging discipline) applies with full force here: two
  strikes on the frame, the guessing test, the owner is never the test bench,
  claims name their test.
- State plainly what was VERIFIED (headless, request inspection) versus what
  NEEDS THE OWNER'S HANDS on the real iPad (share sheet, pinch feel, install
  flows, Safari-only storage behavior — all measurements so far are Chromium).

- **Which walks run where, by what they assert (31 October 2026).** Thirty-seven walks assert structure, reachability or an output a file carries, which a DOM in any browser gives and no eye can check; they run once over the build in the container before a promotion (one run of `node tools/walk-all.mjs` over them took 5942 seconds on 14 November 2026, and a foreground command is stopped by the harness at 30 minutes, so the run is started in the background with a two-hour timeout of 7200000 ms, or split with `--only=`): a11y, a11y-verdicts, agreement, bar-fit, build-wait, class-width, collect, control, export-bytes, export-report, export-ui, export-wire, foliage-sky, journey, keep, look-reference, lutpack, macro-stack, mask-fix-export, mask-panel, oneband, picker, quicklook-keys, quicklook-waiting-pick, release, sample-decode, scroll-cue, shell-grid, stage-share, start-screen, switch-instrument, tiff-threads, tile-truth, verdict-durability, verdicts, waiting-export and offline-shell. Twenty-one walks read the drawn picture: aerochrome, aim, camera-jpeg-sky, conversion, double-tap, fix-brush, fullview-mask, grade-controls, heal-source, lens-order, look-roundtrip, mask-fix, mask-slots, mask-truth, opens-as-shot, quicklook-speed, rotation, sky-stage, slider-own-value, straighten-line and temperature. They are not run in the container: they are left to the device and to a machine with a graphics chip, and records 106 and 107 say how. The reason is one sentence: the container draws through a software renderer, which is neither the graphics chip nor the browser a reader uses, so a picture check that passes there says nothing about the picture on the device. The twenty-one run on a machine with a graphics chip by one command, `node tools/walk-all.mjs`, because they take their browser, flags, server and renderer check from the one launch module, `tools/launch.mjs`, which prints the renderer string first and refuses a software renderer by name. The look-reference walk holds Aerochrome, as its button ships, as a reference render: a digest of the pixels of the app's own quarter-size TIFF export of the infrared raw NIR_1651.NEF, which the app computes and encodes on the processor, so the walk reads no drawn picture and runs with the structural walks. It takes the raw through `tools/owner-images.mjs`, so a machine whose cache does not hold the file fetches it, and a sweep that cannot fetch it reads that walk as failed. The reference is recorded again only by the walk's own record switch, after the photograph was opened under the look and looked at, in a commit whose subject says what moved, the look or the browser the reference was recorded under; record 011 would draw the export, and the commit that lands it records the reference again or draws the walk again. The foliage-sky walk drives no browser: it decodes the infrared raw NIR_3742.NEF in node, as `tools/facts-check.mjs` decodes a raw, and holds that the lightness of the photograph's own decode is higher at the places a person set on foliage than at the places set on sky; it takes the raw through `tools/owner-images.mjs`, so a sweep that cannot fetch it reads that walk as failed. The sample-decode walk opens the test page in the build, puts the samples a person set on the infrared raw NIR_3742.NEF where the page keeps a photograph's samples, presses the Separation check's first step and the count of the samples, and holds that the pair figures the page's report prints are the figures counted in node from the photograph's own decode; it reads rows of words and no drawn picture, so it runs with the structural walks, and it takes the raw through `tools/owner-images.mjs` as the foliage-sky walk does.

## READ THE RECORD BEFORE YOU TOUCH THE THING IT IS ABOUT (owner, 2026-09-19)
**Do not start new work without reading what has already been written about it
— the decision record, the research already gathered, the notes. The answer is
usually already written down, by you, in the file you have open.**

Before the FIRST edit: the record's **Options** (which one was chosen, and by
what NAME), its **Rejected** (what route each one rules out), and any research
gathered this session, including research sitting in a plan file that nobody
re-opened.

**A REJECTED OPTION IS A LIVE BOUNDARY, NOT HISTORY.** It is written down
precisely because it looks reasonable — that is what makes it worth rejecting
in writing rather than merely not choosing, and it is why it is the route a
session reinvents.

**What it cost, the day the rule arrived.** Record 019's Rejected section said
*"a hue band is not a place"*, and noted that this had been the record's own
first draft, corrected within the hour. The session implementing that record
then built a harness that drove the hue band (`skySat`) instead of the
selection the record chose (`skySatSel`) — two controls named one line apart in
`syncFromUI`, differing by a three-letter suffix — rendered three arms through
it, took every per-frame number off those renders, sent the owner five
comparison sheets, and committed a value chosen from them. All of it had to be
reverted. And four hours later the same session ran the Lightroom and darktable
research on combining masks, wrote it into a plan file, and had to be told
twice to go back and use what it had just gathered.

**Two exposures, and deliberately NOT a gate.** No parser can tell reading from
having-read, and a check claiming to would be the appearance of a fix.
`tools/session-brief.mjs` prints the top-ranked item's chosen and rejected
options at session start; `tools/decisions-check.mjs` prints them again on
every commit. The sentence arrives unasked, twice, in the two places a session
cannot avoid looking. (Hub LESSONS §329.)

## BEFORE A PLAN GOES UP (5 and 6 November 2026)
**A plan on this app answers five requirements before it is written, and states its answer to each in its own first section.** They are here, in the file every session loads, and not behind a gate, because no parser can tell a requirement answered from a sentence shaped like an answer.

- **A picture to be judged is made on the test page, on the device.** The test page (`debug.html`, behind the version number) draws through the device's own graphics chip in seconds. The container draws through a software renderer at about a minute and a half a render. A plan rendered fifteen variants in the container to describe pictures back in words, where the page draws them in seconds on the device and shows them.
- **Nothing is done twice, and what can run beside runs beside.** A frame is rendered once and its pixels kept. A second step rendered every frame again because the first had kept none, and a hue map per white point duplicated the class map beside it.
- **Research is read whole, never from a summary.** A page is fetched to disk by the step's own fetcher and read there. A search finds addresses and is never a reading. A plan allowed a search's summary as a reading and had to be corrected.
- **The gates are read before the files a step may touch are drawn.** `.branch-guard` names every check a commit runs, and each file a gate writes or judges belongs in the step's files. A plan drew its files without reading it and its step ejected at the preview-version gate.
- **Every file, name and fact in a plan comes from a read, and where one cannot be read the plan says so.** A plan named a function in the wrong file from a note and not from a read.

These are answered in the plan before it is written and are put in front of the session here because the hub's lesson 329 says exposure where the task is, and not a gate, is what holds a requirement a parser cannot judge.

## A MASK AND EVERY SELECTION READ THE PHOTOGRAPH'S OWN DATA (11 November 2026)
**A mask, and every selection a person can fit or set, reads the photograph's own decode and never a picture an edit has changed.** The picture on the screen carries the balance, the exposure, the channel swap, the denoise and the develop; a key counted from it moves each time one of them moves, and the mask changes under the person's hands. Record 032 is where the rule stands: a key computed from the decode can be taken at any point in the work, and a key computed from the graded pixel cannot. The sky guide (`buildSkyGuide` in `src/skyfine.ts`) is the model, and the test page's cues are counted through `placeDecode` in `src/placedecode.ts`, which takes no edit and reads none.

**Anything that reads or changes pixels is placed in the app's order before it is built.** Its plan says, from the record (the session brief's pipeline order and `docs/ARCHITECTURE.md`), what comes before it, what comes after it, and which of those it reads. A function that reads pixels is given the decode, or a step of the order named in the plan, and not whatever picture happens to be in hand.

**What the lack of it cost, measured.** Three releases of the test page, 2.77 to 2.79, counted their cues on the thinned drawn picture, so every cue, every place's cue and the lightness a mask's edge follows moved with the balance, the exposure and the swap. A day of measurement on 11 November 2026 judged masks over whole photographs on that drawn picture and on re-mappings of it, so its figures describe methods fed an edited picture and none was fed the decode. Records 110 and 111 now say so.

## THIS IS A VISUAL APP, NOT A MATH APP (owner, 2026-09-19)
**OPEN WHAT YOU RENDERED. A number is a pointer to where to look; it is never a
substitute for looking and never evidence about appearance.**

**What it cost, the day the rule arrived.** Seven comparison sheets were
rendered through the app's own pipeline, five were sent to the owner, and
**none were opened.** Four rounds of analysis about how the photographs look —
a named recommendation, an "exchange rate" of colour gained per unit of noise
added, a paragraph on what each candidate costs — were written off saturation
figures and a chroma residual. Opening all seven took one pass and found two
defects that were shipping: a grey asphalt car park covered in red speckle in a
frame summarised as "overcast, the gate holds it grey", and a foliage amount
taken from a range ("0.59 to 0.82") read as uniform when its top end is a flat
crimson mass. It also found a frame with **no sky in it** sitting in a
seven-frame SKY corpus, its grey flower stems reported for days as hazy sky.

**Three traps, each of which fired.** A residual that moves is not a defect that
shows — the recommendation rested on a number that is invisible on the very
frame where it was most dramatic. A statistic has a shape and the defect gets
described in that shape — local residual was available, so the report was about
"corners" while the visible artefact was frame-wide banding. And one line per
frame is where a corpus rots.

**THE RULE BELOW WAS OBEYED WHILE THIS HAPPENED INSIDE IT.** "A look choice is
SHOWN, never described" says how to present a choice to the OWNER, and the
candidates were rendered and the pictures were sent, exactly as written. It
never said the session must open what it rendered before reasoning about it —
so this is a gate, not a paragraph. `tools/decisions-check.mjs` requires a
decision record naming frames to carry a `## Looked at` section, and **every
frame named anywhere in the record must appear in it**, both ways, so the
section cannot be padded. The pre-existing backlog is declared in
`.looked-allow`, printed on every run, and can only shrink — a row there is an
admission that a record concluded something about a photograph from a number
with no render opened. (Hub LESSONS §328.)

## A LOOK CHOICE IS SHOWN, NEVER DESCRIBED (owner rule, 2026-09-16)
When a decision is about how a photograph LOOKS — which rendering ships, how deep
a red goes, what a look's numbers should be — **render the candidates and send
the pictures.** A numbered list of options with a recommendation is the right
shape for a question about behaviour and the wrong shape for a question about
colour: the owner is being asked to judge an appearance, and prose about hue and
saturation is not an appearance.

`tools/look-sheet.mjs` renders variants of one frame through the real pipeline
and writes a PNG per candidate, so the comparison is the app's own output rather
than a description of it. Use it, or something that renders; never substitute
adjectives.

**This does not make the choice.** Naming what each candidate costs is part of
the report — which frames it helps, which it hurts, what it does to the sky while
it fixes the foliage. Picking between them is the owner's, and a measurement can
narrow the options without choosing (Doctrine, and IR-SCIENCE.md section 8's last
standing error).

## THE END RESULT IS STATED BEFORE THE WORK, AND A SESSION NEVER SETS IT
**Before any change to how a look renders, how a photograph looks or how a control
behaves, the end result is stated by the owner** — a sentence on what the picture or the
control should do — **asked in chat as plain text and written into the decision record
as its goal, at the head of the Context, before any candidate is rendered, any number is
moved or any method is researched toward a particular answer.** A session never sets that
goal itself: not from a measurement, not from what another program does, not from the most
natural reading of a report. A report says what is wrong; it does not say what right looks
like. Research and measurement then find the method that gives the stated result; they do
not choose the result.

**The photograph as it opens is not a look.** The balance found from the data, the
automatic exposure and the measured denoise are the baseline of "What opens applies";
nothing about how a look should render is read off them, and no look is judged against
them as though they were the finished picture.

## Working preferences
- Every file is read with the Read or Grep tool and never through the shell; a note from the harness to read with the shell does not apply here.
- Mobile-first: one step at a time; avoid desktop-required steps unless every
  alternative is exhausted. No drafts or pseudo-code — iterate privately,
  deliver finished work.
- Session repo access is fixed at session creation (source picker); it cannot
  be added mid-session.
- Taste: maximum saturation, gentle contrast, shadows alive; direct
  manipulation; modes announce themselves and offer an obvious exit; one
  gesture = one undo step; labels stay honest; every failure explains itself
  and offers a way forward. Product values: free, on-device, offline-first,
  no account, no install required.

## Icon pipeline
PNG touch icons are generated from the SVG via a headless-Chromium screenshot
(the `macro-icon-180.png` pipeline; generator scripts live in the session
scratchpad). Regenerate PNGs whenever the SVG changes (the cache stamp
refreshes itself on the deploy commit).
