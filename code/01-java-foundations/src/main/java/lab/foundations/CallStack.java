package lab.foundations;

/**
 * Lesson 1.4 - Methods and the call stack.
 *
 * WHAT THE CALL STACK IS, IN ONE SENTENCE
 * Every time a method is called, Java puts a fresh sticky note on top of a pile.
 * The note holds that call's own parameters and local variables. When the method
 * returns, the note is thrown away and Java carries on with the note underneath.
 *
 * That pile is the call stack. The pile is why:
 *   - a stack trace reads bottom-up (oldest call at the bottom),
 *   - each call has its own separate copy of `n`,
 *   - infinite recursion gives StackOverflowError (the pile got too tall).
 *
 * WHY THIS MATTERS AT YOUR JOB
 * Every production stack trace you have ever read is a photograph of this pile
 * at the moment something threw. Once the pile is real to you, stack traces stop
 * being noise and start being a map.
 */
public class CallStack {

    /**
     * Multiply every whole number from 1 up to n.
     *
     *   factorial(0) -> 1        (by definition, and it is the recursion's stopping point)
     *   factorial(1) -> 1
     *   factorial(5) -> 120      (5*4*3*2*1)
     *   factorial(-1)            -> throw new IllegalArgumentException("n must not be negative")
     *
     * Write it RECURSIVELY (the method calls itself) so you can watch the pile
     * grow in the visualizer. A loop would also work, and lesson 1.4 asks you to
     * write both.
     *
     * Returns `long` rather than `int` because factorials get huge fast:
     * factorial(13) already overflows an int.
     */
    public static long factorial(int n) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.4 - Exercise 4a in EXERCISES.md.");
    }

    /**
     * Add up the decimal digits of a non-negative number.
     *
     *   sumDigits(0)    -> 0
     *   sumDigits(7)    -> 7
     *   sumDigits(1234) -> 10      (1+2+3+4)
     *   sumDigits(-5)             -> throw new IllegalArgumentException("n must not be negative")
     *
     * Two operators you need:
     *   n % 10   the remainder after dividing by 10  -> the LAST digit
     *   n / 10   integer division, throws away the remainder -> everything BUT the last digit
     */
    public static int sumDigits(int n) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.4 - Exercise 4b in EXERCISES.md.");
    }
}
