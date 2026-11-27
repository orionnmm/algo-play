import type { LessonMeta, TraceStep } from '../../types/learning';

function parseSortedArray(raw: unknown, fallback: number[]): number[] {
  if (Array.isArray(raw)) {
    const nums = raw.map((n) => Number(n)).filter((n) => Number.isFinite(n));
    if (nums.length >= 3) {
      return [...nums.slice(0, 12)].sort((a, b) => a - b);
    }
  }
  return fallback;
}

export const SEARCHING_AND_ADVANCED_ALGO_LESSONS: LessonMeta[] = [
  {
    id: 'binary-search',
    moduleId: 'algorithms',
    title: 'Binary Search',
    level: 'basic',
    summary: 'Halves a sorted search space every step by comparing the target against the middle index.',
    concept:
      'Binary Search maintains inclusive bounds [low..high]. At each iteration it inspects mid = low + (high-low)/2 and discards half of the remaining elements.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1) iterative',
    visualizerKind: 'search',
    inputConfig: {
      type: 'array-target',
      label: 'Sorted Array & Target',
      hint: 'Array is automatically kept sorted. Change the target to test found vs not-found paths.'
    },
    defaultInput: { values: [4, 9, 14, 21, 27, 33, 42, 56, 68], target: 42 },
    code: {
      go: `func BinarySearch(arr []int, target int) int {
    low, high := 0, len(arr)-1
    for low <= high {
        mid := low + (high-low)/2
        if arr[mid] == target {
            return mid
        } else if arr[mid] < target {
            low = mid + 1
        } else {
            high = mid - 1
        }
    }
    return -1
}`,
      java: `public static int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`,
      csharp: `public static int BinarySearch(int[] arr, int target) {
    int low = 0, high = arr.Length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}`
    },
    lineNotes: {
      go: {
        2: 'Initializes search bounds [low..high] spanning the full sorted array.',
        4: 'Computes overflow-safe midpoint mid = low + (high - low) / 2.',
        5: 'Checks if arr[mid] matches target.',
        8: 'Target is larger: eliminates left half [low..mid] by setting low = mid + 1.',
        10: 'Target is smaller: eliminates right half [mid..high] by setting high = mid - 1.'
      },
      java: {
        2: 'Initializes search bounds [low..high] spanning the full sorted array.',
        4: 'Computes overflow-safe midpoint mid = low + (high - low) / 2.',
        5: 'Checks if arr[mid] matches target.',
        8: 'Target is larger: eliminates left half [low..mid] by setting low = mid + 1.',
        10: 'Target is smaller: eliminates right half [mid..high] by setting high = mid - 1.'
      },
      csharp: {
        2: 'Initializes search bounds [low..high] spanning the full sorted array.',
        4: 'Computes overflow-safe midpoint mid = low + (high - low) / 2.',
        5: 'Checks if arr[mid] matches target.',
        8: 'Target is larger: eliminates left half [low..mid] by setting low = mid + 1.',
        10: 'Target is smaller: eliminates right half [mid..high] by setting high = mid - 1.'
      }
    },
    buildTrace: (input) => {
      const arr = parseSortedArray(input.values, [4, 9, 14, 21, 27, 33, 42, 56, 68]);
      const target = Number.isFinite(Number(input.target)) ? Number(input.target) : 42;
      const steps: TraceStep[] = [];
      let stepId = 0;

      let low = 0;
      let high = arr.length - 1;

      const eliminatedIndices = (l: number, h: number) =>
        arr.map((_, idx) => idx).filter((idx) => idx < l || idx > h);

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
            eliminated: eliminatedIndices(low, high),
            ...extras
          }
        });
      };

      push('Initialize Bounds', `Search for target = ${target} across indices 0..${high}.`, 2, { low, high, target }, {
        pointers: { low, high }
      });

      while (low <= high) {
        const mid = low + Math.floor((high - low) / 2);
        push(
          'Compute Midpoint',
          `mid = ${low} + (${high} - ${low}) / 2 = ${mid} (arr[${mid}] = ${arr[mid]}).`,
          4,
          { low, mid, high, target, 'arr[mid]': arr[mid] },
          { comparing: [mid], pointers: { low, mid, high } }
        );

        if (arr[mid] === target) {
          push(
            'Target Found!',
            `arr[${mid}] (${arr[mid]}) == target (${target}). Return index ${mid}!`,
            6,
            { low, mid, high, target, result: mid },
            { foundIndex: mid, pointers: { mid } }
          );
          return steps;
        } else if (arr[mid] < target) {
          low = mid + 1;
          push(
            'Discard Left Half',
            `arr[${mid}] (${arr[mid]}) < ${target}, so discard indices 0..${mid} and set low = ${low}.`,
            8,
            { low, high, target },
            { eliminated: eliminatedIndices(low, high), pointers: low <= high ? { low, high } : {} }
          );
        } else {
          high = mid - 1;
          push(
            'Discard Right Half',
            `arr[${mid}] (${arr[mid]}) > ${target}, so discard indices ${mid}..${arr.length - 1} and set high = ${high}.`,
            10,
            { low, high, target },
            { eliminated: eliminatedIndices(low, high), pointers: low <= high ? { low, high } : {} }
          );
        }
      }

      push(
        'Not Found',
        `low (${low}) > high (${high}) — search space is empty. Return -1.`,
        13,
        { low, high, target, result: -1 },
        { eliminated: arr.map((_, idx) => idx) }
      );
      return steps;
    }
  },

  {
    id: 'coin-change-dp',
    moduleId: 'algorithms',
    title: 'Coin Change (1D Dynamic Programming)',
    level: 'advanced',
    summary: 'Fills a bottom-up DP table dp[0..amount] to find the minimum number of coins needed to make each amount.',
    concept:
      'Bottom-up DP avoids exponential recursion by computing optimal subproblems dp[1], dp[2], ... up to dp[amount], transitioning via dp[a] = min(dp[a], 1 + dp[a - coin]).',
    timeComplexity: 'O(amount × coins)',
    spaceComplexity: 'O(amount)',
    visualizerKind: 'dp-table',
    inputConfig: {
      type: 'dp-coins',
      label: 'Target Amount & Coins',
      hint: 'Watch each subproblem cell dp[a] pull from 1 + dp[a - coin].'
    },
    defaultInput: { amount: 11, coins: [1, 3, 4] },
    code: {
      go: `func CoinChange(coins []int, amount int) int {
    dp := make([]int, amount+1)
    for i := 1; i <= amount; i++ { dp[i] = amount + 1 }
    dp[0] = 0
    for a := 1; a <= amount; a++ {
        for _, c := range coins {
            if a-c >= 0 && 1+dp[a-c] < dp[a] {
                dp[a] = 1 + dp[a-c]
            }
        }
    }
    if dp[amount] > amount { return -1 }
    return dp[amount]
}`,
      java: `public static int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (a - c >= 0 && 1 + dp[a - c] < dp[a]) {
                dp[a] = 1 + dp[a - c];
            }
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      csharp: `public static int CoinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Array.Fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        foreach (int c in coins) {
            if (a - c >= 0 && 1 + dp[a - c] < dp[a]) {
                dp[a] = 1 + dp[a - c];
            }
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
    },
    lineNotes: {
      go: {
        3: 'Initializes all dp[1..amount] cells to sentinel INF (amount + 1).',
        4: 'Base case: 0 coins are required to make amount 0.',
        7: 'Checks whether taking coin c improves dp[a] via subproblem dp[a - c].',
        8: 'Updates dp[a] = 1 + dp[a - c] when a smaller coin count is found.'
      },
      java: {
        3: 'Initializes all dp[1..amount] cells to sentinel INF (amount + 1).',
        4: 'Base case: 0 coins are required to make amount 0.',
        7: 'Checks whether taking coin c improves dp[a] via subproblem dp[a - c].',
        8: 'Updates dp[a] = 1 + dp[a - c] when a smaller coin count is found.'
      },
      csharp: {
        3: 'Initializes all dp[1..amount] cells to sentinel INF (amount + 1).',
        4: 'Base case: 0 coins are required to make amount 0.',
        7: 'Checks whether taking coin c improves dp[a] via subproblem dp[a - c].',
        8: 'Updates dp[a] = 1 + dp[a - c] when a smaller coin count is found.'
      }
    },
    buildTrace: (input) => {
      const rawAmount = Number(input.amount);
      const amount = Number.isFinite(rawAmount) ? Math.min(14, Math.max(4, Math.round(rawAmount))) : 11;
      const rawCoins = Array.isArray(input.coins)
        ? input.coins.map(Number).filter((c) => Number.isFinite(c) && c > 0 && c <= 10)
        : [1, 3, 4];
      const coins = rawCoins.length > 0 ? Array.from(new Set(rawCoins)).slice(0, 4) : [1, 3, 4];
      const INF = amount + 1;
      const dp = new Array(amount + 1).fill(INF);
      const steps: TraceStep[] = [];
      let stepId = 0;

      const formatDp = () => dp.map((v) => (v > amount ? '∞' : v));

      const push = (
        title: string,
        explanation: string,
        lineNum: number,
        vars: Record<string, string | number>,
        extras: Partial<NonNullable<TraceStep['dpState']>> = {}
      ) => {
        steps.push({
          id: stepId++,
          title,
          explanation,
          line: { go: lineNum, java: lineNum, csharp: lineNum },
          variables: vars,
          dpState: {
            amount,
            coins,
            dp: formatDp(),
            ...extras
          }
        });
      };

      push('Fill Sentinel ∞', `Initialize dp[1..${amount}] to ∞ (${INF}) to represent unreachable sums.`, 3, { amount });
      dp[0] = 0;
      push('Base Case dp[0] = 0', 'Making amount 0 requires 0 coins.', 4, { amount, 'dp[0]': 0 }, { updatedIndex: 0 });

      for (let a = 1; a <= amount; a++) {
        for (const c of coins) {
          if (a - c >= 0) {
            const candidate = 1 + dp[a - c];
            const improves = candidate < dp[a];
            push(
              'Evaluate Coin Transition',
              `Amount ${a} with coin ${c}: check 1 + dp[${a - c}] (${dp[a - c] > amount ? '∞' : candidate}) < dp[${a}] (${dp[a] > amount ? '∞' : dp[a]}) → ${improves}.`,
              7,
              { a, coin: c, 'a-c': a - c, 'dp[a]': dp[a] > amount ? '∞' : dp[a] },
              { currentAmount: a, currentCoin: c, subIndex: a - c }
            );

            if (improves) {
              dp[a] = candidate;
              push(
                'Update Optimal Cell',
                `Set dp[${a}] = ${candidate} using coin ${c} + optimal solution for ${a - c}.`,
                8,
                { a, coin: c, 'dp[a]': dp[a] },
                { currentAmount: a, currentCoin: c, subIndex: a - c, updatedIndex: a }
              );
            }
          }
        }
      }

      const ans = dp[amount] > amount ? -1 : dp[amount];
      push(
        'Result Ready',
        ans === -1
          ? `Amount ${amount} cannot be formed from [${coins.join(', ')}]. Return -1.`
          : `Minimum coins to make ${amount} is dp[${amount}] = ${ans}.`,
        12,
        { amount, answer: ans },
        { currentAmount: amount }
      );
      return steps;
    }
  },

  {
    id: 'dijkstra',
    moduleId: 'algorithms',
    title: "Dijkstra's Shortest Path",
    level: 'advanced',
    summary: 'Greedily settles the closest unvisited node and relaxes outgoing weighted edges to update shortest distances.',
    concept:
      'Dijkstra maintains tentative shortest distances from source S. Each step pops the unsettled node u with minimum dist[u] and relaxes edges (u -> v) whenever dist[u] + weight < dist[v].',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    visualizerKind: 'graph',
    inputConfig: {
      type: 'dijkstra',
      label: 'Source Node',
      hint: 'Pick the starting node to trace shortest-path distance relaxation across the weighted graph.'
    },
    defaultInput: { start: 'A' },
    code: {
      go: `func Dijkstra(graph map[string][]Edge, start string) map[string]int {
    dist := map[string]int{start: 0}
    pq := NewMinPQ(start, 0)
    for !pq.Empty() {
        u, d := pq.PopMin()
        if d > dist[u] { continue }
        for _, edge := range graph[u] {
            if nd := d + edge.Weight; nd < dist[edge.To] {
                dist[edge.To] = nd
                pq.Push(edge.To, nd)
            }
        }
    }
    return dist
}`,
      java: `public static Map<String, Integer> dijkstra(Map<String, List<Edge>> graph, String start) {
    Map<String, Integer> dist = new HashMap<>(); dist.put(start, 0);
    PriorityQueue<NodeDist> pq = new PriorityQueue<>(); pq.add(new NodeDist(start, 0));
    while (!pq.isEmpty()) {
        NodeDist cur = pq.poll(); String u = cur.id; int d = cur.dist;
        if (d > dist.getOrDefault(u, INF)) continue;
        for (Edge edge : graph.get(u)) {
            int nd = d + edge.weight;
            if (nd < dist.getOrDefault(edge.to, INF)) {
                dist.put(edge.to, nd); pq.add(new NodeDist(edge.to, nd));
            }
        }
    }
    return dist;
}`,
      csharp: `public static Dictionary<string, int> Dijkstra(Dictionary<string, List<Edge>> graph, string start) {
    var dist = new Dictionary<string, int> { [start] = 0 };
    var pq = new PriorityQueue<string, int>(); pq.Enqueue(start, 0);
    while (pq.TryDequeue(out string u, out int d)) {
        if (d > dist.GetValueOrDefault(u, INF)) continue;
        foreach (var edge in graph[u]) {
            int nd = d + edge.Weight;
            if (nd < dist.GetValueOrDefault(edge.To, INF)) {
                dist[edge.To] = nd; pq.Enqueue(edge.To, nd);
            }
        }
    }
    return dist;
}`
    },
    lineNotes: {
      go: {
        2: 'Sets distance to source node = 0 and all other nodes = ∞.',
        5: 'Pops the unvisited node u with the smallest tentative distance d.',
        8: 'Relaxation check: tests if path through u is shorter than current dist[v].',
        9: 'Updates shorter distance dist[v] = d + weight and pushes v into min-PQ.'
      },
      java: {
        2: 'Sets distance to source node = 0 and all other nodes = ∞.',
        5: 'Polls the node u with the smallest tentative distance d from PriorityQueue.',
        9: 'Relaxation check: tests if path through u improves dist[v].',
        10: 'Stores improved distance and enqueues updated priority.'
      },
      csharp: {
        2: 'Sets distance to source node = 0 and all other nodes = ∞.',
        4: 'Dequeues node u with minimum distance priority d.',
        8: 'Relaxation check: tests if path through u improves dist[v].',
        9: 'Updates dist[v] and enqueues v with new priority nd.'
      }
    },
    buildTrace: (input) => {
      const nodes = [
        { id: 'A', label: 'A', x: 90, y: 150 },
        { id: 'B', label: 'B', x: 220, y: 65 },
        { id: 'C', label: 'C', x: 220, y: 235 },
        { id: 'D', label: 'D', x: 375, y: 65 },
        { id: 'E', label: 'E', x: 375, y: 235 },
        { id: 'F', label: 'F', x: 505, y: 150 }
      ];
      const edges = [
        { from: 'A', to: 'B', weight: 4 },
        { from: 'A', to: 'C', weight: 2 },
        { from: 'B', to: 'C', weight: 1 },
        { from: 'B', to: 'D', weight: 5 },
        { from: 'C', to: 'D', weight: 8 },
        { from: 'C', to: 'E', weight: 10 },
        { from: 'D', to: 'E', weight: 2 },
        { from: 'D', to: 'F', weight: 6 },
        { from: 'E', to: 'F', weight: 3 }
      ];
      const adj: Record<string, { to: string; weight: number }[]> = {};
      for (const n of nodes) adj[n.id] = [];
      for (const e of edges) {
        adj[e.from].push({ to: e.to, weight: e.weight });
        adj[e.to].push({ to: e.from, weight: e.weight });
      }

      const start = typeof input.start === 'string' && adj[input.start] ? input.start : 'A';
      const dist: Record<string, number> = {};
      for (const n of nodes) dist[n.id] = Infinity;
      dist[start] = 0;

      const visited: string[] = [];
      const pq: { id: string; d: number }[] = [{ id: start, d: 0 }];
      const steps: TraceStep[] = [];
      let stepId = 0;

      const formatDist = () => {
        const res: Record<string, number | string> = {};
        for (const n of nodes) res[n.id] = dist[n.id] === Infinity ? '∞' : dist[n.id];
        return res;
      };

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
            visited: [...visited],
            frontier: pq.map((x) => `${x.id}:${x.d}`),
            distances: formatDist(),
            frontierLabel: 'Min-PQ',
            ...extras
          }
        });
      };

      push(
        'Initialize Distances',
        `Set dist[${start}] = 0 and push (${start}, 0) into the Min-Priority Queue.`,
        { go: 2, java: 2, csharp: 2 },
        { start, 'dist[start]': 0 }
      );

      while (pq.length > 0) {
        pq.sort((a, b) => a.d - b.d);
        const cur = pq.shift()!;
        const u = cur.id;
        const d = cur.d;

        if (d > dist[u]) continue;
        visited.push(u);

        push(
          'Pop Closest Node',
          `Pop (${u}, dist=${d}) from Min-PQ. Node ${u}'s shortest distance (${d}) is now settled.`,
          { go: 5, java: 5, csharp: 4 },
          { u, d },
          { current: u }
        );

        for (const edge of adj[u]) {
          const nd = d + edge.weight;
          const oldDist = dist[edge.to];
          const improves = nd < oldDist;

          push(
            'Inspect Edge',
            `Check edge ${u} → ${edge.to} (weight ${edge.weight}): ${d} + ${edge.weight} = ${nd} vs dist[${edge.to}] (${oldDist === Infinity ? '∞' : oldDist}).`,
            { go: 8, java: 9, csharp: 8 },
            { u, v: edge.to, weight: edge.weight, nd },
            { current: u, activeEdge: [u, edge.to] }
          );

          if (improves) {
            dist[edge.to] = nd;
            pq.push({ id: edge.to, d: nd });
            push(
              'Relax Edge',
              `Shorter path found! Update dist[${edge.to}] = ${nd} and push (${edge.to}, ${nd}) to Min-PQ.`,
              { go: 9, java: 10, csharp: 9 },
              { v: edge.to, newDist: nd },
              { current: u, activeEdge: [u, edge.to] }
            );
          }
        }
      }

      push(
        'Shortest Paths Complete',
        `All reachable shortest distances from ${start} are finalized!`,
        { go: 14, java: 14, csharp: 13 },
        { start }
      );
      return steps;
    }
  }
];
