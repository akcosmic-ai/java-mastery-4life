package lab.foundations;

/**
 * Lesson 1.2 - Values vs references (your part).
 *
 * The two methods below look like they do the same kind of thing. They do not,
 * and the reason is the single most useful thing in this whole module.
 *
 * One of them CANNOT work the way you might expect, and the test proves it.
 * Read the doc comments carefully before you write anything.
 */
public class PassBy {

    /**
     * Return n plus one.
     *
     * Notice: this RETURNS a new number. It does not, and cannot, change the
     * caller's variable. When you pass an `int` to a method, Java copies the
     * number. The method gets its own private copy.
     *
     *   addOne(5) -> 6
     */
    public static int addOne(int n) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.2 - Exercise 2a in EXERCISES.md.");
    }

    /**
     * Call bump() twice on the counter that was handed in.
     *
     * Notice: this returns nothing (`void`) and yet the caller WILL see the
     * change. When you pass an object, Java copies the ARROW, not the object.
     * Both arrows point at the same object, so poking it through either arrow
     * is visible through the other.
     *
     *   Counter c = new Counter();   // c.getValue() is 0
     *   PassBy.bumpTwice(c);         // c.getValue() is now 2
     */
    public static void bumpTwice(Counter counter) {
        throw new UnsupportedOperationException(
                "TODO lesson 1.2 - Exercise 2b in EXERCISES.md.");
    }
}
