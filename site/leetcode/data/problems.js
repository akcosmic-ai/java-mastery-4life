/* leetcode/data/problems.js - the 100, organised by the pattern each one teaches.
 *
 * WHY PATTERNS AND NOT A FLAT LIST
 * You already solve Two Sum with a hash map. That is not one problem you know,
 * it is one PATTERN you know: "trade memory for time by remembering what you
 * have already seen". Roughly a dozen patterns cover almost everything asked in
 * interviews. Learning them as patterns means problem 60 feels familiar instead
 * of new, which is the entire difference between grinding and progressing.
 *
 * Each pattern below has:
 *   idea : what the trick actually is
 *   tell : the phrase in a problem statement that should make you reach for it
 *   why  : where this shows up in real systems, not just interviews
 *
 * Each problem has a one-line "teaches", which is the thing to take away even if
 * you had to look up the answer.
 *
 * Difficulty is Easy or Medium only. No Hard problems. Hard problems are mostly
 * a combination of two of these patterns plus a trick, and they are a waste of
 * your time until the patterns are automatic.
 */
window.LAB_LEETCODE = {

  patterns: [
    {
      id: 'hashmap',
      name: 'Hash map and frequency counting',
      idea: 'Remember what you have already seen in a map, so you never have to look back through the input again. Turns a nested loop into a single pass.',
      tell: '"has it appeared before", "count of", "are these the same characters", "find the pair that".',
      why: 'This is what an in-memory cache is. It is also why a lookup by user id is instant and a scan for users matching a condition is not.'
    },
    {
      id: 'twopointers',
      name: 'Two pointers',
      idea: 'Two indexes walking the array, usually from both ends toward the middle, or one slow and one fast. Uses no extra memory.',
      tell: '"sorted array", "pair that sums to", "palindrome", "remove in place", "without extra space".',
      why: 'Any time you merge two sorted streams, reconcile two sorted lists of records, or de-duplicate in place.'
    },
    {
      id: 'slidingwindow',
      name: 'Sliding window',
      idea: 'A window with a left and right edge. Grow the right edge to include more, shrink the left edge when the window becomes invalid. Each element enters and leaves once.',
      tell: '"longest", "shortest", "contiguous", "substring", "subarray", plus a constraint.',
      why: 'Rate limiting, rolling averages, "failed logins in the last 15 minutes". All sliding windows.'
    },
    {
      id: 'prefixsum',
      name: 'Prefix sums',
      idea: 'Precompute a running total, then the sum of any range is one subtraction. Turns repeated range queries from a loop each into constant time each.',
      tell: '"sum of a range", "how many subarrays sum to", "queries" in the plural.',
      why: 'Exactly what a materialised aggregate or a summary table does in a database.'
    },
    {
      id: 'binarysearch',
      name: 'Binary search',
      idea: 'Halve the search space every step. Needs sorted data, or any property where you can tell which half the answer is in.',
      tell: '"sorted", "find the minimum value that works", "O(log n)", a rotated array.',
      why: 'Every database index lookup is this. So is finding a version in a git bisect.'
    },
    {
      id: 'stack',
      name: 'Stack',
      idea: 'Last in, first out. Use it when the thing you need to match or undo is always the most recent one.',
      tell: '"matching brackets", "nesting", "next greater element", "undo", "evaluate an expression".',
      why: 'The call stack from lesson 1.4 is one of these. So is every parser and every undo button.'
    },
    {
      id: 'linkedlist',
      name: 'Linked lists and pointer surgery',
      idea: 'Nodes joined by references. Reversing, detecting cycles and finding the middle all come down to carefully re-pointing arrows without losing the rest of the list.',
      tell: 'The input IS a linked list. "reverse", "cycle", "nth from the end", "merge two lists".',
      why: 'This is lesson 1.2 with the training wheels off. It is also the fastest way to get comfortable with references.'
    },
    {
      id: 'treesdfs',
      name: 'Trees, depth first',
      idea: 'Recurse into the left child, recurse into the right child, combine. The base case is almost always "node is null".',
      tell: '"depth", "height", "path from root", "is this a valid tree", "compare two trees".',
      why: 'Organisation hierarchies, permission trees, JSON documents, DOM. Also the exact shape of lesson 1.4\'s org depth exercise.'
    },
    {
      id: 'treesbfs',
      name: 'Trees, breadth first',
      idea: 'A queue, processing one whole level before the next. Track the level size so you know where each level ends.',
      tell: '"level order", "by level", "shortest path in an unweighted graph", "right side view".',
      why: 'Any time "closest" or "fewest hops" matters more than "deepest".'
    },
    {
      id: 'graphs',
      name: 'Graphs, grids and topological order',
      idea: 'Depth or breadth first over nodes and edges, with a visited set so you never process a node twice. A 2D grid is a graph where neighbours are up, down, left and right.',
      tell: '"islands", "connected", "can you finish all courses", "spread", "reachable".',
      why: 'Dependency resolution, org reachability, "which permissions does this role transitively grant".'
    },
    {
      id: 'heap',
      name: 'Heap and priority queue',
      idea: 'A structure that always hands you the smallest or largest item cheaply. Keep a heap of size k to track the top k without sorting everything.',
      tell: '"kth largest", "top k", "closest k", "merge k sorted", a running median.',
      why: 'Job schedulers, top-N dashboards, anything where you need the extreme rather than the whole ordering.'
    },
    {
      id: 'backtracking',
      name: 'Backtracking',
      idea: 'Try a choice, recurse, then undo the choice and try the next one. Explores every combination without keeping them all in memory.',
      tell: '"all subsets", "all permutations", "all combinations that", "does a path exist through".',
      why: 'Rarely used in production because it is exponential. Worth learning because it makes recursion and state-undo click.'
    },
    {
      id: 'dp1d',
      name: 'Dynamic programming, one dimension',
      idea: 'The answer for n is built from the answers for smaller n. Compute them once and store them, so you never solve the same subproblem twice.',
      tell: '"in how many ways", "minimum or maximum total", "can you make exactly", and a naive recursion that recomputes the same thing.',
      why: 'The idea that matters is memoisation: cache the answer to a repeated question. That idea is everywhere.'
    },
    {
      id: 'dp2d',
      name: 'Dynamic programming, two dimensions',
      idea: 'A table where each cell depends on its neighbours above and to the left. Usually comparing two sequences, or a grid.',
      tell: 'Two strings compared, "edit distance", "common subsequence", "paths through a grid".',
      why: 'Diffing two documents, fuzzy matching two names, reconciling two record sets.'
    },
    {
      id: 'intervals',
      name: 'Intervals',
      idea: 'Sort by start time, then sweep through merging or counting overlaps. Almost every interval problem starts with that sort.',
      tell: '"merge", "overlapping", "meeting rooms", "insert into a sorted set of ranges".',
      why: 'Session windows, certificate validity periods, maintenance windows, subscription date ranges.'
    },
    {
      id: 'greedy',
      name: 'Greedy',
      idea: 'Take the locally best option at each step and never reconsider. Works only when a local best is provably part of a global best, which is the hard part.',
      tell: '"maximum sum so far", "can you reach the end", "fewest jumps", "minimum number of".',
      why: 'Teaches you to ask "can I prove this local choice is safe", which is a better instinct than any single algorithm.'
    },
    {
      id: 'bits',
      name: 'Bit manipulation',
      idea: 'Treat a number as 32 individual switches. AND, OR, XOR and shifts let you test and flip them. XOR of a value with itself is zero, which is the trick behind half of these.',
      tell: '"without using extra space", "count the set bits", "the one number that appears once".',
      why: 'Permission bitmasks and feature flags are exactly this, and you will meet them in access control systems.'
    },
    {
      id: 'matrix',
      name: '2D matrix manipulation',
      idea: 'Index arithmetic, done carefully. Rotate, spiral, transpose. The difficulty is entirely in being systematic about the boundaries.',
      tell: 'The input is a 2D grid and the task is to rearrange or traverse it in a particular order.',
      why: 'Honestly, mostly interviews. But it is excellent practice at not fumbling boundary conditions.'
    }
  ],

  problems: [
    /* hash map */
    { n: 1, slug: 'two-sum', title: 'Two Sum', diff: 'easy', pattern: 'hashmap', known: true, teaches: 'The pattern you already own: store what you have seen so the second half of the pair is a lookup, not a search.' },
    { n: 217, slug: 'contains-duplicate', title: 'Contains Duplicate', diff: 'easy', pattern: 'hashmap', teaches: 'A Set is a hash map with no values. Membership testing is the simplest use of the pattern.' },
    { n: 242, slug: 'valid-anagram', title: 'Valid Anagram', diff: 'easy', pattern: 'hashmap', teaches: 'Counting characters into a map, then comparing counts. Also: a 26-slot int array beats a map when the keys are known and small.' },
    { n: 49, slug: 'group-anagrams', title: 'Group Anagrams', diff: 'medium', pattern: 'hashmap', teaches: 'Designing a KEY is the real skill. Sorted letters as the key makes the grouping fall out for free.' },
    { n: 347, slug: 'top-k-frequent-elements', title: 'Top K Frequent Elements', diff: 'medium', pattern: 'hashmap', teaches: 'Count first, then select. Also your first taste of bucket sort as an alternative to a heap.' },
    { n: 128, slug: 'longest-consecutive-sequence', title: 'Longest Consecutive Sequence', diff: 'medium', pattern: 'hashmap', teaches: 'Only start counting from a number whose predecessor is absent. That one insight turns O(n squared) into O(n).' },
    { n: 383, slug: 'ransom-note', title: 'Ransom Note', diff: 'easy', pattern: 'hashmap', teaches: 'Counting available versus required. The same shape as any quota or inventory check.' },

    /* two pointers */
    { n: 125, slug: 'valid-palindrome', title: 'Valid Palindrome', diff: 'easy', pattern: 'twopointers', teaches: 'Two indexes closing in from both ends, skipping what does not count. The cleanest introduction to the pattern.' },
    { n: 167, slug: 'two-sum-ii-input-array-is-sorted', title: 'Two Sum II', diff: 'medium', pattern: 'twopointers', teaches: 'When the array is sorted you no longer need the hash map. Sortedness is information, and it buys you memory.' },
    { n: 15, slug: '3sum', title: '3Sum', diff: 'medium', pattern: 'twopointers', teaches: 'Fix one element, two-pointer the rest. Also the classic duplicate-skipping problem, which is where most attempts fail.' },
    { n: 11, slug: 'container-with-most-water', title: 'Container With Most Water', diff: 'medium', pattern: 'twopointers', teaches: 'Always move the pointer at the shorter wall. Worth being able to argue WHY that never discards the best answer.' },
    { n: 283, slug: 'move-zeroes', title: 'Move Zeroes', diff: 'easy', pattern: 'twopointers', teaches: 'A slow write pointer and a fast read pointer. The template for every in-place rearrangement.' },
    { n: 26, slug: 'remove-duplicates-from-sorted-array', title: 'Remove Duplicates from Sorted Array', diff: 'easy', pattern: 'twopointers', teaches: 'The same read-and-write pair, now with a condition on whether to write.' },
    { n: 75, slug: 'sort-colors', title: 'Sort Colors', diff: 'medium', pattern: 'twopointers', teaches: 'Three pointers partitioning into three regions in one pass. The Dutch national flag partition.' },

    /* sliding window */
    { n: 121, slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', diff: 'easy', pattern: 'slidingwindow', teaches: 'Track the best-so-far as you sweep. The gateway to both sliding window and greedy thinking.' },
    { n: 3, slug: 'longest-substring-without-repeating-characters', title: 'Longest Substring Without Repeating Characters', diff: 'medium', pattern: 'slidingwindow', teaches: 'The canonical window: grow right, and when the window becomes invalid, shrink left until it is valid again.' },
    { n: 424, slug: 'longest-repeating-character-replacement', title: 'Longest Repeating Character Replacement', diff: 'medium', pattern: 'slidingwindow', teaches: 'The window validity condition can be arithmetic rather than a simple set membership.' },
    { n: 567, slug: 'permutation-in-string', title: 'Permutation in String', diff: 'medium', pattern: 'slidingwindow', teaches: 'A FIXED size window plus a frequency comparison. Cheaper than rebuilding the count each step.' },
    { n: 209, slug: 'minimum-size-subarray-sum', title: 'Minimum Size Subarray Sum', diff: 'medium', pattern: 'slidingwindow', teaches: 'Minimising instead of maximising flips which edge you move when. Same machinery, opposite objective.' },
    { n: 1004, slug: 'max-consecutive-ones-iii', title: 'Max Consecutive Ones III', diff: 'medium', pattern: 'slidingwindow', teaches: '"At most k exceptions allowed" is a window constraint. Recognising that reframing is the whole problem.' },

    /* prefix sums */
    { n: 1480, slug: 'running-sum-of-1d-array', title: 'Running Sum of 1d Array', diff: 'easy', pattern: 'prefixsum', teaches: 'Building the prefix array itself. Start here, it is three lines.' },
    { n: 303, slug: 'range-sum-query-immutable', title: 'Range Sum Query - Immutable', diff: 'easy', pattern: 'prefixsum', teaches: 'Why you precompute at all: many queries against unchanging data. Exactly the argument for a summary table.' },
    { n: 724, slug: 'find-pivot-index', title: 'Find Pivot Index', diff: 'easy', pattern: 'prefixsum', teaches: 'Left total and right total derived from one running sum. No second pass needed.' },
    { n: 560, slug: 'subarray-sum-equals-k', title: 'Subarray Sum Equals K', diff: 'medium', pattern: 'prefixsum', teaches: 'Prefix sums plus a hash map of counts. The combination is the point, and this problem is where DSA starts feeling powerful.' },
    { n: 238, slug: 'product-of-array-except-self', title: 'Product of Array Except Self', diff: 'medium', pattern: 'prefixsum', teaches: 'The same prefix idea with multiplication, sweeping both directions, and no division allowed.' },

    /* binary search */
    { n: 704, slug: 'binary-search', title: 'Binary Search', diff: 'easy', pattern: 'binarysearch', teaches: 'The template. Write it until the boundary conditions stop scaring you, because everything else here reuses them.' },
    { n: 35, slug: 'search-insert-position', title: 'Search Insert Position', diff: 'easy', pattern: 'binarysearch', teaches: 'What the pointers MEAN when the target is absent. This is the version that teaches you the invariant.' },
    { n: 278, slug: 'first-bad-version', title: 'First Bad Version', diff: 'easy', pattern: 'binarysearch', teaches: 'Binary search with no array at all, over a boolean property. This is literally git bisect.' },
    { n: 74, slug: 'search-a-2d-matrix', title: 'Search a 2D Matrix', diff: 'medium', pattern: 'binarysearch', teaches: 'Treating a sorted grid as one long sorted list via index arithmetic.' },
    { n: 153, slug: 'find-minimum-in-rotated-sorted-array', title: 'Find Minimum in Rotated Sorted Array', diff: 'medium', pattern: 'binarysearch', teaches: 'You can still halve the space when the data is only partly sorted, as long as you can tell which half is clean.' },
    { n: 33, slug: 'search-in-rotated-sorted-array', title: 'Search in Rotated Sorted Array', diff: 'medium', pattern: 'binarysearch', teaches: 'The previous problem plus a target. The most commonly asked binary search variant in interviews.' },
    { n: 875, slug: 'koko-eating-bananas', title: 'Koko Eating Bananas', diff: 'medium', pattern: 'binarysearch', teaches: 'Binary searching the ANSWER rather than the input. Once you see this, a whole category of problems opens up.' },

    /* stack */
    { n: 20, slug: 'valid-parentheses', title: 'Valid Parentheses', diff: 'easy', pattern: 'stack', teaches: 'Push openers, pop and match on closers. The purest illustration of why last-in-first-out is the right shape.' },
    { n: 155, slug: 'min-stack', title: 'Min Stack', diff: 'medium', pattern: 'stack', teaches: 'Storing extra information alongside each element to make a query constant time. A design problem disguised as a puzzle.' },
    { n: 150, slug: 'evaluate-reverse-polish-notation', title: 'Evaluate Reverse Polish Notation', diff: 'medium', pattern: 'stack', teaches: 'How every expression evaluator works, including the one inside the JVM.' },
    { n: 739, slug: 'daily-temperatures', title: 'Daily Temperatures', diff: 'medium', pattern: 'stack', teaches: 'The monotonic stack: keep it ordered and pop while the new element beats the top. The "next greater element" template.' },
    { n: 1047, slug: 'remove-all-adjacent-duplicates-in-string', title: 'Remove All Adjacent Duplicates In String', diff: 'easy', pattern: 'stack', teaches: 'A stack as a builder you can undo. Gentle warm-up before the monotonic version.' },

    /* linked lists */
    { n: 206, slug: 'reverse-linked-list', title: 'Reverse Linked List', diff: 'easy', pattern: 'linkedlist', teaches: 'Three pointers: previous, current, next. Do it iteratively and recursively, because the recursive one drills lesson 1.4.' },
    { n: 21, slug: 'merge-two-sorted-lists', title: 'Merge Two Sorted Lists', diff: 'easy', pattern: 'linkedlist', teaches: 'The dummy head node trick, which removes every special case around the first element.' },
    { n: 141, slug: 'linked-list-cycle', title: 'Linked List Cycle', diff: 'easy', pattern: 'linkedlist', teaches: 'Fast and slow pointers. This is the cyclic-parent-chain problem from lesson 1.4, detected properly.' },
    { n: 876, slug: 'middle-of-the-linked-list', title: 'Middle of the Linked List', diff: 'easy', pattern: 'linkedlist', teaches: 'The same two-speed trick used to find a position rather than a cycle.' },
    { n: 19, slug: 'remove-nth-node-from-end-of-list', title: 'Remove Nth Node From End of List', diff: 'medium', pattern: 'linkedlist', teaches: 'A fixed gap between two pointers converts "from the end" into "from the start" in one pass.' },
    { n: 143, slug: 'reorder-list', title: 'Reorder List', diff: 'medium', pattern: 'linkedlist', teaches: 'Three techniques composed: find the middle, reverse the second half, interleave. Composition is the lesson.' },
    { n: 2, slug: 'add-two-numbers', title: 'Add Two Numbers', diff: 'medium', pattern: 'linkedlist', teaches: 'Carrying digits while building a new list. Careful handling of the final carry is where most attempts break.' },

    /* trees, depth first */
    { n: 104, slug: 'maximum-depth-of-binary-tree', title: 'Maximum Depth of Binary Tree', diff: 'easy', pattern: 'treesdfs', teaches: 'The base case is node == null returning 0. This is exactly the org depth exercise from lesson 1.4.' },
    { n: 100, slug: 'same-tree', title: 'Same Tree', diff: 'easy', pattern: 'treesdfs', teaches: 'Recursing over two trees at once, and handling the null combinations first. Compare with lesson 1.6\'s null cases.' },
    { n: 226, slug: 'invert-binary-tree', title: 'Invert Binary Tree', diff: 'easy', pattern: 'treesdfs', teaches: 'Mutating a structure while recursing through it. Three lines once you see it.' },
    { n: 543, slug: 'diameter-of-binary-tree', title: 'Diameter of Binary Tree', diff: 'easy', pattern: 'treesdfs', teaches: 'Returning one thing up the recursion while tracking another in a field. The first genuinely subtle tree problem.' },
    { n: 110, slug: 'balanced-binary-tree', title: 'Balanced Binary Tree', diff: 'easy', pattern: 'treesdfs', teaches: 'Computing height and validity in a single pass instead of two. Avoiding repeated work inside recursion.' },
    { n: 235, slug: 'lowest-common-ancestor-of-a-binary-search-tree', title: 'Lowest Common Ancestor of a BST', diff: 'easy', pattern: 'treesdfs', teaches: 'Exploiting the BST ordering to walk straight down instead of searching. Sortedness as information again.' },
    { n: 98, slug: 'validate-binary-search-tree', title: 'Validate Binary Search Tree', diff: 'medium', pattern: 'treesdfs', teaches: 'Passing bounds DOWN the recursion. The obvious local check is wrong, and finding out why is the point.' },
    { n: 230, slug: 'kth-smallest-element-in-a-bst', title: 'Kth Smallest Element in a BST', diff: 'medium', pattern: 'treesdfs', teaches: 'In-order traversal of a BST yields sorted order. A fact worth memorising outright.' },

    /* trees, breadth first */
    { n: 102, slug: 'binary-tree-level-order-traversal', title: 'Binary Tree Level Order Traversal', diff: 'medium', pattern: 'treesbfs', teaches: 'A queue plus capturing the level size before the loop. That size capture is the whole trick.' },
    { n: 199, slug: 'binary-tree-right-side-view', title: 'Binary Tree Right Side View', diff: 'medium', pattern: 'treesbfs', teaches: 'Same traversal, only keeping the last node of each level.' },
    { n: 637, slug: 'average-of-levels-in-binary-tree', title: 'Average of Levels in Binary Tree', diff: 'easy', pattern: 'treesbfs', teaches: 'Aggregating per level. The easiest place to practise the level-size pattern.' },
    { n: 101, slug: 'symmetric-tree', title: 'Symmetric Tree', diff: 'easy', pattern: 'treesbfs', teaches: 'Comparing a tree with its own mirror. Solvable both ways, which makes it a good depth-versus-breadth comparison.' },

    /* graphs */
    { n: 200, slug: 'number-of-islands', title: 'Number of Islands', diff: 'medium', pattern: 'graphs', teaches: 'A grid is a graph. Flood fill each unvisited land cell and count how many times you had to start.' },
    { n: 695, slug: 'max-area-of-island', title: 'Max Area of Island', diff: 'medium', pattern: 'graphs', teaches: 'The same flood fill, now returning a size. Reusing a template with a different payload.' },
    { n: 994, slug: 'rotting-oranges', title: 'Rotting Oranges', diff: 'medium', pattern: 'graphs', teaches: 'Multi-source breadth first search, where "how many rounds" is the answer. Simultaneous spread from many starts.' },
    { n: 133, slug: 'clone-graph', title: 'Clone Graph', diff: 'medium', pattern: 'graphs', teaches: 'A map from old node to new node prevents infinite recursion on cycles. Deep copying with shared structure.' },
    { n: 207, slug: 'course-schedule', title: 'Course Schedule', diff: 'medium', pattern: 'graphs', teaches: 'Cycle detection in a directed graph, which is exactly dependency resolution. The most production-relevant problem in this list.' },
    { n: 417, slug: 'pacific-atlantic-water-flow', title: 'Pacific Atlantic Water Flow', diff: 'medium', pattern: 'graphs', teaches: 'Searching BACKWARDS from the destinations rather than forwards from every source. A genuine reframing.' },

    /* heap */
    { n: 703, slug: 'kth-largest-element-in-a-stream', title: 'Kth Largest Element in a Stream', diff: 'easy', pattern: 'heap', teaches: 'Keep a min-heap of size k. Why that works is the entire idea behind the pattern.' },
    { n: 1046, slug: 'last-stone-weight', title: 'Last Stone Weight', diff: 'easy', pattern: 'heap', teaches: 'Repeatedly taking the two largest. Java\'s PriorityQueue is a min-heap, so simulating a max-heap is the practical lesson.' },
    { n: 215, slug: 'kth-largest-element-in-an-array', title: 'Kth Largest Element in an Array', diff: 'medium', pattern: 'heap', teaches: 'Heap of size k versus sorting everything. Reason about the Big-O difference out loud.' },
    { n: 973, slug: 'k-closest-points-to-origin', title: 'K Closest Points to Origin', diff: 'medium', pattern: 'heap', teaches: 'Custom comparators. Also that you can compare squared distances and skip the square root entirely.' },

    /* backtracking */
    { n: 78, slug: 'subsets', title: 'Subsets', diff: 'medium', pattern: 'backtracking', teaches: 'The choose, recurse, un-choose template. Learn it here and the rest of this pattern is variations.' },
    { n: 39, slug: 'combination-sum', title: 'Combination Sum', diff: 'medium', pattern: 'backtracking', teaches: 'Reusing elements, and pruning a branch the moment it cannot possibly work.' },
    { n: 46, slug: 'permutations', title: 'Permutations', diff: 'medium', pattern: 'backtracking', teaches: 'Order matters here, so you track which elements are already used rather than an index.' },
    { n: 17, slug: 'letter-combinations-of-a-phone-number', title: 'Letter Combinations of a Phone Number', diff: 'medium', pattern: 'backtracking', teaches: 'Backtracking across several independent choice sets. A friendly place to start if subsets did not land.' },
    { n: 22, slug: 'generate-parentheses', title: 'Generate Parentheses', diff: 'medium', pattern: 'backtracking', teaches: 'Constraints that prune the tree as you build. Only generate what could still be valid.' },
    { n: 79, slug: 'word-search', title: 'Word Search', diff: 'medium', pattern: 'backtracking', teaches: 'Backtracking on a grid, marking cells visited and then UN-marking them. Forgetting to un-mark is the classic bug.' },

    /* 1D dynamic programming */
    { n: 509, slug: 'fibonacci-number', title: 'Fibonacci Number', diff: 'easy', pattern: 'dp1d', teaches: 'Write it naively, count how many times fib(3) gets computed, then memoise. That comparison IS dynamic programming.' },
    { n: 70, slug: 'climbing-stairs', title: 'Climbing Stairs', diff: 'easy', pattern: 'dp1d', teaches: 'Fibonacci in disguise. Recognising a known recurrence in an unfamiliar story is the skill being trained.' },
    { n: 746, slug: 'min-cost-climbing-stairs', title: 'Min Cost Climbing Stairs', diff: 'easy', pattern: 'dp1d', teaches: 'From counting ways to minimising cost. Same recurrence shape, different combining operation.' },
    { n: 198, slug: 'house-robber', title: 'House Robber', diff: 'medium', pattern: 'dp1d', teaches: 'Take it or skip it, at every position. The template for every include-or-exclude problem.' },
    { n: 322, slug: 'coin-change', title: 'Coin Change', diff: 'medium', pattern: 'dp1d', teaches: 'Unbounded choices, and building the table upwards from 0. Also why greedy fails here, which is worth proving to yourself.' },
    { n: 139, slug: 'word-break', title: 'Word Break', diff: 'medium', pattern: 'dp1d', teaches: 'Dynamic programming over string positions rather than numbers. The state is "can I reach index i".' },
    { n: 300, slug: 'longest-increasing-subsequence', title: 'Longest Increasing Subsequence', diff: 'medium', pattern: 'dp1d', teaches: 'The O(n squared) version first. Understanding that one properly matters far more than the clever binary search version.' },

    /* 2D dynamic programming */
    { n: 62, slug: 'unique-paths', title: 'Unique Paths', diff: 'medium', pattern: 'dp2d', teaches: 'Each cell is the sum of the two cells that could reach it. The gentlest possible introduction to a 2D table.' },
    { n: 1143, slug: 'longest-common-subsequence', title: 'Longest Common Subsequence', diff: 'medium', pattern: 'dp2d', teaches: 'The canonical two-string table. This is the engine inside every diff tool you have used.' },
    { n: 5, slug: 'longest-palindromic-substring', title: 'Longest Palindromic Substring', diff: 'medium', pattern: 'dp2d', teaches: 'Expand around every centre, which is simpler than the table and worth comparing against it.' },
    { n: 647, slug: 'palindromic-substrings', title: 'Palindromic Substrings', diff: 'medium', pattern: 'dp2d', teaches: 'The same expansion, counting rather than maximising. Do it straight after 5 while it is fresh.' },
    { n: 416, slug: 'partition-equal-subset-sum', title: 'Partition Equal Subset Sum', diff: 'medium', pattern: 'dp2d', teaches: 'The 0/1 knapsack, wearing a disguise. Recognising knapsack is the whole battle.' },

    /* intervals */
    { n: 252, slug: 'meeting-rooms', title: 'Meeting Rooms', diff: 'easy', pattern: 'intervals', teaches: 'Sort by start, then check each pair of neighbours. Establishes the sort-first reflex.' },
    { n: 56, slug: 'merge-intervals', title: 'Merge Intervals', diff: 'medium', pattern: 'intervals', teaches: 'The merge sweep itself. Exactly what you would write to collapse overlapping validity periods.' },
    { n: 57, slug: 'insert-interval', title: 'Insert Interval', diff: 'medium', pattern: 'intervals', teaches: 'Three phases: before, overlapping, after. Being explicit about the phases is what keeps it correct.' },
    { n: 435, slug: 'non-overlapping-intervals', title: 'Non-overlapping Intervals', diff: 'medium', pattern: 'intervals', teaches: 'Sort by END time, not start. Why that choice is the correct greedy one is the lesson.' },

    /* greedy */
    { n: 53, slug: 'maximum-subarray', title: 'Maximum Subarray', diff: 'medium', pattern: 'greedy', teaches: 'Kadane\'s algorithm: drop the running sum whenever it goes negative. One of the few worth memorising outright.' },
    { n: 55, slug: 'jump-game', title: 'Jump Game', diff: 'medium', pattern: 'greedy', teaches: 'Tracking the furthest reachable point. A dynamic programming problem that collapses into one variable.' },
    { n: 134, slug: 'gas-station', title: 'Gas Station', diff: 'medium', pattern: 'greedy', teaches: 'Proving that if you cannot reach a station, no earlier start helps either. The proof matters more than the code.' },
    { n: 763, slug: 'partition-labels', title: 'Partition Labels', diff: 'medium', pattern: 'greedy', teaches: 'Precompute last occurrences, then sweep. Greedy plus hash map, which is a very common pairing.' },

    /* bit manipulation */
    { n: 191, slug: 'number-of-1-bits', title: 'Number of 1 Bits', diff: 'easy', pattern: 'bits', teaches: 'Shifting and masking. Also n & (n - 1), which clears the lowest set bit and is worth knowing by heart.' },
    { n: 136, slug: 'single-number', title: 'Single Number', diff: 'easy', pattern: 'bits', teaches: 'XOR cancels pairs. A one-line solution that looks like magic until you see why, and then never looks like magic again.' },
    { n: 268, slug: 'missing-number', title: 'Missing Number', diff: 'easy', pattern: 'bits', teaches: 'The same XOR cancellation, plus the sum formula as an alternative. Two routes to one answer.' },
    { n: 338, slug: 'counting-bits', title: 'Counting Bits', diff: 'easy', pattern: 'bits', teaches: 'Where bit tricks meet dynamic programming: the answer for n reuses the answer for n >> 1.' },
    { n: 190, slug: 'reverse-bits', title: 'Reverse Bits', diff: 'easy', pattern: 'bits', teaches: 'Careful, systematic bit shuffling. Good practice at not fumbling the index arithmetic.' },

    /* 2D matrix */
    { n: 48, slug: 'rotate-image', title: 'Rotate Image', diff: 'medium', pattern: 'matrix', teaches: 'Transpose then reverse each row. Two simple operations composing into one that looked hard.' },
    { n: 54, slug: 'spiral-matrix', title: 'Spiral Matrix', diff: 'medium', pattern: 'matrix', teaches: 'Four shrinking boundaries. Pure boundary discipline, which is exactly the skill that stops off-by-one bugs.' },
    { n: 73, slug: 'set-matrix-zeroes', title: 'Set Matrix Zeroes', diff: 'medium', pattern: 'matrix', teaches: 'Why you cannot mutate while you scan, and how to use the first row and column as your own scratch space.' }
  ]
};
