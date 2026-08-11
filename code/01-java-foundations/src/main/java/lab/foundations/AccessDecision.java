package lab.foundations;

/**
 * Lesson 1.3 - Control flow.
 *
 * WHY THIS MATTERS AT YOUR JOB
 * This is a shrunken version of something your platform really does: decide what
 * to do with an account based on how many times authentication has failed. Real
 * lockout logic is this shape, just with more branches and a database behind it.
 *
 * VOCAB
 * - "control flow" : the order statements actually execute in. `if`, `else`,
 *                    loops and `return` all bend that order.
 * - "guard clause" : an `if` at the top of a method that rejects bad input and
 *                    returns (or throws) immediately. It keeps the happy path
 *                    flat instead of nesting it three levels deep.
 * - "throw"        : abandon the method and hand an error object to the caller.
 */
public class AccessDecision {

    /**
     * Classify an account by how many consecutive failed logins it has.
     *
     * Rules, exactly:
     *   0, 1, 2      -> "OK"
     *   3, 4         -> "WARN"
     *   5 or more    -> "LOCKED"
     *   negative     -> throw new IllegalArgumentException("failedAttempts must not be negative")
     *
     * @param failedAttempts consecutive failed login count
     * @return one of "OK", "WARN", "LOCKED"
     */
    public static String classify(int failedAttempts) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.3 - Exercise 3 in EXERCISES.md.");
    }

    /**
     * Count how many entries in the array are the string "FAIL".
     *
     * This one is about LOOPS. You are given an array of outcomes such as
     * {"OK", "FAIL", "FAIL"} and must return how many are failures.
     *
     *   countFailures(new String[] {"OK", "FAIL", "FAIL"}) -> 2
     *   countFailures(new String[] {})                     -> 0
     *   countFailures(null)                                -> 0
     *
     * Compare each entry with "FAIL".equals(entry), not with ==.
     * Lesson 1.6 explains why that matters. For now, take it on trust.
     */
    public static int countFailures(String[] outcomes) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.3 - Exercise 3b in EXERCISES.md.");
    }
}
