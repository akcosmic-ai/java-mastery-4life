/* traces/module-01.js - hand-authored execution traces for module 01.
 *
 * Convention used everywhere: THE HIGHLIGHTED LINE HAS JUST FINISHED RUNNING,
 * and the panels show the state immediately after it. Each lesson page repeats
 * that sentence, because getting it backwards makes every trace confusing.
 *
 * These were worked out by hand against the real code in
 * code/01-java-foundations. Nothing here executes.
 */
window.LAB_TRACES = window.LAB_TRACES || {};

/* ---------------- 1.1 how code runs ---------------- */
window.LAB_TRACES['1.1-hello'] = {
  title: 'The JVM starting main and running four lines',
  code: [
    'public class Playground {',
    '    public static void main(String[] args) {',
    '        String who = "Akash";',
    '        int year = 2026;',
    '        System.out.println("Hello, " + who + "!");',
    '        System.out.println(year + 1);',
    '    }',
    '}'
  ],
  steps: [
    {
      line: 1,
      note: 'Before any of this, javac already turned the whole file into bytecode. ' +
            'The JVM has now started, gone looking for a method with exactly this ' +
            'signature, and found it. main is not magic, it is just the agreed entry point.',
      stack: [{ name: 'main(args)', vars: { args: 'String[0]' } }],
      heap: [],
      out: []
    },
    {
      line: 2,
      note: 'who now refers to the text "Akash". The variable itself lives in main\'s frame.',
      stack: [{ name: 'main(args)', vars: { args: 'String[0]', who: '"Akash"' } }],
      heap: [{ ref: '@1', type: 'String', fields: { value: '"Akash"' } }],
      out: []
    },
    {
      line: 3,
      note: 'year holds the number 2026 directly. An int is not an object, so nothing ' +
            'appears in the heap panel for it.',
      stack: [{ name: 'main(args)', vars: { args: 'String[0]', who: '"Akash"', year: '2026' } }],
      heap: [{ ref: '@1', type: 'String', fields: { value: '"Akash"' } }],
      out: []
    },
    {
      line: 4,
      note: 'The + built a new piece of text, then println wrote it out. Note that + ' +
            'on Strings makes a NEW String rather than changing an old one.',
      stack: [{ name: 'main(args)', vars: { args: 'String[0]', who: '"Akash"', year: '2026' } }],
      heap: [
        { ref: '@1', type: 'String', fields: { value: '"Akash"' } },
        { ref: '@2', type: 'String', fields: { value: '"Hello, Akash!"' } }
      ],
      out: ['Hello, Akash!']
    },
    {
      line: 5,
      note: 'Here + means addition, not joining, because both sides are numbers. Same ' +
            'symbol, different job, decided by the types. 2027 is printed.',
      stack: [{ name: 'main(args)', vars: { args: 'String[0]', who: '"Akash"', year: '2026' } }],
      heap: [
        { ref: '@1', type: 'String', fields: { value: '"Akash"' } },
        { ref: '@2', type: 'String', fields: { value: '"Hello, Akash!"' } }
      ],
      out: ['Hello, Akash!', '2027']
    },
    {
      line: 6,
      note: 'main returns. Its frame is discarded, who and year cease to exist, and ' +
            'because that was the only thing running, the JVM exits.',
      stack: [],
      heap: [],
      out: ['Hello, Akash!', '2027']
    }
  ]
};

/* ---------------- 1.2 values versus references ---------------- */
window.LAB_TRACES['1.2-refs'] = {
  title: 'Passing an int, then passing an object',
  code: [
    'public static void main(String[] args) {',
    '    int n = 5;',
    '    PassBy.addOne(n);',
    '    System.out.println(n);',
    '',
    '    Counter c = new Counter();',
    '    PassBy.bumpTwice(c);',
    '    System.out.println(c.getValue());',
    '}',
    '',
    'static int addOne(int n) {',
    '    return n + 1;',
    '}',
    '',
    'static void bumpTwice(Counter counter) {',
    '    counter.bump();',
    '    counter.bump();',
    '}'
  ],
  steps: [
    {
      line: 1,
      note: 'main has one local variable, n, holding the number 5 directly inside its frame.',
      stack: [{ name: 'main', vars: { n: '5' } }],
      heap: [],
      out: []
    },
    {
      line: 10,
      note: 'addOne has been called, so it gets its own fresh frame. Look carefully: ' +
            'there are now TWO variables called n, in two different frames, each with ' +
            'its own 5. addOne got a copy.',
      stack: [{ name: 'main', vars: { n: '5' } }, { name: 'addOne', vars: { n: '5 (a copy)' } }],
      heap: [],
      out: []
    },
    {
      line: 11,
      note: 'addOne worked out 6 and is handing it back. Notice main never stored the ' +
            'result, so 6 is about to be thrown away entirely.',
      stack: [{ name: 'main', vars: { n: '5' } }, { name: 'addOne', vars: { n: '5 (a copy)', 'returning': '6' } }],
      heap: [],
      out: []
    },
    {
      line: 3,
      note: 'addOne\'s frame is gone, and its copy of n went with it. main\'s n is still ' +
            '5. This is not a limitation you can code around: there is no way to write ' +
            'addOne so that main\'s n changes.',
      stack: [{ name: 'main', vars: { n: '5' } }],
      heap: [],
      out: ['5']
    },
    {
      line: 5,
      note: 'The word new did two things. It created a Counter object out in the heap, ' +
            'and it gave main an arrow pointing at it. c holds the arrow, NOT the object. ' +
            'The object\'s value field starts at 0 because Java zero-fills fields.',
      stack: [{ name: 'main', vars: { n: '5', c: '-> @1' } }],
      heap: [{ ref: '@1', type: 'Counter', fields: { value: '0' } }],
      out: ['5']
    },
    {
      line: 14,
      note: 'bumpTwice was called and got a copy of the ARROW. Copying an arrow does ' +
            'not copy what it points at. Two arrows, one single object.',
      stack: [
        { name: 'main', vars: { n: '5', c: '-> @1' } },
        { name: 'bumpTwice', vars: { counter: '-> @1 (a copy of the arrow)' } }
      ],
      heap: [{ ref: '@1', type: 'Counter', fields: { value: '0' } }],
      out: ['5']
    },
    {
      line: 15,
      note: 'First bump. It followed the arrow and changed the object in the heap. ' +
            'value is now 1. Nothing in either frame changed.',
      stack: [
        { name: 'main', vars: { n: '5', c: '-> @1' } },
        { name: 'bumpTwice', vars: { counter: '-> @1 (a copy of the arrow)' } }
      ],
      heap: [{ ref: '@1', type: 'Counter', fields: { value: '1' } }],
      out: ['5']
    },
    {
      line: 16,
      note: 'Second bump. value is 2.',
      stack: [
        { name: 'main', vars: { n: '5', c: '-> @1' } },
        { name: 'bumpTwice', vars: { counter: '-> @1 (a copy of the arrow)' } }
      ],
      heap: [{ ref: '@1', type: 'Counter', fields: { value: '2' } }],
      out: ['5']
    },
    {
      line: 7,
      note: 'bumpTwice returned nothing and its frame is gone, yet main sees 2. The ' +
            'change survived because it happened to the OBJECT in the heap, which ' +
            'outlives the frame. That is the whole difference between the two halves ' +
            'of this trace.',
      stack: [{ name: 'main', vars: { n: '5', c: '-> @1' } }],
      heap: [{ ref: '@1', type: 'Counter', fields: { value: '2' } }],
      out: ['5', '2']
    }
  ]
};

/* ---------------- 1.3 control flow ---------------- */
window.LAB_TRACES['1.3-classify'] = {
  title: 'classify(4) walking through the branches',
  code: [
    'static String classify(int failedAttempts) {',
    '    if (failedAttempts < 0) {',
    '        throw new IllegalArgumentException("failedAttempts must not be negative");',
    '    }',
    '    if (failedAttempts <= 2) {',
    '        return "OK";',
    '    }',
    '    if (failedAttempts <= 4) {',
    '        return "WARN";',
    '    }',
    '    return "LOCKED";',
    '}'
  ],
  steps: [
    {
      line: 0,
      note: 'Called with 4. The parameter is the frame\'s own variable.',
      stack: [{ name: 'classify', vars: { failedAttempts: '4' } }],
      heap: [],
      out: []
    },
    {
      line: 1,
      note: 'The guard clause. 4 < 0 is false, so the throw on the next line is skipped ' +
            'entirely. From here on, every line below can assume the number is 0 or more.',
      stack: [{ name: 'classify', vars: { failedAttempts: '4', 'test': '4 < 0 -> false' } }],
      heap: [],
      out: []
    },
    {
      line: 4,
      note: '4 <= 2 is false. Skip the OK branch.',
      stack: [{ name: 'classify', vars: { failedAttempts: '4', 'test': '4 <= 2 -> false' } }],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: '4 <= 4 is true. Here is the thing worth noticing: this line does NOT need ' +
            'to also check that the number is at least 3, because the previous if ' +
            'already returned for everything 2 and below. Order does the work that an ' +
            '&& would otherwise have to.',
      stack: [{ name: 'classify', vars: { failedAttempts: '4', 'test': '4 <= 4 -> true' } }],
      heap: [],
      out: []
    },
    {
      line: 8,
      note: 'Returns "WARN". return leaves the method immediately, so line 11 is never ' +
            'reached on this input.',
      stack: [{ name: 'classify', vars: { failedAttempts: '4', 'returning': '"WARN"' } }],
      heap: [],
      out: []
    }
  ]
};

/* ---------------- 1.4 the call stack ---------------- */
window.LAB_TRACES['1.4-factorial'] = {
  title: 'factorial(3): the pile grows, then unwinds',
  code: [
    'static long factorial(int n) {',
    '    if (n < 0) {',
    '        throw new IllegalArgumentException("n must not be negative");',
    '    }',
    '    if (n == 0) {',
    '        return 1;',
    '    }',
    '    return n * factorial(n - 1);',
    '}',
    '',
    'public static void main(String[] args) {',
    '    System.out.println(factorial(3));',
    '}'
  ],
  steps: [
    {
      line: 11,
      note: 'main calls factorial(3). One frame so far.',
      stack: [{ name: 'main', vars: {} }],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'factorial(3): not negative, not zero, so we reach line 8. This line CANNOT ' +
            'finish yet. It needs the answer to factorial(2) before it can multiply.',
      stack: [{ name: 'main', vars: {} }, { name: 'factorial', vars: { n: '3' } }],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'factorial(2) gets its own frame with its own n. The frame below is frozen ' +
            'mid-line, waiting.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'waiting for': 'factorial(2)' } },
        { name: 'factorial', vars: { n: '2' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'factorial(1). Three factorial frames now, each with a different n. This is ' +
            'why recursion works at all: the frames do not share variables.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'waiting for': 'factorial(2)' } },
        { name: 'factorial', vars: { n: '2', 'waiting for': 'factorial(1)' } },
        { name: 'factorial', vars: { n: '1' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 5,
      note: 'factorial(0) hits the BASE CASE and returns 1 without calling anything. ' +
            'This is the moment the pile stops growing. Five frames at peak. Remove ' +
            'this base case and the pile grows until StackOverflowError.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'waiting for': 'factorial(2)' } },
        { name: 'factorial', vars: { n: '2', 'waiting for': 'factorial(1)' } },
        { name: 'factorial', vars: { n: '1', 'waiting for': 'factorial(0)' } },
        { name: 'factorial', vars: { n: '0', 'returning': '1' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'The pile unwinds. factorial(1) finally gets its 1 back and can finish its ' +
            'multiplication: 1 * 1 = 1. All the multiplying happens on the way back up.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'waiting for': 'factorial(2)' } },
        { name: 'factorial', vars: { n: '2', 'waiting for': 'factorial(1)' } },
        { name: 'factorial', vars: { n: '1', 'returning': '1 * 1 = 1' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'factorial(2) receives 1 and computes 2 * 1 = 2.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'waiting for': 'factorial(2)' } },
        { name: 'factorial', vars: { n: '2', 'returning': '2 * 1 = 2' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 7,
      note: 'factorial(3) receives 2 and computes 3 * 2 = 6.',
      stack: [
        { name: 'main', vars: {} },
        { name: 'factorial', vars: { n: '3', 'returning': '3 * 2 = 6' } }
      ],
      heap: [],
      out: []
    },
    {
      line: 11,
      note: 'main prints 6. Every frame is gone. If something had thrown at the base ' +
            'case instead, the stack trace you would have read is exactly the five-frame ' +
            'picture from step 5, printed top down.',
      stack: [{ name: 'main', vars: {} }],
      heap: [],
      out: ['6']
    }
  ]
};

/* ---------------- 1.5 classes and objects ---------------- */
window.LAB_TRACES['1.5-objects'] = {
  title: 'Two objects from one class, each with its own fields',
  code: [
    'public AccessRequest(String userId, String appCode, int minutesOld) {',
    '    this.userId = userId;',
    '    this.appCode = appCode;',
    '    this.minutesOld = minutesOld;',
    '}',
    '',
    '// in main:',
    'AccessRequest a = new AccessRequest("akash", "mag-portal", 3);',
    'AccessRequest b = new AccessRequest("guest", "sotp-ui", 40);',
    'System.out.println(a.describe());'
  ],
  steps: [
    {
      line: 7,
      note: 'new has already carved out an object in the heap, but the constructor has ' +
            'not run yet. Look at the field values: null and 0. Java zero-fills every ' +
            'field before your code touches it, which is why a forgotten assignment ' +
            'shows up later as a null rather than as garbage.',
      stack: [{ name: 'main', vars: {} }, { name: 'AccessRequest(...)', vars: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3' } }],
      heap: [{ ref: '@1', type: 'AccessRequest', fields: { userId: 'null', appCode: 'null', minutesOld: '0' } }],
      out: []
    },
    {
      line: 1,
      note: 'this.userId = userId. The left side is the FIELD on the object at @1. The ' +
            'right side is the PARAMETER in this frame. Without the "this.", both sides ' +
            'would mean the parameter, and the field would stay null.',
      stack: [{ name: 'main', vars: {} }, { name: 'AccessRequest(...)', vars: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3', this: '-> @1' } }],
      heap: [{ ref: '@1', type: 'AccessRequest', fields: { userId: '"akash"', appCode: 'null', minutesOld: '0' } }],
      out: []
    },
    {
      line: 3,
      note: 'All three fields are filled in. The constructor is finished.',
      stack: [{ name: 'main', vars: {} }, { name: 'AccessRequest(...)', vars: { this: '-> @1' } }],
      heap: [{ ref: '@1', type: 'AccessRequest', fields: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3' } }],
      out: []
    },
    {
      line: 7,
      note: 'The constructor frame is gone and main now holds an arrow to @1 in a ' +
            'variable called a.',
      stack: [{ name: 'main', vars: { a: '-> @1' } }],
      heap: [{ ref: '@1', type: 'AccessRequest', fields: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3' } }],
      out: []
    },
    {
      line: 8,
      note: 'A second object, from the same class, with completely separate fields. ' +
            'Creating b did not disturb a in any way. That independence is exactly what ' +
            'objects buy you, and exactly what a static field would give up.',
      stack: [{ name: 'main', vars: { a: '-> @1', b: '-> @2' } }],
      heap: [
        { ref: '@1', type: 'AccessRequest', fields: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3' } },
        { ref: '@2', type: 'AccessRequest', fields: { userId: '"guest"', appCode: '"sotp-ui"', minutesOld: '40' } }
      ],
      out: []
    },
    {
      line: 9,
      note: 'a.describe() runs ON @1, so inside describe, "this" is @1 and the fields it ' +
            'reads are @1\'s. Calling b.describe() would run the identical code against ' +
            '@2 and print a different line.',
      stack: [{ name: 'main', vars: { a: '-> @1', b: '-> @2' } }],
      heap: [
        { ref: '@1', type: 'AccessRequest', fields: { userId: '"akash"', appCode: '"mag-portal"', minutesOld: '3' } },
        { ref: '@2', type: 'AccessRequest', fields: { userId: '"guest"', appCode: '"sotp-ui"', minutesOld: '40' } }
      ],
      out: ['akash -> mag-portal (3 min old)']
    }
  ]
};

/* ---------------- 1.6 null, == and equals ---------------- */
window.LAB_TRACES['1.6-equals'] = {
  title: 'Why == said no and .equals said yes',
  code: [
    'String[] roles = "ADMIN,USER".split(",");',
    'String wanted = "ADMIN";',
    '',
    'if (roles[0] == wanted) {',
    '    System.out.println("== says match");',
    '} else {',
    '    System.out.println("== says no match");',
    '}',
    '',
    'if (wanted.equals(roles[0])) {',
    '    System.out.println("equals says match");',
    '}'
  ],
  steps: [
    {
      line: 0,
      note: 'split had to cut "ADMIN,USER" apart, so it built two BRAND NEW String ' +
            'objects, @3 and @4, and an array @2 holding arrows to them. Four objects in ' +
            'the heap already.',
      stack: [{ name: 'main', vars: { roles: '-> @2' } }],
      heap: [
        { ref: '@1', type: 'String (pooled literal)', fields: { value: '"ADMIN,USER"' } },
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@4', type: 'String (new, from split)', fields: { value: '"USER"' } }
      ],
      out: []
    },
    {
      line: 1,
      note: 'The literal "ADMIN" written in the source gets its own object, @5, kept in ' +
            'a shared pool. Read the heap panel carefully: @3 and @5 hold identical text ' +
            'and are two different objects.',
      stack: [{ name: 'main', vars: { roles: '-> @2', wanted: '-> @5' } }],
      heap: [
        { ref: '@1', type: 'String (pooled literal)', fields: { value: '"ADMIN,USER"' } },
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@4', type: 'String (new, from split)', fields: { value: '"USER"' } },
        { ref: '@5', type: 'String (pooled literal)', fields: { value: '"ADMIN"' } }
      ],
      out: []
    },
    {
      line: 3,
      note: 'roles[0] is the arrow to @3. wanted is the arrow to @5. == compares the ' +
            'ARROWS: is @3 the same object as @5? No. So this is false, and the else ' +
            'branch runs. The contents were never looked at.',
      stack: [{ name: 'main', vars: { roles: '-> @2', wanted: '-> @5', 'test': '@3 == @5 -> false' } }],
      heap: [
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@5', type: 'String (pooled literal)', fields: { value: '"ADMIN"' } }
      ],
      out: []
    },
    {
      line: 6,
      note: 'Printed. On a real access check, this is the line where an admin quietly ' +
            'gets denied.',
      stack: [{ name: 'main', vars: { roles: '-> @2', wanted: '-> @5' } }],
      heap: [
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@5', type: 'String (pooled literal)', fields: { value: '"ADMIN"' } }
      ],
      out: ['== says no match']
    },
    {
      line: 9,
      note: 'equals follows both arrows and compares the text character by character. ' +
            '"ADMIN" against "ADMIN" is a match, so this is true. Same two objects, ' +
            'different question, opposite answer.',
      stack: [{ name: 'main', vars: { roles: '-> @2', wanted: '-> @5', 'test': '"ADMIN".equals("ADMIN") -> true' } }],
      heap: [
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@5', type: 'String (pooled literal)', fields: { value: '"ADMIN"' } }
      ],
      out: ['== says no match']
    },
    {
      line: 10,
      note: 'Printed. The lesson in one line: == asks "same object", .equals asks "same ' +
            'contents". For text you almost always meant the second one. And note the ' +
            'nastiest part, verified on JDK 11: had the column held only "USER", split ' +
            'would have found nothing to cut and handed back the original pooled object, ' +
            'so == would have said true. The same buggy line works for some users and ' +
            'fails for others.',
      stack: [{ name: 'main', vars: { roles: '-> @2', wanted: '-> @5' } }],
      heap: [
        { ref: '@2', type: 'String[2]', fields: { '[0]': '-> @3', '[1]': '-> @4' } },
        { ref: '@3', type: 'String (new, from split)', fields: { value: '"ADMIN"' } },
        { ref: '@5', type: 'String (pooled literal)', fields: { value: '"ADMIN"' } }
      ],
      out: ['== says no match', 'equals says match']
    }
  ]
};
