package lab.foundations;

/**
 * A scratch pad with a `main` method, so you always have somewhere to print
 * something and see what happens. Nothing here is graded. Break it freely.
 *
 * HOW TO RUN IT (from the `code` folder):
 *
 *   mvn -q -pl 01-java-foundations test-compile
 *   java -cp 01-java-foundations/target/classes lab.foundations.Playground
 *
 * WHAT `main` IS
 * `public static void main(String[] args)` is the one method signature the JVM
 * knows how to start from. When you "run a Java program", you are really saying
 * "call this exact method". Nothing magic, just an agreed-on entry point.
 */
public class Playground {

    public static void main(String[] args) {
        System.out.println("The JVM started, found main, and ran this line.");

        // Lesson 1.6 in one glance. Two Strings with identical contents,
        // built two different ways.
        String fromLiteral = "ADMIN";
        String builtAtRuntime = "ADMIN,USER".split(",")[0];

        System.out.println("contents equal?      " + fromLiteral.equals(builtAtRuntime));
        System.out.println("same object (==)?    " + (fromLiteral == builtAtRuntime));

        // Uncomment this line to meet a NullPointerException on purpose.
        // String nothing = null;
        // System.out.println(nothing.length());
    }
}
