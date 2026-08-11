package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.4 exercises: methods and the call stack.
 *
 *   mvn -pl 01-java-foundations test -Dtest=Lesson14CallStackTest
 */
class Lesson14CallStackTest {

    @Test
    @DisplayName("factorial handles the base case first")
    void factorialBaseCase() {
        // Every recursion needs a case that does NOT recurse, or it never stops.
        // For factorial that case is 0. Write it first, always.
        assertEquals(1L, CallStack.factorial(0));
        assertEquals(1L, CallStack.factorial(1));
    }

    @Test
    @DisplayName("factorial multiplies the whole way down")
    void factorialRecursiveCase() {
        assertEquals(2L, CallStack.factorial(2));
        assertEquals(120L, CallStack.factorial(5));
        // 20! is the largest factorial that still fits in a long.
        assertEquals(2432902008176640000L, CallStack.factorial(20));
    }

    @Test
    @DisplayName("factorial rejects negatives")
    void factorialRejectsNegative() {
        IllegalArgumentException thrown = assertThrows(
                IllegalArgumentException.class,
                () -> CallStack.factorial(-1));
        assertEquals("n must not be negative", thrown.getMessage());
    }

    @Test
    @DisplayName("sumDigits peels one digit at a time")
    void sumsDigits() {
        assertEquals(0, CallStack.sumDigits(0));
        assertEquals(7, CallStack.sumDigits(7));
        assertEquals(10, CallStack.sumDigits(1234));
        assertEquals(1, CallStack.sumDigits(1000000));
    }

    @Test
    @DisplayName("sumDigits rejects negatives")
    void sumDigitsRejectsNegative() {
        IllegalArgumentException thrown = assertThrows(
                IllegalArgumentException.class,
                () -> CallStack.sumDigits(-5));
        assertEquals("n must not be negative", thrown.getMessage());
    }
}
