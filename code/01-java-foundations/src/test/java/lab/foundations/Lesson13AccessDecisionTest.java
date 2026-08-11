package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.3 exercises: control flow.
 *
 * Notice how the boundaries get their own assertions: 2, 3, 4, 5. Off-by-one at
 * a boundary is the most common logic bug there is, so tests always poke the
 * edges rather than the comfortable middle.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson13AccessDecisionTest
 */
class Lesson13AccessDecisionTest {

    @Test
    @DisplayName("0 to 2 failed attempts is OK")
    void okRange() {
        assertEquals("OK", AccessDecision.classify(0));
        assertEquals("OK", AccessDecision.classify(1));
        assertEquals("OK", AccessDecision.classify(2));
    }

    @Test
    @DisplayName("3 and 4 failed attempts is WARN")
    void warnRange() {
        assertEquals("WARN", AccessDecision.classify(3));
        assertEquals("WARN", AccessDecision.classify(4));
    }

    @Test
    @DisplayName("5 or more failed attempts is LOCKED")
    void lockedRange() {
        assertEquals("LOCKED", AccessDecision.classify(5));
        assertEquals("LOCKED", AccessDecision.classify(99));
    }

    @Test
    @DisplayName("a negative count is rejected, not silently classified")
    void negativeIsRejected() {
        // assertThrows says: running this code MUST throw this kind of error.
        // The little `() -> ...` is a lambda: a chunk of code passed as a value
        // so JUnit can run it and watch what happens. Module 02 covers lambdas
        // properly. For now, read it as "try this and expect a bang".
        IllegalArgumentException thrown = assertThrows(
                IllegalArgumentException.class,
                () -> AccessDecision.classify(-1));

        assertEquals("failedAttempts must not be negative", thrown.getMessage());
    }

    @Test
    @DisplayName("countFailures counts only the FAIL entries")
    void countsFailures() {
        assertEquals(2, AccessDecision.countFailures(new String[] {"OK", "FAIL", "FAIL"}));
        assertEquals(0, AccessDecision.countFailures(new String[] {"OK", "OK"}));
        assertEquals(0, AccessDecision.countFailures(new String[] {}));
        assertEquals(0, AccessDecision.countFailures(null));
    }
}
