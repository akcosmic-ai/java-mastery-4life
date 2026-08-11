# Question banks

182 cards of generic Java, Spring, concurrency and SQL, in four files.

## Where these came from

Written by Akash between 2026-08-05 and 2026-08-06, originally for the
`snotp-game` study guide, then normalised into these standalone data files. They
were copied here **unmodified**.

Before copying, all four files were scanned for employer, client, vendor and
internal-schema references. **Zero matches.** The header those files carry,
"Generic Java only. No employer-specific content", is accurate. That is why these
four are safe in a public repo and the fifth file, `legacy-bank.js` with its 302
platform-specific cards, is deliberately **not** here and must never be.

If you add a bank file, run the same check before committing. Nothing generated
from work systems belongs in this folder.

## The schema

Each file appends to one shared global, which is how it works when the page is
opened as a local file with no server:

```js
window.BANK = (window.BANK || []).concat([
  {
    id:    "joop-001",          // unique across all banks
    topic: "Java Core",         // Java Core | Spring | Concurrency | SQL
    sub:   "Classes & objects", // the section within the topic
    diff:  1,                   // 1 easy, 2 medium, 3 hard
    q:     "...",               // the question
    a:     "...",               // the shortest correct answer
    why:   "...",               // the mechanism behind the answer
    think: "...",               // the transferable habit, for next time
    tags:  ["constructor"]
  }
]);
```

`q`, `a`, `why` and `think` contain **intentional HTML** such as `<code>` and
`<b>`, so they are rendered rather than escaped. That is safe here because this
is first-party content in this repo, not user input. Anything that ever arrives
from outside must be escaped instead.

## What makes these cards good

Worth keeping in mind if you write more. The `why` and `think` fields are the
reason these are better than ordinary flashcards:

- **`a`** is the shortest thing that counts as correct. Not an essay.
- **`why`** is the mechanism. This is what turns a remembered fact into something
  you can reason from when the question is asked slightly differently.
- **`think`** is the reusable habit, phrased as something to ask yourself next
  time. It is what makes one card pay off on a problem it was not written for.

## How they are wired in

`site/assets/js/bank.js` groups these by topic and registers them with the same
SM-2 scheduler that Module 01's flashcards use, so one review queue covers both,
and the queue deliberately interleaves across Java Core, Spring, Concurrency, SQL
and Module 01 rather than marching through one at a time.
