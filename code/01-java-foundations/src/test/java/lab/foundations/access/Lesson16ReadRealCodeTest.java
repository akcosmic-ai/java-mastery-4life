package lab.foundations.access;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.6, READING REAL CODE.
 *
 * These tests describe how AccessGateway is SUPPOSED to behave. Some of them
 * fail right now. Your job is not to change the tests. Your job is to find the
 * one-word bug in RoleChecker.
 *
 * DO THIS IN ORDER, it matters:
 *   1. Read the three files in src/main/java/lab/foundations/access/.
 *   2. Write down what you think each test below will do.
 *   3. Run it. See which ones fail.
 *   4. Explain the pattern of failures OUT LOUD before you fix anything.
 *      The pattern is the lesson. The fix is trivial.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson16ReadRealCodeTest
 */
class Lesson16ReadRealCodeTest {

    private final AccessGateway gateway = new AccessGateway();

    @Test
    @DisplayName("an admin may open a normal application")
    void adminMayOpenNormalApp() {
        assertEquals("GRANTED (admin)", gateway.canAccess("akash", "mag-portal"));
    }

    @Test
    @DisplayName("an admin may open the admin console")
    void adminMayOpenAdminConsole() {
        assertEquals("GRANTED (admin)", gateway.canAccess("akash", "admin-console"));
    }

    @Test
    @DisplayName("a plain user may open a normal application")
    void userMayOpenNormalApp() {
        assertEquals("GRANTED (user)", gateway.canAccess("guest", "mag-portal"));
    }

    @Test
    @DisplayName("a plain user may NOT open the admin console")
    void userMayNotOpenAdminConsole() {
        assertEquals("DENIED", gateway.canAccess("guest", "admin-console"));
    }

    @Test
    @DisplayName("an unknown user is denied")
    void unknownUserIsDenied() {
        assertEquals("DENIED", gateway.canAccess("nobody", "mag-portal"));
    }

    /**
     * EVIDENCE, not an exercise. This test passes before and after your fix.
     * It exists to answer the question "why did the bug hit one user and not
     * the other?", which is the part worth remembering.
     *
     * If this test ever fails on a newer JDK, it means the JDK changed how
     * String.split allocates its results. The lesson is unchanged: compare text
     * with .equals, because you cannot reason about object identity from here.
     */
    @Test
    @DisplayName("evidence: split sometimes hands back the very same String object, sometimes a new one")
    void whyTheBugWasIntermittent() {
        String[] twoRoles = "ADMIN,USER".split(",");
        String[] oneRole = "USER".split(",");

        // A real split had to cut the text up, so it built NEW String objects.
        // Contents match, identity does not. `==` says no.
        assertNotSame("ADMIN", twoRoles[0],
                "split had to allocate a new String, so it is not the same object as the literal");
        assertTrue("ADMIN".equals(twoRoles[0]),
                "the contents are identical, which is why .equals is the right question");

        // Nothing to cut, so split took a shortcut and returned the original.
        // Identity happens to match. `==` says yes, purely by luck.
        assertSame("USER", oneRole[0],
                "split found no separator, so it handed back the original interned literal");
    }
}
