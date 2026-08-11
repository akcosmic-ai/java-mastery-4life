package lab.foundations.access;

/**
 * READING REAL CODE - file 3 of 3. Do not change this file.
 *
 * This is a toy version of the thing you work on: something asks "can this user
 * open this application?" and a chain of small objects answers.
 *
 * BEFORE YOU RUN ANYTHING, do this on paper. It takes two minutes and it is the
 * skill you said you most want:
 *
 *   1. PREDICT. What does canAccess("akash", "mag-portal") return? And
 *      canAccess("guest", "admin-console")? Write your two answers down.
 *   2. MAP THE FLOW. Draw the call chain. Which method here calls which method
 *      in which other file? Three files, four arrows.
 *   3. Then run Lesson16ReadRealCodeTest and compare reality to your prediction.
 */
public class AccessGateway {

    // These two fields are created once, when the gateway is created.
    // In Spring (module 05) you will stop writing `new` here and let the
    // framework hand these in instead. Remember this spot, we come back to it.
    private final UserDirectory directory = new UserDirectory();
    private final RoleChecker checker = new RoleChecker();

    /**
     * Decide whether a user may open an application.
     *
     * The rules, in the order they are checked:
     *   1. An ADMIN may open anything.
     *   2. A USER may open anything EXCEPT "admin-console".
     *   3. Anyone else is denied.
     *
     * @return one of "GRANTED (admin)", "GRANTED (user)", "DENIED"
     */
    public String canAccess(String userId, String appCode) {
        String[] roles = directory.rolesFor(userId);

        if (checker.hasRole(roles, "ADMIN")) {
            return "GRANTED (admin)";
        }
        if (checker.hasRole(roles, "USER") && !"admin-console".equals(appCode)) {
            return "GRANTED (user)";
        }
        return "DENIED";
    }
}
