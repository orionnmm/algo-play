import type { LessonMeta, LinkedListNodeState, TraceStep } from '../../types/learning';

export type LinearOp =
  | { op: 'push'; value: number }
  | { op: 'pop' }
  | { op: 'peek' }
  | { op: 'enqueue'; value: number }
  | { op: 'dequeue' }
  | { op: 'prepend'; value: number }
  | { op: 'append'; value: number }
  | { op: 'delete'; value: number };

export const LINEAR_DSA_LESSONS: LessonMeta[] = [
  {
    id: 'array-two-pointers',
    moduleId: 'dsa',
    title: 'Arrays & Two Pointers (Pair Sum)',
    level: 'basic',
    summary: 'Uses left and right index pointers on a sorted contiguous array to find a target sum in O(n) time.',
    concept:
      'Because array elements occupy contiguous memory with O(1) random access, two pointers starting at 0 and n-1 can converge inward based on whether arr[left] + arr[right] is too small or too large.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    visualizerKind: 'search',
    inputConfig: {
      type: 'array-target',
      label: 'Sorted Array & Target Sum',
      hint: 'Change values or target sum to watch left and right pointers converge.'
    },
    defaultInput: { values: [2, 7, 11, 15, 19, 24, 31], target: 26 },
    code: {
      go: `func TwoSumSorted(arr []int, target int) (int, int) {
    left, right := 0, len(arr)-1
    for left < right {
        sum := arr[left] + arr[right]
        if sum == target {
            return left, right
        } else if sum < target {
            left++
        } else {
            right--
        }
    }
    return -1, -1
}`,
      java: `public static int[] twoSumSorted(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) {
            return new int[]{left, right};
        } else if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return new int[]{-1, -1};
}`,
      csharp: `public static (int, int) TwoSumSorted(int[] arr, int target) {
    int left = 0, right = arr.Length - 1;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum == target) {
            return (left, right);
        } else if (sum < target) {
            left++;
        } else {
            right--;
        }
    }
    return (-1, -1);
}`
    },
    lineNotes: {
      go: {
        2: 'Places left at index 0 (smallest) and right at n-1 (largest).',
        4: 'Computes the candidate pair sum in O(1) array indexing.',
        6: 'Returns both indices as soon as sum equals target.',
        8: 'Sum is too small, so advance left++ to increase the sum.',
        10: 'Sum is too large, so decrement right-- to decrease the sum.'
      },
      java: {
        2: 'Places left at index 0 (smallest) and right at n-1 (largest).',
        4: 'Computes the candidate pair sum in O(1) array indexing.',
        6: 'Returns both indices as soon as sum equals target.',
        8: 'Sum is too small, so advance left++ to increase the sum.',
        10: 'Sum is too large, so decrement right-- to decrease the sum.'
      },
      csharp: {
        2: 'Places left at index 0 (smallest) and right at n-1 (largest).',
        4: 'Computes the candidate pair sum in O(1) array indexing.',
        6: 'Returns both indices as soon as sum equals target.',
        8: 'Sum is too small, so advance left++ to increase the sum.',
        10: 'Sum is too large, so decrement right-- to decrease the sum.'
      }
    },
    buildTrace: (input) => {
      const raw = Array.isArray(input.values) ? input.values.map(Number).filter(Number.isFinite) : [2, 7, 11, 15, 19, 24, 31];
      const arr = (raw.length >= 3 ? raw.slice(0, 10) : [2, 7, 11, 15, 19, 24, 31]).sort((a, b) => a - b);
      const target = Number.isFinite(Number(input.target)) ? Number(input.target) : 26;
      const steps: TraceStep[] = [];
      let stepId = 0;
      let left = 0;
      let right = arr.length - 1;

      const eliminated = (l: number, r: number) => arr.map((_, i) => i).filter((i) => i < l || i > r);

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
            eliminated: eliminated(left, right),
            ...extras
          }
        });
      };

      push('Initialize Pointers', `Start left = 0 (${arr[0]}) and right = ${right} (${arr[right]}) for target ${target}.`, 2, {
        left,
        right,
        target
      }, { pointers: { left, right } });

      while (left < right) {
        const sum = arr[left] + arr[right];
        push(
          'Compute Pair Sum',
          `sum = arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${sum} (target ${target}).`,
          4,
          { left, right, sum, target },
          { comparing: [left, right], pointers: { left, right } }
        );

        if (sum === target) {
          push(
            'Pair Found!',
            `sum == ${target}! Return pair (${left}, ${right}) with values (${arr[left]}, ${arr[right]}).`,
            6,
            { left, right, sum, target },
            { sorted: [left, right], pointers: { left, right } }
          );
          return steps;
        } else if (sum < target) {
          left++;
          push(
            'Move Left Inward',
            `sum (${sum}) < target (${target}), so increment left to ${left} for a larger value.`,
            8,
            { left, right, target },
            { eliminated: eliminated(left, right), pointers: { left, right } }
          );
        } else {
          right--;
          push(
            'Move Right Inward',
            `sum (${sum}) > target (${target}), so decrement right to ${right} for a smaller value.`,
            10,
            { left, right, target },
            { eliminated: eliminated(left, right), pointers: { left, right } }
          );
        }
      }

      push('No Pair Found', 'Pointers met without finding target sum. Return (-1, -1).', 13, { left, right, target });
      return steps;
    }
  },

  {
    id: 'stack-lifo',
    moduleId: 'dsa',
    title: 'Stack (LIFO)',
    level: 'basic',
    summary: 'Last-In, First-Out linear structure supporting O(1) Push, Pop, and Peek at the top.',
    concept:
      'A Stack restricts insertions and removals to one end (the TOP). It powers function call frames, undo/redo history, expression parsing, and DFS.',
    timeComplexity: 'O(1) push / pop / peek',
    spaceComplexity: 'O(n)',
    visualizerKind: 'stack',
    inputConfig: {
      type: 'stack-ops',
      label: 'Interactive Stack Operations',
      hint: 'Push values, Pop from the top, or Peek to watch the stack tower and code lines update.'
    },
    defaultInput: {
      operations: [
        { op: 'push', value: 12 },
        { op: 'push', value: 25 },
        { op: 'push', value: 40 },
        { op: 'peek' },
        { op: 'pop' },
        { op: 'push', value: 99 }
      ]
    },
    code: {
      go: `type Stack struct { items []int }

func (s *Stack) Push(val int) {
    s.items = append(s.items, val)
}
func (s *Stack) Pop() (int, bool) {
    if len(s.items) == 0 { return 0, false }
    top := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return top, true
}
func (s *Stack) Peek() (int, bool) {
    if len(s.items) == 0 { return 0, false }
    return s.items[len(s.items)-1], true
}`,
      java: `class IntStack {
    private List<Integer> items = new ArrayList<>();
    public void push(int val) {
        items.add(val);
    }
    public Integer pop() {
        if (items.isEmpty()) return null;
        int top = items.get(items.size() - 1);
        items.remove(items.size() - 1);
        return top;
    }
    public Integer peek() {
        if (items.isEmpty()) return null;
        return items.get(items.size() - 1);
    }
}`,
      csharp: `class IntStack {
    private List<int> items = new List<int>();
    public void Push(int val) {
        items.Add(val);
    }
    public int? Pop() {
        if (items.Count == 0) return null;
        int top = items[^1];
        items.RemoveAt(items.Count - 1);
        return top;
    }
    public int? Peek() {
        if (items.Count == 0) return null;
        return items[^1];
    }
}`
    },
    lineNotes: {
      go: {
        4: 'Appends val onto the top of the underlying slice in O(1) amortized time.',
        7: 'Guards against underflow when the stack is empty.',
        8: 'Reads the top element at index len-1 before removing it.',
        9: 'Shrinks the slice by 1 to pop the top frame.',
        14: 'Returns the top value without mutating the stack.'
      },
      java: {
        4: 'Appends val onto the top of the backing ArrayList in O(1) amortized time.',
        7: 'Guards against underflow when the stack is empty.',
        8: 'Reads the top element at index size-1.',
        9: 'Removes the top element from the end of the list.',
        14: 'Returns the top value without removing it.'
      },
      csharp: {
        4: 'Appends val onto the top of the backing List<int> in O(1) amortized time.',
        7: 'Guards against underflow when the stack is empty.',
        8: 'Reads the top element using ^1 index-from-end syntax.',
        9: 'Removes the last element in O(1) time.',
        14: 'Returns the top element without mutating the stack.'
      }
    },
    buildTrace: (input) => {
      const ops: LinearOp[] = Array.isArray(input.operations)
        ? (input.operations as LinearOp[])
        : ([
            { op: 'push', value: 12 },
            { op: 'push', value: 25 },
            { op: 'push', value: 40 },
            { op: 'peek' },
            { op: 'pop' },
            { op: 'push', value: 99 }
          ] as LinearOp[]);
      const stack: number[] = [];
      const steps: TraceStep[] = [];
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['stackQueueState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          stackQueueState: {
            mode: 'stack',
            items: [...stack],
            ...extras
          }
        });
      };

      push('Empty Stack', 'Start with an empty LIFO Stack (size = 0).', 1, { size: 0 });

      for (const item of ops) {
        if (item.op === 'push') {
          stack.push(item.value);
          push(
            `Push(${item.value})`,
            `Push ${item.value} onto the top of the stack. New TOP index is ${stack.length - 1}.`,
            4,
            { val: item.value, size: stack.length, top: item.value },
            { highlightIndex: stack.length - 1, action: 'push', actionValue: item.value }
          );
        } else if (item.op === 'pop') {
          if (stack.length === 0) {
            push('Pop Underflow', 'Stack is empty — Pop() guards against underflow and returns empty/null.', 7, { size: 0 }, { action: 'error' });
          } else {
            const top = stack[stack.length - 1];
            push(
              `Read Top (${top})`,
              `Inspect TOP element (${top}) before popping it from index ${stack.length - 1}.`,
              8,
              { top, size: stack.length },
              { highlightIndex: stack.length - 1, action: 'pop', actionValue: top }
            );
            stack.pop();
            push(
              `Popped ${top}`,
              `Removed ${top} from the stack. ${stack.length > 0 ? `New TOP is ${stack[stack.length - 1]}.` : 'Stack is now empty.'}`,
              9,
              { popped: top, size: stack.length },
              { highlightIndex: stack.length - 1, action: 'pop', actionValue: top }
            );
          }
        } else if (item.op === 'peek') {
          if (stack.length === 0) {
            push('Peek Empty', 'Stack is empty — Peek() returns empty/null.', 13, { size: 0 }, { action: 'error' });
          } else {
            const top = stack[stack.length - 1];
            push(
              `Peek() → ${top}`,
              `Peek reads TOP value (${top}) without modifying the stack.`,
              14,
              { top, size: stack.length },
              { highlightIndex: stack.length - 1, action: 'peek', actionValue: top }
            );
          }
        }
      }

      return steps;
    }
  },

  {
    id: 'queue-fifo',
    moduleId: 'dsa',
    title: 'Queue (FIFO)',
    level: 'basic',
    summary: 'First-In, First-Out linear structure where items enter at the Rear and exit from the Front.',
    concept:
      'A Queue preserves arrival order. Enqueue adds to the rear, and Dequeue removes from the front—making it ideal for BFS, job schedulers, and message buffers.',
    timeComplexity: 'O(1) enqueue / dequeue (ring/list)',
    spaceComplexity: 'O(n)',
    visualizerKind: 'queue',
    inputConfig: {
      type: 'queue-ops',
      label: 'Interactive Queue Operations',
      hint: 'Enqueue at the rear, Dequeue from the front, or Peek the head item.'
    },
    defaultInput: {
      operations: [
        { op: 'enqueue', value: 10 },
        { op: 'enqueue', value: 24 },
        { op: 'enqueue', value: 37 },
        { op: 'peek' },
        { op: 'dequeue' },
        { op: 'enqueue', value: 52 }
      ]
    },
    code: {
      go: `type Queue struct { items []int }

func (q *Queue) Enqueue(val int) {
    q.items = append(q.items, val)
}
func (q *Queue) Dequeue() (int, bool) {
    if len(q.items) == 0 { return 0, false }
    front := q.items[0]
    q.items = q.items[1:]
    return front, true
}
func (q *Queue) Peek() (int, bool) {
    if len(q.items) == 0 { return 0, false }
    return q.items[0], true
}`,
      java: `class IntQueue {
    private Deque<Integer> items = new ArrayDeque<>();
    public void enqueue(int val) {
        items.addLast(val);
    }
    public Integer dequeue() {
        if (items.isEmpty()) return null;
        int front = items.peekFirst();
        items.removeFirst();
        return front;
    }
    public Integer peek() {
        if (items.isEmpty()) return null;
        return items.peekFirst();
    }
}`,
      csharp: `class IntQueue {
    private Queue<int> items = new Queue<int>();
    public void Enqueue(int val) {
        items.Enqueue(val);
    }
    public int? Dequeue() {
        if (items.Count == 0) return null;
        int front = items.Peek();
        items.Dequeue();
        return front;
    }
    public int? Peek() {
        if (items.Count == 0) return null;
        return items.Peek();
    }
}`
    },
    lineNotes: {
      go: {
        4: 'Appends val to the REAR of the queue.',
        7: 'Checks for empty queue before dequeuing.',
        8: 'Reads the oldest element at index 0 (FRONT).',
        9: 'Advances the front slice past index 0.',
        14: 'Peeks at the FRONT element without removing it.'
      },
      java: {
        4: 'Appends val to the tail (REAR) of ArrayDeque in O(1).',
        7: 'Checks for empty queue before dequeuing.',
        8: 'Reads the oldest element at the FRONT of the deque.',
        9: 'Removes the FRONT element in O(1).',
        14: 'Peeks at the FRONT element without removing it.'
      },
      csharp: {
        4: 'Enqueues val at the REAR of the ring-buffered Queue<int> in O(1).',
        7: 'Checks for empty queue before dequeuing.',
        8: 'Reads the FRONT element.',
        9: 'Removes the FRONT element in O(1).',
        14: 'Peeks at the FRONT element without removing it.'
      }
    },
    buildTrace: (input) => {
      const ops: LinearOp[] = Array.isArray(input.operations)
        ? (input.operations as LinearOp[])
        : ([
            { op: 'enqueue', value: 10 },
            { op: 'enqueue', value: 24 },
            { op: 'enqueue', value: 37 },
            { op: 'peek' },
            { op: 'dequeue' },
            { op: 'enqueue', value: 52 }
          ] as LinearOp[]);
      const queue: number[] = [];
      const steps: TraceStep[] = [];
      let stepId = 0;

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['stackQueueState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          stackQueueState: {
            mode: 'queue',
            items: [...queue],
            ...extras
          }
        });
      };

      push('Empty Queue', 'Start with an empty FIFO Queue.', 1, { size: 0 });

      for (const item of ops) {
        if (item.op === 'enqueue') {
          queue.push(item.value);
          push(
            `Enqueue(${item.value})`,
            `Insert ${item.value} at the REAR (index ${queue.length - 1}).`,
            4,
            { val: item.value, size: queue.length, front: queue[0], rear: item.value },
            { highlightIndex: queue.length - 1, action: 'enqueue', actionValue: item.value }
          );
        } else if (item.op === 'dequeue') {
          if (queue.length === 0) {
            push('Dequeue Underflow', 'Queue is empty — cannot dequeue.', 7, { size: 0 }, { action: 'error' });
          } else {
            const front = queue[0];
            push(
              `Read Front (${front})`,
              `Inspect FRONT element (${front}) at index 0 before removal.`,
              8,
              { front, size: queue.length },
              { highlightIndex: 0, action: 'dequeue', actionValue: front }
            );
            queue.shift();
            push(
              `Dequeued ${front}`,
              `Removed ${front} from FRONT. ${queue.length > 0 ? `New FRONT is ${queue[0]}.` : 'Queue is now empty.'}`,
              9,
              { dequeued: front, size: queue.length },
              { highlightIndex: queue.length > 0 ? 0 : undefined, action: 'dequeue', actionValue: front }
            );
          }
        } else if (item.op === 'peek') {
          if (queue.length === 0) {
            push('Peek Empty', 'Queue is empty — Peek() returns empty/null.', 13, { size: 0 }, { action: 'error' });
          } else {
            const front = queue[0];
            push(
              `Peek() → ${front}`,
              `Peek returns FRONT item (${front}) without removing it.`,
              14,
              { front, size: queue.length },
              { highlightIndex: 0, action: 'peek', actionValue: front }
            );
          }
        }
      }

      return steps;
    }
  },

  {
    id: 'singly-linked-list',
    moduleId: 'dsa',
    title: 'Singly Linked List',
    level: 'intermediate',
    summary: 'Dynamic chain of nodes where each node stores data and a next pointer—mastering pointer rewiring.',
    concept:
      'Unlike arrays, Linked Lists do not require contiguous memory. Prepending at head is O(1), while appending at tail or deleting a target walks curr/prev pointers across nodes.',
    timeComplexity: 'O(1) prepend · O(n) append/delete',
    spaceComplexity: 'O(n)',
    visualizerKind: 'linked-list',
    inputConfig: {
      type: 'linked-list-ops',
      label: 'Linked List Operations',
      hint: 'Prepend, Append, or Delete nodes and observe head, prev, and curr pointer rewiring.'
    },
    defaultInput: {
      operations: [
        { op: 'append', value: 14 },
        { op: 'append', value: 28 },
        { op: 'prepend', value: 7 },
        { op: 'append', value: 42 },
        { op: 'delete', value: 28 }
      ]
    },
    code: {
      go: `func (l *LinkedList) Prepend(val int) {
    node := &Node{Val: val, Next: l.Head}
    l.Head = node
}
func (l *LinkedList) Append(val int) {
    node := &Node{Val: val}
    if l.Head == nil { l.Head = node; return }
    curr := l.Head
    for curr.Next != nil { curr = curr.Next }
    curr.Next = node
}
func (l *LinkedList) Delete(val int) {
    if l.Head == nil { return }
    if l.Head.Val == val { l.Head = l.Head.Next; return }
    prev, curr := l.Head, l.Head.Next
    for curr != nil && curr.Val != val {
        prev, curr = curr, curr.Next
    }
    if curr != nil { prev.Next = curr.Next }
}`,
      java: `public void prepend(int val) {
    Node node = new Node(val, this.head);
    this.head = node;
}
public void append(int val) {
    Node node = new Node(val);
    if (this.head == null) { this.head = node; return; }
    Node curr = this.head;
    while (curr.next != null) { curr = curr.next; }
    curr.next = node;
}
public void delete(int val) {
    if (this.head == null) return;
    if (this.head.val == val) { this.head = this.head.next; return; }
    Node prev = this.head, curr = this.head.next;
    while (curr != null && curr.val != val) {
        prev = curr; curr = curr.next;
    }
    if (curr != null) { prev.next = curr.next; }
}`,
      csharp: `public void Prepend(int val) {
    var node = new Node(val, Head);
    Head = node;
}
public void Append(int val) {
    var node = new Node(val);
    if (Head == null) { Head = node; return; }
    var curr = Head;
    while (curr.Next != null) { curr = curr.Next; }
    curr.Next = node;
}
public void Delete(int val) {
    if (Head == null) return;
    if (Head.Val == val) { Head = Head.Next; return; }
    Node? prev = Head, curr = Head.Next;
    while (curr != null && curr.Val != val) {
        prev = curr; curr = curr.Next;
    }
    if (curr != null) { prev.Next = curr.Next; }
}`
    },
    lineNotes: {
      go: {
        2: 'Creates new node whose Next points to the current Head.',
        3: 'Moves Head pointer to the new node in O(1).',
        9: 'Walks curr along Next pointers until reaching the tail node.',
        10: 'Links tail.Next to the newly allocated node.',
        17: 'Advances (prev, curr) together while searching for target val.',
        19: 'Bypasses curr by wiring prev.Next directly to curr.Next.'
      },
      java: {
        2: 'Creates new node whose next points to the current head.',
        3: 'Moves head pointer to the new node in O(1).',
        9: 'Walks curr along next pointers until reaching the tail node.',
        10: 'Links tail.next to the newly allocated node.',
        17: 'Advances (prev, curr) together while searching for target val.',
        19: 'Bypasses curr by wiring prev.next directly to curr.next.'
      },
      csharp: {
        2: 'Creates new node whose Next points to the current Head.',
        3: 'Moves Head pointer to the new node in O(1).',
        9: 'Walks curr along Next pointers until reaching the tail node.',
        10: 'Links tail.Next to the newly allocated node.',
        17: 'Advances (prev, curr) together while searching for target val.',
        19: 'Bypasses curr by wiring prev.Next directly to curr.Next.'
      }
    },
    buildTrace: (input) => {
      const ops = Array.isArray(input.operations)
        ? (input.operations as LinearOp[])
        : [
            { op: 'append', value: 14 },
            { op: 'append', value: 28 },
            { op: 'prepend', value: 7 },
            { op: 'append', value: 42 },
            { op: 'delete', value: 28 }
          ];

      const nodesMap = new Map<string, LinkedListNodeState>();
      let headId: string | null = null;
      let uid = 1;
      const steps: TraceStep[] = [];
      let stepId = 0;

      const snapshotNodes = (): LinkedListNodeState[] => {
        const list: LinkedListNodeState[] = [];
        let cur = headId;
        let guard = 0;
        while (cur && guard < 30) {
          const n = nodesMap.get(cur);
          if (!n) break;
          list.push({ ...n });
          cur = n.nextId;
          guard++;
        }
        return list;
      };

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        pointers: Record<string, string | null> = {},
        highlightedIds: string[] = []
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          linkedListState: {
            nodes: snapshotNodes(),
            headId,
            pointers: { head: headId, ...pointers },
            highlightedIds
          }
        });
      };

      push('Empty Linked List', 'Start with head = null.', 1, { length: 0 });

      for (const item of ops) {
        if (item.op === 'prepend') {
          const id = `n${uid++}`;
          const newNode: LinkedListNodeState = { id, value: item.value, nextId: headId };
          nodesMap.set(id, newNode);
          headId = id;
          push(
            `Prepend(${item.value})`,
            `Allocate node(${item.value}), point node.next → old head, and update head to ${item.value}.`,
            3,
            { val: item.value, head: item.value },
            { new: id },
            [id]
          );
        } else if (item.op === 'append') {
          const id = `n${uid++}`;
          const newNode: LinkedListNodeState = { id, value: item.value, nextId: null };
          nodesMap.set(id, newNode);
          if (!headId) {
            headId = id;
            push(
              `Append(${item.value}) at Head`,
              `List was empty, so set head = node(${item.value}).`,
              7,
              { val: item.value },
              {},
              [id]
            );
          } else {
            let currId: string = headId;
            push(
              `Start Append(${item.value})`,
              `Set curr = head (${nodesMap.get(currId)?.value}) and walk to the tail.`,
              8,
              { val: item.value, curr: nodesMap.get(currId)!.value },
              { curr: currId },
              [currId]
            );
            while (nodesMap.get(currId)?.nextId) {
              currId = nodesMap.get(currId)!.nextId!;
              push(
                'Advance curr',
                `curr.next != null, advance curr → ${nodesMap.get(currId)!.value}.`,
                9,
                { curr: nodesMap.get(currId)!.value },
                { curr: currId },
                [currId]
              );
            }
            nodesMap.get(currId)!.nextId = id;
            push(
              `Link Tail → ${item.value}`,
              `Reached tail (${nodesMap.get(currId)!.value}). Set curr.next = node(${item.value}).`,
              10,
              { val: item.value, tail: nodesMap.get(currId)!.value },
              { curr: currId },
              [currId, id]
            );
          }
        } else if (item.op === 'delete') {
          if (!headId) {
            push(`Delete(${item.value})`, 'List is empty — nothing to delete.', 13, { val: item.value });
            continue;
          }
          const headNode: LinkedListNodeState = nodesMap.get(headId)!;
          if (headNode.value === item.value) {
            headId = headNode.nextId;
            nodesMap.delete(headNode.id);
            push(
              `Delete Head (${item.value})`,
              `Head matched ${item.value}; move head = head.next.`,
              14,
              { deleted: item.value },
              {},
              headId ? [headId] : []
            );
          } else {
            let prevId: string | null = headId;
            let currId: string | null = headNode.nextId;
            push(
              `Search Delete(${item.value})`,
              `Start prev = ${headNode.value}, curr = ${currId ? nodesMap.get(currId)!.value : 'null'}.`,
              15,
              { target: item.value, prev: headNode.value },
              { prev: prevId, curr: currId },
              currId ? [prevId, currId] : [prevId]
            );

            while (currId && nodesMap.get(currId)!.value !== item.value) {
              prevId = currId;
              currId = nodesMap.get(currId)!.nextId;
              push(
                'Advance prev & curr',
                `Not a match yet; advance prev → ${nodesMap.get(prevId)!.value}, curr → ${currId ? nodesMap.get(currId)!.value : 'null'}.`,
                17,
                { target: item.value, prev: nodesMap.get(prevId)!.value },
                { prev: prevId, curr: currId },
                currId ? [prevId, currId] : [prevId]
              );
            }

            if (currId) {
              const targetNode = nodesMap.get(currId)!;
              nodesMap.get(prevId!)!.nextId = targetNode.nextId;
              nodesMap.delete(currId);
              push(
                `Unlink ${item.value}`,
                `Found ${item.value}! Rewire prev.next = curr.next, bypassing ${item.value}.`,
                19,
                { deleted: item.value, prev: nodesMap.get(prevId!)!.value },
                { prev: prevId },
                [prevId!]
              );
            } else {
              push(`Value ${item.value} Not Found`, `Reached null without finding ${item.value}.`, 19, {
                target: item.value
              });
            }
          }
        }
      }

      return steps;
    }
  }
];
