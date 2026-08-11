package lab.foundations;

/**
 * Lesson 1.5 - Classes and objects.
 *
 * WHY THIS MATTERS AT YOUR JOB
 * This is the shape of nearly every class in an identity platform: a small bag
 * of related data plus the handful of questions you are allowed to ask it.
 * "Is this request expired?" is a question the object answers about itself,
 * rather than something every caller re-computes. That is the whole idea behind
 * putting behaviour next to data.
 *
 * VOCAB
 * - "constructor" : a special method with no return type whose name is exactly
 *                   the class name. It runs once, when the object is created,
 *                   and its job is to fill in the fields.
 * - "this"        : inside an object's code, `this` means "the object I am
 *                   running on". You need it when a parameter has the same name
 *                   as a field: `this.userId = userId`.
 * - "instance method" : a method with no `static`. It needs an object to run on,
 *                   so it can see the fields.
 *
 * YOUR JOB: fill in the four TODOs below.
 */
public class AccessRequest {

    // Fields. One per piece of data this object remembers.
    private String userId;
    private String appCode;
    private int minutesOld;

    /**
     * Create a request.
     *
     * Assign each parameter to the matching field. Because the parameters and
     * fields share names, you must write `this.userId = userId` and so on.
     */
    public AccessRequest(String userId, String appCode, int minutesOld) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.5 - Exercise 5a in EXERCISES.md.");
    }

    /** @return the id of the user who asked */
    public String getUserId() {
        throw new UnsupportedOperationException(
                "TODO lesson 1.5 - Exercise 5b in EXERCISES.md.");
    }

    /** @return the short code of the application being requested */
    public String getAppCode() {
        throw new UnsupportedOperationException(
                "TODO lesson 1.5 - Exercise 5b in EXERCISES.md.");
    }

    /**
     * A request goes stale after 15 minutes.
     *
     *   minutesOld = 0  -> false
     *   minutesOld = 15 -> false      (15 is still fine. Exactly 15, not expired.)
     *   minutesOld = 16 -> true
     */
    public boolean isExpired() {
        throw new UnsupportedOperationException(
                "TODO lesson 1.5 - Exercise 5c in EXERCISES.md.");
    }

    /**
     * A one-line human summary, in EXACTLY this format:
     *
     *   new AccessRequest("akash", "mag-portal", 3).describe()
     *     -> "akash -> mag-portal (3 min old)"
     *
     * Watch the spacing. The test compares the whole string.
     */
    public String describe() {
        throw new UnsupportedOperationException(
                "TODO lesson 1.5 - Exercise 5d in EXERCISES.md.");
    }
}
