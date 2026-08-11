package lab.foundations.access;

/**
 * READING REAL CODE - file 1 of 3. Do not change this file.
 *
 * Pretend this class talks to a database. It does not, because a database would
 * add noise without adding a lesson. What matters is that the role names come
 * back as a comma-separated string that gets split at RUNTIME, exactly like a
 * real column value would.
 *
 * That detail is the entire point of the exercise. Remember it.
 */
public class UserDirectory {

    /**
     * Look up the roles granted to a user.
     *
     * @param userId the user to look up
     * @return their role names, or an empty array if the user is unknown
     */
    public String[] rolesFor(String userId) {
        if ("akash".equals(userId)) {
            // Imagine this string arrived from a column called ROLE_CSV.
            return "ADMIN,USER".split(",");
        }
        if ("guest".equals(userId)) {
            return "USER".split(",");
        }
        return new String[0];
    }
}
