import type {
  HashEntryState,
  LessonMeta,
  TraceStep,
  TreeNodeState
} from '../../types/learning';

export type BstOp = { op: 'insert' | 'search'; value: number };
export type HashOp = { op: 'put' | 'get'; key: string; value?: number };
export type HeapOp = { op: 'insert'; value: number } | { op: 'extractMin' };

export const NONLINEAR_DSA_LESSONS: LessonMeta[] = [
  {
    id: 'binary-search-tree',
    moduleId: 'dsa',
    title: 'Binary Search Tree (BST)',
    level: 'intermediate',
    summary: 'Hierarchical tree where left descendants are strictly smaller and right descendants are larger.',
    concept:
      'Every comparison at a BST node eliminates half the remaining subtrees on average—allowing O(log n) insert and search on balanced trees.',
    timeComplexity: 'O(log n) avg · O(n) skewed',
    spaceComplexity: 'O(n)',
    visualizerKind: 'tree',
    inputConfig: {
      type: 'bst-ops',
      label: 'BST Insert & Search Sequence',
      hint: 'Insert or Search keys to watch the traversal path branch left (<) or right (>).'
    },
    defaultInput: {
      operations: [
        { op: 'insert', value: 40 },
        { op: 'insert', value: 20 },
        { op: 'insert', value: 60 },
        { op: 'insert', value: 12 },
        { op: 'insert', value: 30 },
        { op: 'insert', value: 52 },
        { op: 'search', value: 30 }
      ]
    },
    code: {
      go: `func (t *BST) Insert(val int) {
    if t.Root == nil { t.Root = &Node{Val: val}; return }
    curr := t.Root
    for curr != nil {
        if val < curr.Val {
            if curr.Left == nil { curr.Left = &Node{Val: val}; return }
            curr = curr.Left
        } else if val > curr.Val {
            if curr.Right == nil { curr.Right = &Node{Val: val}; return }
            curr = curr.Right
        } else { return }
    }
}
func (t *BST) Search(val int) *Node {
    curr := t.Root
    for curr != nil {
        if val == curr.Val { return curr }
        if val < curr.Val { curr = curr.Left } else { curr = curr.Right }
    }
    return nil
}`,
      java: `public void insert(int val) {
    if (root == null) { root = new Node(val); return; }
    Node curr = root;
    while (curr != null) {
        if (val < curr.val) {
            if (curr.left == null) { curr.left = new Node(val); return; }
            curr = curr.left;
        } else if (val > curr.val) {
            if (curr.right == null) { curr.right = new Node(val); return; }
            curr = curr.right;
        } else { return; }
    }
}
public Node search(int val) {
    Node curr = root;
    while (curr != null) {
        if (val == curr.val) return curr;
        curr = (val < curr.val) ? curr.left : curr.right;
    }
    return null;
}`,
      csharp: `public void Insert(int val) {
    if (Root == null) { Root = new Node(val); return; }
    var curr = Root;
    while (curr != null) {
        if (val < curr.Val) {
            if (curr.Left == null) { curr.Left = new Node(val); return; }
            curr = curr.Left;
        } else if (val > curr.Val) {
            if (curr.Right == null) { curr.Right = new Node(val); return; }
            curr = curr.Right;
        } else { return; }
    }
}
public Node? Search(int val) {
    var curr = Root;
    while (curr != null) {
        if (val == curr.Val) return curr;
        curr = (val < curr.Val) ? curr.Left : curr.Right;
    }
    return null;
}`
    },
    lineNotes: {
      go: {
        2: 'Creates the root node when the tree is initially empty.',
        5: 'Since val < curr.Val, branch down the left subtree.',
        6: 'Attaches new leaf as curr.Left when empty.',
        8: 'Since val > curr.Val, branch down the right subtree.',
        17: 'Returns matching node immediately during Search.',
        18: 'Steps left or right based on comparison with curr.Val.'
      },
      java: {
        2: 'Creates the root node when the tree is initially empty.',
        5: 'Since val < curr.val, branch down the left subtree.',
        6: 'Attaches new leaf as curr.left when empty.',
        8: 'Since val > curr.val, branch down the right subtree.',
        17: 'Returns matching node immediately during search.',
        18: 'Steps left or right based on comparison with curr.val.'
      },
      csharp: {
        2: 'Creates the root node when the tree is initially empty.',
        5: 'Since val < curr.Val, branch down the left subtree.',
        6: 'Attaches new leaf as curr.Left when empty.',
        8: 'Since val > curr.Val, branch down the right subtree.',
        17: 'Returns matching node immediately during Search.',
        18: 'Steps left or right based on comparison with curr.Val.'
      }
    },
    buildTrace: (input) => {
      const ops = Array.isArray(input.operations)
        ? (input.operations as BstOp[])
        : [
            { op: 'insert', value: 40 },
            { op: 'insert', value: 20 },
            { op: 'insert', value: 60 },
            { op: 'insert', value: 12 },
            { op: 'insert', value: 30 },
            { op: 'insert', value: 52 },
            { op: 'search', value: 30 }
          ];

      const map = new Map<string, TreeNodeState>();
      let rootId: string | null = null;
      let uid = 1;
      const steps: TraceStep[] = [];
      let stepId = 0;

      const snapshot = () => Array.from(map.values()).map((n) => ({ ...n }));

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['treeState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          treeState: {
            mode: 'bst',
            nodes: snapshot(),
            rootId,
            ...extras
          }
        });
      };

      push('Empty BST', 'Start with root = null.', 2, { nodes: 0 });

      for (const item of ops) {
        if (item.op === 'insert') {
          if (!rootId) {
            const id = `t${uid++}`;
            map.set(id, { id, value: item.value, leftId: null, rightId: null });
            rootId = id;
            push(`Insert Root (${item.value})`, `Tree is empty — create root node ${item.value}.`, 2, { val: item.value }, {
              activeId: id,
              foundId: id
            });
            continue;
          }

          let currId: string | null = rootId;
          const visited: string[] = [];
          while (currId) {
            const curr: TreeNodeState = map.get(currId)!;
            visited.push(currId);
            if (item.value < curr.value) {
              push(
                `Compare ${item.value} < ${curr.value}`,
                `${item.value} < ${curr.value}, branch LEFT from node ${curr.value}.`,
                5,
                { val: item.value, curr: curr.value },
                { activeId: currId, visitedIds: [...visited] }
              );
              if (!curr.leftId) {
                const nid = `t${uid++}`;
                map.set(nid, { id: nid, value: item.value, leftId: null, rightId: null });
                curr.leftId = nid;
                push(
                  `Attach Left Leaf (${item.value})`,
                  `curr.left is empty — attach ${item.value} as left child of ${curr.value}.`,
                  6,
                  { val: item.value, parent: curr.value },
                  { activeId: nid, foundId: nid, visitedIds: [...visited] }
                );
                break;
              }
              currId = curr.leftId;
            } else if (item.value > curr.value) {
              push(
                `Compare ${item.value} > ${curr.value}`,
                `${item.value} > ${curr.value}, branch RIGHT from node ${curr.value}.`,
                8,
                { val: item.value, curr: curr.value },
                { activeId: currId, visitedIds: [...visited] }
              );
              if (!curr.rightId) {
                const nid = `t${uid++}`;
                map.set(nid, { id: nid, value: item.value, leftId: null, rightId: null });
                curr.rightId = nid;
                push(
                  `Attach Right Leaf (${item.value})`,
                  `curr.right is empty — attach ${item.value} as right child of ${curr.value}.`,
                  9,
                  { val: item.value, parent: curr.value },
                  { activeId: nid, foundId: nid, visitedIds: [...visited] }
                );
                break;
              }
              currId = curr.rightId;
            } else {
              push(`Duplicate ${item.value}`, `${item.value} already exists in BST — skip insert.`, 11, {
                val: item.value
              }, { foundId: currId, visitedIds: [...visited] });
              break;
            }
          }
        } else {
          let currId: string | null = rootId;
          const visited: string[] = [];
          let found = false;
          while (currId) {
            const curr: TreeNodeState = map.get(currId)!;
            visited.push(currId);
            if (item.value === curr.value) {
              push(
                `Search Found (${item.value})`,
                `curr.val (${curr.value}) == ${item.value}! Return node ${curr.value}.`,
                17,
                { target: item.value, curr: curr.value },
                { activeId: currId, foundId: currId, visitedIds: [...visited] }
              );
              found = true;
              break;
            }
            push(
              `Search Step (${curr.value})`,
              `${item.value} ${item.value < curr.value ? '<' : '>'} ${curr.value} → move ${item.value < curr.value ? 'LEFT' : 'RIGHT'}.`,
              18,
              { target: item.value, curr: curr.value },
              { activeId: currId, visitedIds: [...visited] }
            );
            currId = item.value < curr.value ? curr.leftId : curr.rightId;
          }
          if (!found) {
            push(`Search Not Found (${item.value})`, `Reached null — ${item.value} is not in the BST.`, 20, {
              target: item.value
            }, { visitedIds: [...visited] });
          }
        }
      }

      return steps;
    }
  },

  {
    id: 'hash-table',
    moduleId: 'dsa',
    title: 'Hash Table (Separate Chaining)',
    level: 'intermediate',
    summary: 'Maps string keys via a hash function into bucket indices, resolving collisions with linked bucket chains.',
    concept:
      'A Hash Table achieves O(1) average lookup by hashing keys into [0..bucketCount-1]. When two keys collide in the same bucket, separate chaining stores them in a short bucket list.',
    timeComplexity: 'O(1) avg · O(n) worst collision',
    spaceComplexity: 'O(n + buckets)',
    visualizerKind: 'hash-table',
    inputConfig: {
      type: 'hash-ops',
      label: 'Key-Value Operations (Put / Get)',
      hint: 'Put keys like "go", "java", "cs", "rust" to watch hash index calculation and collisions.'
    },
    defaultInput: {
      operations: [
        { op: 'put', key: 'go', value: 2009 },
        { op: 'put', key: 'java', value: 1995 },
        { op: 'put', key: 'cs', value: 2000 },
        { op: 'put', key: 'rust', value: 2015 },
        { op: 'put', key: 'ts', value: 2012 },
        { op: 'get', key: 'cs' }
      ]
    },
    code: {
      go: `func hash(key string, size int) int {
    sum := 0
    for _, ch := range key { sum += int(ch) }
    return sum % size
}
func (ht *HashTable) Put(key string, val int) {
    idx := hash(key, len(ht.Buckets))
    for i, entry := range ht.Buckets[idx] {
        if entry.Key == key { ht.Buckets[idx][i].Val = val; return }
    }
    ht.Buckets[idx] = append(ht.Buckets[idx], Entry{key, val})
}
func (ht *HashTable) Get(key string) (int, bool) {
    idx := hash(key, len(ht.Buckets))
    for _, entry := range ht.Buckets[idx] {
        if entry.Key == key { return entry.Val, true }
    }
    return 0, false
}`,
      java: `private int hash(String key) {
    int sum = 0;
    for (char ch : key.toCharArray()) sum += ch;
    return sum % buckets.length;
}
public void put(String key, int val) {
    int idx = hash(key);
    for (Entry e : buckets[idx]) {
        if (e.key.equals(key)) { e.val = val; return; }
    }
    buckets[idx].add(new Entry(key, val));
}
public Integer get(String key) {
    int idx = hash(key);
    for (Entry e : buckets[idx]) {
        if (e.key.equals(key)) return e.val;
    }
    return null;
}`,
      csharp: `private int Hash(string key) {
    int sum = 0;
    foreach (char ch in key) sum += ch;
    return sum % buckets.Length;
}
public void Put(string key, int val) {
    int idx = Hash(key);
    foreach (var e in buckets[idx]) {
        if (e.Key == key) { e.Val = val; return; }
    }
    buckets[idx].Add(new Entry(key, val));
}
public int? Get(string key) {
    int idx = Hash(key);
    foreach (var e in buckets[idx]) {
        if (e.Key == key) return e.Val;
    }
    return null;
}`
    },
    lineNotes: {
      go: {
        4: 'Reduces summed character codes modulo bucket count to pick a slot.',
        7: 'Computes bucket index for key.',
        9: 'Updates value in place if key already exists in the bucket chain.',
        11: 'Appends a new entry to the bucket chain (handles collisions cleanly).',
        16: 'Scans only the short chain at bucket idx to retrieve key in O(1) avg.'
      },
      java: {
        4: 'Reduces summed character codes modulo bucket count to pick a slot.',
        7: 'Computes bucket index for key.',
        9: 'Updates value in place if key already exists in the bucket chain.',
        11: 'Appends a new entry to the bucket chain (handles collisions cleanly).',
        16: 'Scans only the short chain at bucket idx to retrieve key in O(1) avg.'
      },
      csharp: {
        4: 'Reduces summed character codes modulo bucket count to pick a slot.',
        7: 'Computes bucket index for key.',
        9: 'Updates value in place if key already exists in the bucket chain.',
        11: 'Appends a new entry to the bucket chain (handles collisions cleanly).',
        16: 'Scans only the short chain at bucket idx to retrieve key in O(1) avg.'
      }
    },
    buildTrace: (input) => {
      const bucketCount = 5;
      const ops = Array.isArray(input.operations)
        ? (input.operations as HashOp[])
        : [
            { op: 'put', key: 'go', value: 2009 },
            { op: 'put', key: 'java', value: 1995 },
            { op: 'put', key: 'cs', value: 2000 },
            { op: 'put', key: 'rust', value: 2015 },
            { op: 'put', key: 'ts', value: 2012 },
            { op: 'get', key: 'cs' }
          ];

      const buckets: HashEntryState[][] = Array.from({ length: bucketCount }, () => []);
      const steps: TraceStep[] = [];
      let stepId = 0;

      const cloneBuckets = (highlight?: { bucket: number; key: string; state: HashEntryState['state'] }) =>
        buckets.map((chain, bIdx) =>
          chain.map((e) => ({
            ...e,
            state:
              highlight && highlight.bucket === bIdx && highlight.key === e.key
                ? highlight.state
                : 'normal'
          }))
        );

      const computeHash = (k: string) => {
        let sum = 0;
        for (let i = 0; i < k.length; i++) sum += k.charCodeAt(i);
        return { sum, idx: sum % bucketCount };
      };

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        activeBucket?: number,
        hashCalc?: string,
        highlight?: { bucket: number; key: string; state: HashEntryState['state'] }
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          hashTableState: {
            bucketCount,
            buckets: cloneBuckets(highlight),
            activeBucket,
            hashCalc
          }
        });
      };

      push('Empty Hash Table', `Initialized ${bucketCount} empty buckets [0..${bucketCount - 1}].`, 1, {
        buckets: bucketCount
      });

      for (const item of ops) {
        const key = (item.key || 'k').trim();
        const { sum, idx } = computeHash(key);
        const calcStr = `sum("${key}") = ${sum} → ${sum} % ${bucketCount} = Bucket ${idx}`;

        if (item.op === 'put') {
          const val = Number.isFinite(Number(item.value)) ? Number(item.value) : 1;
          push(
            `Hash("${key}") → Bucket ${idx}`,
            `Compute ${calcStr}. Inspect bucket[${idx}] (${buckets[idx].length} existing items).`,
            7,
            { key, val, idx, sum },
            idx,
            calcStr
          );

          const existing = buckets[idx].find((e) => e.key === key);
          if (existing) {
            existing.value = val;
            push(
              `Update "${key}"`,
              `Key "${key}" already in bucket[${idx}] — overwrite value to ${val}.`,
              9,
              { key, val, idx },
              idx,
              calcStr,
              { bucket: idx, key, state: 'active' }
            );
          } else {
            const hadCollision = buckets[idx].length > 0;
            buckets[idx].push({ key, value: val });
            push(
              hadCollision ? `Chain Collision "${key}"` : `Insert "${key}"`,
              hadCollision
                ? `Bucket[${idx}] already occupied! Append ("${key}": ${val}) to its chain.`
                : `Bucket[${idx}] is empty — insert ("${key}": ${val}).`,
              11,
              { key, val, idx, chainLen: buckets[idx].length },
              idx,
              calcStr,
              { bucket: idx, key, state: 'inserted' }
            );
          }
        } else {
          push(
            `Get("${key}") → Bucket ${idx}`,
            `Compute ${calcStr}. Scan bucket[${idx}] for "${key}".`,
            14,
            { key, idx },
            idx,
            calcStr
          );
          const found = buckets[idx].find((e) => e.key === key);
          if (found) {
            push(
              `Found "${key}" = ${found.value}`,
              `Matched "${key}" in bucket[${idx}]! Return ${found.value}.`,
              16,
              { key, value: found.value, idx },
              idx,
              calcStr,
              { bucket: idx, key, state: 'found' }
            );
          } else {
            push(
              `"${key}" Not Found`,
              `Scanned bucket[${idx}] — "${key}" is not present.`,
              18,
              { key, idx },
              idx,
              calcStr
            );
          }
        }
      }

      return steps;
    }
  },

  {
    id: 'min-heap',
    moduleId: 'dsa',
    title: 'Binary Min-Heap (Priority Queue)',
    level: 'advanced',
    summary: 'Complete binary tree stored in a flat array where every parent is <= its children—synced as Tree + Array.',
    concept:
      'A Min-Heap maps parent/child indices with arithmetic: parent=(i-1)/2, left=2i+1, right=2i+2. Insert appends and sifts up; ExtractMin swaps root with last and sifts down.',
    timeComplexity: 'O(log n) insert/extract · O(1) min',
    spaceComplexity: 'O(n) compact array',
    visualizerKind: 'tree',
    inputConfig: {
      type: 'heap-ops',
      label: 'Min-Heap Operations',
      hint: 'Insert values or ExtractMin() and see both the Tree and underlying Array stay synchronized!'
    },
    defaultInput: {
      operations: [
        { op: 'insert', value: 30 },
        { op: 'insert', value: 18 },
        { op: 'insert', value: 25 },
        { op: 'insert', value: 9 },
        { op: 'insert', value: 14 },
        { op: 'extractMin' }
      ]
    },
    code: {
      go: `func (h *MinHeap) Insert(val int) {
    h.data = append(h.data, val)
    i := len(h.data) - 1
    for i > 0 && h.data[(i-1)/2] > h.data[i] {
        p := (i - 1) / 2
        h.data[i], h.data[p] = h.data[p], h.data[i]
        i = p
    }
}
func (h *MinHeap) ExtractMin() int {
    min := h.data[0]
    h.data[0] = h.data[len(h.data)-1]
    h.data = h.data[:len(h.data)-1]
    i := 0
    for 2*i+1 < len(h.data) {
        c := 2*i + 1
        if c+1 < len(h.data) && h.data[c+1] < h.data[c] { c++ }
        if h.data[i] <= h.data[c] { break }
        h.data[i], h.data[c] = h.data[c], h.data[i]
        i = c
    }
    return min
}`,
      java: `public void insert(int val) {
    data.add(val);
    int i = data.size() - 1;
    while (i > 0 && data.get((i - 1) / 2) > data.get(i)) {
        int p = (i - 1) / 2;
        Collections.swap(data, i, p);
        i = p;
    }
}
public int extractMin() {
    int min = data.get(0);
    data.set(0, data.get(data.size() - 1));
    data.remove(data.size() - 1);
    int i = 0;
    while (2 * i + 1 < data.size()) {
        int c = 2 * i + 1;
        if (c + 1 < data.size() && data.get(c + 1) < data.get(c)) c++;
        if (data.get(i) <= data.get(c)) break;
        Collections.swap(data, i, c);
        i = c;
    }
    return min;
}`,
      csharp: `public void Insert(int val) {
    data.Add(val);
    int i = data.Count - 1;
    while (i > 0 && data[(i - 1) / 2] > data[i]) {
        int p = (i - 1) / 2;
        (data[i], data[p]) = (data[p], data[i]);
        i = p;
    }
}
public int ExtractMin() {
    int min = data[0];
    data[0] = data[^1];
    data.RemoveAt(data.Count - 1);
    int i = 0;
    while (2 * i + 1 < data.Count) {
        int c = 2 * i + 1;
        if (c + 1 < data.Count && data[c + 1] < data[c]) c++;
        if (data[i] <= data[c]) break;
        (data[i], data[c]) = (data[c], data[i]);
        i = c;
    }
    return min;
}`
    },
    lineNotes: {
      go: {
        2: 'Appends new value at the bottom-right leaf slot (end of array).',
        4: 'Checks if child i is smaller than its parent (i-1)/2.',
        6: 'Sift-Up: swaps child with parent to restore min-heap invariant.',
        12: 'Moves the last leaf into root index 0 before sifting down.',
        17: 'Selects the smaller of the left (2i+1) and right (2i+2) children.',
        19: 'Sift-Down: swaps parent with smaller child until heap invariant holds.'
      },
      java: {
        2: 'Appends new value at the bottom-right leaf slot (end of list).',
        4: 'Checks if child i is smaller than its parent (i-1)/2.',
        6: 'Sift-Up: swaps child with parent to restore min-heap invariant.',
        12: 'Moves the last leaf into root index 0 before sifting down.',
        17: 'Selects the smaller of the left (2i+1) and right (2i+2) children.',
        19: 'Sift-Down: swaps parent with smaller child until heap invariant holds.'
      },
      csharp: {
        2: 'Appends new value at the bottom-right leaf slot (end of list).',
        4: 'Checks if child i is smaller than its parent (i-1)/2.',
        6: 'Sift-Up: swaps child with parent to restore min-heap invariant.',
        12: 'Moves the last leaf into root index 0 before sifting down.',
        17: 'Selects the smaller of the left (2i+1) and right (2i+2) children.',
        19: 'Sift-Down: swaps parent with smaller child until heap invariant holds.'
      }
    },
    buildTrace: (input) => {
      const ops: HeapOp[] = Array.isArray(input.operations)
        ? (input.operations as HeapOp[])
        : ([
            { op: 'insert', value: 30 },
            { op: 'insert', value: 18 },
            { op: 'insert', value: 25 },
            { op: 'insert', value: 9 },
            { op: 'insert', value: 14 },
            { op: 'extractMin' }
          ] as HeapOp[]);
      const data: number[] = [];
      const steps: TraceStep[] = [];
      let stepId = 0;

      const toTree = (): { nodes: TreeNodeState[]; rootId: string | null } => {
        if (data.length === 0) return { nodes: [], rootId: null };
        const nodes: TreeNodeState[] = data.map((val, idx) => ({
          id: `h${idx}`,
          value: val,
          leftId: 2 * idx + 1 < data.length ? `h${2 * idx + 1}` : null,
          rightId: 2 * idx + 2 < data.length ? `h${2 * idx + 2}` : null
        }));
        return { nodes, rootId: 'h0' };
      };

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['treeState']>> = {}
      ) => {
        const tree = toTree();
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          treeState: {
            mode: 'heap',
            nodes: tree.nodes,
            rootId: tree.rootId,
            heapArray: [...data],
            ...extras
          }
        });
      };

      push('Empty Min-Heap', 'Start with an empty heap array [].', 1, { size: 0 });

      for (const item of ops) {
        if (item.op === 'insert') {
          data.push(item.value);
          let i = data.length - 1;
          push(
            `Append Leaf ${item.value}`,
            `Append ${item.value} at array index ${i} (bottom-leftmost open slot in tree).`,
            2,
            { val: item.value, i },
            { activeId: `h${i}`, foundId: `h${i}` }
          );

          while (i > 0 && data[Math.floor((i - 1) / 2)] > data[i]) {
            const p = Math.floor((i - 1) / 2);
            push(
              'Heap Violation',
              `Parent data[${p}] (${data[p]}) > child data[${i}] (${data[i]}) — must sift up.`,
              4,
              { i, parent: p, childVal: data[i], parentVal: data[p] },
              { swappedIds: [`h${i}`, `h${p}`] }
            );
            const tmp = data[i];
            data[i] = data[p];
            data[p] = tmp;
            push(
              'Sift-Up Swap',
              `Swapped index ${i} and parent ${p}; ${data[p]} moves up.`,
              6,
              { i: p, val: data[p] },
              { swappedIds: [`h${i}`, `h${p}`], activeId: `h${p}` }
            );
            i = p;
          }
        } else if (data.length > 0) {
          const min = data[0];
          const last = data.pop()!;
          if (data.length > 0) {
            data[0] = last;
            push(
              `ExtractMin (${min})`,
              `Remove root min (${min}) and move last leaf (${last}) to root index 0.`,
              12,
              { extractedMin: min, newRoot: last },
              { activeId: 'h0' }
            );
            let i = 0;
            while (2 * i + 1 < data.length) {
              let c = 2 * i + 1;
              if (c + 1 < data.length && data[c + 1] < data[c]) c++;
              if (data[i] <= data[c]) {
                push(
                  'Heap Restored',
                  `Parent data[${i}] (${data[i]}) <= smaller child data[${c}] (${data[c]}). Stop sift-down.`,
                  18,
                  { i, c },
                  { foundId: `h${i}` }
                );
                break;
              }
              const tmp = data[i];
              data[i] = data[c];
              data[c] = tmp;
              push(
                'Sift-Down Swap',
                `Swap index ${i} (${data[c]}) with smaller child index ${c} (${data[i]}).`,
                19,
                { i, c },
                { swappedIds: [`h${i}`, `h${c}`], activeId: `h${c}` }
              );
              i = c;
            }
          } else {
            push(`ExtractMin (${min})`, `Extracted the final element ${min}; heap is now empty.`, 11, {
              extractedMin: min
            });
          }
        }
      }

      return steps;
    }
  },

  {
    id: 'graph-bfs-dfs',
    moduleId: 'dsa',
    title: 'Graph Traversal (BFS & DFS)',
    level: 'advanced',
    summary: 'Explores connected graph vertices layer-by-layer with a Queue (BFS) or depth-first with a Stack (DFS).',
    concept:
      'Switching only the frontier container between a FIFO Queue (BFS) and a LIFO Stack (DFS) transforms the traversal from shortest-hop level order to deep path exploration.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    visualizerKind: 'graph',
    inputConfig: {
      type: 'graph-traversal',
      label: 'Traversal Mode & Start Node',
      hint: 'Switch between BFS (Queue) and DFS (Stack) to compare how the frontier explores the graph.'
    },
    defaultInput: { mode: 'bfs', start: 'A' },
    code: {
      go: `func Traverse(adj map[string][]string, start string, useBFS bool) []string {
    visited := map[string]bool{start: true}
    frontier := []string{start}
    order := []string{}
    for len(frontier) > 0 {
        var curr string
        if useBFS { curr = frontier[0]; frontier = frontier[1:] } else {
            curr = frontier[len(frontier)-1]; frontier = frontier[:len(frontier)-1]
        }
        order = append(order, curr)
        for _, next := range adj[curr] {
            if !visited[next] {
                visited[next] = true
                frontier = append(frontier, next)
            }
        }
    }
    return order
}`,
      java: `public static List<String> traverse(Map<String, List<String>> adj, String start, boolean useBFS) {
    Set<String> visited = new HashSet<>(); visited.add(start);
    Deque<String> frontier = new ArrayDeque<>(); frontier.add(start);
    List<String> order = new ArrayList<>();
    while (!frontier.isEmpty()) {
        String curr = useBFS ? frontier.pollFirst() : frontier.pollLast();
        order.add(curr);
        for (String next : adj.get(curr)) {
            if (!visited.contains(next)) {
                visited.add(next);
                frontier.addLast(next);
            }
        }
    }
    return order;
}`,
      csharp: `public static List<string> Traverse(Dictionary<string, List<string>> adj, string start, bool useBFS) {
    var visited = new HashSet<string> { start };
    var frontier = new List<string> { start };
    var order = new List<string>();
    while (frontier.Count > 0) {
        string curr = useBFS ? frontier[0] : frontier[^1];
        frontier.RemoveAt(useBFS ? 0 : frontier.Count - 1);
        order.Add(curr);
        foreach (string next in adj[curr]) {
            if (!visited.Contains(next)) {
                visited.Add(next);
                frontier.Add(next);
            }
        }
    }
    return order;
}`
    },
    lineNotes: {
      go: {
        2: 'Marks start vertex visited immediately when queued/pushed to avoid duplicates.',
        7: 'BFS pops from the FRONT (Queue); DFS pops from the BACK (Stack).',
        10: 'Records curr in the final traversal discovery order.',
        12: 'Checks each neighbor of curr to see if it has been visited yet.',
        14: 'Pushes newly discovered neighbor onto the frontier.'
      },
      java: {
        2: 'Marks start vertex visited immediately when added to frontier.',
        6: 'BFS polls front (Queue); DFS polls last (Stack).',
        7: 'Records curr in the final traversal discovery order.',
        9: 'Checks each neighbor of curr to see if it has been visited yet.',
        11: 'Adds newly discovered neighbor to the frontier.'
      },
      csharp: {
        2: 'Marks start vertex visited immediately when added to frontier.',
        6: 'BFS reads index 0 (Queue); DFS reads ^1 (Stack).',
        8: 'Records curr in the final traversal discovery order.',
        10: 'Checks each neighbor of curr to see if it has been visited yet.',
        12: 'Adds newly discovered neighbor to the frontier.'
      }
    },
    buildTrace: (input) => {
      const nodes = [
        { id: 'A', label: 'A', x: 110, y: 150 },
        { id: 'B', label: 'B', x: 235, y: 65 },
        { id: 'C', label: 'C', x: 235, y: 235 },
        { id: 'D', label: 'D', x: 375, y: 65 },
        { id: 'E', label: 'E', x: 375, y: 165 },
        { id: 'F', label: 'F', x: 495, y: 235 }
      ];
      const edges = [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
        { from: 'B', to: 'D' },
        { from: 'B', to: 'E' },
        { from: 'C', to: 'E' },
        { from: 'C', to: 'F' },
        { from: 'D', to: 'E' },
        { from: 'E', to: 'F' }
      ];
      const adj: Record<string, string[]> = {};
      for (const n of nodes) adj[n.id] = [];
      for (const e of edges) {
        adj[e.from].push(e.to);
        adj[e.to].push(e.from);
      }

      const useBFS = input.mode !== 'dfs';
      const start = typeof input.start === 'string' && adj[input.start] ? input.start : 'A';
      const visited = new Set<string>([start]);
      const frontier: string[] = [start];
      const order: string[] = [];
      const steps: TraceStep[] = [];
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineMap: { go: number; java: number; csharp: number },
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['graphState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: lineMap,
          variables: vars,
          graphState: {
            nodes,
            edges,
            visited: Array.from(visited),
            frontier: [...frontier],
            order: [...order],
            frontierLabel: useBFS ? 'Queue (FIFO)' : 'Stack (LIFO)',
            ...extras
          }
        });
      };

      push(
        `Start ${useBFS ? 'BFS' : 'DFS'} at ${start}`,
        `Mark ${start} visited and place it in the ${useBFS ? 'Queue' : 'Stack'}.`,
        { go: 2, java: 2, csharp: 2 },
        { mode: useBFS ? 'BFS' : 'DFS', start }
      );

      while (frontier.length > 0) {
        const curr = useBFS ? frontier.shift()! : frontier.pop()!;
        order.push(curr);
        push(
          `Visit ${curr}`,
          `${useBFS ? 'Dequeue front' : 'Pop top'} node ${curr} and append to traversal order [${order.join(' → ')}].`,
          { go: 10, java: 7, csharp: 8 },
          { curr, order: order.join(' → ') },
          { current: curr }
        );

        for (const next of adj[curr]) {
          if (!visited.has(next)) {
            visited.add(next);
            frontier.push(next);
            push(
              `Discover Neighbor ${next}`,
              `Edge ${curr} — ${next}: ${next} is unvisited → mark visited and push onto ${useBFS ? 'Queue' : 'Stack'}.`,
              { go: 14, java: 11, csharp: 12 },
              { curr, next, frontier: frontier.join(', ') },
              { current: curr, activeEdge: [curr, next] }
            );
          }
        }
      }

      push(
        'Traversal Complete',
        `${useBFS ? 'BFS' : 'DFS'} order: ${order.join(' → ')}.`,
        { go: 18, java: 15, csharp: 16 },
        { order: order.join(' → ') }
      );
      return steps;
    }
  }
];
