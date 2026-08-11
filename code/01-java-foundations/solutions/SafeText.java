package lab.foundations;

/** SOLUTION for lesson 1.6, part A. */
public class SafeText {

    public static int lengthOf(String text) {
        // We are not "preventing an error" here. We are making a decision:
        // in this method, absent text means zero characters. Write the decision
        // down in code and the NPE has nowhere left to happen.
        if (text == null) {
            return 0;
        }
        return text.length();
    }

    public static boolean sameIgnoringCase(String a, String b) {
        // Three distinct null situations, handled in order from most specific
        // to least:
        //   1. both absent -> they match each other
        if (a == null && b == null) {
            return true;
        }
        //   2. exactly one absent -> they cannot match
        if (a == null || b == null) {
            return false;
        }
        //   3. by here, neither can be null, so this call is provably safe.
        return a.equalsIgnoreCase(b);
    }
}
