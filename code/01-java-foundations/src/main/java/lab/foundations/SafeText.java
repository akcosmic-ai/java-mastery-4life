package lab.foundations;

/**
 * Lesson 1.6 - null, == versus equals, and the NullPointerException.
 *
 * WHY THIS MATTERS AT YOUR JOB
 * A NullPointerException ("NPE") is the single most common production failure in
 * Java systems. It is not a mysterious event. It always means exactly one thing:
 * you followed an arrow that pointed at nothing.
 *
 *   String s = null;      // the arrow points nowhere
 *   s.length();           // "follow the arrow, then call length" -> NPE
 *
 * The fix is never "add a try/catch". The fix is to decide, on purpose, what
 * null should mean here: a default value, a rejected input, or an empty result.
 *
 * THE OTHER HALF OF THIS LESSON
 *   ==       asks "are these two arrows pointing at the SAME object?"
 *   .equals  asks "do these two objects have the same CONTENTS?"
 *
 * For text you almost always want .equals. Using == on Strings sometimes works
 * by accident, which is exactly what makes it dangerous. Lesson 1.6 in the site
 * shows you a bug that only appears for some users because of this.
 */
public class SafeText {

    /**
     * Length of the text, treating null as empty.
     *
     *   lengthOf("hello") -> 5
     *   lengthOf("")      -> 0
     *   lengthOf(null)    -> 0        (and NOT an exception)
     */
    public static int lengthOf(String text) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.6 - Exercise 6a in EXERCISES.md.");
    }

    /**
     * Compare two pieces of text ignoring upper/lower case, null-safely.
     *
     *   sameIgnoringCase("ADMIN", "admin") -> true
     *   sameIgnoringCase("ADMIN", "user")  -> false
     *   sameIgnoringCase(null, null)       -> true      (both absent, so they match)
     *   sameIgnoringCase(null, "admin")    -> false
     *   sameIgnoringCase("admin", null)    -> false
     *
     * Useful method: a.equalsIgnoreCase(b)
     * Careful: that still explodes if `a` itself is null. Handle null first.
     */
    public static boolean sameIgnoringCase(String a, String b) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.6 - Exercise 6b in EXERCISES.md.");
    }
}
