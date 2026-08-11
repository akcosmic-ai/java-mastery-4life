package lab.foundations;

/**
 * Lesson 1.2 - Values vs references.
 *
 * THIS CLASS IS ALREADY FINISHED. You do not edit it. You read it.
 *
 * It exists so you can see the difference between:
 *   - an `int`, which is a plain value, and
 *   - a `Counter`, which is an OBJECT you hold a reference to.
 *
 * VOCAB
 * - "field"     : a variable that lives inside an object. `value` below is a field.
 * - "private"   : only code inside THIS class can touch it. Outsiders must go
 *                 through the methods. That is called encapsulation, and the
 *                 reason for it is that you get to change your mind later about
 *                 how `value` is stored without breaking anyone.
 * - "object"    : one concrete thing created from a class, living in memory.
 * - "reference" : the arrow that points at that object. Variables hold arrows,
 *                 not the objects themselves. This one idea explains most
 *                 surprising Java behaviour, including NullPointerException.
 */
public class Counter {

    private int value;

    /**
     * Add one to this counter's value.
     * Note it changes the object it is called on. Nothing is returned.
     */
    public void bump() {
        value = value + 1;
    }

    /** @return the current value */
    public int getValue() {
        return value;
    }
}
