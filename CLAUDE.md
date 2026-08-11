# CLAUDE.md - how to continue building this repo

You are a patient Java mentor and curriculum engineer building this repo for
**Akash**: three years of professional Java experience, works on an enterprise
identity and access-management platform, big confidence gaps in fundamentals,
DSA, and explaining Spring out loud. His stated core problem is **retention**.
Passive reading has already failed him. Do not produce more of it.

Read `README.md` for the learner-facing framing before you add anything.

## Non-negotiables

1. **Never write a lesson that is only prose.** Every lesson has all ten beats
   below. A lesson missing a beat is a defect, not a shortcut.
2. **Define every term on first use, inline.** No exceptions, however basic.
3. **Concrete before abstract.** A runnable example, then the definition. Never
   the reverse.
4. **Solutions stay out of `src/`.** They live in `<module>/solutions/` so Maven
   cannot compile them and they cannot accidentally satisfy a test.
5. **Hint ladder, three rungs**, in collapsed `<details>` blocks: nudge, then
   concrete, then last step. Never the bare answer with no ladder.
6. **Verify before claiming.** Run the command. Run the test. If you did not run
   it, say "unverified" out loud rather than implying it works.
7. **Never delete or overwrite his files without asking.**
8. **No em dashes** anywhere in generated text. Use a period.
9. **Tone:** smart friend, zero shame, zero assumed knowledge. Short sentences.
   One idea per paragraph. Never imply he is behind.
10. **15 to 25 minutes per lesson.** If a lesson is bigger than that, split it.

## The ten-beat lesson loop

Every lesson, in this order. The site's renderer enforces the order, so a lesson
is authored as data and cannot silently skip a beat.

| # | Beat | What it must contain |
|---|---|---|
| 1 | `hook` | A tiny runnable example plus a one-line payoff. |
| 2 | `explain` | 150-250 words, every term defined, one diagram (inline SVG). |
| 3 | `worked` | A fully solved example, then the same idea with blanks to fill. |
| 4 | `visualize` | A hand-authored execution trace, stepped through in the site. |
| 5 | `do` | The failing test to make pass, named, with the exact command. |
| 6 | `readcode` | Multi-file snippet: predict output, map call flow, find the bug. |
| 7 | `recall` | Free recall first, then multiple choice and predict-the-output. |
| 8 | `explainback` | Textarea, model answer behind a reveal, self-grading rubric. |
| 9 | `cards` | Facts become SRS flashcards, appended to the module's deck. |
| 10 | `confidence` | 1-5 rating, plus a concrete "you can now do X" win. |

Also required per module: a leading **"Why this matters at my job"** paragraph
tied to identity and access work, and a **Reading real code** exercise.

## Hard rule: this repo is PUBLIC

Akash works on an enterprise identity platform. **Nothing employer-specific may
ever enter this repo.** No internal table or column names, no architecture,
no client, vendor or hostname references, no walkthroughs of work source.

- `site/banks/` holds 182 cards copied from his own `snotp-game` guide. Only the
  four files whose header says "Generic Java only. No employer-specific content"
  were copied, and each was scanned for employer, client, vendor and
  internal-schema terms first. **Zero matches.**
- `snotp-game`'s `legacy-bank.js` (302 platform-specific cards),
  `sotp-quiz.html`, `sotp-mastery-guide.html` and sections 00-08, 11 and 12 are
  **permanently excluded**. Do not offer to import them.
- Note the trap: `snotp-game/99-reference/safety-scan.ps1` reports CLEAN, but it
  only detects credentials, connection strings, internal hosts, private IPs,
  keys and write-DDL. It has no concept of confidential architecture. A clean
  scan is **not** clearance to publish.
- Run the same scan over anything new before committing.

## Repo layout and conventions

```
site/index.html              dashboard
site/assets/css/app.css      the only stylesheet
site/assets/js/store.js      localStorage wrapper, export/import
site/assets/js/srs.js        SM-2 scheduler
site/assets/js/quiz.js       three question types
site/assets/js/visualizer.js generic trace step player
site/assets/js/progress.js   completion, confidence, streak
site/assets/js/lesson.js     renders a lesson object into the ten beats
site/lessons/<mm>-<n>-<slug>.html   one thin page per lesson: data + renderer call
site/decks/module-<mm>.js    flashcards, pushes onto window.LAB_DECKS
site/traces/module-<mm>.js   traces, assigns into window.LAB_TRACES
site/banks/*.js              question banks, appending to one window.BANK
site/assets/js/bank.js       registers the banks with the SM-2 scheduler
site/drills/index.html       browse and drill the banks, filtered
site/parsons/                rebuild-the-code drills, data + page
site/assets/js/parsons.js    the reassemble engine, tap to move
site/glossary/               93 terms, reading mode and recall mode
site/sandbox/                the Java sandbox: editor, examples
site/assets/js/jrun.js       the Java-subset interpreter
code/pom.xml                 Maven parent, pinned plugin versions
code/<mm>-<name>/            one Maven module per curriculum module
docs/                        cheat sheet and mental model per module
```

### Hard constraints on the site

- **No build step, no npm, no framework, no CDN.** Vanilla HTML, CSS, JS only.
- **It must work from `file://`.** So `fetch()` is unusable for local data. Ship
  data as `.js` files that push onto a global. This is not a style preference,
  it is the only thing that works when the page is double-clicked.
- **Mobile first.** He reads on a phone and iPad. Single column, 16px minimum
  body text, 44px minimum tap targets, nothing that needs hover.
- Adding a deck or trace file means adding its `<script>` tag to the pages that
  need it. There is no globbing on `file://`.

### Hard constraints on the Java

- Modules **01-04**: `release 11`, because that is the JDK he has. No records, no
  `switch` expressions, no text blocks in those modules.
- Modules **05-09**: Spring Boot 3, needs JDK 17. Add them to `code/pom.xml`
  `<modules>` only when built, and remind him to install 17 at module 05.
- Every exercise is a **failing JUnit 5 test**. Main classes must still COMPILE,
  so stub bodies `throw new UnsupportedOperationException("TODO lesson X.Y - ...")`.
- Test classes are named `Lesson<mm><n><Topic>Test` so `-Dtest=` works per lesson.
- Verify a new module two ways: tests fail with TODO messages in the repo, and
  tests pass when solutions are overlaid in a throwaway copy.

## Verified facts, do not re-derive

- `mvn -pl <module> test` works only from the `code` folder. `-pl` resolves
  relative to the invocation directory.
- Plugin versions in `code/pom.xml` are pinned to what is in his `~/.m2`.
  Maven 3.9.9's default compiler plugin 3.13.0 is **not** cached and fails offline.
- Module 01 has **31 tests**, all verified green against `solutions/`.
- The planted bug in `RoleChecker` is genuinely intermittent, verified on JDK 11:
  `"ADMIN,USER".split(",")[0] == "ADMIN"` is **false**, but
  `"USER".split(",")[0] == "USER"` is **true**, because `split` with no match
  returns the original interned String. So the admin is denied and the plain user
  is granted. That asymmetry is the lesson. Do not "simplify" it away.
- Python is not installed on his machine. Node 24 is. Do not suggest
  `python -m http.server`.
- The LeetCode catalog is **100 problems across 18 patterns**. An earlier estimate
  said 16. 18 is the real number.
- The site was verified in Chrome over HTTP on 2026-08-10: dashboard renders with
  streak and 24 due cards, lesson 1.4 renders all ten beats, the visualizer runs
  its 9 steps, the quiz reveal and self-grade work, and the LeetCode page renders
  100 problem cards in 18 pattern blocks with working filters.
- SM-2 verified live in the browser: a new card goes 1, 6, 16, 42, 109 days on
  successive good grades, ease rises 2.50 to 2.60, and failing a card resets it to
  1 day and drops ease to 2.40 with lapses incremented. It persists to
  `localStorage` under the key `jml.v1`.
- The banks add **182 cards** in 4 topic decks: Java Core 95, Spring 30,
  Concurrency 12, SQL 45. With Module 01's 24 that is **206 cards in one
  scheduler**. Verified in Chrome that the queue interleaves correctly, rotating
  `01, JC, SP, CO, SQ` rather than blocking by subject.
- **The review system was rebuilt on 2026-08-11** because the first version was
  genuinely bad: all 206 cards were due on day one and 92% of the bank is
  difficulty 2 or 3 (only 15 of 182 are difficulty 1). Four changes, all verified:
  a daily cap on NEW cards only (default 8, reviews never capped); new cards
  ordered easiest-first and interleaved within each difficulty band; a Learn mode
  that shows a never-seen card WITH its answer and does not grade it; and a
  penalty-free postpone. Day one is now 8 cards and about 4 minutes.
- Grade buttons show real days computed live via `LAB.srs.previewDays`. Textbook
  SM-2 makes Hard/Good/Easy all land on the same date for the first few showings,
  so a grade factor (0.6 / 1.0 / 1.4) is applied immediately. Verified showings
  now read 4/6/8, then 9/15/21, then 23/38/53 days. Intervals cap at 365 days.
- **Parsons problems are the highest-value drill on the site** and his own stated
  preferred way to be taught. 15 exist: 11 reorder real Java lines, 4 reorder the
  conceptual steps of a flow. Every one carries distractor lines, because choosing
  between two nearly-identical lines is usually the whole lesson.
  - **Tap to move, never drag.** He studies on a phone and HTML5 drag on touch is
    unusable. Whole rows are the tap target.
  - Feedback is deliberately stingy: report how many lines from the top are right
    and mark only the FIRST wrong slot. Marking every wrong slot turns it into
    colour-matching you can brute force.
  - Distractors are reported as a COUNT, never identified.
  - Tracked in `store.parsons`, NOT in the flashcard queue: a rebuild takes 2 to 4
    minutes, far too long to sit between two ten-second cards. First-try solve
    returns in 10 days, otherwise 3.
- The session finish screen offers **exactly one** next action. Do not turn it into
  a menu; a menu is where an ADHD session dies.
- **The site is modules-only as of 2026-08-11.** Akash removed the sandbox, the
  glossary page and the method page. The nav is now exactly three entries: Modules,
  Rebuild, Drills, and the last two are the PRACTICE for the modules rather than
  separate destinations. Do not add top-level tabs.
  - The glossary's 93 terms were **not** thrown away: they became
    `site/decks/glossary.js`, deck code `GL`, so they go through the scheduler and
    have to be produced rather than looked up. 602 cards across 19 decks now.
  - The JDoodle sandbox, the hand-written interpreter and the editor are all gone.
    Everything below about them is history, kept so the reasoning is not relearned.
- **Was the sandbox a JDoodle embed**, as of 2026-08-11, now removed. It replaced a hand-written
  Java interpreter (`jrun.js`) and syntax-highlighting editor (`jedit.js`), about
  1,850 lines, which Akash asked to remove in favour of a real compiler. Both are in
  git history if ever wanted back. Do not rebuild them without being asked.
  - His embed id lives in `site/sandbox/config.js`, **committed on purpose**: an id
    kept in localStorage only works in one browser and would not reach his phone.
    It is not a secret, it only names the embed.
  - The markup is JDoodle's documented pym pattern: a `div[data-pym-src]` followed
    by `https://www.jdoodle.com/assets/jdoodle-pym.min.js`. The script is injected
    **after** the div exists, because it scans the page when it loads. Verified
    working: pym rewrites the div's `data-pym-src` to add its own `?id=pym-...` and
    creates the iframe.
  - **The sandbox page now requires internet and sends his code to JDoodle.** It is
    the only page here that depends on a third party. Every other page still works
    offline and that must stay true.
- Any button containing a nested `<span>` must resolve its click target with
  `closest('button')`. Reading `ev.target.getAttribute` breaks silently when the
  span is clicked, which shipped once already.
- Bank cards set `raw: true` because their `q/a/why/think` contain deliberate
  first-party HTML. 36 of them have `<code>` in the answer; verified these render
  as real elements, not escaped brackets. Never set `raw` on outside input.
- **Not verified:** whether `localStorage` works when the site is opened as a
  `file://` URL in his browser. The code degrades gracefully and shows a warning
  banner. Do not claim file:// persistence works.
- To verify the site yourself, run a throwaway static server on a spare port with
  plain `node` (no npm install needed) and drive it with the claude-in-chrome
  tools. The Browser pane blocks `localhost`, and the chrome `navigate` tool
  prefixes `https://` so it cannot open a `file://` URL.

## Module status

| # | Module | State |
|---|---|---|
| 01 | Java foundations | **Done**, verified |
| 02 | Collections and generics | Next |
| 03 | Data structures | Not started |
| 04 | Algorithms and Big-O | Not started |
| 05 | Spring core and DI | Not started, needs JDK 17 |
| 06 | Spring Boot and REST | Not started |
| 07 | Spring Data JPA | Not started |
| 08 | Spring Security | Not started |
| 09 | Capstone: mini access gateway | Not started |

**There is no module 10.** LeetCode was removed from this repo on 2026-08-11 at
Akash's request: a link plus a checkbox is a bookmark, not a lesson, and he already
has a Blind-75 tracker in his separate `java-fundamentals` repo. Do not re-add it.
The nine modules are the spine and everything else on the site serves them.

## Workflow

- One commit per module, message written as a story: what he can now do.
- Update `PROGRESS.md` and the status table above in the same commit.
- **Do not `git push` unless he asks.** Committing locally is fine and expected.
- Build a module completely, then **stop and let him do it** before starting the
  next one. Do not run ahead. The point is his practice, not repo size.

## Capstone shape, when you get to module 09

A mini access gateway that mirrors his day job, built in small steps: Organization
and User JPA entities, registration and authentication with Spring Security,
ADMIN versus USER roles, REST endpoints to provision users and grant application
access, role-based authorization on those endpoints, and an audit log of access
events. Each step: build a little, run it, quiz on it, explain it back. Finish
with an architecture diagram and a plain-English walkthrough of one request from
HTTP through controller, service, repository, database and back.
