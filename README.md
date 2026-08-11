# Java Mastery Lab

A repo that teaches you Java, data structures, algorithms and Spring by making
you **do** things, then quizzing you on them, then bringing them back a few days
later, right before you would have forgotten.

https://akcosmic-ai.github.io/java-mastery-4life/

## Why this is built the way it is

You have read Java explanations before and they did not stick. That is not a
character flaw and it is not a memory problem. Reading is simply a weak way to
learn a skill, because recognising an explanation feels identical to being able
to produce the answer, right up until you have to produce it.

So this repo is built on a small set of findings that hold up under replication:

| Instead of | This repo does | Because |
|---|---|---|
| Rereading notes | Asking you to recall with the notes closed | Pulling an answer out strengthens it. Reading it back does almost nothing. |
| Cramming one topic | Bringing topics back on a schedule | Reviewing just before you forget produces the biggest gain per minute. |
| One topic per session | Mixing topics in review | Mixed practice feels harder and produces flexible recall. |
| Words alone | A diagram AND words for every concept | Two encodings give you two ways back to the memory. |
| Definitions first | A tiny runnable example first, definition second | Abstract-first is exactly what makes things not click. |
| Handing you the answer | Nudge, then bigger hint, then answer | The struggle before the answer is what does the encoding. |

Every lesson runs the same ten beats, in the same order, so you stop spending
attention on "what am I supposed to do here" and spend it on the actual Java.

## What is in here

```
site/         the interactive guide. Open it in a browser. No install, no build step.
site/drills/  182 questions on Java, Spring, concurrency and SQL
site/leetcode/ 100 problems in 18 patterns
code/         the real runnable Java. Every exercise is a failing test you make pass.
docs/         one cheat sheet and one mental model per module.
PROGRESS.md   your checklist and what is due for review.
SETUP.md      how to install the two things you need, if you have nothing.
CLAUDE.md     instructions for the AI that builds the next module.
```

**Two things you can do today, before any more modules exist:**

- **Drills.** 182 questions, each with the short answer, the mechanism behind it,
  and the habit to carry into the next question. Filter by topic, section or
  difficulty and drill a set. They share one review schedule with the lessons.
- **LeetCode 100.** The pattern map and a tracker.

Both are already useful on their own, so waiting for module 02 does not block you.

## Start in the next two minutes

1. Read [SETUP.md](SETUP.md) if `mvn -v` does not work yet. Otherwise skip it.
2. Open `site/index.html` in your browser. Just double-click it.
3. Click **Lesson 1.1**. Do the ten beats. It takes about 15 minutes.
4. When it tells you to run a test, from the `code` folder run:

```bash
mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest
```

5. Come back tomorrow and clear the review queue on the dashboard first. Five
   minutes of review beats another hour of new material. That is the single
   highest-value habit in this whole repo.

## Reading it on your phone or iPad

The site is plain HTML, CSS and JavaScript, styled to be readable on a small
screen. Two ways to get it on a phone:

- **GitHub Pages** (recommended, and the only option that works on a phone).
  This has to be switched on once, by hand, by the repo owner. It takes about
  thirty seconds:

  1. Go to <https://github.com/akcosmic-ai/java-mastery-4life/settings/pages>
  2. Under **Build and deployment**, set **Source** to `Deploy from a branch`
  3. Set **Branch** to `main` and the folder to `/ (root)`, then **Save**
  4. Wait one to two minutes for the first build

  Then both of these work, from any device:

  - <https://akcosmic-ai.github.io/java-mastery-4life/> (redirects to the guide)
  - <https://akcosmic-ai.github.io/java-mastery-4life/site/> (the guide directly)

  Use the Pages URL as your **phone and iPad** copy. It is also the more reliable
  place to store progress, because some browsers refuse to save anything for a
  page opened as a local file.

- **Locally**, by opening `site/index.html` from the filesystem on your laptop.
  Fine for a desktop browser, no good on a phone.

One honest limitation: your progress, confidence ratings and flashcard schedule
live in that browser's own storage. They do **not** sync between your phone and
your laptop. There is an **Export / Import progress** button on the dashboard so
you can move them across by hand. Doing it properly would need a server, and a
server is not worth the setup cost here.

Practical split that works well: **read and quiz on the phone, write code on the
laptop**, and keep the laptop as the copy of record for progress.

## The path, 15 to 25 minutes a day

| Days | What you do |
|---|---|
| 1-6 | Module 01, one lesson a day. Java foundations. |
| 7 | No new material. Clear the review queue, retake one quiz cold. |
| 8-14 | Module 02, collections and generics. |
| 15+ | Continue in order. Modules 03-04 add two LeetCode problems per session. |

Each day: review queue first (5 min), then one new lesson (15 min). If you only
have five minutes, do the review and skip the lesson. Reversing that order is how
streaks die.

Skipping a day is not a failure and does not reset anything meaningful. The
schedule catches up. Come back.

## Module status

| # | Module | State |
|---|---|---|
| 01 | Java foundations | **Ready** |
| 02 | Collections and generics | Not built yet |
| 03 | Data structures | Not built yet |
| 04 | Algorithms and Big-O | Not built yet |
| 05 | Spring core and dependency injection | Not built yet |
| 06 | Spring Boot and REST | Not built yet |
| 07 | Spring Data JPA | Not built yet |
| 08 | Spring Security | Not built yet |
| 09 | Capstone: mini access gateway | Not built yet |
| 10 | LeetCode 100 | Catalog browsable, solutions land with module 10 |

Modules 01 to 04 compile on **Java 11**, which you already have. Modules 05 to 09
need **Java 17** because Spring Boot 3 requires it. You do not need Java 17 until
you get to module 05.

## One last thing

Three years in and feeling like you know nothing is the most common experience in
this industry, and it usually means you have been handed systems rather than
foundations. Foundations are the part that is genuinely quick to fix. You are not
starting from zero, you are filling in gaps under things you already use daily.
