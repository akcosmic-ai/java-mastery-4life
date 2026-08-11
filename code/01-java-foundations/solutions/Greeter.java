package lab.foundations;

/** SOLUTION for lesson 1.1. */
public class Greeter {

    public static String greet(String name) {
        // Null check FIRST. If we asked name.isEmpty() before checking for null,
        // a null name would throw NullPointerException on that call.
        //
        // `||` short-circuits: when the left side is already true, Java never
        // evaluates the right side. So on a null name, isEmpty() is never
        // reached. Swap the two conditions around and this method breaks.
        if (name == null || name.isEmpty()) {
            return "Hello, stranger!";
        }
        return "Hello, " + name + "!";
    }
}
