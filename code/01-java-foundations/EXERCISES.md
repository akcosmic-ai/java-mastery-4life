# Module 01 exercises: Java Foundations

Six lessons. Each one is 15 to 25 minutes. Do them in order, one per sitting.
Stopping halfway through is fine. Stopping is better than skipping.

**The rule for hints:** open Hint 1 only after you have been stuck for two
minutes. Two minutes of stuck is not failure, it is the part where learning
happens. Open Hint 2 if Hint 1 did not land. Only then look at the solution.

Every hint is collapsed. Click the little triangle to open it.

## How to run anything here

All commands are run from the **`code`** folder.

Run one lesson's tests:

```bash
mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest
```

Run every test in the module:

```bash
mvn -pl 01-java-foundations test
```

Print things from a scratch file:

```bash
mvn -q -pl 01-java-foundations test-compile
java -cp 01-java-foundations/target/classes lab.foundations.Playground
```

Red output means a test failed and it will tell you which line and what it
expected. Read the failure before you change anything. The failure is the most
useful sentence on your screen.

---

## Lesson 1.1 - Exercise 1: your first green test

**File:** `src/main/java/lab/foundations/Greeter.java`
**Test:** `Lesson11GreeterTest`

Make `greet` return `"Hello, Akash!"` for `"Akash"`, and `"Hello, stranger!"`
when the name is empty or null.

<details>
<summary>Hint 1 - a nudge</summary>

Two jobs, in this order. First decide whether the name is usable. Then build the
text. Do not try to do both in one expression on your first attempt.

Joining text in Java uses `+`. So `"Hello, " + "Akash"` gives `"Hello, Akash"`.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

The shape is:

```java
if (/* name is missing or empty */) {
    return "Hello, stranger!";
}
return "Hello, " + name + "!";
```

"Missing" means `name == null`. For null, `==` is the CORRECT operator, and it is
the only place it is. Lesson 1.6 explains why.
"Empty" means `name.isEmpty()`.

Order matters: check null first. If you ask `name.isEmpty()` on a null name, you
get a NullPointerException.
</details>

<details>
<summary>Hint 3 - the last step</summary>

`if (name == null || name.isEmpty())`

`||` means OR. It also short-circuits: if the left side is already true, Java
never evaluates the right side. That is exactly what saves you from the NPE here.
</details>

Full solution: `solutions/Greeter.java`

---

## Lesson 1.2 - Exercise 2: values versus references

**File:** `src/main/java/lab/foundations/PassBy.java`
**Test:** `Lesson12PassByTest`

**2a.** `addOne(int n)` returns `n + 1`.
**2b.** `bumpTwice(Counter counter)` calls `bump()` on it twice.

Read `Counter.java` first. You are not editing it, you are reading it.

<details>
<summary>Hint 1 - a nudge</summary>

2a is one line. 2b is two lines. Neither needs an `if`.

The interesting part is not writing them, it is the third test:
`intsAreCopied`. Predict what it asserts before you run it.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

2a: `return n + 1;`

2b: you have a variable called `counter` holding an arrow to a Counter object.
To run a method on the object at the end of that arrow, write
`counter.bump();`. Do it twice.
</details>

<details>
<summary>Hint 3 - the thing to actually take away</summary>

There is no way to write `addOne` so the caller's `int` changes, and that is not
a limitation you can code around. Java hands methods a COPY of a number and a
COPY of an arrow. Copying an arrow still leaves it pointing at the same object,
which is why 2b works and a version of 2a that "changes n" cannot exist.
</details>

Full solution: `solutions/PassBy.java`

---

## Lesson 1.3 - Exercise 3: control flow

**File:** `src/main/java/lab/foundations/AccessDecision.java`
**Test:** `Lesson13AccessDecisionTest`

**3a.** `classify(int failedAttempts)`: 0-2 is `"OK"`, 3-4 is `"WARN"`,
5 and up is `"LOCKED"`, negative throws
`IllegalArgumentException("failedAttempts must not be negative")`.
**3b.** `countFailures(String[] outcomes)` counts entries equal to `"FAIL"`,
returning 0 for an empty array and 0 for null.

<details>
<summary>Hint 1 - a nudge</summary>

3a: reject the bad input first, at the very top, then handle the good cases in
increasing order. Once you check the ranges in order, each `if` only has to
handle its own upper edge, because everything below it already returned.

3b: you need a counter variable that starts at 0, a loop, and a comparison.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

3a:

```java
if (failedAttempts < 0) {
    throw new IllegalArgumentException("failedAttempts must not be negative");
}
if (failedAttempts <= 2) {
    return "OK";
}
// two more branches
```

3b:

```java
int count = 0;
for (String outcome : outcomes) {
    if ("FAIL".equals(outcome)) {
        count++;
    }
}
return count;
```

That loop reads "for each outcome in outcomes". But run it on `null` and it
throws. Handle null before the loop.
</details>

<details>
<summary>Hint 3 - the last step</summary>

3a: after `<= 2` returns OK, the next check is `<= 4` returns WARN, and the final
line needs no `if` at all, just `return "LOCKED";`. If you find yourself writing
`if (failedAttempts >= 3 && failedAttempts <= 4)`, you are re-checking something
an earlier `return` already ruled out.

3b: `if (outcomes == null) { return 0; }` on the first line.

Also note `"FAIL".equals(outcome)` and not `outcome.equals("FAIL")`. Putting the
literal first means a null entry returns false instead of exploding. That trick
has a name: a Yoda condition. It is common in real code.
</details>

Full solution: `solutions/AccessDecision.java`

---

## Lesson 1.4 - Exercise 4: the call stack and recursion

**File:** `src/main/java/lab/foundations/CallStack.java`
**Test:** `Lesson14CallStackTest`

**4a.** `factorial(int n)` recursively.
**4b.** `sumDigits(int n)` recursively.

Step through the visualizer trace for lesson 1.4 in the site BEFORE you write
this. Watching the pile of sticky notes grow and shrink is the whole point.

<details>
<summary>Hint 1 - a nudge</summary>

Every recursive method has exactly two parts, and you write them in this order:

1. The **base case**: the input so simple you can answer without recursing.
2. The **recursive case**: make the problem one step smaller, call yourself, and
   combine that answer with the current step.

For factorial, the base case is `n == 0`, and the answer is 1.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

4a:

```java
if (n < 0) { throw new IllegalArgumentException("n must not be negative"); }
if (n == 0) { return 1; }
return n * factorial(n - 1);
```

Now do 4b yourself with the same shape. The base case is when there is only one
digit left, which is when `n < 10`. The step down is `n / 10`. The bit you keep
at each step is `n % 10`.
</details>

<details>
<summary>Hint 3 - the last step</summary>

4b:

```java
if (n < 0) { throw new IllegalArgumentException("n must not be negative"); }
if (n < 10) { return n; }
return (n % 10) + sumDigits(n / 10);
```

Watch out for the `long` in 4a. `n * factorial(n - 1)` where `n` is an `int` and
the call returns `long` produces a `long`, which is what you want. If you had
declared it `int`, `factorial(20)` would silently give you nonsense. That silent
wraparound is called integer overflow, and it does not throw.
</details>

Full solution: `solutions/CallStack.java`

---

## Lesson 1.5 - Exercise 5: writing a class

**File:** `src/main/java/lab/foundations/AccessRequest.java`
**Test:** `Lesson15AccessRequestTest`

Four TODOs: the constructor (5a), the two getters (5b), `isExpired` (5c),
`describe` (5d).

This is the "write code from scratch" exercise. Do not skip to hints. Even a
wrong attempt teaches you more than a read hint.

<details>
<summary>Hint 1 - a nudge</summary>

5a: the constructor's only job is to copy each parameter into the matching
field. Three lines, no logic.

The awkward part is that the parameter and the field have the SAME name. Inside
the constructor, plain `userId` means the parameter, because the closest
declaration wins. To reach the field you must say `this.userId`.

5d: build the string with `+`. Numbers get converted to text automatically when
you add them to a String.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

5a:

```java
this.userId = userId;
this.appCode = appCode;
this.minutesOld = minutesOld;
```

5b: `return userId;` and `return appCode;` (no `this.` needed here, since there
is no parameter shadowing the field, though `this.userId` also works and some
teams prefer it for consistency).

5c: careful with the boundary. 15 is NOT expired. 16 is. So the comparison is
`minutesOld > 15`, not `>=`.
</details>

<details>
<summary>Hint 3 - the last step</summary>

5d, and count the spaces:

```java
return userId + " -> " + appCode + " (" + minutesOld + " min old)";
```

If your test fails here, the assertion message prints both strings. Compare them
character by character. It is almost always a missing space.
</details>

Full solution: `solutions/AccessRequest.java`

---

## Lesson 1.6 - Exercise 6: null, and the bug hunt

### Part A: null-safe helpers

**File:** `src/main/java/lab/foundations/SafeText.java`
**Test:** `Lesson16SafeTextTest`

**6a.** `lengthOf(String text)`: null counts as 0.
**6b.** `sameIgnoringCase(String a, String b)`: null-safe, and two nulls match.

<details>
<summary>Hint 1 - a nudge</summary>

Both methods have the same shape: deal with null first, then do the real work
knowing null is gone.

For 6b there are three null situations, not one: both null, only `a` null, only
`b` null. Write them out before you code.
</details>

<details>
<summary>Hint 2 - more concrete</summary>

6a:

```java
if (text == null) { return 0; }
return text.length();
```

6b: start with `if (a == null && b == null) { return true; }` and then handle
"exactly one is null".
</details>

<details>
<summary>Hint 3 - the last step</summary>

6b:

```java
if (a == null && b == null) { return true; }
if (a == null || b == null) { return false; }
return a.equalsIgnoreCase(b);
```

Reading order matters. By line 3, both nulls and single nulls are gone, so
`a.equalsIgnoreCase` is guaranteed safe. Getting to a point where the dangerous
thing is provably impossible beats defending against it repeatedly.
</details>

Full solution: `solutions/SafeText.java`

### Part B: reading real code, and one planted bug

**Files:** `src/main/java/lab/foundations/access/` (three files)
**Test:** `Lesson16ReadRealCodeTest`

Do the three steps in this order. Write your answers down before running
anything, because the point is to find out how accurate your reading is.

1. **Predict.** What does `canAccess("akash", "mag-portal")` return? What about
   `canAccess("guest", "mag-portal")`?
2. **Map the flow.** Three files. Draw which method calls which. There are four
   arrows.
3. **Run the test.** Two of the six tests fail. Explain the pattern out loud
   before you fix anything: why is the ADMIN denied while the plain USER gets in?

<details>
<summary>Hint 1 - where to look</summary>

The bug is in `RoleChecker.hasRole`, and it is one word. Both users go through
that same line, so the line cannot be the whole story. Something must be
different about the DATA reaching it.

Look at `UserDirectory.rolesFor`. What is different between the `"akash"` branch
and the `"guest"` branch?
</details>

<details>
<summary>Hint 2 - the mechanism</summary>

`==` on two objects asks "are these the same object?", not "do these hold the
same text?".

`"ADMIN,USER".split(",")` has to cut the text apart, so it builds brand new
String objects. Those are not the same object as the literal `"ADMIN"` written in
`AccessGateway`, so `==` says false.

`"USER".split(",")` finds nothing to cut, takes a shortcut, and hands back the
original `"USER"` object. That IS the same object as the literal, so `==` happens
to say true.

Hence: the admin's roles fail the check, the guest's role passes, and the bug
looks random from the outside. `whyTheBugWasIntermittent` in the test file proves
all of this.
</details>

<details>
<summary>Hint 3 - the fix</summary>

Replace `role == wanted` with `wanted.equals(role)`.

Putting `wanted` on the left is deliberate: `wanted` is always a literal from the
calling code, so it is never null, so this line can never throw even if a null
sneaks into the roles array.

Then go back and reread `Playground.java`. Its output is this bug in two lines.
</details>

Full solution: `solutions/RoleChecker.java`

---

## Done with Module 01?

1. `mvn -pl 01-java-foundations test` should print `BUILD SUCCESS`.
2. Tick Module 01 off in `PROGRESS.md`.
3. Open the site, rate your confidence on each lesson, and do the review queue
   tomorrow. Tomorrow's five minutes of review is worth more than another hour
   today. That is not motivational filler, it is the one finding that survives
   every replication in the memory literature.
