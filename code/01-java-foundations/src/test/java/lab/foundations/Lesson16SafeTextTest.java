package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.6 exercises: null handling.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson16SafeTextTest
 */
class Lesson16SafeTextTest {

    @Test
    @DisplayName("lengthOf measures ordinary text")
    void measuresText() {
        assertEquals(5, SafeText.lengthOf("hello"));
        assertEquals(0, SafeText.lengthOf(""));
    }

    @Test
    @DisplayName("lengthOf treats null as empty instead of throwing")
    void treatsNullAsEmpty() {
        // The naive version, text.length(), throws NullPointerException here.
        // Your job is to decide what null MEANS in this method and encode that
        // decision. Here we have decided null means "no text", which is 0 long.
        assertEquals(0, SafeText.lengthOf(null));
    }

    @Test
    @DisplayName("sameIgnoringCase ignores case")
    void comparesIgnoringCase() {
        assertTrue(SafeText.sameIgnoringCase("ADMIN", "admin"));
        assertTrue(SafeText.sameIgnoringCase("Admin", "aDmIn"));
        assertFalse(SafeText.sameIgnoringCase("ADMIN", "user"));
    }

    @Test
    @DisplayName("sameIgnoringCase survives nulls on either side")
    void comparesNullsSafely() {
        assertTrue(SafeText.sameIgnoringCase(null, null), "two absent values match each other");
        assertFalse(SafeText.sameIgnoringCase(null, "admin"));
        assertFalse(SafeText.sameIgnoringCase("admin", null));
    }
}
