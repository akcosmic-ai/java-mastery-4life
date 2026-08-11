# Module 01: the mental model

The cheat sheet is for looking things up. This page is the opposite: it is the
handful of ideas that, once they are genuinely yours, let you rebuild everything
on the cheat sheet from scratch.

Read it after you have finished the module, not before. It will land differently.

## The one picture

Almost everything in module 01 is a consequence of this single arrangement of memory.

```
        CALL STACK                                 HEAP
   (one frame per running call,              (objects, shared,
    thrown away on return)                   live while referenced)

   +--------------------------+
   | describe()               |  <- top, running
   |   this = ---------------------------+
   +--------------------------+          |
   | main                     |          v
   |   int n = 5              |     +---------------------------+
   |   AccessRequest a = ---------->| @1 AccessRequest          |
   |   AccessRequest b = -------+   |    userId  = "akash" -----+---> @7 String
   +--------------------------+ |   |    minutesOld = 3         |
                                |   +---------------------------+
                                |
                                +-> +---------------------------+
                                    | @2 AccessRequest          |
                                    |    userId = "guest"       |
                                    +---------------------------+
```

Six things fall straight out of that picture, with no extra rules needed.

**1. Why a method cannot change your int.** The int is inside the caller's frame.
A called method gets its own frame, with its own copy. There is no arrow from one
frame into another, so there is no path back.

**2. Why a method can change your object.** Because the arrow gets copied, not
the object. Two arrows, one object, and the object is not inside anybody's frame.

**3. Why locals vanish and objects do not.** Frames are destroyed on return.
Heap objects survive as long as any arrow still reaches them.

**4. Why NullPointerException exists.** An arrow can point at nothing. Following
it is the exception. Nothing more.

**5. Why `==` is the wrong question for text.** `==` compares arrows. Two boxes in
the heap can hold identical characters and still be two boxes.

**6. Why recursion works at all.** Each call is a separate frame with a separate
`n`. They cannot interfere because frames cannot see into each other.

If you can rebuild those six from the picture, you do not need to remember them
separately. That is what a mental model buys you over a list of facts.

## The three habits worth keeping

### Decide, do not defend

Every null is a question you have not answered yet. What should a missing name
mean here: a default, a rejection, or an empty result? Answer it in code and the
exception has nowhere to happen. A `try/catch` around a NullPointerException is
almost always a decision that was avoided.

The same instinct applies to boundaries. "Expires after 15 minutes" is not a
specification, it is an ambiguity. Decide whether 15 is in or out, write a test
that pins it, and now the next person cannot get it wrong either.

### Make the bad state impossible, not unlikely

This is the thread running through every read-real-code exercise in the module.

| Instead of | Do this | Result |
|---|---|---|
| checking the null before every use | handle it once at the top, then the rest is provably safe | the check cannot be forgotten |
| remembering to assign every field | make fields `final` | forgetting is a compile error |
| `role.equals(wanted)` | `wanted.equals(role)` with the literal on the left | the line cannot throw |
| storing an `expired` boolean | computing `isExpired()` on demand | it cannot go stale |
| storing the caller's array | copying it in the constructor | outsiders cannot reach in |

Every row moves a failure from "runtime, sometimes, for some users" to "never" or
"at compile time". That is the direction all good design in this language points.

### Read code in three passes

The exercises drilled this deliberately, because tracing unfamiliar code across
files is the skill you named as your biggest gap.

1. **Predict.** Commit to an answer before you run anything. The gap between your
   prediction and reality is the only signal that tells you where your model is wrong.
2. **Map the flow.** Draw which method calls which. Two files, four arrows. It
   takes ninety seconds and it is the difference between reading and skimming.
3. **Find the discrepancy.** Compare the comment against the code, the name
   against the behaviour, the test against the spec. Bugs live in the gaps
   between what something claims and what it does.

## Where the module 01 bugs were caught, and by what

Worth holding onto, because it tells you how much you can trust each safety net.

| Lesson | The bug | Caught by |
|---|---|---|
| 1.1 | method falls off the end without returning | **javac.** Nothing runs. |
| 1.2 | constructor stores the caller's array | **nothing.** Only a test or a confused user. |
| 1.3 | `\|\|` where the spec said AND | **nothing.** Compiles, runs, wrong answer. |
| 1.4 | missing recursion base case | **the JVM,** at runtime, as NPE or StackOverflowError. |
| 1.5 | `actor = actor` self-assignment | **your IDE,** if inspections are on. Or `final`, at compile time. |
| 1.6 | `==` on text | **nothing,** and only for some users. The worst case. |

The compiler catches shape. It does not catch meaning. Two of the six bugs above
were caught by nothing at all, and the one that would hurt most in production is
the one that behaves differently for different users. That asymmetry is the honest
argument for tests, for `final`, and for reading carefully.

## What module 02 builds on this

Collections are objects holding arrows to other objects, so every aliasing lesson
from 1.2 applies to a `List` you hand to another method. `Map` lookups depend on
`equals` and `hashCode`, which is 1.6 becoming load-bearing rather than merely
correct. And `Optional` is the language finally giving a name to the "decide what
missing means" habit from this module.

Nothing you learned here gets replaced. It gets used.
