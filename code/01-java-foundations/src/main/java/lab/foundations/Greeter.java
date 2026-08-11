package lab.foundations;

/**
 * Lesson 1.1 - How code actually runs.
 *
 * WHY THIS CLASS EXISTS
 * Your very first job is small on purpose: get one method to return one String.
 * The point is not the String. The point is that you watch the full loop happen:
 * you edit a file, Maven compiles it, JUnit runs it, and you get a green or red
 * answer in seconds. That loop is the whole game. Everything else is detail.
 *
 * VOCAB (defined here, used everywhere after)
 * - "class"   : a named box that holds code. A .java file usually holds one.
 * - "method"  : a named chunk of code you can call. `greet` below is a method.
 * - "static"  : this method belongs to the CLASS, not to an object of the class.
 *               So you call it as Greeter.greet("x"), without creating a Greeter.
 * - "public"  : anyone can call it.
 * - "String"  : Java's text type. Always spelled with a capital S.
 */
public class Greeter {

    /**
     * Return a friendly greeting for the given name.
     *
     * Expected, exactly:
     *   greet("Akash") -> "Hello, Akash!"
     *   greet("")      -> "Hello, stranger!"
     *   greet(null)    -> "Hello, stranger!"
     *
     * @param name the person's name. May be empty or null.
     * @return the greeting text
     */
    public static String greet(String name) {
        // Delete this line and write your own code.
        // `throw` immediately aborts the method with an error. It is here so the
        // file still COMPILES (so the test can run) but the test still FAILS
        // (so you have something real to fix). That is deliberate.
        throw new UnsupportedOperationException(
                "TODO lesson 1.1 - Exercise 1 in EXERCISES.md. Return the greeting instead of throwing.");
    }
}
