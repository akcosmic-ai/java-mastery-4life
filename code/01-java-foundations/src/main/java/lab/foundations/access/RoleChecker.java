package lab.foundations.access;

/**
 * READING REAL CODE - file 2 of 3.
 *
 * There is exactly ONE bug in these three files, and it is in this file.
 *
 * Before you look for it: run the test, read the failure, and try to explain the
 * failure out loud. The failure is strange in a specific way. One user is
 * affected and another user is not, even though both go through this same line.
 * Working out WHY only one is affected is the actual lesson.
 *
 * When you find it, the fix is one word.
 */
public class RoleChecker {

    /**
     * @param roles  the role names a user holds
     * @param wanted the role name we are testing for
     * @return true if the user holds `wanted`
     */
    public boolean hasRole(String[] roles, String wanted) {
        if (roles == null) {
            return false;
        }
        // A "for-each" loop: run the body once per entry, with `role` bound to
        // that entry. Reads as "for each role in roles".
        for (String role : roles) {
            if (role == wanted) {
                return true;
            }
        }
        return false;
    }
}
