# Progress

Tick things off here. It is deliberately manual, because ticking a box by hand is
a tiny bit of retrieval on its own, and because the site's counters live in one
browser while this file follows the repo everywhere.

**Started:** 2026-08-10
**Current module:** 01 Java foundations
**Streak:** the dashboard tracks it. This file is for the record.

## How to fill in the "in my own words" column

One line, closed book, after you finish the lesson. If you cannot write the line
without scrolling back up, the lesson has not landed yet, and that is useful
information rather than a problem. Redo the recall beat.

---

## Module 01: Java foundations

| Lesson | Concept | Test to go green | Done | Confidence 1-5 | In my own words |
|---|---|---|---|---|---|
| 1.1 | How code runs: javac, bytecode, the JVM | `Lesson11GreeterTest` | [ ] | | |
| 1.2 | Values vs references, stack vs heap | `Lesson12PassByTest` | [ ] | | |
| 1.3 | Control flow, guard clauses, boundaries | `Lesson13AccessDecisionTest` | [ ] | | |
| 1.4 | Methods, the call stack, recursion | `Lesson14CallStackTest` | [ ] | | |
| 1.5 | Classes, objects, constructors, `this` | `Lesson15AccessRequestTest` | [ ] | | |
| 1.6 | null, `==` vs `.equals`, the NPE | `Lesson16SafeTextTest` | [ ] | | |
| 1.6b | Reading real code: find the planted bug | `Lesson16ReadRealCodeTest` | [ ] | | |

Module 01 is finished when this prints `BUILD SUCCESS`, from the `code` folder:

```bash
mvn -pl 01-java-foundations test
```

There are **31 tests** in module 01. All 31 have been verified to pass against
the reference solutions, so if one will not go green, the exercise is solvable and
the problem is in your code, not in the test.

## Module 02: Collections and generics

Not built yet.

## Module 03: Data structures

Not built yet.

## Module 04: Algorithms and Big-O

Not built yet.

## Module 05: Spring core and dependency injection

Not built yet. Needs JDK 17 installed first.

## Module 06: Spring Boot and REST

Not built yet.

## Module 07: Spring Data JPA

Not built yet.

## Module 08: Spring Security

Not built yet.

## Module 09: Capstone, mini access gateway

Not built yet.

## Drills: 182 questions, available now

Not a module, and not gated behind one. Usable today, at
`site/drills/index.html`. Cards graded here go into the same review queue as the
Module 01 flashcards, so the dashboard count covers both.

| Topic | Cards | Sections | Seen them all once? |
|---|---|---|---|
| Java Core | 95 | 23 | [ ] |
| Spring | 30 | 15 | [ ] |
| Concurrency | 12 | | [ ] |
| SQL | 45 | 12 | [ ] |

Written by you in August 2026 and copied in unchanged. Every card carries the
short answer, the mechanism, and the habit for next time. The `why` and the
`next time` are the parts that make a card pay off on a question it was not
written for, so do not skip past them to the answer.

## Rebuild the code: 15 problems, available now

At `site/parsons/index.html`. Scrambled solutions to reassemble, with trap lines.
This is the drill that trains writing from scratch. Solve first try and it returns
in 10 days, otherwise 3.

| Kind | Count |
|---|---|
| Reorder real Java lines | 11 |
| Reorder the steps of a flow | 4 |

## Sandbox: write Java and run it

At `site/sandbox/index.html`. Works on a phone, works offline, nothing leaves your
device. It runs a teaching subset, and the page is explicit about which parts of
Java it does and does not cover.

## LeetCode

Deliberately **not** in this repo. It lives in the separate `java-fundamentals`
repo, which already has a Blind-75 tracker.

---

## Spaced review

The dashboard's **Due today** card is the real queue. It is computed by the SM-2
algorithm in `site/assets/js/srs.js` and it lives in your browser.

Rough shape of the schedule, so you know what to expect rather than being
surprised by it:

| Time you have seen a card | Next review, if you got it right |
|---|---|
| 1st time | tomorrow |
| 2nd time | about 6 days |
| 3rd time | about 2 weeks |
| 4th time | about 1 month |
| onwards | multiplied out further each time |

Get a card wrong and it goes back to the start of that ladder, but keeps a note
that it is a card you find hard, so it comes round more often than a card you have
never missed. Getting things wrong is part of how the schedule tunes itself.

### Log of things I got wrong more than once

Worth writing down by hand. A concept you have missed twice is worth 10 minutes
of deliberate attention, and it will not stand out inside the browser's numbers.

| Date | Concept | Why I missed it |
|---|---|---|
| | | |
