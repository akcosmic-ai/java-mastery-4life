/* decks/module-01.js - flashcards for module 01.
 *
 * Rules used when writing these, worth keeping for later modules:
 *
 *   One fact per card. A card that asks two things gets graded as one thing,
 *   which corrupts the schedule for both.
 *
 *   The front must be answerable from memory alone. "Explain the call stack" is
 *   not a card, it is an essay. "What happens to a frame's local variables when
 *   the method returns" is a card.
 *
 *   The back is the shortest thing that would count as correct, plus the reason
 *   if the reason is the actual point.
 *
 * A .js file rather than .json on purpose: fetch() is blocked when the site is
 * opened as a file:// URL, so data has to arrive as a script.
 */
window.LAB_DECKS = window.LAB_DECKS || [];

window.LAB_DECKS.push({
  module: '01',
  title: 'Java foundations',
  cards: [

    /* ---- 1.1 how code runs ---- */
    {
      id: '01-1-bytecode',
      lesson: '1.1',
      front: 'What does javac produce, and is it machine code?',
      back: 'Bytecode, in .class files. It is NOT machine code for your CPU. It is instructions for the JVM, which is why the same .class file runs on Windows, Linux and a Mac without recompiling.'
    },
    {
      id: '01-1-jvm',
      lesson: '1.1',
      front: 'What actually executes your program?',
      back: 'The JVM (Java Virtual Machine). It reads bytecode and turns it into real machine instructions as it goes.'
    },
    {
      id: '01-1-main',
      lesson: '1.1',
      front: 'Write the exact signature the JVM looks for to start a program.',
      back: 'public static void main(String[] args). Change any part of it and the JVM will not find it. There is nothing magic about the name, it is just the agreed convention.'
    },
    {
      id: '01-1-compile-vs-run',
      lesson: '1.1',
      front: 'A typo in a variable name versus dividing by zero: which is caught at compile time and which at run time?',
      back: 'The typo is compile time, because javac checks names and types before anything runs. Divide by zero is run time, because it depends on a value that only exists while the program is running.'
    },

    /* ---- 1.2 values and references ---- */
    {
      id: '01-2-what-var-holds',
      lesson: '1.2',
      front: 'A variable of type Counter. What is actually stored in that variable?',
      back: 'A reference: an arrow pointing at an object somewhere else in memory. Never the object itself. Almost every surprising thing in Java follows from this.'
    },
    {
      id: '01-2-int-param',
      lesson: '1.2',
      front: 'You pass an int to a method and the method changes it. What does the caller see?',
      back: 'Nothing. The method got a copy of the number. There is no way to write the method so the caller\'s variable changes.'
    },
    {
      id: '01-2-object-param',
      lesson: '1.2',
      front: 'You pass an object to a method and the method changes one of its fields. What does the caller see?',
      back: 'The change. The method got a copy of the ARROW, and copying an arrow does not copy the object. Two arrows, one object.'
    },
    {
      id: '01-2-stack-heap',
      lesson: '1.2',
      front: 'Where does an int local variable live, and where does an object live?',
      back: 'The int lives inside the method\'s frame on the call stack, and disappears when the method returns. The object lives in the heap, and survives as long as something still points at it.'
    },

    /* ---- 1.3 control flow ---- */
    {
      id: '01-3-guard',
      lesson: '1.3',
      front: 'What is a guard clause, and what does it buy you?',
      back: 'An if at the top of a method that rejects bad input and returns or throws immediately. It buys you the right to assume, in every line below it, that the bad case is gone. That keeps the happy path flat instead of nested.'
    },
    {
      id: '01-3-ordered-ifs',
      lesson: '1.3',
      front: 'Why does classifying 0-2, 3-4, 5+ need no && anywhere?',
      back: 'Because the checks are in increasing order and each one returns. By the time you test <= 4, everything 2 and below has already left the method, so <= 4 can only mean 3 or 4.',
      code: 'if (n <= 2) return "OK";\nif (n <= 4) return "WARN";\nreturn "LOCKED";'
    },
    {
      id: '01-3-yoda',
      lesson: '1.3',
      front: 'Why write "FAIL".equals(x) rather than x.equals("FAIL")?',
      back: 'If x is null, the first version quietly returns false and the second throws NullPointerException. Putting the literal on the left makes the call impossible to break.'
    },
    {
      id: '01-3-return',
      lesson: '1.3',
      front: 'What does return do to the rest of the method?',
      back: 'Abandons it immediately. Nothing after it in that method runs, and the frame is discarded. That is why ordered ifs with returns need no else.'
    },

    /* ---- 1.4 call stack ---- */
    {
      id: '01-4-frame',
      lesson: '1.4',
      front: 'What is a stack frame, and what is in it?',
      back: 'The scratch space created for one method call: its parameters and its local variables. Each call gets its own, which is why two calls to the same method never trip over each other\'s variables.'
    },
    {
      id: '01-4-recursion-parts',
      lesson: '1.4',
      front: 'Every recursive method needs two parts. Name them, in the order you write them.',
      back: 'The base case first: the input simple enough to answer without recursing. Then the recursive case: make the problem one step smaller, call yourself, combine the result.'
    },
    {
      id: '01-4-overflow',
      lesson: '1.4',
      front: 'What exactly causes StackOverflowError?',
      back: 'Frames were pushed faster than they were popped until the stack ran out of room. In practice: a recursion whose base case is missing or never reached.'
    },
    {
      id: '01-4-trace-order',
      lesson: '1.4',
      front: 'In a printed stack trace, which line is the method that actually threw?',
      back: 'The top one. The trace prints the pile from newest to oldest, so the bottom is main and the top is where it broke.'
    },

    /* ---- 1.5 classes and objects ---- */
    {
      id: '01-5-constructor',
      lesson: '1.5',
      front: 'What makes a method a constructor, and what is it for?',
      back: 'It has no return type and its name is exactly the class name. It runs once, when the object is created, and its job is to fill in the fields.'
    },
    {
      id: '01-5-this',
      lesson: '1.5',
      front: 'Inside a constructor with a parameter named userId and a field named userId, what does plain userId mean, and how do you reach the field?',
      back: 'Plain userId means the parameter, because the nearest declaration wins. Reach the field with this.userId. Leave the this. off and you assign the parameter to itself: legal, silent, and useless.'
    },
    {
      id: '01-5-defaults',
      lesson: '1.5',
      front: 'Before a constructor runs, what are an object\'s fields set to?',
      back: 'Zero-filled: object fields are null, numbers are 0, booleans are false. Java never leaves them as random memory, which is why a forgotten assignment surfaces later as a null rather than as garbage.'
    },
    {
      id: '01-5-static-vs-instance',
      lesson: '1.5',
      front: 'What does adding static to a method give up?',
      back: 'Access to the object\'s fields, because a static method belongs to the class and there is no object involved. You call it as ClassName.method(). Instance methods can see this and therefore the fields.'
    },

    /* ---- 1.6 null and equals ---- */
    {
      id: '01-6-eq-vs-equals',
      lesson: '1.6',
      front: 'For two object variables, what question does == ask, and what does .equals ask?',
      back: '== asks "are these two arrows pointing at the same object?". .equals asks "do these two objects have the same contents?". For text you almost always mean the second.'
    },
    {
      id: '01-6-npe',
      lesson: '1.6',
      front: 'What does a NullPointerException literally mean?',
      back: 'You followed an arrow that pointed at nothing. The fix is not a try/catch, it is deciding on purpose what the missing value should mean here: a default, a rejection, or an empty result.'
    },
    {
      id: '01-6-split-trap',
      lesson: '1.6',
      front: 'Why can == on Strings pass for one user and fail for another, with the same line of code?',
      back: 'Because it depends on object identity, which depends on how the String was built. "ADMIN,USER".split(",") allocates new Strings, so == fails. "USER".split(",") finds nothing to cut and hands back the original pooled literal, so == happens to succeed. Verified on JDK 11.'
    },
    {
      id: '01-6-nullsafe-compare',
      lesson: '1.6',
      front: 'Write the null-safe way to compare two Strings ignoring case, where two nulls should match.',
      back: 'Handle the null cases first, then compare, so the last line is provably safe.',
      code: 'if (a == null && b == null) return true;\nif (a == null || b == null) return false;\nreturn a.equalsIgnoreCase(b);'
    }
  ]
});
