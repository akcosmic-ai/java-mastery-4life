package lab.foundations;

/** SOLUTION for lesson 1.4. */
public class CallStack {

    public static long factorial(int n) {
        if (n < 0) {
            throw new IllegalArgumentException("n must not be negative");
        }
        // BASE CASE. The one input we can answer without calling ourselves.
        // Without this, the pile of calls never stops growing and you get
        // StackOverflowError. Write the base case first, every time.
        if (n == 0) {
            return 1;
        }
        // RECURSIVE CASE. Make the problem one step smaller, trust the smaller
        // answer, then combine. `n * factorial(n - 1)` is "this step, times
        // everything below it".
        //
        // The multiplication happens on the way BACK UP. factorial(5) cannot
        // finish until factorial(4) answers, which cannot finish until
        // factorial(3) answers, and so on. That waiting is what the pile is.
        return n * factorial(n - 1);
    }

    /**
     * The same thing with a loop, for comparison. Not required by the test.
     * Same answer, one sticky note instead of n of them.
     */
    public static long factorialWithLoop(int n) {
        if (n < 0) {
            throw new IllegalArgumentException("n must not be negative");
        }
        long result = 1;
        for (int i = 2; i <= n; i++) {
            result = result * i;
        }
        return result;
    }

    public static int sumDigits(int n) {
        if (n < 0) {
            throw new IllegalArgumentException("n must not be negative");
        }
        // BASE CASE: a single digit is its own sum.
        if (n < 10) {
            return n;
        }
        // n % 10 is the last digit.       1234 % 10 -> 4
        // n / 10 is everything else.      1234 / 10 -> 123  (integer division
        //                                  throws the remainder away)
        return (n % 10) + sumDigits(n / 10);
    }
}
