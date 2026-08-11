package lab.foundations;

/** SOLUTION for lesson 1.3. */
public class AccessDecision {

    public static String classify(int failedAttempts) {
        // Guard clause: reject impossible input immediately, at the top.
        // Everything below this line can now assume the count is 0 or more,
        // which is what keeps the rest of the method flat and readable.
        if (failedAttempts < 0) {
            throw new IllegalArgumentException("failedAttempts must not be negative");
        }

        // Checked in increasing order, so each branch only states its own upper
        // edge. By the time we reach the WARN check, "0 to 2" has already
        // returned, so <= 4 can only mean 3 or 4. No && needed anywhere.
        if (failedAttempts <= 2) {
            return "OK";
        }
        if (failedAttempts <= 4) {
            return "WARN";
        }
        return "LOCKED";
    }

    public static int countFailures(String[] outcomes) {
        // Decide what null means, on purpose: "no data" counts as no failures.
        if (outcomes == null) {
            return 0;
        }

        int count = 0;
        for (String outcome : outcomes) {
            // Literal on the LEFT. If `outcome` is null, "FAIL".equals(null)
            // quietly returns false, whereas outcome.equals("FAIL") would throw.
            if ("FAIL".equals(outcome)) {
                count++;
            }
        }
        return count;
    }
}
