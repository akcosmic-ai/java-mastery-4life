package lab.foundations.access;

/** SOLUTION for lesson 1.6, part B: the planted bug, fixed. */
public class RoleChecker {

    public boolean hasRole(String[] roles, String wanted) {
        if (roles == null) {
            return false;
        }
        for (String role : roles) {
            // WAS: if (role == wanted)
            //
            // `==` on two object variables compares the ARROWS: "do these two
            // point at the same object in memory?" It never looks at contents.
            //
            // `.equals` on String compares the CONTENTS, character by character,
            // which is the question we actually meant to ask.
            //
            // `wanted` goes on the left on purpose. Every caller passes a
            // literal for `wanted`, so it is never null, so this line cannot
            // throw even if a null slips into the roles array. Had we written
            // role.equals(wanted), a null role would NPE.
            if (wanted.equals(role)) {
                return true;
            }
        }
        return false;
    }
}
