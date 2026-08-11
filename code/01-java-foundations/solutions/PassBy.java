package lab.foundations;

/** SOLUTION for lesson 1.2. */
public class PassBy {

    public static int addOne(int n) {
        // `n` here is this method's own copy of the caller's number.
        // We add one to the copy and hand the result back. The caller's variable
        // is untouched, and no amount of cleverness inside this method can
        // change that.
        return n + 1;
    }

    public static void bumpTwice(Counter counter) {
        // `counter` is this method's own copy of the caller's ARROW.
        // Copying an arrow does not copy what it points at, so this arrow and
        // the caller's arrow lead to the same single Counter object.
        // Poking it here is therefore visible to the caller.
        counter.bump();
        counter.bump();
    }
}
