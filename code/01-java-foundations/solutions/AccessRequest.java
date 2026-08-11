package lab.foundations;

/** SOLUTION for lesson 1.5. */
public class AccessRequest {

    private String userId;
    private String appCode;
    private int minutesOld;

    public AccessRequest(String userId, String appCode, int minutesOld) {
        // `this.userId` is the field. Bare `userId` is the parameter.
        // Inside a method, the closest declaration wins, and the parameter is
        // closer than the field. So without `this.`, you would be assigning the
        // parameter to itself: legal, silent, and completely useless.
        this.userId = userId;
        this.appCode = appCode;
        this.minutesOld = minutesOld;
    }

    public String getUserId() {
        return userId;
    }

    public String getAppCode() {
        return appCode;
    }

    public boolean isExpired() {
        // The spec says 15 minutes is still fresh, so the cutoff is strictly
        // greater than. Using >= here would wrongly expire a 15 minute request.
        // This one character is the most common bug in production rule code.
        return minutesOld > 15;
    }

    public String describe() {
        // Adding an int to a String converts the int to text automatically.
        // Count the spaces against the test's expected string.
        return userId + " -> " + appCode + " (" + minutesOld + " min old)";
    }
}
