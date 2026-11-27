import type { LessonMeta, TraceStep } from '../../types/learning';

function parseArrayInput(raw: unknown, fallback: number[]): number[] {
  if (Array.isArray(raw)) {
    const nums = raw.map((n) => Number(n)).filter((n) => Number.isFinite(n));
    return nums.length >= 3 ? nums.slice(0, 12) : fallback;
  }
  return fallback;
}

export const SORTING_LESSONS: LessonMeta[] = [
  {
    id: 'bubble-sort',
    moduleId: 'algorithms',
    title: 'Bubble Sort',
    level: 'basic',
    summary: 'Repeatedly compares adjacent elements and swaps them if out of order, bubbling the largest value to the end each pass.',
    concept:
      'Bubble Sort runs nested loops over the array. Each outer pass places the largest remaining element at the end of the unsorted suffix. An early-exit flag stops immediately if a full pass makes zero swaps.',
    timeComplexity: 'O(n²) worst · O(n) best',
    spaceComplexity: 'O(1) in-place',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values (3–10 numbers)',
      hint: 'Enter comma-separated integers to see how adjacent comparisons bubble values right.'
    },
    defaultInput: { values: [38, 19, 44, 12, 27, 8] },
    code: {
      go: `func BubbleSort(arr []int) []int {
    n := len(arr)
    for i := 0; i < n-1; i++ {
        swapped := false
        for j := 0; j < n-1-i; j++ {
            if arr[j] > arr[j+1] {
                arr[j], arr[j+1] = arr[j+1], arr[j]
                swapped = true
            }
        }
        if !swapped {
            break
        }
    }
    return arr
}`,
      java: `public static int[] bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp;
                swapped = true;
            }
        }
        if (!swapped) {
            break;
        }
    }
    return arr;
}`,
      csharp: `public static int[] BubbleSort(int[] arr) {
    int n = arr.Length;
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                (arr[j], arr[j + 1]) = (arr[j + 1], arr[j]);
                swapped = true;
            }
        }
        if (!swapped) {
            break;
        }
    }
    return arr;
}`
    },
    lineNotes: {
      go: {
        3: 'Outer loop fixes one more sorted element at the right boundary each pass.',
        4: 'Tracks whether any swap happened during this pass for O(n) best-case exit.',
        5: 'Inner loop scans only the unsorted prefix [0 .. n-1-i].',
        6: 'Compares adjacent bars arr[j] and arr[j+1] in the chart.',
        7: 'Swaps the two highlighted bars in place when left > right.',
        11: 'Early exit: if no swaps occurred, the remaining prefix is already sorted.'
      },
      java: {
        3: 'Outer loop fixes one more sorted element at the right boundary each pass.',
        4: 'Tracks whether any swap happened during this pass for O(n) best-case exit.',
        5: 'Inner loop scans only the unsorted prefix [0 .. n-1-i].',
        6: 'Compares adjacent bars arr[j] and arr[j+1] in the chart.',
        7: 'Swaps the two highlighted bars in place when left > right.',
        11: 'Early exit: if no swaps occurred, the remaining prefix is already sorted.'
      },
      csharp: {
        3: 'Outer loop fixes one more sorted element at the right boundary each pass.',
        4: 'Tracks whether any swap happened during this pass for O(n) best-case exit.',
        5: 'Inner loop scans only the unsorted prefix [0 .. n-1-i].',
        6: 'Compares adjacent bars arr[j] and arr[j+1] in the chart.',
        7: 'Tuple swap exchanges the two highlighted bars in place when left > right.',
        11: 'Early exit: if no swaps occurred, the remaining prefix is already sorted.'
      }
    },
    buildTrace: (input) => {
      const arr = [...parseArrayInput(input.values, [38, 19, 44, 12, 27, 8])];
      const n = arr.length;
      const steps: TraceStep[] = [];
      const sorted = new Set<number>();
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['arrayState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          arrayState: {
            values: [...arr],
            sorted: Array.from(sorted),
            ...extras
          }
        });
      };

      push('Initialize', `Start Bubble Sort on ${n} elements.`, 2, { n });

      for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        push('Start Pass', `Pass i = ${i}: scan unsorted indices 0..${n - 1 - i} and reset swapped = false.`, 4, {
          n,
          i,
          swapped: 'false'
        });

        for (let j = 0; j < n - 1 - i; j++) {
          const left = arr[j];
          const right = arr[j + 1];
          push(
            'Compare Adjacent',
            `Compare arr[${j}] (${left}) > arr[${j + 1}] (${right}) → ${left > right ? 'true (swap needed)' : 'false (keep order)'}.`,
            6,
            { i, j, 'arr[j]': left, 'arr[j+1]': right, swapped: String(swapped) },
            { comparing: [j, j + 1], pointers: { j, 'j+1': j + 1 } }
          );

          if (left > right) {
            arr[j] = right;
            arr[j + 1] = left;
            swapped = true;
            push(
              'Swap Elements',
              `Swapped arr[${j}] and arr[${j + 1}] so ${right} moves left and ${left} bubbles right.`,
              7,
              { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped: 'true' },
              { swapping: [j, j + 1], pointers: { j, 'j+1': j + 1 } }
            );
          }
        }

        sorted.add(n - 1 - i);
        if (!swapped) {
          for (let k = 0; k < n; k++) sorted.add(k);
          push(
            'Early Exit',
            `No swaps occurred in pass i = ${i}, so all elements are already sorted! Break early.`,
            12,
            { i, swapped: 'false' }
          );
          break;
        } else {
          push(
            'Pass Complete',
            `Index ${n - 1 - i} (${arr[n - 1 - i]}) is now locked in its final sorted position.`,
            11,
            { i, swapped: 'true' }
          );
        }
      }

      for (let k = 0; k < n; k++) sorted.add(k);
      push('Sorted', 'Bubble Sort finished! Every element is in ascending order.', 15, { n });
      return steps;
    }
  },

  {
    id: 'selection-sort',
    moduleId: 'algorithms',
    title: 'Selection Sort',
    level: 'basic',
    summary: 'Finds the minimum element in the unsorted suffix and swaps it into position i once per pass.',
    concept:
      'Unlike Bubble Sort, Selection Sort performs at most one swap per outer pass by tracking minIdx while scanning the remaining unsorted slice.',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1) in-place',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values (3–10 numbers)',
      hint: 'Watch how minIdx tracks the smallest bar before a single swap locks it at index i.'
    },
    defaultInput: { values: [29, 10, 42, 14, 37, 18] },
    code: {
      go: `func SelectionSort(arr []int) []int {
    n := len(arr)
    for i := 0; i < n-1; i++ {
        minIdx := i
        for j := i + 1; j < n; j++ {
            if arr[j] < arr[minIdx] {
                minIdx = j
            }
        }
        if minIdx != i {
            arr[i], arr[minIdx] = arr[minIdx], arr[i]
        }
    }
    return arr
}`,
      java: `public static int[] selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            int tmp = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = tmp;
        }
    }
    return arr;
}`,
      csharp: `public static int[] SelectionSort(int[] arr) {
    int n = arr.Length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            (arr[i], arr[minIdx]) = (arr[minIdx], arr[i]);
        }
    }
    return arr;
}`
    },
    lineNotes: {
      go: {
        4: 'Assumes the start of the unsorted region (index i) holds the minimum.',
        6: 'Checks whether bar j is smaller than our current minimum bar minIdx.',
        7: 'Updates minIdx pointer to bar j when a smaller value is discovered.',
        11: 'Places the smallest found value into sorted slot i with a single swap.'
      },
      java: {
        4: 'Assumes the start of the unsorted region (index i) holds the minimum.',
        6: 'Checks whether bar j is smaller than our current minimum bar minIdx.',
        7: 'Updates minIdx pointer to bar j when a smaller value is discovered.',
        11: 'Places the smallest found value into sorted slot i with a single swap.'
      },
      csharp: {
        4: 'Assumes the start of the unsorted region (index i) holds the minimum.',
        6: 'Checks whether bar j is smaller than our current minimum bar minIdx.',
        7: 'Updates minIdx pointer to bar j when a smaller value is discovered.',
        11: 'Places the smallest found value into sorted slot i with a single swap.'
      }
    },
    buildTrace: (input) => {
      const arr = [...parseArrayInput(input.values, [29, 10, 42, 14, 37, 18])];
      const n = arr.length;
      const steps: TraceStep[] = [];
      const sorted = new Set<number>();
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['arrayState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          arrayState: {
            values: [...arr],
            sorted: Array.from(sorted),
            ...extras
          }
        });
      };

      push('Initialize', `Start Selection Sort on ${n} elements.`, 2, { n });

      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        push(
          'Assume Minimum',
          `Set minIdx = ${i} (value ${arr[i]}) at start of pass i = ${i}.`,
          4,
          { i, minIdx, 'arr[minIdx]': arr[minIdx] },
          { active: [minIdx], pointers: { i, min: minIdx } }
        );

        for (let j = i + 1; j < n; j++) {
          push(
            'Compare Candidate',
            `Compare arr[${j}] (${arr[j]}) < arr[${minIdx}] (${arr[minIdx]}) → ${arr[j] < arr[minIdx]}.`,
            6,
            { i, j, minIdx, 'arr[j]': arr[j], 'arr[minIdx]': arr[minIdx] },
            { comparing: [j, minIdx], pointers: { i, j, min: minIdx } }
          );

          if (arr[j] < arr[minIdx]) {
            minIdx = j;
            push(
              'New Minimum',
              `Update minIdx to ${j} because ${arr[j]} is the smallest value seen so far.`,
              7,
              { i, j, minIdx, 'arr[minIdx]': arr[minIdx] },
              { active: [minIdx], pointers: { i, j, min: minIdx } }
            );
          }
        }

        if (minIdx !== i) {
          const oldI = arr[i];
          const minVal = arr[minIdx];
          arr[i] = minVal;
          arr[minIdx] = oldI;
          push(
            'Swap Minimum into Slot',
            `Swap arr[${i}] (${oldI}) with arr[${minIdx}] (${minVal}) so ${minVal} joins the sorted prefix.`,
            11,
            { i, minIdx, 'arr[i]': arr[i] },
            { swapping: [i, minIdx], pointers: { i, min: minIdx } }
          );
        }

        sorted.add(i);
      }

      sorted.add(n - 1);
      push('Sorted', 'Selection Sort complete! All elements are sorted in ascending order.', 14, { n });
      return steps;
    }
  },

  {
    id: 'insertion-sort',
    moduleId: 'algorithms',
    title: 'Insertion Sort',
    level: 'intermediate',
    summary: 'Builds a sorted prefix one element at a time by shifting larger elements right and inserting key.',
    concept:
      'Insertion Sort treats index 0..i-1 as already sorted, lifts arr[i] as key, shifts elements greater than key one slot right, and drops key into the gap.',
    timeComplexity: 'O(n²) worst · O(n) nearly sorted',
    spaceComplexity: 'O(1) in-place',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values (3–10 numbers)',
      hint: 'Notice how larger bars shift right to open a gap for key.'
    },
    defaultInput: { values: [24, 15, 39, 9, 31, 18] },
    code: {
      go: `func InsertionSort(arr []int) []int {
    for i := 1; i < len(arr); i++ {
        key := arr[i]
        j := i - 1
        for j >= 0 && arr[j] > key {
            arr[j+1] = arr[j]
            j--
        }
        arr[j+1] = key
    }
    return arr
}`,
      java: `public static int[] insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    return arr;
}`,
      csharp: `public static int[] InsertionSort(int[] arr) {
    for (int i = 1; i < arr.Length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
    return arr;
}`
    },
    lineNotes: {
      go: {
        3: 'Selects arr[i] as the key to insert into the sorted left prefix.',
        5: 'Checks if element arr[j] is larger than key and needs to shift right.',
        6: 'Shifts arr[j] right into arr[j+1], preserving order.',
        9: 'Inserts key into its exact sorted slot at j+1.'
      },
      java: {
        3: 'Selects arr[i] as the key to insert into the sorted left prefix.',
        5: 'Checks if element arr[j] is larger than key and needs to shift right.',
        6: 'Shifts arr[j] right into arr[j+1], preserving order.',
        9: 'Inserts key into its exact sorted slot at j+1.'
      },
      csharp: {
        3: 'Selects arr[i] as the key to insert into the sorted left prefix.',
        5: 'Checks if element arr[j] is larger than key and needs to shift right.',
        6: 'Shifts arr[j] right into arr[j+1], preserving order.',
        9: 'Inserts key into its exact sorted slot at j+1.'
      }
    },
    buildTrace: (input) => {
      const arr = [...parseArrayInput(input.values, [24, 15, 39, 9, 31, 18])];
      const n = arr.length;
      const steps: TraceStep[] = [];
      let stepId = 0;

      const sortedPrefix = (endInclusive: number) => Array.from({ length: endInclusive + 1 }, (_, k) => k);

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['arrayState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          arrayState: {
            values: [...arr],
            ...extras
          }
        });
      };

      push('Initialize', 'Index 0 starts as a 1-element sorted prefix.', 2, { i: 1 }, { sorted: [0] });

      for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        push(
          'Pick Key',
          `Lift key = arr[${i}] (${key}) to insert into sorted prefix 0..${i - 1}.`,
          3,
          { i, key, j },
          { sorted: sortedPrefix(i - 1), active: [i], pointers: { i, j } }
        );

        while (j >= 0 && arr[j] > key) {
          push(
            'Compare with Prefix',
            `arr[${j}] (${arr[j]}) > key (${key}) → true, must shift arr[${j}] right.`,
            5,
            { i, key, j, 'arr[j]': arr[j] },
            { sorted: sortedPrefix(i - 1), comparing: [j, j + 1], pointers: { i, j } }
          );

          arr[j + 1] = arr[j];
          push(
            'Shift Right',
            `Copied arr[${j}] (${arr[j]}) into arr[${j + 1}] to open space for key (${key}).`,
            6,
            { i, key, j, 'arr[j+1]': arr[j + 1] },
            { sorted: sortedPrefix(i - 1), swapping: [j, j + 1], pointers: { i, j } }
          );
          j--;
        }

        if (j >= 0) {
          push(
            'Stop Shifting',
            `arr[${j}] (${arr[j]}) <= key (${key}), so the insertion slot is j+1 = ${j + 1}.`,
            5,
            { i, key, j, 'arr[j]': arr[j] },
            { sorted: sortedPrefix(i - 1), comparing: [j], pointers: { i, j } }
          );
        }

        arr[j + 1] = key;
        push(
          'Insert Key',
          `Place key (${key}) at arr[${j + 1}]. Prefix 0..${i} is now sorted.`,
          9,
          { i, key, 'j+1': j + 1 },
          { sorted: sortedPrefix(i), active: [j + 1], pointers: { slot: j + 1 } }
        );
      }

      push('Sorted', 'Insertion Sort complete!', 11, { n }, { sorted: sortedPrefix(n - 1) });
      return steps;
    }
  },

  {
    id: 'merge-sort',
    moduleId: 'algorithms',
    title: 'Merge Sort',
    level: 'intermediate',
    summary: 'Recursively divides the array in half and merges sorted subarrays using auxiliary buffer writes.',
    concept:
      'Merge Sort guarantees O(n log n) worst-case time by splitting [left..right] at mid, sorting both halves, and merging two sorted runs back into arr.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n) auxiliary',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values (4–8 numbers)',
      hint: 'Watch the active [left..right] range split and merge back in sorted order.'
    },
    defaultInput: { values: [35, 14, 48, 9, 27, 19, 41, 6] },
    code: {
      go: `func MergeSort(arr []int, l, r int) {
    if l >= r { return }
    mid := l + (r-l)/2
    MergeSort(arr, l, mid)
    MergeSort(arr, mid+1, r)
    merge(arr, l, mid, r)
}
func merge(arr []int, l, mid, r int) {
    tmp := append([]int{}, arr[l:r+1]...)
    i, j, k := 0, mid-l+1, l
    for i <= mid-l && j <= r-l {
        if tmp[i] <= tmp[j] {
            arr[k] = tmp[i]; i++
        } else {
            arr[k] = tmp[j]; j++
        }
        k++
    }
    for i <= mid-l { arr[k] = tmp[i]; i++; k++ }
    for j <= r-l { arr[k] = tmp[j]; j++; k++ }
}`,
      java: `public static void mergeSort(int[] arr, int l, int r) {
    if (l >= r) return;
    int mid = l + (r - l) / 2;
    mergeSort(arr, l, mid);
    mergeSort(arr, mid + 1, r);
    merge(arr, l, mid, r);
}
static void merge(int[] arr, int l, int mid, int r) {
    int[] tmp = Arrays.copyOfRange(arr, l, r + 1);
    int i = 0, j = mid - l + 1, k = l;
    while (i <= mid - l && j <= r - l) {
        if (tmp[i] <= tmp[j]) {
            arr[k] = tmp[i++];
        } else {
            arr[k] = tmp[j++];
        }
        k++;
    }
    while (i <= mid - l) arr[k++] = tmp[i++];
    while (j <= r - l) arr[k++] = tmp[j++];
}`,
      csharp: `public static void MergeSort(int[] arr, int l, int r) {
    if (l >= r) return;
    int mid = l + (r - l) / 2;
    MergeSort(arr, l, mid);
    MergeSort(arr, mid + 1, r);
    Merge(arr, l, mid, r);
}
static void Merge(int[] arr, int l, int mid, int r) {
    int[] tmp = arr[l..(r + 1)];
    int i = 0, j = mid - l + 1, k = l;
    while (i <= mid - l && j <= r - l) {
        if (tmp[i] <= tmp[j]) {
            arr[k] = tmp[i++];
        } else {
            arr[k] = tmp[j++];
        }
        k++;
    }
    while (i <= mid - l) arr[k++] = tmp[i++];
    while (j <= r - l) arr[k++] = tmp[j++];
}`
    },
    lineNotes: {
      go: {
        2: 'Base case: a 1-element slice [l..r] is trivially sorted.',
        3: 'Splits the current subarray at midpoint mid.',
        6: 'Merges the two sorted halves [l..mid] and [mid+1..r].',
        12: 'Compares front elements of left and right runs inside tmp.',
        13: 'Writes smaller left value into arr[k].',
        15: 'Writes smaller right value into arr[k].'
      },
      java: {
        2: 'Base case: a 1-element slice [l..r] is trivially sorted.',
        3: 'Splits the current subarray at midpoint mid.',
        6: 'Merges the two sorted halves [l..mid] and [mid+1..r].',
        12: 'Compares front elements of left and right runs inside tmp.',
        13: 'Writes smaller left value into arr[k].',
        15: 'Writes smaller right value into arr[k].'
      },
      csharp: {
        2: 'Base case: a 1-element slice [l..r] is trivially sorted.',
        3: 'Splits the current subarray at midpoint mid.',
        6: 'Merges the two sorted halves [l..mid] and [mid+1..r].',
        12: 'Compares front elements of left and right runs inside tmp.',
        13: 'Writes smaller left value into arr[k].',
        15: 'Writes smaller right value into arr[k].'
      }
    },
    buildTrace: (input) => {
      const arr = [...parseArrayInput(input.values, [35, 14, 48, 9, 27, 19, 41, 6])];
      const n = arr.length;
      const steps: TraceStep[] = [];
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['arrayState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          arrayState: {
            values: [...arr],
            ...extras
          }
        });
      };

      const mergeSortRec = (l: number, r: number) => {
        if (l >= r) {
          push('Base Case', `Subarray [${l}..${r}] has length 1 — already sorted.`, 2, { l, r }, {
            range: [l, r],
            pointers: { l, r }
          });
          return;
        }
        const mid = l + Math.floor((r - l) / 2);
        push(
          'Divide',
          `Split range [${l}..${r}] at mid = ${mid} into [${l}..${mid}] and [${mid + 1}..${r}].`,
          3,
          { l, mid, r },
          { range: [l, r], pointers: { l, mid, r } }
        );

        mergeSortRec(l, mid);
        mergeSortRec(mid + 1, r);

        const tmp = arr.slice(l, r + 1);
        let i = 0;
        let j = mid - l + 1;
        let k = l;

        push(
          'Begin Merge',
          `Copy [${l}..${r}] into tmp buffer and merge left [0..${mid - l}] & right [${mid - l + 1}..${r - l}].`,
          9,
          { l, mid, r, k },
          { range: [l, r], aux: [...tmp], pointers: { l, mid, r } }
        );

        while (i <= mid - l && j <= r - l) {
          push(
            'Compare Run Heads',
            `Compare tmp[${i}] (${tmp[i]}) <= tmp[${j}] (${tmp[j]}).`,
            12,
            { k, 'tmp[i]': tmp[i], 'tmp[j]': tmp[j] },
            { range: [l, r], aux: [...tmp], comparing: [l + i, l + j], pointers: { k } }
          );

          if (tmp[i] <= tmp[j]) {
            arr[k] = tmp[i];
            push(
              'Write Left Element',
              `Write tmp[${i}] (${tmp[i]}) into arr[${k}].`,
              13,
              { k, wrote: tmp[i] },
              { range: [l, r], aux: [...tmp], active: [k], pointers: { k } }
            );
            i++;
          } else {
            arr[k] = tmp[j];
            push(
              'Write Right Element',
              `Write tmp[${j}] (${tmp[j]}) into arr[${k}].`,
              15,
              { k, wrote: tmp[j] },
              { range: [l, r], aux: [...tmp], active: [k], pointers: { k } }
            );
            j++;
          }
          k++;
        }

        while (i <= mid - l) {
          arr[k] = tmp[i];
          push(
            'Flush Left Remainder',
            `Copy remaining left element ${tmp[i]} into arr[${k}].`,
            19,
            { k, wrote: tmp[i] },
            { range: [l, r], aux: [...tmp], active: [k], pointers: { k } }
          );
          i++;
          k++;
        }

        while (j <= r - l) {
          arr[k] = tmp[j];
          push(
            'Flush Right Remainder',
            `Copy remaining right element ${tmp[j]} into arr[${k}].`,
            20,
            { k, wrote: tmp[j] },
            { range: [l, r], aux: [...tmp], active: [k], pointers: { k } }
          );
          j++;
          k++;
        }
      };

      mergeSortRec(0, n - 1);
      push(
        'Sorted',
        'Merge Sort complete! All recursive runs have merged cleanly.',
        6,
        { n },
        { sorted: Array.from({ length: n }, (_, idx) => idx) }
      );
      return steps;
    }
  },

  {
    id: 'quick-sort',
    moduleId: 'algorithms',
    title: 'Quick Sort (Lomuto Partition)',
    level: 'intermediate',
    summary: 'Picks a pivot, partitions smaller elements left and larger elements right, and recurses on both sides.',
    concept:
      'Lomuto partition chooses arr[high] as pivot and maintains boundary index i for elements <= pivot. Once j finishes scanning, swapping arr[i+1] and pivot places pivot at its final sorted spot.',
    timeComplexity: 'O(n log n) avg · O(n²) worst',
    spaceComplexity: 'O(log n) stack',
    visualizerKind: 'array',
    inputConfig: {
      type: 'array',
      label: 'Array Values (4–10 numbers)',
      hint: 'Watch the purple pivot bar and how pointer i separates values <= pivot.'
    },
    defaultInput: { values: [33, 18, 45, 12, 29, 41, 24] },
    code: {
      go: `func QuickSort(arr []int, low, high int) {
    if low < high {
        p := partition(arr, low, high)
        QuickSort(arr, low, p-1)
        QuickSort(arr, p+1, high)
    }
}
func partition(arr []int, low, high int) int {
    pivot := arr[high]
    i := low - 1
    for j := low; j < high; j++ {
        if arr[j] <= pivot {
            i++
            arr[i], arr[j] = arr[j], arr[i]
        }
    }
    arr[i+1], arr[high] = arr[high], arr[i+1]
    return i + 1
}`,
      java: `public static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int p = partition(arr, low, high);
        quickSort(arr, low, p - 1);
        quickSort(arr, p + 1, high);
    }
}
static int partition(int[] arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
    }
    int tmp = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = tmp;
    return i + 1;
}`,
      csharp: `public static void QuickSort(int[] arr, int low, int high) {
    if (low < high) {
        int p = Partition(arr, low, high);
        QuickSort(arr, low, p - 1);
        QuickSort(arr, p + 1, high);
    }
}
static int Partition(int[] arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            (arr[i], arr[j]) = (arr[j], arr[i]);
        }
    }
    (arr[i + 1], arr[high]) = (arr[high], arr[i + 1]);
    return i + 1;
}`
    },
    lineNotes: {
      go: {
        3: 'Partitions [low..high] and returns the pivot’s final index p.',
        9: 'Selects the rightmost bar arr[high] as the pivot.',
        12: 'Checks if arr[j] belongs on the left (<= pivot) side.',
        14: 'Moves arr[j] into the <= pivot region at index i.',
        17: 'Places the pivot into its permanent sorted slot i+1.'
      },
      java: {
        3: 'Partitions [low..high] and returns the pivot’s final index p.',
        9: 'Selects the rightmost bar arr[high] as the pivot.',
        12: 'Checks if arr[j] belongs on the left (<= pivot) side.',
        14: 'Moves arr[j] into the <= pivot region at index i.',
        17: 'Places the pivot into its permanent sorted slot i+1.'
      },
      csharp: {
        3: 'Partitions [low..high] and returns the pivot’s final index p.',
        9: 'Selects the rightmost bar arr[high] as the pivot.',
        12: 'Checks if arr[j] belongs on the left (<= pivot) side.',
        14: 'Moves arr[j] into the <= pivot region at index i.',
        17: 'Places the pivot into its permanent sorted slot i+1.'
      }
    },
    buildTrace: (input) => {
      const arr = [...parseArrayInput(input.values, [33, 18, 45, 12, 29, 41, 24])];
      const n = arr.length;
      const steps: TraceStep[] = [];
      const fixedPivots = new Set<number>();
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['arrayState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          arrayState: {
            values: [...arr],
            sorted: Array.from(fixedPivots),
            ...extras
          }
        });
      };

      const qs = (low: number, high: number) => {
        if (low >= high) {
          if (low === high) fixedPivots.add(low);
          return;
        }

        const pivot = arr[high];
        let i = low - 1;
        push(
          'Select Pivot',
          `Partition range [${low}..${high}]: choose pivot = arr[${high}] (${pivot}), i = ${i}.`,
          9,
          { low, high, pivot, i },
          { range: [low, high], pivot: high, pointers: { low, high } }
        );

        for (let j = low; j < high; j++) {
          push(
            'Compare with Pivot',
            `Check arr[${j}] (${arr[j]}) <= pivot (${pivot}) → ${arr[j] <= pivot}.`,
            12,
            { low, high, pivot, i, j, 'arr[j]': arr[j] },
            { range: [low, high], pivot: high, comparing: [j, high], pointers: { ...(i >= low ? { i } : {}), j, piv: high } }
          );

          if (arr[j] <= pivot) {
            i++;
            if (i !== j) {
              const tmp = arr[i];
              arr[i] = arr[j];
              arr[j] = tmp;
              push(
                'Swap into <= Region',
                `Increment i to ${i} and swap arr[${i}] with arr[${j}] so ${arr[i]} stays <= pivot.`,
                14,
                { pivot, i, j, 'arr[i]': arr[i], 'arr[j]': arr[j] },
                { range: [low, high], pivot: high, swapping: [i, j], pointers: { i, j, piv: high } }
              );
            } else {
              push(
                'Advance Boundary i',
                `Increment i to ${i}; arr[${j}] (${arr[j]}) is already in the <= pivot region.`,
                13,
                { pivot, i, j },
                { range: [low, high], pivot: high, active: [i], pointers: { i, j, piv: high } }
              );
            }
          }
        }

        const p = i + 1;
        const tmp = arr[p];
        arr[p] = arr[high];
        arr[high] = tmp;
        fixedPivots.add(p);

        push(
          'Lock Pivot Position',
          `Swap pivot (${pivot}) into index ${p}. Everything left is <= ${pivot}; everything right is > ${pivot}.`,
          17,
          { pivot, p },
          { range: [low, high], swapping: [p, high], pointers: { p } }
        );

        qs(low, p - 1);
        qs(p + 1, high);
      };

      qs(0, n - 1);
      for (let k = 0; k < n; k++) fixedPivots.add(k);
      push('Sorted', 'Quick Sort finished! Every element is sorted.', 1, { n });
      return steps;
    }
  }
];
