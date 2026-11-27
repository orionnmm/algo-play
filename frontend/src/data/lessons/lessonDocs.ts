import type { LessonDocs } from '../../types/learning';

export const LESSON_DOCS: Record<string, LessonDocs> = {
  'bubble-sort': {
    whatIsIt:
      'Bubble Sort is an introductory comparison-based sorting algorithm that repeatedly walks through an array, compares adjacent pairs, and swaps any pair that is out of order. After each full pass, the largest remaining unsorted element settles ("bubbles") to its final position at the end.',
    howItWorks: [
      'Start at index 0 and compare each adjacent pair arr[j] and arr[j + 1].',
      'If arr[j] > arr[j + 1], swap them in place and set swapped = true.',
      'After pass i, the last i + 1 elements are guaranteed sorted, so shrink the inner loop bound.',
      'If an entire pass makes zero swaps, exit early because the array is already sorted.'
    ],
    whenToUse: 'Great for teaching sorting invariants and verifying nearly-sorted tiny arrays in O(n) best-case time.',
    caveat: 'Avoid on large datasets because worst/average time complexity is O(n²).'
  },

  'selection-sort': {
    whatIsIt:
      'Selection Sort divides the array into a sorted left prefix and an unsorted right suffix. On every pass, it scans the unsorted suffix to locate the smallest element and places it at the boundary with a single swap.',
    howItWorks: [
      'Assume the first unsorted index i holds the minimum (minIdx = i).',
      'Scan j from i + 1 to n - 1; whenever arr[j] < arr[minIdx], update minIdx = j.',
      'After the inner scan finishes, swap arr[i] and arr[minIdx] if minIdx != i.',
      'Advance i by 1 until the entire array is sorted.'
    ],
    whenToUse: 'Useful when memory writes/swaps are expensive (e.g., flash memory), since it makes at most n - 1 swaps.',
    caveat: 'Always performs O(n²) comparisons even if the input is already sorted, and is not stable by default.'
  },

  'insertion-sort': {
    whatIsIt:
      'Insertion Sort builds a sorted prefix one element at a time, much like sorting playing cards in your hand. Each new element (key) is inserted into its exact sorted position among the elements to its left.',
    howItWorks: [
      'Treat index 0 as a 1-element sorted prefix and iterate i from 1 to n - 1.',
      'Save key = arr[i] and scan backward with j = i - 1.',
      'While j >= 0 and arr[j] > key, shift arr[j] one slot right into arr[j + 1].',
      'Drop key into the opened gap at arr[j + 1].'
    ],
    whenToUse: 'Fastest simple sort for small arrays (n < 32) or nearly-sorted streams; used inside TimSort and Introsort.',
    caveat: 'O(n²) worst-case time when the array is reverse-sorted.'
  },

  'counting-sort': {
    whatIsIt:
      'Counting Sort is a non-comparison integer sorting algorithm that counts how many times each value appears instead of comparing elements pairwise. By indexing directly into a frequency array, it achieves linear time for small integer ranges.',
    howItWorks: [
      'Find maxVal in the input and allocate a frequency array count[0..maxVal] initialized to 0.',
      'Loop over the input array and increment count[v] for every value v.',
      'Walk val from 0 up to maxVal and write val back into arr count[val] times.',
      'Every write places elements directly in ascending sorted order.'
    ],
    whenToUse: 'Ideal when sorting integers or categorical keys within a small known range k = O(n).',
    caveat: 'Memory usage O(k) becomes impractical if maxVal is huge (e.g., sorting [1, 1_000_000_000]).'
  },

  'linear-search': {
    whatIsIt:
      'Linear Search is the simplest search algorithm: it checks each element in a list one by one from index 0 until it finds the target value or reaches the end.',
    howItWorks: [
      'Start at index i = 0.',
      'Compare arr[i] with target; if equal, return i immediately.',
      'Otherwise increment i and repeat until i == len(arr).',
      'Return -1 if the loop completes without a match.'
    ],
    whenToUse: 'Use when the collection is unsorted, small, or only searched once (where sorting first would cost O(n log n)).',
    caveat: 'O(n) worst-case scan becomes slow for repeated lookups on large datasets.'
  },

  'binary-search': {
    whatIsIt:
      'Binary Search is an O(log n) divide-and-conquer search algorithm that finds a target in a sorted array by repeatedly halving the search interval. Instead of scanning sequentially, it inspects the midpoint to eliminate half of the remaining candidates on each comparison.',
    howItWorks: [
      'Initialize inclusive search bounds low = 0 and high = len(arr) - 1.',
      'While low <= high, compute midpoint mid = low + (high - low) / 2 to avoid integer overflow.',
      'If arr[mid] == target, return mid immediately.',
      'If arr[mid] < target, discard the left half (low = mid + 1); otherwise discard the right half (high = mid - 1).'
    ],
    whenToUse: 'Standard choice for sorted arrays, rotated-sorted lookups, and "binary search on answer" optimization problems.',
    caveat: 'Requires the search space to be sorted (or monotonic); off-by-one errors in bounds can cause infinite loops.'
  },

  'sliding-window': {
    whatIsIt:
      'Sliding Window maintains a contiguous subarray window [L..R] across an array and updates state incrementally as the window moves. Instead of recomputing sums from scratch at each index, it adds the incoming element and subtracts the outgoing element in O(1).',
    howItWorks: [
      'Maintain a running window sum winSum starting at 0.',
      'For each right index i, add arr[i] to winSum.',
      'Once i >= k, subtract the element arr[i - k] that slid out on the left.',
      'Whenever the window reaches full size k (i >= k - 1), update best = max(best, winSum).'
    ],
    whenToUse: 'Essential for contiguous subarray/substring problems (max sum of size k, longest substring without repeats).',
    caveat: 'Fixed-window and shrinking-window patterns assume monotonic state updates (e.g., non-negative numbers for target sums).'
  },

  'merge-sort': {
    whatIsIt:
      'Merge Sort is a stable O(n log n) divide-and-conquer sorting algorithm. It recursively splits an array into halves down to size-1 slices and merges pairs of sorted slices back together in ascending order.',
    howItWorks: [
      'Base case: if l >= r, the 1-element subarray is already sorted.',
      'Split [l..r] at mid = l + (r - l) / 2 and recursively sort [l..mid] and [mid + 1..r].',
      'Copy [l..r] into a temporary buffer tmp and place pointers i, j at the start of each sorted run.',
      'Repeatedly pick the smaller of tmp[i] and tmp[j] and write it back into arr[k].'
    ],
    whenToUse: 'Best when guaranteed O(n log n) worst-case performance, stability, or sorting linked lists / external disk chunks is required.',
    caveat: 'Requires O(n) extra auxiliary array memory for standard array implementations.'
  },

  'quick-sort': {
    whatIsIt:
      'Quick Sort is an in-place divide-and-conquer sort that chooses a pivot element and partitions the array so elements <= pivot sit on its left and elements > pivot sit on its right. Once partitioned, the pivot is in its final sorted slot.',
    howItWorks: [
      'Pick a pivot (in Lomuto partition, arr[high]) and initialize boundary i = low - 1.',
      'Scan j from low to high - 1; whenever arr[j] <= pivot, increment i and swap arr[i] with arr[j].',
      'Swap arr[i + 1] with arr[high] to place the pivot at index p = i + 1.',
      'Recursively sort left slice [low..p - 1] and right slice [p + 1..high].'
    ],
    whenToUse: 'Default general-purpose in-memory sort thanks to low O(log n) stack overhead and excellent CPU cache locality.',
    caveat: 'Worst-case O(n²) occurs on already-sorted inputs with naive last-element pivots (mitigated by random or median-of-3 pivots).'
  },

  'dutch-national-flag': {
    whatIsIt:
      'The Dutch National Flag algorithm (by Edsger Dijkstra) partitions an array containing three distinct categories (0, 1, 2) in a single O(n) pass using O(1) extra space.',
    howItWorks: [
      'Maintain three pointers: low = 0, mid = 0, and high = n - 1.',
      'If arr[mid] == 0, swap arr[low] and arr[mid], then increment both low and mid.',
      'If arr[mid] == 1, leave it in the middle region and advance mid++.',
      'If arr[mid] == 2, swap arr[mid] and arr[high] and decrement high-- (do not increment mid yet because the swapped value from high is uninspected).'
    ],
    whenToUse: 'Classic technique for 3-way Quicksort partitioning (handling many duplicate keys) and 3-bucket in-place grouping.',
    caveat: 'Forgetting to hold mid stationary after swapping with high is the most common bug.'
  },

  'heap-sort': {
    whatIsIt:
      'Heap Sort treats the input array as an implicit complete binary tree (Max-Heap) where every parent is greater than or equal to its children. It repeatedly moves the maximum root to the sorted end and restores the heap invariant.',
    howItWorks: [
      'Build a Max-Heap bottom-up by calling siftDown from index n/2 - 1 down to 0.',
      'Swap the root maximum arr[0] with the last heap element arr[end].',
      'Shrink the active heap size to end and call siftDown(arr, end, 0) to restore the Max-Heap property.',
      'Repeat until end reaches 1.'
    ],
    whenToUse: 'Ideal when you need strict O(n log n) worst-case time AND O(1) auxiliary space (e.g., embedded systems or Introsort fallback).',
    caveat: 'Not stable and has poorer cache locality than Quick Sort.'
  },

  'array-two-pointers': {
    whatIsIt:
      'Arrays store elements in contiguous memory with O(1) index lookup. The Two Pointers technique places two indices at opposite ends (or moving at different speeds) to solve pair problems in a single linear pass.',
    howItWorks: [
      'Initialize left = 0 (smallest element) and right = n - 1 (largest element) on a sorted array.',
      'Compute sum = arr[left] + arr[right].',
      'If sum == target, return (left, right) immediately.',
      'If sum < target, increment left++ to raise the sum; if sum > target, decrement right-- to lower it.'
    ],
    whenToUse: 'Optimal O(n) / O(1)-space solution for sorted Two-Sum, palindrome checks, container-with-most-water, and in-place deduplication.',
    caveat: 'Converging opposite-end two-sum requires the input array to be sorted first.'
  },

  'stack-lifo': {
    whatIsIt:
      'A Stack is a Last-In, First-Out (LIFO) linear data structure where additions (Push) and removals (Pop) happen exclusively at one end called the TOP.',
    howItWorks: [
      'Push(val) appends a new value onto the top of the backing slice/list in O(1) amortized time.',
      'Peek() inspects the top item at index size - 1 without modifying the stack.',
      'Pop() checks for empty stack underflow, reads the top element, and removes it.',
      'The most recently pushed item is always the next one popped.'
    ],
    whenToUse: 'Powers function call stacks, undo/redo buffers, syntax parsing, DFS traversal, and monotonic stack algorithms.',
    caveat: 'Only the top element is directly accessible in O(1); searching deeper items requires popping or O(n) scanning.'
  },

  'queue-fifo': {
    whatIsIt:
      'A Queue is a First-In, First-Out (FIFO) linear data structure that preserves arrival order: new items enter at the REAR (Enqueue) and exit from the FRONT (Dequeue).',
    howItWorks: [
      'Enqueue(val) inserts a new element at the rear of the queue.',
      'Peek() reads the oldest element sitting at the front without removing it.',
      'Dequeue() guards against empty underflow, then removes and returns the front element.',
      'Items are processed strictly in the order they arrived.'
    ],
    whenToUse: 'Essential for Breadth-First Search (BFS), task/job scheduling, rate limiters, and producer-consumer buffers.',
    caveat: 'Using a naive array shift (arr[1:]) costs O(n) per dequeue in some languages unless backed by a ring buffer or linked list.'
  },

  'valid-parentheses': {
    whatIsIt:
      'Valid Parentheses is a canonical Stack problem that verifies whether every opening bracket (, [, { is closed by the matching bracket type in proper nested order.',
    howItWorks: [
      'Scan the string character by character.',
      'Push every opening bracket onto the stack.',
      'On a closing bracket, check that the stack is non-empty and its top matches the expected opener; otherwise return false.',
      'Pop the matched opener; at the end of the string, return true only if the stack is empty.'
    ],
    whenToUse: 'Foundation for expression evaluators, compiler lexers/parsers, and HTML/XML tag validators.',
    caveat: 'Always check both empty-stack before Peek/Pop and stack.isEmpty() at the very end (to catch unclosed openers like "((").'
  },

  'singly-linked-list': {
    whatIsIt:
      'A Singly Linked List is a dynamic linear structure composed of discrete heap-allocated nodes. Each node stores a value and a next pointer referencing the subsequent node (or null at the tail).',
    howItWorks: [
      'Prepend(val) creates a new node pointing to head and updates head in O(1).',
      'Append(val) walks curr from head until curr.next == null, then links the new tail node.',
      'Delete(val) tracks both prev and curr pointers while searching for the target value.',
      'When found, unlink curr cleanly by rewiring prev.next = curr.next.'
    ],
    whenToUse: 'Ideal when frequent O(1) insertions/deletions at the head or known node positions matter more than random indexing.',
    caveat: 'No O(1) random access by index—reaching index k requires O(k) pointer hops and has lower cache locality than arrays.'
  },

  'reverse-linked-list': {
    whatIsIt:
      'Reversing a Singly Linked List flips every node.next pointer backward in place so the tail becomes the new head, using only O(1) extra pointer memory.',
    howItWorks: [
      'Initialize prev = null and curr = head.',
      'Before breaking the link, save next = curr.next.',
      'Flip the pointer backward: curr.next = prev.',
      'Advance prev = curr and curr = next until curr reaches null; prev is the new head.'
    ],
    whenToUse: 'Fundamental pointer-manipulation pattern reused in palindrome linked lists, k-group reversal, and LRU updates.',
    caveat: 'Saving curr.next before overwriting curr.next = prev is critical—otherwise the rest of the list is lost.'
  },

  'hash-table': {
    whatIsIt:
      'A Hash Table (Dictionary / HashMap) maps keys to values in O(1) average time by passing keys through a hash function that computes an array bucket index. Separate chaining stores colliding keys in a short bucket list.',
    howItWorks: [
      'Compute bucket index idx = hash(key) % bucketCount.',
      'For Put(key, val), scan bucket[idx]: if key already exists, update its value in place.',
      'If key is absent, append the new (key, val) entry to bucket[idx]’s chain.',
      'For Get(key), hash key to idx and scan only that bucket’s short chain.'
    ],
    whenToUse: 'Go-to structure for O(1) lookups, frequency counting, caching, deduplication, and graph adjacency maps.',
    caveat: 'Poor hash functions or high load factors cause long collision chains, degrading lookup toward O(n) without rehashing.'
  },

  'binary-tree-traversals': {
    whatIsIt:
      'Binary Tree Traversals define systematic orders to visit every node in a binary tree—either depth-first (Inorder, Preorder, Postorder) or breadth-first (Level Order).',
    howItWorks: [
      'Preorder (Node → Left → Right): processes root before subtrees; great for copying/serializing trees.',
      'Inorder (Left → Node → Right): visits BST nodes in sorted ascending order.',
      'Postorder (Left → Right → Node): processes children before parent; ideal for deleting or bottom-up DP.',
      'Level Order (BFS): uses a FIFO queue to visit nodes depth-by-depth.'
    ],
    whenToUse: 'Core building block for every tree problem, AST evaluation, and directory hierarchy walks.',
    caveat: 'Recursive DFS uses O(h) call stack space—which can reach O(n) on a completely skewed tree.'
  },

  'binary-search-tree': {
    whatIsIt:
      'A Binary Search Tree (BST) is a hierarchical binary tree enforcing an ordering invariant: for every node, all values in its left subtree are strictly smaller and all values in its right subtree are strictly larger.',
    howItWorks: [
      'Start at root with pointer curr.',
      'Compare target val with curr.val: if equal during Search, return curr.',
      'If val < curr.val, descend into curr.left; if val > curr.val, descend into curr.right.',
      'During Insert, attach the new node as a leaf at the first empty left/right child reached.'
    ],
    whenToUse: 'Maintains dynamically changing sorted sets/maps supporting O(log n) average search, insert, predecessor, and range queries.',
    caveat: 'Inserting sorted data into an unbalanced BST creates a O(n) linked-list chain—production libraries use self-balancing AVL or Red-Black trees.'
  },

  'min-heap': {
    whatIsIt:
      'A Binary Min-Heap is a complete binary tree stored compactly inside a flat array where every parent is <= its children. This guarantees the global minimum always sits at index 0 for O(1) peek and O(log n) updates.',
    howItWorks: [
      'Index math replaces pointers: parent = (i - 1) / 2, left = 2i + 1, right = 2i + 2.',
      'Insert appends the new value at the array end and "sifts up" while child < parent.',
      'ExtractMin saves root arr[0], moves the last leaf to index 0, pops the end, and "sifts down".',
      'During sift-down, swap with the smaller of the two children until the heap invariant holds.'
    ],
    whenToUse: 'Backing engine for Priority Queues, Dijkstra’s shortest path, Prim’s MST, task schedulers, and Top-K streams.',
    caveat: 'Only supports fast access to the minimum (or maximum) element—searching arbitrary keys takes O(n).'
  },

  'graph-bfs-dfs': {
    whatIsIt:
      'BFS (Breadth-First Search) and DFS (Depth-First Search) are the two foundational algorithms for exploring graph vertices and edges while avoiding cycles via a visited set.',
    howItWorks: [
      'Mark start visited and place it in the frontier container.',
      'Pop the next vertex curr: BFS dequeues from the FRONT (Queue) while DFS pops from the TOP (Stack).',
      'Append curr to the discovery order and inspect all adjacent neighbors.',
      'For each unvisited neighbor, mark it visited immediately and push it onto the frontier.'
    ],
    whenToUse: 'Use BFS for shortest path in unweighted graphs and level-by-level expansion; use DFS for cycle detection, connectivity, and topological ordering.',
    caveat: 'Mark nodes visited when pushing onto the frontier—not when popping—otherwise duplicate entries flood the queue.'
  },

  'topological-sort': {
    whatIsIt:
      'Topological Sort produces a linear ordering of vertices in a Directed Acyclic Graph (DAG) such that for every directed edge u → v, vertex u appears before v.',
    howItWorks: [
      'Compute the in-degree (number of incoming edges) for every vertex.',
      'Enqueue all vertices with in-degree == 0 (no unmet prerequisites).',
      'Repeatedly dequeue u, append u to the output order, and decrement indeg[v] for each outgoing edge u → v.',
      'Whenever indeg[v] drops to 0, enqueue v.'
    ],
    whenToUse: 'Powers build systems, package dependency resolution, course prerequisites, and task pipeline scheduling.',
    caveat: 'Only exists if the graph has zero cycles—if fewer than V vertices are emitted, the graph contains a cycle.'
  },

  'dijkstra': {
    whatIsIt:
      'Dijkstra’s Algorithm finds the shortest path from a source node to all reachable nodes in a weighted graph with non-negative edge weights using greedy Min-Priority Queue relaxation.',
    howItWorks: [
      'Set dist[start] = 0, all other distances = ∞, and push (start, 0) into a Min-Priority Queue.',
      'Pop the node u with the smallest tentative distance d; skip stale entries where d > dist[u].',
      'For each outgoing edge u → v with weight w, compute candidate distance nd = d + w.',
      'If nd < dist[v], update dist[v] = nd (relaxation) and push (v, nd) into the Min-PQ.'
    ],
    whenToUse: 'Standard shortest-path algorithm for road networks, network routing, and weighted latency maps with weights >= 0.',
    caveat: 'Fails with negative edge weights—use Bellman-Ford when edges can be negative.'
  },

  'climbing-stairs-dp': {
    whatIsIt:
      'Climbing Stairs introduces 1D Dynamic Programming: instead of recomputing overlapping recursive branches, it stores subproblem counts dp[i] in a table so each step is computed once.',
    howItWorks: [
      'Define dp[i] = number of distinct ways to reach step i.',
      'Set base cases dp[0] = 1 and dp[1] = 1.',
      'For each step i from 2 to n, compute dp[i] = dp[i - 1] + dp[i - 2].',
      'Return dp[n] in O(n) total time.'
    ],
    whenToUse: 'Canonical template for Fibonacci-style recurrences and understanding overlapping subproblems.',
    caveat: 'Once you see dp[i] only depends on the last two states, space can even be reduced from O(n) to O(1).'
  },

  'house-robber-dp': {
    whatIsIt:
      'House Robber is a classic 1D DP decision problem: choose a subset of non-adjacent houses that maximizes total loot without picking two neighbors.',
    howItWorks: [
      'Define dp[i] = maximum loot obtainable from houses 0..i.',
      'Base cases: dp[0] = nums[0] and dp[1] = max(nums[0], nums[1]).',
      'At house i, compare skipping it (dp[i - 1]) vs robbing it plus best up to i - 2 (nums[i] + dp[i - 2]).',
      'Store dp[i] = max(dp[i - 1], nums[i] + dp[i - 2]).'
    ],
    whenToUse: 'Template for "take or skip with cooldown/adjacency constraint" dynamic programming problems.',
    caveat: 'Watch out for small input edge cases (length 1 array) in production code before indexing nums[1].'
  },

  'coin-change-dp': {
    whatIsIt:
      'Coin Change finds the minimum number of coins required to sum up to a target amount. Greedy largest-coin selection fails for arbitrary coin sets (e.g., coins [1, 3, 4] for amount 6), so bottom-up DP checks every valid coin transition.',
    howItWorks: [
      'Initialize dp[1..amount] to sentinel ∞ (amount + 1) and base case dp[0] = 0.',
      'Iterate each sub-amount a from 1 to amount.',
      'For each coin c <= a, check whether 1 + dp[a - c] improves the current best dp[a].',
      'After filling the table, return dp[amount] (or -1 if still > amount).'
    ],
    whenToUse: 'Canonical unbounded knapsack / minimum-cost reachability DP pattern.',
    caveat: 'Always guard a - c >= 0 before indexing dp[a - c], and use amount + 1 instead of Integer.MAX_VALUE to avoid overflow on 1 + dp[a - c].'
  },

  'lis-dp': {
    whatIsIt:
      'Longest Increasing Subsequence (LIS) finds the length of the longest strictly increasing subsequence (not necessarily contiguous) inside an array.',
    howItWorks: [
      'Initialize dp[i] = 1 for every index i (each element alone is a length-1 subsequence).',
      'For each i, scan all earlier indices j < i.',
      'Whenever nums[j] < nums[i], nums[i] can extend the subsequence ending at j: update dp[i] = max(dp[i], dp[j] + 1).',
      'Track the global maximum across all dp[i] values.'
    ],
    whenToUse: 'Foundation for sequence comparison, dependency chains, and Russian Doll Envelopes.',
    caveat: 'This classic DP table runs in O(n²); for very large inputs (n > 10⁵), an O(n log n) patience-sorting binary search approach is used.'
  }
};
