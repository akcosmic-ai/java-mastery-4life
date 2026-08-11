# Which repo is the real one

You asked what the difference is between `java-fundamentals` and this repo, and
said you do not want a pile of resources, you want one thing that makes you
proficient. Here is the honest inventory and the decision.

## You have six repos holding four bodies of content

Two pairs are literal duplicates. I checked the git history, not the names.

| Repo | Reality |
|---|---|
| `java-fundamentals` | one 246 KB `index.html` |
| `java-mastery` | **the same repo**, pushed twice. Identical commit hashes (`a7891ee`, `ff5ed11`, `6af6841`…) |
| `snotp-game` | 110 files, 3.9 MB, the big study guide |
| `sotp-mastery` | **the same content**, 110 files, 3.9 MB |
| `sotp-study` | 6 files, the extracted question banks |
| `java-mastery-4life` | this one |

So the four real things are:

**1. The Code Companion** (`java-fundamentals` = `java-mastery`)
A single-file app with tabs: Path, Deep Dive, System Design, LC 75, Glossary,
Interview bank, 2026+ career. Inside it: **210 interview questions, 93 glossary
terms, 82 flashcards, 22 multiple-choice questions, 12 milestones.** Genuinely
good content. Its weakness is that it is one 246 KB HTML file, so it is hard to
extend and impossible to review a change to.

**2. The study guide** (`snotp-game` = `sotp-mastery`)
16 sections. Roughly half is generic and excellent: `09-java-foundations` (15
lessons), `10-spring-foundations` (12), `13-dsa-foundations` (14),
`14-leetcode-100` (109 problems). The other half documents your employer's
platform and **must stay private**.

**3. The extracted banks** (`sotp-study`)
182 generic cards plus 302 platform-specific ones. Already handled: the 182 are
in this repo, the 302 are not and never will be.

**4. This repo** (`java-mastery-4life`)
The only one of the four that has **runnable code with failing tests you make
pass**, a **real scheduler**, and a lesson format you said you find easy to
follow. It is also already public with GitHub Pages working on your phone.

## The decision

**`java-mastery-4life` is the single source of truth.** Everything generic gets
absorbed into it. Nothing else needs to be opened again to study.

The reason is not that it is newest. It is the only one where you *do* something
that a machine checks. The Code Companion and the guide are both things you read,
and reading is the thing that already failed you twice. This repo is the only one
that can tell you that you are wrong.

## What has been absorbed so far

| From | What | Status |
|---|---|---|
| `sotp-study` | 182 Java, Spring, concurrency and SQL cards | **done** |
| Code Companion | 210 interview questions | **done** |
| Code Companion | 93 glossary terms | **done**, own page with a recall mode |
| Code Companion | 73 of 82 flashcards | **done**, 9 dropped as employer-specific |
| Code Companion | 20 of 22 multiple-choice questions | **done**, 2 dropped |
| `snotp-game` | `09-java-foundations`, 15 lessons | pending, becomes module 02 material |
| `snotp-game` | `10-spring-foundations`, 12 lessons | pending, becomes modules 05 to 08 |
| `snotp-game` | `13-dsa-foundations`, 14 lessons | pending, becomes modules 03 and 04 |
| `snotp-game` | `14-leetcode-100`, 109 problems | **not coming here.** LeetCode stays in `java-fundamentals` |
| Code Companion | System Design and career content | pending, becomes a later module |

Every import is scanned for employer, client, vendor and internal-schema terms
first. That is not optional and it is why 9 cards and 2 questions were dropped
rather than reworded.

## What to do with the other five

Your call, and nothing has been touched. My recommendation:

1. **`java-mastery`** and **`sotp-mastery`**: delete. They are byte-level
   duplicates of `java-fundamentals` and `snotp-game`. Two names for one thing is
   how you end up unsure which is current.
2. **`java-fundamentals`**: keep until the System Design and career tabs are
   absorbed, then archive it. Do not add to it.
3. **`snotp-game`**: **set it private and keep it forever** as your work
   reference. It documents your day job and it is genuinely valuable. It is just
   not a public study site.
4. **`sotp-study`**: fully absorbed. Delete or archive.

That leaves **two** repos: this one, public, for becoming proficient. And
`snotp-game`, private, for your job.

## The rule going forward

One place. If a thing is worth studying, it belongs in this repo, in a module,
with something that checks whether you actually learned it. If it is
employer-specific, it belongs in `snotp-game` and nowhere else.
