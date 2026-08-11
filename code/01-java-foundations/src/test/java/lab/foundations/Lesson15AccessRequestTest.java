package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.5 exercises: classes and objects.
 *
 * Every test here starts with `new AccessRequest(...)`. That single word `new`
 * is what creates an object: Java carves out space, runs your constructor to
 * fill in the fields, and hands you back an arrow pointing at it.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson15AccessRequestTest
 */
class Lesson15AccessRequestTest {

    @Test
    @DisplayName("the constructor stores what it was given")
    void constructorStoresFields() {
        AccessRequest request = new AccessRequest("akash", "mag-portal", 3);

        assertEquals("akash", request.getUserId());
        assertEquals("mag-portal", request.getAppCode());
    }

    @Test
    @DisplayName("two objects made from the same class hold their own separate data")
    void objectsAreIndependent() {
        AccessRequest first = new AccessRequest("akash", "mag-portal", 3);
        AccessRequest second = new AccessRequest("guest", "sotp-ui", 40);

        // One class, two objects, two separate sets of fields. Creating `second`
        // did not disturb `first`. This is the thing `static` gives up.
        assertEquals("akash", first.getUserId());
        assertEquals("guest", second.getUserId());
    }

    @Test
    @DisplayName("a request is fresh up to and including 15 minutes")
    void notExpiredAtBoundary() {
        assertFalse(new AccessRequest("akash", "mag-portal", 0).isExpired());
        assertFalse(new AccessRequest("akash", "mag-portal", 15).isExpired());
    }

    @Test
    @DisplayName("a request is expired from 16 minutes on")
    void expiredPastBoundary() {
        assertTrue(new AccessRequest("akash", "mag-portal", 16).isExpired());
        assertTrue(new AccessRequest("akash", "mag-portal", 600).isExpired());
    }

    @Test
    @DisplayName("describe builds the exact summary line")
    void describesItself() {
        assertEquals(
                "akash -> mag-portal (3 min old)",
                new AccessRequest("akash", "mag-portal", 3).describe());

        assertEquals(
                "guest -> sotp-ui (0 min old)",
                new AccessRequest("guest", "sotp-ui", 0).describe());
    }
}
