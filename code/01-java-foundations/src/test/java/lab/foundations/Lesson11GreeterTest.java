package lab.foundations;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Lesson 1.1 exercises.
 *
 * HOW TO READ A TEST FILE (you will read hundreds of these)
 * - "@Test" marks one method as a test. JUnit finds and runs every one.
 * - "@DisplayName" is the human sentence printed in the results.
 * - "assertEquals(expected, actual)" says: these two must match, and if they do
 *   not, fail with a message showing both. EXPECTED GOES FIRST. Get the order
 *   backwards and every failure message you read will be inside out.
 * - A test that throws anything unexpected also fails. Right now these fail
 *   because the code under test throws UnsupportedOperationException. That is
 *   the starting line, not a problem.
 *
 * RUN JUST THIS FILE (from the `code` folder):
 *   mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest
 */
class Lesson11GreeterTest {

    @Test
    @DisplayName("greet uses the name when there is one")
    void greetsByName() {
        assertEquals("Hello, Akash!", Greeter.greet("Akash"));
    }

    @Test
    @DisplayName("greet falls back to 'stranger' for empty text")
    void greetsEmptyAsStranger() {
        assertEquals("Hello, stranger!", Greeter.greet(""));
    }

    @Test
    @DisplayName("greet falls back to 'stranger' for null, instead of blowing up")
    void greetsNullAsStranger() {
        // If your code throws a NullPointerException here, that is lesson 1.6
        // arriving early. Handle the null on purpose.
        assertEquals("Hello, stranger!", Greeter.greet(null));
    }
}
