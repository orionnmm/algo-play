import type { LessonMeta, LinkedListNodeState, TraceStep, TreeNodeState } from '../../types/learning';

export const NEW_LESSONS: LessonMeta[] = [
  // 1. Counting Sort (Algorithms / Basic)
  {
    id: 'counting-sort',
    moduleId: 'algorithms',
    title: 'Counting Sort',
    level: 'basic',
    summary: 'Counts occurrences of small integer keys in a frequency array, then writes them back in order.',
    concept: 'Non-comparison sort achieving O(n + k) time when values fall in a small integer range [0..k].',
    timeComplexity: 'O(n + k)',
    spaceComplexity: 'O(k)',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Values (0–9)',
      hint: 'Small non-negative integers work best to inspect the count[] frequency buffer.'
    },
    defaultInput: { values: [4, 2, 2, 8, 3, 3, 1] },
    code: {
      go: `func CountingSort(arr []int) []int {
    maxVal := maxOf(arr)
    count := make([]int, maxVal+1)
    for _, v := range arr {
        count[v]++
    }
    idx := 0
    for val, freq := range count {
        for freq > 0 {
            arr[idx] = val
            idx++; freq--
        }
    }
    return arr
}`,
      java: `public static int[] countingSort(int[] arr) {
    int maxVal = Arrays.stream(arr).max().orElse(0);
    int[] count = new int[maxVal + 1];
    for (int v : arr) {
        count[v]++;
    }
    int idx = 0;
    for (int val = 0; val < count.length; val++) {
        while (count[val] > 0) {
            arr[idx] = val;
            idx++; count[val]--;
        }
    }
    return arr;
}`,
      csharp: `public static int[] CountingSort(int[] arr) {
    int maxVal = arr.Max();
    int[] count = new int[maxVal + 1];
    foreach (int v in arr) {
        count[v]++;
    }
    int idx = 0;
    for (int val = 0; val < count.Length; val++) {
        while (count[val] > 0) {
            arr[idx] = val;
            idx++; count[val]--;
        }
    }
    return arr;
}`
    },
    lineNotes: {
      go: {
        3: 'Allocates frequency buckets count[0..maxVal].',
        5: 'Increments count[v] for each element in arr.',
        10: 'Writes val back into arr[idx] freq times.'
      },
      java: {
        3: 'Allocates frequency buckets count[0..maxVal].',
        5: 'Increments count[v] for each element in arr.',
        10: 'Writes val back into arr[idx] freq times.'
      },
      csharp: {
        3: 'Allocates frequency buckets count[0..maxVal].',
        5: 'Increments count[v] for each element in arr.',
        10: 'Writes val back into arr[idx] freq times.'
      }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter((n) => Number.isFinite(n) && n >= 0) : [4, 2, 2, 8, 3, 3, 1];
      const arr = (raw.length >= 3 ? raw : [4, 2, 2, 8, 3, 3, 1]).map((v) => Math.min(12, Math.max(0, Math.round(v)))).slice(0, 10);
      const maxVal = Math.max(0, ...arr);
      const count = new Array(maxVal + 1).fill(0);
      const sorted: number[] = [];
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, vars: Record<string, string | number>, extras = {}) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: vars,
          arrayState: { values: [...arr], aux: [...count], sorted: [...sorted], ...extras }
        });
      };

      push('Init Count Buckets', `Allocated count[0..${maxVal}] filled with 0.`, 3, { maxVal });
      arr.forEach((v, i) => {
        count[v]++;
        push('Count Frequency', `Read arr[${i}] = ${v} → increment count[${v}] to ${count[v]}.`, 5, { i, v, [`count[${v}]`]: count[v] }, { active: [i], pointers: { i } });
      });

      let idx = 0;
      for (let val = 0; val < count.length; val++) {
        while (count[val] > 0) {
          arr[idx] = val;
          count[val]--;
          sorted.push(idx);
          push('Write Sorted Value', `Write value ${val} into arr[${idx}] (remaining count[${val}] = ${count[val]}).`, 10, { val, idx }, { pointers: { idx } });
          idx++;
        }
      }

      push('Sorted', 'Counting Sort complete!', 14, { n: arr.length });
      return steps;
    }
  },

  // 2. Linear Search (Algorithms / Basic)
  {
    id: 'linear-search',
    moduleId: 'algorithms',
    title: 'Linear Search',
    level: 'basic',
    summary: 'Scans elements sequentially from index 0 until target is found or the array ends.',
    concept: 'Works on unsorted arrays in O(n) worst-case time and O(1) extra space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    visualizerKind: 'search',
    inputConfig: {
      type: 'array-target',
      label: 'Array & Target',
      hint: 'Works on any order — checks index 0, 1, 2... sequentially.'
    },
    defaultInput: { values: [18, 7, 34, 12, 42, 9], target: 42 },
    code: {
      go: `func LinearSearch(arr []int, target int) int {
    for i := 0; i < len(arr); i++ {
        if arr[i] == target {
            return i
        }
    }
    return -1
}`,
      java: `public static int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`,
      csharp: `public static int LinearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.Length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`
    },
    lineNotes: {
      go: { 2: 'Advances index i across every element from left to right.', 3: 'Compares arr[i] against target.', 4: 'Returns matching index immediately.' },
      java: { 2: 'Advances index i across every element from left to right.', 3: 'Compares arr[i] against target.', 4: 'Returns matching index immediately.' },
      csharp: { 2: 'Advances index i across every element from left to right.', 3: 'Compares arr[i] against target.', 4: 'Returns matching index immediately.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [18, 7, 34, 12, 42, 9];
      const arr = raw.length >= 3 ? raw.slice(0, 10) : [18, 7, 34, 12, 42, 9];
      const target = Number.isFinite(Number(input.target)) ? Number(input.target) : 42;
      const steps: TraceStep[] = [];
      let sid = 0;
      const eliminated: number[] = [];

      for (let i = 0; i < arr.length; i++) {
        steps.push({
          id: sid++,
          title: 'Inspect Element',
          explanation: `Check arr[${i}] (${arr[i]}) == ${target} → ${arr[i] === target}.`,
          line: { go: 3, java: 3, csharp: 3 },
          variables: { i, 'arr[i]': arr[i], target },
          arrayState: { values: [...arr], comparing: [i], eliminated: [...eliminated], pointers: { i } }
        });
        if (arr[i] === target) {
          steps.push({
            id: sid++,
            title: 'Target Found',
            explanation: `Found ${target} at index ${i}! Return ${i}.`,
            line: { go: 4, java: 4, csharp: 4 },
            variables: { i, result: i },
            arrayState: { values: [...arr], foundIndex: i, eliminated: [...eliminated], pointers: { i } }
          });
          return steps;
        }
        eliminated.push(i);
      }

      steps.push({
        id: sid++,
        title: 'Not Found',
        explanation: `Reached end of array without finding ${target}. Return -1.`,
        line: { go: 7, java: 7, csharp: 7 },
        variables: { target, result: -1 },
        arrayState: { values: [...arr], eliminated: [...eliminated] }
      });
      return steps;
    }
  },

  // 3. Sliding Window (Algorithms / Basic)
  {
    id: 'sliding-window',
    moduleId: 'algorithms',
    title: 'Sliding Window (Max Subarray Sum)',
    level: 'basic',
    summary: 'Slides a fixed-width window of size k across the array in O(n) by adding incoming and subtracting outgoing elements.',
    concept: 'Reuses the previous window sum instead of recomputing k additions per index.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    visualizerKind: 'search',
    inputConfig: {
      type: 'array-target',
      label: 'Array & Window Size (k)',
      hint: 'Target field sets window width k (clamped 2..5).'
    },
    defaultInput: { values: [5, 2, 9, 1, 7, 6, 3], target: 3 },
    code: {
      go: `func MaxWindowSum(arr []int, k int) int {
    winSum, best := 0, 0
    for i := 0; i < len(arr); i++ {
        winSum += arr[i]
        if i >= k {
            winSum -= arr[i-k]
        }
        if i >= k-1 && winSum > best {
            best = winSum
        }
    }
    return best
}`,
      java: `public static int maxWindowSum(int[] arr, int k) {
    int winSum = 0, best = 0;
    for (int i = 0; i < arr.length; i++) {
        winSum += arr[i];
        if (i >= k) {
            winSum -= arr[i - k];
        }
        if (i >= k - 1 && winSum > best) {
            best = winSum;
        }
    }
    return best;
}`,
      csharp: `public static int MaxWindowSum(int[] arr, int k) {
    int winSum = 0, best = 0;
    for (int i = 0; i < arr.Length; i++) {
        winSum += arr[i];
        if (i >= k) {
            winSum -= arr[i - k];
        }
        if (i >= k - 1 && winSum > best) {
            best = winSum;
        }
    }
    return best;
}`
    },
    lineNotes: {
      go: { 4: 'Adds the new right-edge element arr[i] into winSum.', 6: 'Drops the element arr[i-k] that just slid out of the window.', 9: 'Records a new maximum window sum.' },
      java: { 4: 'Adds the new right-edge element arr[i] into winSum.', 6: 'Drops the element arr[i-k] that just slid out of the window.', 9: 'Records a new maximum window sum.' },
      csharp: { 4: 'Adds the new right-edge element arr[i] into winSum.', 6: 'Drops the element arr[i-k] that just slid out of the window.', 9: 'Records a new maximum window sum.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [5, 2, 9, 1, 7, 6, 3];
      const arr = raw.length >= 4 ? raw.slice(0, 10) : [5, 2, 9, 1, 7, 6, 3];
      const k = Math.min(arr.length - 1, Math.max(2, Math.round(Number(input.target) || 3)));
      const steps: TraceStep[] = [];
      let sid = 0;
      let winSum = 0;
      let best = -Infinity;

      for (let i = 0; i < arr.length; i++) {
        winSum += arr[i];
        const left = Math.max(0, i - k + 1);
        steps.push({
          id: sid++,
          title: 'Expand Right',
          explanation: `Add arr[${i}] (${arr[i]}) → winSum = ${winSum}.`,
          line: { go: 4, java: 4, csharp: 4 },
          variables: { i, k, winSum, best: best === -Infinity ? '—' : best },
          arrayState: { values: [...arr], active: Array.from({ length: i - left + 1 }, (_, d) => left + d), pointers: { L: left, R: i } }
        });

        if (i >= k) {
          winSum -= arr[i - k];
          steps.push({
            id: sid++,
            title: 'Slide Left Out',
            explanation: `Subtract outgoing arr[${i - k}] (${arr[i - k]}) → winSum = ${winSum}.`,
            line: { go: 6, java: 6, csharp: 6 },
            variables: { i, k, winSum, best: best === -Infinity ? '—' : best },
            arrayState: { values: [...arr], comparing: [i - k], active: Array.from({ length: k }, (_, d) => left + d), pointers: { L: left, R: i } }
          });
        }

        if (i >= k - 1 && winSum > best) {
          best = winSum;
          steps.push({
            id: sid++,
            title: 'New Best Sum',
            explanation: `Window [${left}..${i}] beats previous best → best = ${best}.`,
            line: { go: 9, java: 9, csharp: 9 },
            variables: { i, winSum, best },
            arrayState: { values: [...arr], sorted: Array.from({ length: k }, (_, d) => left + d), pointers: { L: left, R: i } }
          });
        }
      }

      steps.push({
        id: sid++,
        title: 'Complete',
        explanation: `Maximum window sum of width ${k} is ${best}.`,
        line: { go: 12, java: 12, csharp: 12 },
        variables: { k, best },
        arrayState: { values: [...arr] }
      });
      return steps;
    }
  },

  // 4. Dutch National Flag 3-way partition (Algorithms / Intermediate)
  {
    id: 'dutch-national-flag',
    moduleId: 'algorithms',
    title: 'Dutch National Flag (3-Way Partition)',
    level: 'intermediate',
    summary: 'Sorts an array of 0s, 1s, and 2s in a single O(n) pass using low, mid, and high pointers.',
    concept: 'Maintains invariants: [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..n-1]=2.',
    timeComplexity: 'O(n) single pass',
    spaceComplexity: 'O(1)',
    visualizerKind: 'search',
    inputConfig: {
      type: 'array',
      label: 'Values (0, 1, 2)',
      hint: 'Inputs are mapped to 0, 1, 2 (val % 3) so you can watch 3-way partitioning.'
    },
    defaultInput: { values: [2, 0, 2, 1, 1, 0, 2, 1] },
    code: {
      go: `func SortColors(arr []int) {
    low, mid, high := 0, 0, len(arr)-1
    for mid <= high {
        if arr[mid] == 0 {
            arr[low], arr[mid] = arr[mid], arr[low]
            low++; mid++
        } else if arr[mid] == 1 {
            mid++
        } else {
            arr[mid], arr[high] = arr[high], arr[mid]
            high--
        }
    }
}`,
      java: `public static void sortColors(int[] arr) {
    int low = 0, mid = 0, high = arr.length - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            int t = arr[low]; arr[low] = arr[mid]; arr[mid] = t;
            low++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            int t = arr[mid]; arr[mid] = arr[high]; arr[high] = t;
            high--;
        }
    }
}`,
      csharp: `public static void SortColors(int[] arr) {
    int low = 0, mid = 0, high = arr.Length - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            (arr[low], arr[mid]) = (arr[mid], arr[low]);
            low++; mid++;
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            (arr[mid], arr[high]) = (arr[high], arr[mid]);
            high--;
        }
    }
}`
    },
    lineNotes: {
      go: { 5: '0 belongs on the left: swap low & mid, advance both.', 8: '1 belongs in the middle: just advance mid.', 10: '2 belongs on the right: swap mid & high, shrink high.' },
      java: { 5: '0 belongs on the left: swap low & mid, advance both.', 8: '1 belongs in the middle: just advance mid.', 10: '2 belongs on the right: swap mid & high, shrink high.' },
      csharp: { 5: '0 belongs on the left: swap low & mid, advance both.', 8: '1 belongs in the middle: just advance mid.', 10: '2 belongs on the right: swap mid & high, shrink high.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [2, 0, 2, 1, 1, 0, 2, 1];
      const arr = (raw.length >= 4 ? raw : [2, 0, 2, 1, 1, 0, 2, 1]).slice(0, 10).map((n) => Math.abs(Math.round(n)) % 3);
      let low = 0, mid = 0, high = arr.length - 1;
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, extras = {}) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: { low, mid, high },
          arrayState: { values: [...arr], pointers: { low, mid, high }, ...extras }
        });
      };

      push('Init 3 Pointers', `low=0, mid=0, high=${high}.`, 2);
      while (mid <= high) {
        if (arr[mid] === 0) {
          const t = arr[low]; arr[low] = arr[mid]; arr[mid] = t;
          push('Swap 0 to Low', `arr[${mid}] == 0 → swap low(${low}) & mid(${mid}), advance both.`, 5, { swapping: [low, mid] });
          low++; mid++;
        } else if (arr[mid] === 1) {
          push('Keep 1 in Mid', `arr[${mid}] == 1 → already in middle zone, advance mid.`, 8, { active: [mid] });
          mid++;
        } else {
          const t = arr[mid]; arr[mid] = arr[high]; arr[high] = t;
          push('Swap 2 to High', `arr[${mid}] == 2 → swap mid(${mid}) & high(${high}), decrement high.`, 10, { swapping: [mid, high] });
          high--;
        }
      }

      push('Partitioned', '3-way partition complete! All 0s, 1s, and 2s grouped.', 13, { sorted: arr.map((_, i) => i) });
      return steps;
    }
  },

  // 5. Heap Sort (Algorithms / Advanced)
  {
    id: 'heap-sort',
    moduleId: 'algorithms',
    title: 'Heap Sort',
    level: 'advanced',
    summary: 'Builds an in-place Max-Heap then repeatedly extracts the maximum root to the sorted tail.',
    concept: 'Combines O(n) bottom-up heapification with O(n log n) sift-down extractions using O(1) extra memory.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) in-place',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values',
      hint: 'Watch max-heapify build a heap and extract largest bars to the right.'
    },
    defaultInput: { values: [19, 42, 11, 36, 25, 8, 30] },
    code: {
      go: `func HeapSort(arr []int) {
    n := len(arr)
    for i := n/2 - 1; i >= 0; i-- {
        siftDown(arr, n, i)
    }
    for end := n - 1; end > 0; end-- {
        arr[0], arr[end] = arr[end], arr[0]
        siftDown(arr, end, 0)
    }
}
func siftDown(arr []int, size, i int) {
    for 2*i+1 < size {
        best := 2*i + 1
        if best+1 < size && arr[best+1] > arr[best] { best++ }
        if arr[i] >= arr[best] { break }
        arr[i], arr[best] = arr[best], arr[i]
        i = best
    }
}`,
      java: `public static void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) {
        siftDown(arr, n, i);
    }
    for (int end = n - 1; end > 0; end--) {
        int t = arr[0]; arr[0] = arr[end]; arr[end] = t;
        siftDown(arr, end, 0);
    }
}
static void siftDown(int[] arr, int size, int i) {
    while (2 * i + 1 < size) {
        int best = 2 * i + 1;
        if (best + 1 < size && arr[best + 1] > arr[best]) best++;
        if (arr[i] >= arr[best]) break;
        int t = arr[i]; arr[i] = arr[best]; arr[best] = t;
        i = best;
    }
}`,
      csharp: `public static void HeapSort(int[] arr) {
    int n = arr.Length;
    for (int i = n / 2 - 1; i >= 0; i--) {
        siftDown(arr, n, i);
    }
    for (int end = n - 1; end > 0; end--) {
        (arr[0], arr[end]) = (arr[end], arr[0]);
        siftDown(arr, end, 0);
    }
}
static void siftDown(int[] arr, int size, int i) {
    while (2 * i + 1 < size) {
        int best = 2 * i + 1;
        if (best + 1 < size && arr[best + 1] > arr[best]) best++;
        if (arr[i] >= arr[best]) break;
        (arr[i], arr[best]) = (arr[best], arr[i]);
        i = best;
    }
}`
    },
    lineNotes: {
      go: { 4: 'Builds initial Max-Heap bottom-up.', 7: 'Swaps root max arr[0] to final sorted slot arr[end].', 16: 'Sifts smaller parent down past its larger child.' },
      java: { 4: 'Builds initial Max-Heap bottom-up.', 7: 'Swaps root max arr[0] to final sorted slot arr[end].', 16: 'Sifts smaller parent down past its larger child.' },
      csharp: { 4: 'Builds initial Max-Heap bottom-up.', 7: 'Swaps root max arr[0] to final sorted slot arr[end].', 16: 'Sifts smaller parent down past its larger child.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [19, 42, 11, 36, 25, 8, 30];
      const arr = [...(raw.length >= 3 ? raw.slice(0, 10) : [19, 42, 11, 36, 25, 8, 30])];
      const n = arr.length;
      const sorted = new Set<number>();
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, vars: Record<string, string | number>, extras = {}) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: vars,
          arrayState: { values: [...arr], sorted: Array.from(sorted), ...extras }
        });
      };

      const sift = (size: number, i: number) => {
        while (2 * i + 1 < size) {
          let best = 2 * i + 1;
          if (best + 1 < size && arr[best + 1] > arr[best]) best++;
          if (arr[i] >= arr[best]) break;
          const t = arr[i]; arr[i] = arr[best]; arr[best] = t;
          push('Sift Down', `Swapped parent arr[${i}] with larger child arr[${best}].`, 16, { i, best, size }, { swapping: [i, best], pointers: { i, child: best } });
          i = best;
        }
      };

      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        push('Heapify Subtree', `Sift down subtree rooted at index ${i} (${arr[i]}).`, 4, { i }, { active: [i], pointers: { i } });
        sift(n, i);
      }

      for (let end = n - 1; end > 0; end--) {
        const t = arr[0]; arr[0] = arr[end]; arr[end] = t;
        sorted.add(end);
        push('Extract Max to Tail', `Swapped max root (${arr[end]}) into sorted slot ${end}.`, 7, { end, max: arr[end] }, { swapping: [0, end], pointers: { root: 0, end } });
        sift(end, 0);
      }

      sorted.add(0);
      push('Sorted', 'Heap Sort complete!', 1, { n });
      return steps;
    }
  },

  // 6. Valid Parentheses (DSA / Basic)
  {
    id: 'valid-parentheses',
    moduleId: 'dsa',
    title: 'Valid Parentheses (Stack)',
    level: 'basic',
    summary: 'Matches opening and closing brackets in O(n) by pushing openers and popping on closers.',
    concept: 'Every closing bracket must match the most recently opened unmatched bracket on top of the Stack.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    visualizerKind: 'stack',
    inputConfig: {
      type: 'parens-input',
      label: 'Bracket Sequence',
      hint: 'Test balanced vs unbalanced brackets like ({[]}) or ([)].'
    },
    defaultInput: { expr: '({[]})' },
    code: {
      go: `func IsValid(s string) bool {
    stack := []rune{}
    pair := map[rune]rune{')': '(', ']': '[', '}': '{'}
    for _, ch := range s {
        if ch == '(' || ch == '[' || ch == '{' {
            stack = append(stack, ch)
        } else {
            if len(stack) == 0 || stack[len(stack)-1] != pair[ch] {
                return false
            }
            stack = stack[:len(stack)-1]
        }
    }
    return len(stack) == 0
}`,
      java: `public static boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    Map<Character, Character> pair = Map.of(')', '(', ']', '[', '}', '{');
    for (char ch : s.toCharArray()) {
        if (ch == '(' || ch == '[' || ch == '{') {
            stack.push(ch);
        } else {
            if (stack.isEmpty() || stack.peek() != pair.get(ch)) {
                return false;
            }
            stack.pop();
        }
    }
    return stack.isEmpty();
}`,
      csharp: `public static bool IsValid(string s) {
    var stack = new Stack<char>();
    var pair = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
    foreach (char ch in s) {
        if (ch == '(' || ch == '[' || ch == '{') {
            stack.Push(ch);
        } else {
            if (stack.Count == 0 || stack.Peek() != pair[ch]) {
                return false;
            }
            stack.Pop();
        }
    }
    return stack.Count == 0;
}`
    },
    lineNotes: {
      go: { 6: 'Pushes opening bracket ASCII/char onto the Stack.', 8: 'Mismatch or empty stack means invalid nesting.', 11: 'Matches top opener and pops it from the Stack.' },
      java: { 6: 'Pushes opening bracket onto the Stack.', 8: 'Mismatch or empty stack means invalid nesting.', 11: 'Matches top opener and pops it from the Stack.' },
      csharp: { 6: 'Pushes opening bracket onto the Stack.', 8: 'Mismatch or empty stack means invalid nesting.', 11: 'Matches top opener and pops it from the Stack.' }
    },
    buildTrace: (input) => {
      const raw = typeof input.expr === 'string' ? input.expr.trim() : '({[]})';
      const s = (raw.length > 0 ? raw : '({[]})').slice(0, 12);
      const pair: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
      const stackCodes: number[] = [];
      const stackChars: string[] = [];
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, vars: Record<string, string | number>, extras = {}) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: vars,
          stackQueueState: { mode: 'stack', items: [...stackCodes], ...extras }
        });
      };

      push('Init Stack', `Validate "${s}" (chars stored as ASCII codes on stack).`, 2, { expr: s });

      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '(' || ch === '[' || ch === '{') {
          stackChars.push(ch);
          stackCodes.push(ch.charCodeAt(0));
          push(`Push '${ch}'`, `Opening '${ch}' (code ${ch.charCodeAt(0)}) pushed onto stack.`, 6, { i, ch, stack: stackChars.join('') }, { highlightIndex: stackCodes.length - 1, action: 'push', actionValue: ch.charCodeAt(0) });
        } else {
          const expected = pair[ch];
          const top = stackChars[stackChars.length - 1];
          if (!expected || stackChars.length === 0 || top !== expected) {
            push('Mismatch Error', `Saw '${ch}' but stack top is '${top ?? 'empty'}' — return false.`, 9, { i, ch, result: 'false' }, { action: 'error' });
            return steps;
          }
          stackChars.pop();
          const popped = stackCodes.pop()!;
          push(`Match & Pop '${top}'`, `'${ch}' matches top '${top}' — pop from stack.`, 11, { i, ch, matched: top, stack: stackChars.join('') || 'empty' }, { action: 'pop', actionValue: popped });
        }
      }

      const valid = stackChars.length === 0;
      push(valid ? 'Balanced (True)' : 'Unclosed (False)', valid ? 'Stack is empty — all brackets matched!' : 'Leftover openers on stack — return false.', 14, { valid: String(valid) });
      return steps;
    }
  },

  // 7. Reverse Linked List (DSA / Intermediate)
  {
    id: 'reverse-linked-list',
    moduleId: 'dsa',
    title: 'Reverse Linked List',
    level: 'intermediate',
    summary: 'Reverses a singly linked list in place in O(n) time by flipping each node.next pointer to prev.',
    concept: 'Tracks three pointers (prev, curr, next) so flipping curr.next = prev never loses the rest of the list.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    visualizerKind: 'linked-list',
    inputConfig: {
      type: 'array',
      label: 'Node Values',
      hint: 'Enter node values to trace in-place prev / curr / next reversal.'
    },
    defaultInput: { values: [10, 20, 30, 40, 50] },
    code: {
      go: `func ReverseList(head *Node) *Node {
    var prev *Node = nil
    curr := head
    for curr != nil {
        next := curr.Next
        curr.Next = prev
        prev = curr
        curr = next
    }
    return prev
}`,
      java: `public static Node reverseList(Node head) {
    Node prev = null;
    Node curr = head;
    while (curr != null) {
        Node next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
      csharp: `public static Node? ReverseList(Node? head) {
    Node? prev = null;
    Node? curr = head;
    while (curr != null) {
        Node? next = curr.Next;
        curr.Next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`
    },
    lineNotes: {
      go: { 5: 'Saves curr.Next before breaking the forward link.', 6: 'Flips curr.Next backward to point at prev.', 7: 'Advances prev and curr one step forward.' },
      java: { 5: 'Saves curr.next before breaking the forward link.', 6: 'Flips curr.next backward to point at prev.', 7: 'Advances prev and curr one step forward.' },
      csharp: { 5: 'Saves curr.Next before breaking the forward link.', 6: 'Flips curr.Next backward to point at prev.', 7: 'Advances prev and curr one step forward.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [10, 20, 30, 40, 50];
      const vals = (raw.length >= 2 ? raw : [10, 20, 30, 40, 50]).slice(0, 7);
      const nodes: LinkedListNodeState[] = vals.map((v, i) => ({
        id: `r${i}`,
        value: v,
        nextId: i + 1 < vals.length ? `r${i + 1}` : null
      }));
      const steps: TraceStep[] = [];
      let sid = 0;

      const orderedFrom = (startIds: (string | null)[]) => {
        const res: LinkedListNodeState[] = [];
        const seen = new Set<string>();
        for (const s of startIds) {
          let cur = s;
          while (cur && !seen.has(cur)) {
            seen.add(cur);
            const found = nodes.find((n) => n.id === cur)!;
            res.push({ ...found });
            cur = found.nextId;
          }
        }
        return res;
      };

      let prevIdx: number | null = null;
      let currIdx: number | null = 0;

      const push = (title: string, explanation: string, line: number, hl: string[] = []) => {
        const prevId = prevIdx !== null ? nodes[prevIdx].id : null;
        const currId = currIdx !== null ? nodes[currIdx].id : null;
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: {
            prev: prevIdx !== null ? nodes[prevIdx].value : 'null',
            curr: currIdx !== null ? nodes[currIdx].value : 'null'
          },
          linkedListState: {
            nodes: orderedFrom([prevId, currId]),
            headId: prevId ?? currId,
            pointers: { prev: prevId, curr: currId },
            highlightedIds: hl
          }
        });
      };

      push('Init Pointers', 'Start with prev = null and curr = head.', 3, ['r0']);

      while (currIdx !== null) {
        const nextIdx: number | null = currIdx + 1 < nodes.length ? currIdx + 1 : null;
        nodes[currIdx].nextId = prevIdx !== null ? nodes[prevIdx].id : null;
        push('Flip curr.next → prev', `Reversed ${nodes[currIdx].value}.next to ${prevIdx !== null ? nodes[prevIdx].value : 'null'}.`, 6, [nodes[currIdx].id]);
        prevIdx = currIdx;
        currIdx = nextIdx;
        push('Advance prev & curr', `Moved prev → ${nodes[prevIdx].value}, curr → ${currIdx !== null ? nodes[currIdx].value : 'null'}.`, 7, [nodes[prevIdx].id]);
      }

      push('Reversed', `New head is prev (${nodes[prevIdx!].value}).`, 10, [nodes[prevIdx!].id]);
      return steps;
    }
  },

  // 8. Binary Tree Traversals (DSA / Intermediate)
  {
    id: 'binary-tree-traversals',
    moduleId: 'dsa',
    title: 'Binary Tree Traversals',
    level: 'intermediate',
    summary: 'Visits every node in Inorder (L-N-R), Preorder (N-L-R), Postorder (L-R-N), or Level-Order (BFS).',
    concept: 'Tree traversal order determines whether nodes are processed top-down, bottom-up, sorted (BST inorder), or level-by-level.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) stack · O(w) queue',
    visualizerKind: 'tree',
    inputConfig: {
      type: 'tree-traversal',
      label: 'Traversal Order',
      hint: 'Switch between Inorder, Preorder, Postorder, and Level-Order.'
    },
    defaultInput: { order: 'inorder' },
    code: {
      go: `func Inorder(n *Node, out *[]int) {
    if n == nil { return }
    Inorder(n.Left, out)
    *out = append(*out, n.Val)
    Inorder(n.Right, out)
}
func LevelOrder(root *Node) []int {
    q, out := []*Node{root}, []int{}
    for len(q) > 0 {
        cur := q[0]; q = q[1:]
        out = append(out, cur.Val)
        if cur.Left != nil { q = append(q, cur.Left) }
        if cur.Right != nil { q = append(q, cur.Right) }
    }
    return out
}`,
      java: `void inorder(Node n, List<Integer> out) {
    if (n == null) return;
    inorder(n.left, out);
    out.add(n.val);
    inorder(n.right, out);
}
List<Integer> levelOrder(Node root) {
    Queue<Node> q = new ArrayDeque<>(); q.add(root); List<Integer> out = new ArrayList<>();
    while (!q.isEmpty()) {
        Node cur = q.poll();
        out.add(cur.val);
        if (cur.left != null) q.add(cur.left);
        if (cur.right != null) q.add(cur.right);
    }
    return out;
}`,
      csharp: `void Inorder(Node? n, List<int> outList) {
    if (n == null) return;
    Inorder(n.Left, outList);
    outList.Add(n.Val);
    Inorder(n.Right, outList);
}
List<int> LevelOrder(Node root) {
    var q = new Queue<Node>(); q.Enqueue(root); var outList = new List<int>();
    while (q.Count > 0) {
        var cur = q.Dequeue();
        outList.Add(cur.Val);
        if (cur.Left != null) q.Enqueue(cur.Left);
        if (cur.Right != null) q.Enqueue(cur.Right);
    }
    return outList;
}`
    },
    lineNotes: {
      go: { 3: 'Recursively visits left subtree.', 4: 'Records current node value.', 5: 'Recursively visits right subtree.', 11: 'Processes nodes level by level using a FIFO queue.' },
      java: { 3: 'Recursively visits left subtree.', 4: 'Records current node value.', 5: 'Recursively visits right subtree.', 11: 'Processes nodes level by level using a FIFO queue.' },
      csharp: { 3: 'Recursively visits left subtree.', 4: 'Records current node value.', 5: 'Recursively visits right subtree.', 11: 'Processes nodes level by level using a FIFO queue.' }
    },
    buildTrace: (input) => {
      const nodes: TreeNodeState[] = [
        { id: '1', value: 40, leftId: '2', rightId: '3' },
        { id: '2', value: 20, leftId: '4', rightId: '5' },
        { id: '3', value: 60, leftId: '6', rightId: '7' },
        { id: '4', value: 10, leftId: null, rightId: null },
        { id: '5', value: 30, leftId: null, rightId: null },
        { id: '6', value: 50, leftId: null, rightId: null },
        { id: '7', value: 70, leftId: null, rightId: null }
      ];
      const byId = new Map(nodes.map((n) => [n.id, n]));
      const mode = typeof input.order === 'string' ? input.order : 'inorder';
      const visited: string[] = [];
      const output: number[] = [];
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, activeId: string | null) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: { mode, output: output.join(', ') || '[]' },
          treeState: { mode: 'bst', nodes, rootId: '1', activeId, visitedIds: [...visited] }
        });
      };

      const visitNode = (id: string, line: number) => {
        const node = byId.get(id)!;
        visited.push(id);
        output.push(node.value);
        push(`Visit ${node.value}`, `Output += ${node.value} → [${output.join(', ')}].`, line, id);
      };

      if (mode === 'level') {
        const q = ['1'];
        while (q.length > 0) {
          const cur = q.shift()!;
          const node = byId.get(cur)!;
          visitNode(cur, 11);
          if (node.leftId) q.push(node.leftId);
          if (node.rightId) q.push(node.rightId);
        }
      } else {
        const dfs = (id: string | null) => {
          if (!id) return;
          const n = byId.get(id)!;
          if (mode === 'preorder') visitNode(id, 4);
          if (n.leftId) {
            push(`Go Left (${n.value})`, `Descend into left child of ${n.value}.`, 3, id);
            dfs(n.leftId);
          }
          if (mode === 'inorder') visitNode(id, 4);
          if (n.rightId) {
            push(`Go Right (${n.value})`, `Descend into right child of ${n.value}.`, 5, id);
            dfs(n.rightId);
          }
          if (mode === 'postorder') visitNode(id, 4);
        };
        dfs('1');
      }

      push('Traversal Complete', `${mode.toUpperCase()} order: [${output.join(', ')}].`, mode === 'level' ? 15 : 1, null);
      return steps;
    }
  },

  // 9. Topological Sort (Graphs / Intermediate)
  {
    id: 'topological-sort',
    moduleId: 'graphs',
    title: "Topological Sort (Kahn's BFS)",
    level: 'intermediate',
    summary: 'Orders Directed Acyclic Graph (DAG) vertices so every dependency u → v appears before v.',
    concept: "Kahn's algorithm tracks in-degrees, queues nodes with in-degree 0, and decrements neighbors as nodes are emitted.",
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    visualizerKind: 'graph',
    inputConfig: {
      type: 'static-preset',
      label: 'DAG Dependency Graph',
      hint: 'Follow how zero in-degree nodes enter the queue and unlock downstream vertices.'
    },
    defaultInput: {},
    code: {
      go: `func TopoSort(n int, adj [][]int, indeg []int) []int {
    q, order := []int{}, []int{}
    for u := 0; u < n; u++ {
        if indeg[u] == 0 { q = append(q, u) }
    }
    for len(q) > 0 {
        u := q[0]; q = q[1:]
        order = append(order, u)
        for _, v := range adj[u] {
            indeg[v]--
            if indeg[v] == 0 { q = append(q, v) }
        }
    }
    return order
}`,
      java: `public static List<Integer> topoSort(int n, List<List<Integer>> adj, int[] indeg) {
    Queue<Integer> q = new ArrayDeque<>(); List<Integer> order = new ArrayList<>();
    for (int u = 0; u < n; u++) {
        if (indeg[u] == 0) q.add(u);
    }
    while (!q.isEmpty()) {
        int u = q.poll();
        order.add(u);
        for (int v : adj.get(u)) {
            if (--indeg[v] == 0) q.add(v);
        }
    }
    return order;
}`,
      csharp: `public static List<int> TopoSort(int n, List<int>[] adj, int[] indeg) {
    var q = new Queue<int>(); var order = new List<int>();
    for (int u = 0; u < n; u++) {
        if (indeg[u] == 0) q.Enqueue(u);
    }
    while (q.Count > 0) {
        int u = q.Dequeue();
        order.Add(u);
        foreach (int v in adj[u]) {
            if (--indeg[v] == 0) q.Enqueue(v);
        }
    }
    return order;
}`
    },
    lineNotes: {
      go: { 4: 'Seeds queue with all vertices having in-degree 0.', 8: 'Emits u into topological order.', 10: 'Decrements in-degree of neighbor v; queues when 0.' },
      java: { 4: 'Seeds queue with all vertices having in-degree 0.', 8: 'Emits u into topological order.', 10: 'Decrements in-degree of neighbor v; queues when 0.' },
      csharp: { 4: 'Seeds queue with all vertices having in-degree 0.', 8: 'Emits u into topological order.', 10: 'Decrements in-degree of neighbor v; queues when 0.' }
    },
    buildTrace: () => {
      const nodes = [
        { id: 'A', label: 'A', x: 95, y: 80 },
        { id: 'B', label: 'B', x: 95, y: 220 },
        { id: 'C', label: 'C', x: 255, y: 150 },
        { id: 'D', label: 'D', x: 400, y: 80 },
        { id: 'E', label: 'E', x: 400, y: 220 },
        { id: 'F', label: 'F', x: 520, y: 150 }
      ];
      const edges = [
        { from: 'A', to: 'C', directed: true },
        { from: 'B', to: 'C', directed: true },
        { from: 'C', to: 'D', directed: true },
        { from: 'C', to: 'E', directed: true },
        { from: 'D', to: 'F', directed: true },
        { from: 'E', to: 'F', directed: true }
      ];
      const adj: Record<string, string[]> = { A: ['C'], B: ['C'], C: ['D', 'E'], D: ['F'], E: ['F'], F: [] };
      const indeg: Record<string, number> = { A: 0, B: 0, C: 2, D: 1, E: 1, F: 2 };
      const q: string[] = ['A', 'B'];
      const order: string[] = [];
      const steps: TraceStep[] = [];
      let sid = 0;

      const push = (title: string, explanation: string, line: number, extras = {}) => {
        steps.push({
          id: sid++,
          title,
          explanation,
          line: { go: line, java: line, csharp: line },
          variables: { order: order.join(' → ') || '[]' },
          graphState: {
            nodes,
            edges,
            visited: [...order],
            frontier: [...q],
            order: [...order],
            distances: { ...indeg },
            frontierLabel: 'In-Degree 0 Queue',
            ...extras
          }
        });
      };

      push('Seed Zero In-Degree', 'Nodes A and B have in-degree 0 — enqueue both.', 4);
      while (q.length > 0) {
        const u = q.shift()!;
        order.push(u);
        push(`Emit ${u}`, `Dequeue ${u} and append to topological order.`, 8, { current: u });
        for (const v of adj[u]) {
          indeg[v]--;
          if (indeg[v] === 0) q.push(v);
          push(`Relax ${u} → ${v}`, `Decrement indeg[${v}] to ${indeg[v]}${indeg[v] === 0 ? ` → enqueue ${v}!` : '.'}`, 10, { current: u, activeEdge: [u, v] });
        }
      }
      push('Topological Order Complete', `Valid ordering: ${order.join(' → ')}.`, 14);
      return steps;
    }
  },

  // 10. Climbing Stairs DP (DP / Basic)
  {
    id: 'climbing-stairs-dp',
    moduleId: 'dp',
    title: 'Climbing Stairs (Fibonacci DP)',
    level: 'basic',
    summary: 'Counts ways to reach step n taking 1 or 2 steps at a time via dp[i] = dp[i-1] + dp[i-2].',
    concept: 'Transforms exponential O(2ⁿ) recursion into an O(n) linear DP table.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) table',
    visualizerKind: 'dp-table',
    inputConfig: {
      type: 'single-number',
      label: 'Staircase Steps (n)',
      hint: 'Set n (3–10) to watch dp[i] sum the previous two states.'
    },
    defaultInput: { n: 7 },
    code: {
      go: `func ClimbStairs(n int) int {
    dp := make([]int, n+1)
    dp[0], dp[1] = 1, 1
    for i := 2; i <= n; i++ {
        dp[i] = dp[i-1] + dp[i-2]
    }
    return dp[n]
}`,
      java: `public static int climbStairs(int n) {
    int[] dp = new int[n + 1];
    dp[0] = 1; dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}`,
      csharp: `public static int ClimbStairs(int n) {
    int[] dp = new int[n + 1];
    dp[0] = 1; dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}`
    },
    lineNotes: {
      go: { 3: 'Base cases: 1 way to stand at step 0 or reach step 1.', 5: 'Adds ways from step i-1 and step i-2.' },
      java: { 3: 'Base cases: 1 way to stand at step 0 or reach step 1.', 5: 'Adds ways from step i-1 and step i-2.' },
      csharp: { 3: 'Base cases: 1 way to stand at step 0 or reach step 1.', 5: 'Adds ways from step i-1 and step i-2.' }
    },
    buildTrace: (input) => {
      const n = Math.min(10, Math.max(3, Math.round(Number(input.n) || 7)));
      const dp: (number | string)[] = new Array(n + 1).fill('—');
      const steps: TraceStep[] = [];
      let sid = 0;

      dp[0] = 1; dp[1] = 1;
      steps.push({
        id: sid++,
        title: 'Base Cases',
        explanation: 'Set dp[0] = 1 and dp[1] = 1.',
        line: { go: 3, java: 3, csharp: 3 },
        variables: { n, 'dp[0]': 1, 'dp[1]': 1 },
        dpState: { amount: n, dp: [...dp], updatedIndex: 1 }
      });

      for (let i = 2; i <= n; i++) {
        dp[i] = Number(dp[i - 1]) + Number(dp[i - 2]);
        steps.push({
          id: sid++,
          title: `Compute dp[${i}]`,
          explanation: `dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}.`,
          line: { go: 5, java: 5, csharp: 5 },
          variables: { i, [`dp[${i}]`]: dp[i] },
          dpState: { amount: n, dp: [...dp], currentAmount: i, subIndex: i - 1, updatedIndex: i }
        });
      }

      steps.push({
        id: sid++,
        title: 'Result Ready',
        explanation: `Total distinct ways to climb ${n} stairs = ${dp[n]}.`,
        line: { go: 7, java: 7, csharp: 7 },
        variables: { n, answer: dp[n] },
        dpState: { amount: n, dp: [...dp], updatedIndex: n }
      });
      return steps;
    }
  },

  // 11. House Robber (DP / Intermediate)
  {
    id: 'house-robber-dp',
    moduleId: 'dp',
    title: 'House Robber (1D DP)',
    level: 'intermediate',
    summary: 'Maximizes loot without robbing adjacent houses using dp[i] = max(dp[i-1], nums[i] + dp[i-2]).',
    concept: 'At each house i, choose either to skip it (dp[i-1]) or rob it plus best up to i-2.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    visualizerKind: 'dp-table',
    inputConfig: {
      type: 'array',
      label: 'House Values',
      hint: 'Enter house cash values to trace skip vs rob transitions.'
    },
    defaultInput: { values: [2, 7, 9, 3, 1, 6] },
    code: {
      go: `func Rob(nums []int) int {
    dp := make([]int, len(nums))
    dp[0] = nums[0]
    dp[1] = max(nums[0], nums[1])
    for i := 2; i < len(nums); i++ {
        dp[i] = max(dp[i-1], nums[i]+dp[i-2])
    }
    return dp[len(nums)-1]
}`,
      java: `public static int rob(int[] nums) {
    int[] dp = new int[nums.length];
    dp[0] = nums[0];
    dp[1] = Math.max(nums[0], nums[1]);
    for (int i = 2; i < nums.length; i++) {
        dp[i] = Math.max(dp[i - 1], nums[i] + dp[i - 2]);
    }
    return dp[nums.length - 1];
}`,
      csharp: `public static int Rob(int[] nums) {
    int[] dp = new int[nums.Length];
    dp[0] = nums[0];
    dp[1] = Math.Max(nums[0], nums[1]);
    for (int i = 2; i < nums.Length; i++) {
        dp[i] = Math.Max(dp[i - 1], nums[i] + dp[i - 2]);
    }
    return dp[^1];
}`
    },
    lineNotes: {
      go: { 3: 'Best for 1 house is nums[0].', 4: 'Best for 2 houses is max(nums[0], nums[1]).', 6: 'Compares skipping house i vs robbing house i + dp[i-2].' },
      java: { 3: 'Best for 1 house is nums[0].', 4: 'Best for 2 houses is max(nums[0], nums[1]).', 6: 'Compares skipping house i vs robbing house i + dp[i-2].' },
      csharp: { 3: 'Best for 1 house is nums[0].', 4: 'Best for 2 houses is max(nums[0], nums[1]).', 6: 'Compares skipping house i vs robbing house i + dp[i-2].' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter((n) => Number.isFinite(n) && n >= 0) : [2, 7, 9, 3, 1, 6];
      const nums = (raw.length >= 3 ? raw : [2, 7, 9, 3, 1, 6]).slice(0, 10);
      const dp: (number | string)[] = new Array(nums.length).fill('—');
      const steps: TraceStep[] = [];
      let sid = 0;

      dp[0] = nums[0];
      dp[1] = Math.max(nums[0], nums[1]);
      steps.push({
        id: sid++,
        title: 'Base Cases',
        explanation: `dp[0] = ${dp[0]}, dp[1] = max(${nums[0]}, ${nums[1]}) = ${dp[1]}.`,
        line: { go: 4, java: 4, csharp: 4 },
        variables: { 'dp[0]': dp[0], 'dp[1]': dp[1] },
        dpState: { amount: nums.length - 1, sourceLabel: 'Houses', sourceValues: nums, dp: [...dp], updatedIndex: 1 }
      });

      for (let i = 2; i < nums.length; i++) {
        const skip = Number(dp[i - 1]);
        const rob = nums[i] + Number(dp[i - 2]);
        dp[i] = Math.max(skip, rob);
        steps.push({
          id: sid++,
          title: `Decide House ${i}`,
          explanation: `House ${i} ($${nums[i]}): max(skip=${skip}, rob=${nums[i]}+${dp[i - 2]}=${rob}) = ${dp[i]}.`,
          line: { go: 6, java: 6, csharp: 6 },
          variables: { i, skip, rob, [`dp[${i}]`]: dp[i] },
          dpState: { amount: nums.length - 1, sourceLabel: 'Houses', sourceValues: nums, dp: [...dp], currentAmount: i, subIndex: i - 2, updatedIndex: i }
        });
      }

      steps.push({
        id: sid++,
        title: 'Max Loot Ready',
        explanation: `Maximum loot without triggering alarms = ${dp[nums.length - 1]}.`,
        line: { go: 8, java: 8, csharp: 8 },
        variables: { maxLoot: dp[nums.length - 1] },
        dpState: { amount: nums.length - 1, sourceLabel: 'Houses', sourceValues: nums, dp: [...dp], updatedIndex: nums.length - 1 }
      });
      return steps;
    }
  },

  // 12. Longest Increasing Subsequence (DP / Advanced)
  {
    id: 'lis-dp',
    moduleId: 'dp',
    title: 'Longest Increasing Subsequence (LIS)',
    level: 'advanced',
    summary: 'Computes the longest strictly increasing subsequence ending at each index i.',
    concept: 'Initializes dp[i]=1 and extends any earlier j < i where nums[j] < nums[i] via dp[i] = max(dp[i], dp[j] + 1).',
    timeComplexity: 'O(n²) DP',
    spaceComplexity: 'O(n)',
    visualizerKind: 'dp-table',
    inputConfig: {
      type: 'array',
      label: 'Sequence Values',
      hint: 'Watch dp[i] scan prior smaller elements j < i.'
    },
    defaultInput: { values: [10, 9, 2, 5, 3, 7, 101] },
    code: {
      go: `func LengthOfLIS(nums []int) int {
    dp := make([]int, len(nums))
    best := 1
    for i := range nums {
        dp[i] = 1
        for j := 0; j < i; j++ {
            if nums[j] < nums[i] && dp[j]+1 > dp[i] {
                dp[i] = dp[j] + 1
            }
        }
        if dp[i] > best { best = dp[i] }
    }
    return best
}`,
      java: `public static int lengthOfLIS(int[] nums) {
    int[] dp = new int[nums.length];
    int best = 1;
    for (int i = 0; i < nums.length; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
        best = Math.max(best, dp[i]);
    }
    return best;
}`,
      csharp: `public static int LengthOfLIS(int[] nums) {
    int[] dp = new int[nums.Length];
    int best = 1;
    for (int i = 0; i < nums.Length; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
        best = Math.Max(best, dp[i]);
    }
    return best;
}`
    },
    lineNotes: {
      go: { 5: 'Every element forms a subsequence of length at least 1.', 7: 'Checks if nums[i] can extend subsequence ending at j.', 8: 'Updates dp[i] = dp[j] + 1.' },
      java: { 5: 'Every element forms a subsequence of length at least 1.', 7: 'Checks if nums[i] can extend subsequence ending at j.', 8: 'Updates dp[i] = dp[j] + 1.' },
      csharp: { 5: 'Every element forms a subsequence of length at least 1.', 7: 'Checks if nums[i] can extend subsequence ending at j.', 8: 'Updates dp[i] = dp[j] + 1.' }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [10, 9, 2, 5, 3, 7, 101];
      const nums = (raw.length >= 3 ? raw : [10, 9, 2, 5, 3, 7, 101]).slice(0, 9);
      const dp: (number | string)[] = new Array(nums.length).fill('—');
      let best = 1;
      const steps: TraceStep[] = [];
      let sid = 0;

      for (let i = 0; i < nums.length; i++) {
        dp[i] = 1;
        steps.push({
          id: sid++,
          title: `Init dp[${i}] = 1`,
          explanation: `Start LIS ending at index ${i} (${nums[i]}) with length 1.`,
          line: { go: 5, java: 5, csharp: 5 },
          variables: { i, 'nums[i]': nums[i], best },
          dpState: { amount: nums.length - 1, sourceLabel: 'nums', sourceValues: nums, dp: [...dp], currentAmount: i }
        });

        for (let j = 0; j < i; j++) {
          if (nums[j] < nums[i] && Number(dp[j]) + 1 > Number(dp[i])) {
            dp[i] = Number(dp[j]) + 1;
            steps.push({
              id: sid++,
              title: `Extend from j=${j}`,
              explanation: `nums[${j}] (${nums[j]}) < nums[${i}] (${nums[i]}) → update dp[${i}] = ${dp[i]}.`,
              line: { go: 8, java: 8, csharp: 8 },
              variables: { i, j, [`dp[${i}]`]: dp[i], best },
              dpState: { amount: nums.length - 1, sourceLabel: 'nums', sourceValues: nums, dp: [...dp], currentAmount: i, subIndex: j, updatedIndex: i }
            });
          }
        }
        if (Number(dp[i]) > best) best = Number(dp[i]);
      }

      steps.push({
        id: sid++,
        title: 'LIS Length Ready',
        explanation: `Longest Increasing Subsequence length = ${best}.`,
        line: { go: 13, java: 13, csharp: 13 },
        variables: { best },
        dpState: { amount: nums.length - 1, sourceLabel: 'nums', sourceValues: nums, dp: [...dp] }
      });
      return steps;
    }
  }
];
