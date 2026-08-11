/* sandbox/data/examples.js - runnable examples.
 * Index 0 is the template the editor starts from and Reset returns to.
 * Every one of these is checked to run in the sandbox interpreter. */
window.LAB_EXAMPLES = [

  {
    title: 'Template: hello',
    note: 'The smallest complete program.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        System.out.println("Hello, Akash!");\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Integer division, the one that catches everybody',
    note: 'Predict all four lines before you run it.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        System.out.println(7 / 2);\n' +
'        System.out.println(7.0 / 2);\n' +
'        System.out.println(7 % 2);\n' +
'\n' +
'        double average = 7 / 2;   // the division happens BEFORE the assignment\n' +
'        System.out.println(average);\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Comparing text the right way',
    note: 'Uncomment the last line to see what the sandbox refuses to do, and why.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        String[] two = "ADMIN,USER".split(",");\n' +
'        String[] one = "USER".split(",");\n' +
'\n' +
'        // .equals compares CONTENTS, and is right in every case.\n' +
'        System.out.println("equals, admin role: " + "ADMIN".equals(two[0]));\n' +
'        System.out.println("equals, user role:  " + "USER".equals(one[0]));\n' +
'\n' +
'        // Literal on the LEFT, so a null can never make this line throw.\n' +
'        String missing = null;\n' +
'        System.out.println("equals against null: " + "ADMIN".equals(missing));\n' +
'\n' +
'        // Now uncomment this. The sandbox refuses it on purpose and explains why:\n' +
'        // it cannot model object identity, and would give you the WRONG answer.\n' +
'        // Real Java prints false here, for the admin, and true for the plain user.\n' +
'        // System.out.println(two[0] == "ADMIN");\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Recursion: factorial and sumDigits',
    note: 'Base case first, both times.',
    code:
'public class Main {\n' +
'\n' +
'    static long factorial(int n) {\n' +
'        if (n < 0) {\n' +
'            throw new IllegalArgumentException("n must not be negative");\n' +
'        }\n' +
'        if (n == 0) {\n' +
'            return 1;\n' +
'        }\n' +
'        return n * factorial(n - 1);\n' +
'    }\n' +
'\n' +
'    static int sumDigits(int n) {\n' +
'        if (n < 10) {\n' +
'            return n;\n' +
'        }\n' +
'        return (n % 10) + sumDigits(n / 10);\n' +
'    }\n' +
'\n' +
'    public static void main(String[] args) {\n' +
'        System.out.println(factorial(5));\n' +
'        System.out.println(factorial(20));\n' +
'        System.out.println(sumDigits(1234));\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Meet StackOverflowError on purpose',
    note: 'A recursion with no reachable base case. Safe to run.',
    code:
'public class Main {\n' +
'\n' +
'    static int depth(int n) {\n' +
'        return 1 + depth(n + 1);   // nothing ever stops this\n' +
'    }\n' +
'\n' +
'    public static void main(String[] args) {\n' +
'        System.out.println("starting");\n' +
'        System.out.println(depth(0));\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'The lockout ladder',
    note: 'Ordered ifs, no && anywhere.',
    code:
'public class Main {\n' +
'\n' +
'    static String classify(int failedAttempts) {\n' +
'        if (failedAttempts < 0) {\n' +
'            throw new IllegalArgumentException("failedAttempts must not be negative");\n' +
'        }\n' +
'        if (failedAttempts <= 2) {\n' +
'            return "OK";\n' +
'        }\n' +
'        if (failedAttempts <= 4) {\n' +
'            return "WARN";\n' +
'        }\n' +
'        return "LOCKED";\n' +
'    }\n' +
'\n' +
'    public static void main(String[] args) {\n' +
'        for (int i = 0; i <= 6; i++) {\n' +
'            System.out.println(i + " -> " + classify(i));\n' +
'        }\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Two Sum with a HashMap',
    note: 'Check the map BEFORE adding the current number.',
    code:
'public class Main {\n' +
'\n' +
'    static int[] twoSum(int[] nums, int target) {\n' +
'        Map<Integer, Integer> seen = new HashMap<>();\n' +
'        for (int i = 0; i < nums.length; i++) {\n' +
'            int need = target - nums[i];\n' +
'            if (seen.containsKey(need)) {\n' +
'                int[] answer = new int[2];\n' +
'                answer[0] = seen.get(need);\n' +
'                answer[1] = i;\n' +
'                return answer;\n' +
'            }\n' +
'            seen.put(nums[i], i);\n' +
'        }\n' +
'        return new int[0];\n' +
'    }\n' +
'\n' +
'    public static void main(String[] args) {\n' +
'        int[] nums = {2, 7, 11, 15};\n' +
'        System.out.println(Arrays.toString(twoSum(nums, 9)));\n' +
'        System.out.println(Arrays.toString(twoSum(nums, 26)));\n' +
'        System.out.println(Arrays.toString(twoSum(nums, 100)));\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Binary search, with the overflow-safe midpoint',
    note: 'Change the mid line to (lo + hi) / 2 and it still works here. It would not on a huge array.',
    code:
'public class Main {\n' +
'\n' +
'    static int search(int[] nums, int target) {\n' +
'        int lo = 0;\n' +
'        int hi = nums.length - 1;\n' +
'        while (lo <= hi) {\n' +
'            int mid = lo + (hi - lo) / 2;\n' +
'            if (nums[mid] == target) {\n' +
'                return mid;\n' +
'            }\n' +
'            if (nums[mid] < target) {\n' +
'                lo = mid + 1;\n' +
'            } else {\n' +
'                hi = mid - 1;\n' +
'            }\n' +
'        }\n' +
'        return -1;\n' +
'    }\n' +
'\n' +
'    public static void main(String[] args) {\n' +
'        int[] sorted = {1, 3, 5, 7, 9, 11};\n' +
'        System.out.println(search(sorted, 7));\n' +
'        System.out.println(search(sorted, 1));\n' +
'        System.out.println(search(sorted, 8));\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'A tour of String methods',
    note: 'Every one of these is worth knowing by heart.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        String s = "  Access Granted  ";\n' +
'        System.out.println("[" + s.trim() + "]");\n' +
'        System.out.println(s.trim().length());\n' +
'        System.out.println(s.toUpperCase().trim());\n' +
'        System.out.println(s.contains("Granted"));\n' +
'        System.out.println(s.trim().substring(0, 6));\n' +
'        System.out.println(s.trim().indexOf("Granted"));\n' +
'        System.out.println(s.trim().replace("Granted", "Denied"));\n' +
'        System.out.println("ADMIN".equalsIgnoreCase("admin"));\n' +
'\n' +
'        for (String part : "a,b,c".split(",")) {\n' +
'            System.out.print(part + " ");\n' +
'        }\n' +
'        System.out.println();\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'Arrays, loops and Arrays.toString',
    note: 'Watch what Arrays.sort does to the original array.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        int[] nums = {5, 3, 9, 1, 7};\n' +
'\n' +
'        int total = 0;\n' +
'        for (int n : nums) {\n' +
'            total += n;\n' +
'        }\n' +
'        System.out.println("sum = " + total);\n' +
'        System.out.println("max index 0 value = " + nums[0]);\n' +
'        System.out.println("length = " + nums.length);\n' +
'\n' +
'        Arrays.sort(nums);\n' +
'        System.out.println("after sort: " + Arrays.toString(nums));\n' +
'\n' +
'        System.out.println("out of bounds next:");\n' +
'        System.out.println(nums[99]);\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'ArrayList and HashMap',
    note: 'The two collections you will use every single day.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        List<String> roles = new ArrayList<>();\n' +
'        roles.add("ADMIN");\n' +
'        roles.add("USER");\n' +
'        System.out.println(roles);\n' +
'        System.out.println("size " + roles.size() + ", has ADMIN " + roles.contains("ADMIN"));\n' +
'\n' +
'        Map<String, Integer> failures = new HashMap<>();\n' +
'        failures.put("akash", 2);\n' +
'        failures.put("guest", 5);\n' +
'        System.out.println(failures);\n' +
'        System.out.println("akash has " + failures.get("akash"));\n' +
'        System.out.println("nobody has " + failures.getOrDefault("nobody", 0));\n' +
'\n' +
'        for (String user : failures.keySet()) {\n' +
'            System.out.println(user + " -> " + failures.get(user));\n' +
'        }\n' +
'    }\n' +
'}\n'
  },

  {
    title: 'A NullPointerException, deliberately',
    note: 'The most common failure in Java, in three lines.',
    code:
'public class Main {\n' +
'    public static void main(String[] args) {\n' +
'        String name = null;\n' +
'        System.out.println("about to follow an arrow pointing at nothing");\n' +
'        System.out.println(name.length());\n' +
'    }\n' +
'}\n'
  }
];
