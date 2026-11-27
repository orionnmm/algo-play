import type { ModuleMeta } from '../types/learning';

export const MODULES: ModuleMeta[] = [
  {
    id: 'algorithms',
    title: 'Algorithms',
    subtitle: 'Sorting, Searching, DP & Shortest Paths',
    description:
      'Step through classic algorithms line by line and watch comparisons, swaps, partitions, DP transitions, and graph relaxations unfold in real time.',
    badge: 'Core Track',
    accent: '#38bdf8',
    status: 'available',
    tags: ['Sorting', 'Binary Search', 'Divide & Conquer', 'Dynamic Programming', 'Dijkstra']
  },
  {
    id: 'dsa',
    title: 'Data Structures (DSA)',
    subtitle: 'Linear & Non-Linear Structures',
    description:
      'Understand how memory and pointers behave across Arrays, Stacks, Queues, Linked Lists, Hash Tables, Binary Search Trees, Min-Heaps, and Graph Traversals.',
    badge: 'Core Track',
    accent: '#a78bfa',
    status: 'available',
    tags: ['Arrays', 'Stack & Queue', 'Linked List', 'BST', 'Hash Table', 'Min-Heap', 'BFS / DFS']
  },
  {
    id: 'patterns',
    title: 'Problem-Solving Patterns',
    subtitle: 'Sliding Window, Backtracking & Union-Find',
    description:
      'Modular expansion track for interview & competitive problem-solving patterns. Ready to plug into the same step-trace and multi-language engine.',
    badge: 'Coming Soon',
    accent: '#34d399',
    status: 'coming-soon',
    tags: ['Sliding Window', 'Backtracking', 'Disjoint Set', 'Trie'],
    plannedTopics: ['Sliding Window Maximum', 'N-Queens Backtracking', 'Union-Find (DSU)', 'Prefix Trie']
  },
  {
    id: 'system-concurrency',
    title: 'Concurrency & Systems',
    subtitle: 'LRU Cache, Rate Limiter & Worker Pools',
    description:
      'Upcoming applied systems module connecting data structures to real production mechanics across Go goroutines, Java executors, and C# tasks.',
    badge: 'Future Module',
    accent: '#fbbf24',
    status: 'coming-soon',
    tags: ['LRU Cache', 'Token Bucket', 'Worker Pool', 'Ring Buffer'],
    plannedTopics: ['LRU Cache (Map + DLL)', 'Token Bucket Limiter', 'Channel / BlockingQueue Pipeline']
  }
];

export function getModuleById(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}
