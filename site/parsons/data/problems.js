/* parsons/data/problems.js - Parsons problems.
 *
 * WHAT A PARSONS PROBLEM IS
 * You are given the lines of a correct solution, scrambled, plus a few lines that
 * do NOT belong. You reassemble it. That is all.
 *
 * WHY IT IS THE BEST DRILL ON THIS SITE
 * Writing code from a blank file has two costs at once: knowing the shape of the
 * solution, and producing the syntax. A Parsons problem removes the second cost
 * and keeps the first, so all of your attention goes on the part you said you
 * find hard. It is much harder than reading a solution and much easier than a
 * blank page, which is exactly the gap where learning happens.
 *
 * The distractor lines matter more than they look. A distractor is a line that is
 * almost right, and choosing between it and the real line is usually the entire
 * lesson: `name.isEmpty() || name == null` versus `name == null || name.isEmpty()`
 * is one character of difference and one NullPointerException.
 *
 * TWO KINDS
 *   kind: 'code'  reorder real Java lines. Trains writing.
 *   kind: 'flow'  reorder the conceptual steps of a method or a request.
 *                 Trains reading unfamiliar code across files, which is the
 *                 thing that makes an unfamiliar codebase feel opaque.
 */
window.LAB_PARSONS = [

  /* ---------------- code, module 01 ---------------- */
  {
    id: 'pa-greet',
    kind: 'code',
    title: 'The null-safe greeting',
    tags: ['module 01', 'null', 'guard clause'],
    diff: 1,
    prompt: 'Assemble greet so it returns "Hello, Akash!" for a name, and "Hello, stranger!" when the name is null or empty.',
    lines: [
      'public static String greet(String name) {',
      '    if (name == null || name.isEmpty()) {',
      '        return "Hello, stranger!";',
      '    }',
      '    return "Hello, " + name + "!";',
      '}'
    ],
    distractors: [
      '    if (name.isEmpty() || name == null) {',
      '    return "Hello, " + name;'
    ],
    why: 'The order inside the condition is the whole problem. `||` short-circuits, so ' +
         '`name == null` first means `isEmpty()` is never reached on a null. The distractor ' +
         'reverses them and throws NullPointerException on exactly the input you were ' +
         'defending against.'
  },

  {
    id: 'pa-classify',
    kind: 'code',
    title: 'The lockout ladder',
    tags: ['module 01', 'control flow', 'boundaries'],
    diff: 1,
    prompt: 'Assemble classify: negative throws, 0 to 2 is OK, 3 to 4 is WARN, 5 and up is LOCKED. Use no && and no else.',
    lines: [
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
    distractors: [
      '    if (failedAttempts >= 3 && failedAttempts <= 4) {',
      '    else if (failedAttempts <= 4) {'
    ],
    why: 'Because each branch returns, the second check never sees anything below 3, so it ' +
         'only needs its own upper edge. Both distractors re-state a boundary that an ' +
         'earlier return already handled, and a boundary written twice is a boundary that ' +
         'drifts apart on the next edit.'
  },

  {
    id: 'pa-factorial',
    kind: 'code',
    title: 'Recursion, base case first',
    tags: ['module 01', 'recursion', 'call stack'],
    diff: 2,
    prompt: 'Assemble a recursive factorial. Guard, then base case, then the recursive step.',
    lines: [
      'static long factorial(int n) {',
      '    if (n < 0) {',
      '        throw new IllegalArgumentException("n must not be negative");',
      '    }',
      '    if (n == 0) {',
      '        return 1;',
      '    }',
      '    return n * factorial(n - 1);',
      '}'
    ],
    distractors: [
      '    return n * factorial(n);',
      '    if (n == 1) {'
    ],
    why: 'The first distractor never shrinks the problem, so the base case is never reached ' +
         'and you get StackOverflowError. The second looks harmless but makes factorial(0) ' +
         'fall through to the recursive line and call factorial(-1), which then throws.'
  },

  {
    id: 'pa-nullsafe-compare',
    kind: 'code',
    title: 'Three null cases, in order',
    tags: ['module 01', 'null', 'equals'],
    diff: 2,
    prompt: 'Assemble sameIgnoringCase. Two nulls match each other. One null does not match a value. Order matters.',
    lines: [
      'public static boolean sameIgnoringCase(String a, String b) {',
      '    if (a == null && b == null) {',
      '        return true;',
      '    }',
      '    if (a == null || b == null) {',
      '        return false;',
      '    }',
      '    return a.equalsIgnoreCase(b);',
      '}'
    ],
    distractors: [
      '    return a == b;',
      '    if (a == null || b == null) {  // placed before the both-null check'
    ],
    why: 'Both-null must be tested before either-null, or two nulls would return false. ' +
         'By the last line both null cases have already returned, so the call is provably ' +
         'safe rather than merely defended.'
  },

  {
    id: 'pa-rolecheck',
    kind: 'code',
    title: 'The role check, fixed',
    tags: ['module 01', 'equals', 'the bug'],
    diff: 2,
    prompt: 'Assemble hasRole correctly. This is the method whose == bug denied the admin everything.',
    lines: [
      'public boolean hasRole(String[] roles, String wanted) {',
      '    if (roles == null) {',
      '        return false;',
      '    }',
      '    for (String role : roles) {',
      '        if (wanted.equals(role)) {',
      '            return true;',
      '        }',
      '    }',
      '    return false;',
      '}'
    ],
    distractors: [
      '        if (role == wanted) {',
      '        if (role.equals(wanted)) {'
    ],
    why: 'The first distractor is the original bug: == compares object identity, so it ' +
         'failed for roles built by split and passed for roles that were interned literals. ' +
         'The second distractor works until a null slips into the array. Putting `wanted` ' +
         'on the left makes the line incapable of throwing, because callers always pass a literal.'
  },

  {
    id: 'pa-constructor',
    kind: 'code',
    title: 'A constructor that actually assigns',
    tags: ['module 01', 'classes', 'this'],
    diff: 1,
    prompt: 'Assemble the AccessRequest constructor and describe. Watch which side of each assignment is the field.',
    lines: [
      'public AccessRequest(String userId, String appCode, int minutesOld) {',
      '    this.userId = userId;',
      '    this.appCode = appCode;',
      '    this.minutesOld = minutesOld;',
      '}',
      '',
      'public String describe() {',
      '    return userId + " -> " + appCode + " (" + minutesOld + " min old)";',
      '}'
    ],
    distractors: [
      '    userId = userId;',
      '    return this.userId + " -> " + this.appCode + minutesOld + " min old)";'
    ],
    why: 'The first distractor compiles, warns about nothing, and does nothing: the ' +
         'parameter is nearer than the field, so both sides mean the parameter and the field ' +
         'stays null. You find out much later, as a NullPointerException somewhere else.'
  },

  /* ---------------- code, data structures and algorithms ---------------- */
  {
    id: 'pa-twosum',
    kind: 'code',
    title: 'Two Sum, one pass',
    tags: ['hash map', 'algorithms', 'arrays'],
    diff: 2,
    prompt: 'Assemble the one-pass Two Sum. The key insight: check the map BEFORE you add the current number.',
    lines: [
      'public int[] twoSum(int[] nums, int target) {',
      '    Map<Integer, Integer> seen = new HashMap<>();',
      '    for (int i = 0; i < nums.length; i++) {',
      '        int need = target - nums[i];',
      '        if (seen.containsKey(need)) {',
      '            return new int[] { seen.get(need), i };',
      '        }',
      '        seen.put(nums[i], i);',
      '    }',
      '    return new int[0];',
      '}'
    ],
    distractors: [
      '        seen.put(nums[i], i);  // placed before the containsKey check',
      '        if (seen.containsValue(need)) {'
    ],
    why: 'Putting the current number in before checking lets a single element pair with ' +
         'itself when target is exactly double it. And containsValue searches every entry, ' +
         'which throws away the O(1) lookup that is the entire point of using a map.'
  },

  {
    id: 'pa-binarysearch',
    kind: 'code',
    title: 'Binary search without the overflow',
    tags: ['binary search', 'algorithms', 'boundaries'],
    diff: 3,
    prompt: 'Assemble an iterative binary search returning the index, or -1. Get the mid calculation and the loop condition right.',
    lines: [
      'public int search(int[] nums, int target) {',
      '    int lo = 0;',
      '    int hi = nums.length - 1;',
      '    while (lo <= hi) {',
      '        int mid = lo + (hi - lo) / 2;',
      '        if (nums[mid] == target) {',
      '            return mid;',
      '        }',
      '        if (nums[mid] < target) {',
      '            lo = mid + 1;',
      '        } else {',
      '            hi = mid - 1;',
      '        }',
      '    }',
      '    return -1;',
      '}'
    ],
    distractors: [
      '        int mid = (lo + hi) / 2;',
      '    while (lo < hi) {'
    ],
    why: '(lo + hi) / 2 overflows once the array is huge, which is the famous bug that sat ' +
         'in the JDK for nine years. And `lo < hi` skips the case where the window has ' +
         'narrowed to one element, so a target sitting there is reported missing.'
  },

  {
    id: 'pa-reverse-list',
    kind: 'code',
    title: 'Reverse a linked list',
    tags: ['linked list', 'algorithms', 'references'],
    diff: 3,
    prompt: 'Assemble the iterative reversal. Three pointers, and the order of the four lines inside the loop is the whole problem.',
    lines: [
      'public ListNode reverseList(ListNode head) {',
      '    ListNode prev = null;',
      '    ListNode curr = head;',
      '    while (curr != null) {',
      '        ListNode next = curr.next;',
      '        curr.next = prev;',
      '        prev = curr;',
      '        curr = next;',
      '    }',
      '    return prev;',
      '}'
    ],
    distractors: [
      '    return head;',
      '        curr.next = prev;  // placed before saving curr.next'
    ],
    why: 'You must save `curr.next` before overwriting it, or the rest of the list is ' +
         'unreachable and you have just deleted it. Returning `head` returns the node that ' +
         'is now the tail. This is lesson 1.2 with the training wheels off: every line here ' +
         'is moving an arrow.'
  },

  {
    id: 'pa-try-resources',
    kind: 'code',
    title: 'Close it even when it throws',
    tags: ['exceptions', 'resources'],
    diff: 2,
    prompt: 'Assemble a method that reads the first line of a file and always closes the reader, using try-with-resources.',
    lines: [
      'String firstLine(Path path) throws IOException {',
      '    try (BufferedReader reader = Files.newBufferedReader(path)) {',
      '        return reader.readLine();',
      '    }',
      '}'
    ],
    distractors: [
      '    BufferedReader reader = Files.newBufferedReader(path);',
      '    finally { reader.close(); }'
    ],
    why: 'Anything opened in the try-with-resources parentheses is closed automatically, in ' +
         'reverse order, even if the body throws. The distractors are the old manual pattern, ' +
         'which is longer, easy to get wrong, and swallows the original exception if close() ' +
         'also throws.'
  },

  {
    id: 'pa-equals-hashcode',
    kind: 'code',
    title: 'The equals and hashCode contract',
    tags: ['equals', 'hashCode', 'collections'],
    diff: 3,
    prompt: 'Assemble equals for a User with a single id field, in the order the checks should happen.',
    lines: [
      '@Override',
      'public boolean equals(Object other) {',
      '    if (this == other) {',
      '        return true;',
      '    }',
      '    if (other == null || getClass() != other.getClass()) {',
      '        return false;',
      '    }',
      '    User that = (User) other;',
      '    return Objects.equals(id, that.id);',
      '}',
      '',
      '@Override',
      'public int hashCode() {',
      '    return Objects.hash(id);',
      '}'
    ],
    distractors: [
      'public boolean equals(User other) {',
      '    return id == that.id;'
    ],
    why: 'The identity check first is a cheap shortcut. The null and type check must come ' +
         'before the cast or the cast throws. The first distractor does not override ' +
         'equals at all, it overloads it, so collections ignore it entirely, which is why ' +
         'the @Override annotation is worth writing: it turns that mistake into a compile error.'
  },

  /* ---------------- flow, reading unfamiliar code ---------------- */
  {
    id: 'pa-flow-request',
    kind: 'flow',
    title: 'One HTTP request, end to end',
    tags: ['spring', 'layers', 'reading code'],
    diff: 2,
    prompt: 'Order the steps of a GET request arriving at a Spring Boot app and coming back as JSON. This is the shape of every service you support.',
    lines: [
      'The servlet container accepts the TCP connection and hands the request to the app.',
      'The security filter chain runs, authenticating the caller and rejecting it if it cannot.',
      'Spring matches the URL and HTTP method to a controller method and binds the path variables.',
      'The controller method delegates to a service, passing plain arguments rather than web types.',
      'The service applies the business rules and asks a repository for the data it needs.',
      'The repository issues SQL and maps the result rows into entity objects.',
      'The service converts entities into a DTO, so the web layer never sees a database type.',
      'The controller returns the DTO and a status code.',
      'A message converter serialises the DTO to JSON and writes it to the response.'
    ],
    distractors: [
      'The controller opens a database connection directly.',
      'The repository decides which HTTP status code to return.'
    ],
    why: 'The two distractors are the two most common architecture mistakes, and naming them ' +
         'is more useful than the happy path. A controller that touches the database cannot ' +
         'be tested without one, and a repository that knows about HTTP cannot be reused by ' +
         'anything that is not a web request.'
  },

  {
    id: 'pa-flow-new',
    kind: 'flow',
    title: 'What `new` actually does',
    tags: ['objects', 'inheritance', 'jvm'],
    diff: 3,
    prompt: 'Order what happens when you call new Child() where Child extends Parent. This order explains a whole class of confusing null bugs.',
    lines: [
      'Space for the object is allocated on the heap.',
      'Every field is zero-filled: object references become null, numbers 0, booleans false.',
      'The Child constructor begins, and its first act is an implicit call to super().',
      'The Parent constructor runs to completion, including any method it calls.',
      'Child field initialisers run, in the order they are written in the file.',
      'The rest of the Child constructor body runs.',
      'The reference to the finished object is handed back to the caller.'
    ],
    distractors: [
      'Child field initialisers run before the Parent constructor.',
      'Fields keep whatever was previously in that memory until assigned.'
    ],
    why: 'The consequence is genuinely surprising: if the Parent constructor calls a method ' +
         'that Child overrides, that override runs BEFORE Child field initialisers, so it ' +
         'sees them as null. That is why calling an overridable method from a constructor is ' +
         'a known trap. The second distractor is C, not Java: Java always zero-fills.'
  },

  {
    id: 'pa-flow-hashmap',
    kind: 'flow',
    title: 'HashMap.put, step by step',
    tags: ['collections', 'hashCode', 'data structures'],
    diff: 2,
    prompt: 'Order what a HashMap does on put. This is why a broken hashCode makes entries vanish.',
    lines: [
      'hashCode() is called on the key.',
      'The hash is spread and reduced to a bucket index within the table.',
      'If the bucket is empty, the entry is placed there and put returns null.',
      'If the bucket is occupied, each existing entry in it is compared with equals().',
      'If an equal key is found, its value is replaced and the old value returned.',
      'If no key matches, the new entry is appended to that bucket.',
      'If the table is now too full for its load factor, it resizes and rehashes every entry.'
    ],
    distractors: [
      'Keys are compared with == rather than equals().',
      'The map searches every bucket to check the key is not already present.'
    ],
    why: 'Two objects that are equal but return different hashCodes land in different ' +
         'buckets, so the map never even compares them and you get two entries that should ' +
         'have been one. That is the whole reason the contract exists. And the second ' +
         'distractor would make lookup O(n), which is exactly what a map is designed to avoid.'
  },

  {
    id: 'pa-flow-bean',
    kind: 'flow',
    title: 'How a Spring bean comes to exist',
    tags: ['spring', 'dependency injection', 'startup'],
    diff: 2,
    prompt: 'Order what happens at startup for an @Service with a constructor dependency. This is the answer to "why is my @Autowired field null".',
    lines: [
      'Component scanning walks the packages and finds classes carrying a stereotype annotation.',
      'A bean definition is registered for each one, name and type and scope, but nothing is constructed yet.',
      'The container works out the dependency order from each bean definition.',
      'For each singleton, the container picks a constructor and resolves each parameter to another bean.',
      'The bean is constructed with those dependencies passed in.',
      'Any @PostConstruct method runs, now that the dependencies are present.',
      'The finished bean is placed in the container, ready to be injected elsewhere.'
    ],
    distractors: [
      'Your code calls new on the class and Spring intercepts it.',
      'Field injection happens before the constructor runs.'
    ],
    why: 'Nothing you write calls new, which is why grepping for it finds nothing. And ' +
         'field injection cannot precede construction, which is exactly why a field injected ' +
         'with @Autowired is still null inside the constructor, and why constructor injection ' +
         'is preferred: a bean built that way can never exist in a half-wired state.'
  }
];
