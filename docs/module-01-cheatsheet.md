# Module 01 cheat sheet

One page. Print it, or keep it open in a tab while you work. This is for looking
things up, not for learning from. The learning happens in the lessons and the
review queue.

## The two-step pipeline

```
Greeter.java  --javac-->  Greeter.class  --java-->  the JVM  -->  output
  your text                bytecode                 runs it
  |                        |                        |
  compile-time errors      not machine code         runtime errors
  typo, wrong type,        portable across          null, divide by zero,
  missing return           Windows/Linux/Mac        missing file
```

`public static void main(String[] args)` is the exact signature the JVM starts from.

## Values versus references

| You have | The variable holds | Pass it to a method and the method gets |
|---|---|---|
| `int`, `long`, `double`, `boolean`, `char`, `byte`, `short`, `float` | the value itself | a copy of the value. Your variable can never change. |
| anything else: a class, an array, a String | a reference, an arrow | a copy of the arrow. It cannot repoint your variable, but it CAN change the shared object. |

```
CALL STACK                          HEAP
+---------------------+             +------------------+
| main frame          |             | @1 Counter       |
|   int n = 5         |             |    value = 2     |
|   Counter c = ------+------------>|                  |
+---------------------+             +------------------+
 dies when main returns              lives while anything points at it
```

## Control flow

```java
// Guard clause: reject bad input at the top, then assume it is gone.
if (n < 0) { throw new IllegalArgumentException("must not be negative"); }

// Ordered ifs. Each returns, so each states only its own UPPER edge.
if (n <= 2) { return "OK"; }      // no && needed anywhere
if (n <= 4) { return "WARN"; }    // cannot be under 3 by here
return "LOCKED";                  // no if needed at all

// for-each. Reads as "for each outcome in outcomes".
for (String outcome : outcomes) { ... }
```

**Boundaries.** "Expires after 15 minutes, 15 is still fresh" is `minutesOld > 15`.
Not `>=`. Test the boundary, never a comfortable value in the middle.

**Short-circuiting.** `a != null && a.isEmpty()` is safe, because `&&` never
evaluates the right side once the left is false. Reverse them and it throws.

## The call stack and recursion

```
factorial(3), at its tallest        The same pile, as a stack trace
+---------------------+             at Calc.factorial(Calc.java:6)   <- threw here
| factorial  n = 0    | <- running  at Calc.factorial(Calc.java:8)
| factorial  n = 1    |             at Calc.factorial(Calc.java:8)
| factorial  n = 2    |             at Calc.factorial(Calc.java:8)
| factorial  n = 3    |             at Calc.main(Calc.java:12)       <- oldest
| main                | <- oldest
+---------------------+
```

Every recursion, in this order:

```java
if (n < 0)  { throw ... }        // 1. guard
if (n == 0) { return 1; }        // 2. BASE CASE, write it first
return n * factorial(n - 1);     // 3. recursive case, combines on the way UP
```

| Error | Means |
|---|---|
| `StackOverflowError` | the pile got too tall. Base case missing or unreachable. |
| `OutOfMemoryError` | the heap filled up. Too many live objects, not too deep. |
| silent wrong number | integer overflow. `int` tops out near 2.1 billion and wraps without warning. Use `long`. |

## Classes and objects

```java
public class AccessRequest {
    private String userId;                     // field, one per object

    public AccessRequest(String userId) {      // constructor: no return type,
        this.userId = userId;                  // name == class name
    }                                         // this.x = x is MANDATORY when
                                               // the parameter shadows the field
    public boolean isExpired() { ... }         // instance method: sees the fields
}
```

- Before the constructor runs, fields are zero-filled: `null`, `0`, `false`.
- `label = label;` compiles, warns about nothing, and does nothing. The field stays null.
- Making fields `final` turns "I forgot to assign it" into a compile error.
- `static` means it belongs to the class, so there is no object and no fields to see.
- Store the facts, compute the conclusions. `isExpired()` as a method cannot go stale. A stored `expired` flag can.

## null, == and .equals

| Operator | Question it asks |
|---|---|
| `==` on objects | are these two arrows pointing at the same object? |
| `.equals` | do these two objects hold the same contents? |
| `==` on `null` | the one correct use of `==` on a reference. There is only one null. |

```java
// The null-safe compare. By the last line, null is provably impossible.
if (a == null && b == null) { return true; }
if (a == null || b == null) { return false; }
return a.equalsIgnoreCase(b);

// Yoda condition: literal on the left, so a null role cannot throw.
if ("ADMIN".equals(role)) { ... }
```

**Never use `==` on text.** Verified on JDK 11:

| Expression | Result | Why |
|---|---|---|
| `"ADMIN" == "ADMIN"` | `true` | both literals, so the pool made them one object |
| `"ADMIN" == new String("ADMIN")` | `false` | `new` guarantees a separate object |
| `"ADMIN" == "ADMIN,USER".split(",")[0]` | `false` | split had to cut, so it allocated a new String |
| `"USER" == "USER".split(",")[0]` | **`true`** | nothing to cut, so split returned the original pooled object |

That last row is why the bug is intermittent: one user is denied and another is
fine, from the same line of code.

A `NullPointerException` means you followed an arrow to nothing. The fix is not a
try/catch. The fix is deciding what the missing value should mean here.

## Commands

Run from the `code` folder.

| What | Command |
|---|---|
| all module 01 tests | `mvn -pl 01-java-foundations test` |
| one lesson's tests | `mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest` |
| one test method | `mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest#greetsByName` |
| compile only | `mvn -pl 01-java-foundations test-compile` |
| run the scratch file | `java -cp 01-java-foundations/target/classes lab.foundations.Playground` |
