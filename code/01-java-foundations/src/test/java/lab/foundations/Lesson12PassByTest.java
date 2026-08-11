package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.2 exercises: values versus references.
 *
 * The third test is the interesting one. Read its comments before you code.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson12PassByTest
 */
class Lesson12PassByTest {

    @Test
    @DisplayName("addOne returns a new number")
    void addOneReturnsNewNumber() {
        assertEquals(6, PassBy.addOne(5));
        assertEquals(1, PassBy.addOne(0));
        assertEquals(0, PassBy.addOne(-1));
    }

    @Test
    @DisplayName("passing an int does NOT change the caller's variable")
    void intsAreCopied() {
        int original = 5;
        PassBy.addOne(original);

        // Still 5. The method got a COPY of the number and added one to the copy.
        // There is no way to write addOne so that this becomes 6. Java simply
        // does not hand out a way to reach back into the caller's variable.
        assertEquals(5, original, "an int passed to a method is copied, so the original cannot change");
    }

    @Test
    @DisplayName("passing an object DOES let the method change that object")
    void objectsAreSharedThroughReferences() {
        Counter counter = new Counter();
        assertEquals(0, counter.getValue());

        PassBy.bumpTwice(counter);

        // Now 2, even though bumpTwice returned nothing.
        // The method got a copy of the ARROW, not a copy of the object. Two
        // arrows, one object. Poking it through either arrow is visible in both.
        assertEquals(2, counter.getValue(), "both variables point at the same Counter object");
    }
}
