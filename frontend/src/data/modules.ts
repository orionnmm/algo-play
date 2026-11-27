import type { ModuleMeta } from '../types/learning';

export const MODULES: ModuleMeta[] = [
  {
    id: 'algorithms',
    title: 'Algorithms',
    subtitle: 'Sorting, Searching, Partitioning & Greedy',
    description: 'Core algorithmic patterns from O(n²) sorts to linear sliding windows and O(n log n) divide & conquer.',
    badge: 'Track 01',
    accent: '#3b82f6',
    status: 'available',
    tags: ['Sorting', 'Searching', 'Sliding Window', 'Partitioning'],
    syllabus: [
      {
        level: 'basic',
        topics: ['Prefix Sum', 'Recursion (Factorial, Fibonacci, Tower of Hanoi)']
      },
      {
        level: 'intermediate',
        topics: ['Heap Sort', 'Radix Sort', 'Bucket Sort', 'Binary Search on Answer', 'Ternary Search']
      },
      {
        level: 'advanced',
        topics: [
          'Tim Sort & External Sorting',
          'Backtracking (N-Queens, Sudoku, Combination Sum)',
          'Greedy (Activity Selection, Huffman, Job Sequencing)',
          'String Matching (KMP, Rabin-Karp, Z-Algorithm, Manacher)',
          'Bit Manipulation Tricks'
        ]
      }
    ]
  },
  {
    id: 'dsa',
    title: 'Data Structures',
    subtitle: 'Arrays, Stacks, Queues, Lists, Hash & Trees',
    description: 'Memory layouts, pointers, hashing collisions, tree traversals, and priority heaps.',
    badge: 'Track 02',
    accent: '#8b5cf6',
    status: 'available',
    tags: ['Stack & Queue', 'Linked List', 'Hash Table', 'Trees & Heap'],
    syllabus: [
      {
        level: 'intermediate',
        topics: [
          'Detect Cycle (Floyd Tortoise & Hare)',
          'Merge Two Sorted Lists & Find Middle',
          'Next Greater Element & Queue using Stacks',
          'Sliding Window Maximum (Deque)',
          'Tree Height, Diameter, LCA & Symmetry'
        ]
      },
      {
        level: 'advanced',
        topics: [
          'Serialize / Deserialize & Flatten Binary Tree',
          'AVL / Red-Black Tree Rotations',
          'Segment Tree & Fenwick Tree (BIT)',
          'Trie (Prefix Tree)',
          'Union-Find (Disjoint Set with Path Compression)'
        ]
      }
    ]
  },
  {
    id: 'graphs',
    title: 'Graph Theory',
    subtitle: 'Traversals, DAG Ordering & Shortest Paths',
    description: 'Explore frontiers, topological dependencies, and weighted edge relaxations.',
    badge: 'Track 03',
    accent: '#10b981',
    status: 'available',
    tags: ['BFS / DFS', 'Topological Sort', 'Dijkstra'],
    syllabus: [
      {
        level: 'intermediate',
        topics: ['Detect Cycle in Undirected Graph', 'Number of Islands', 'Connected Components']
      },
      {
        level: 'advanced',
        topics: [
          'Bellman-Ford & Floyd-Warshall',
          'Kruskal & Prim Minimum Spanning Tree',
          'Strongly Connected Components (Kosaraju / Tarjan)',
          'Articulation Points, Bridges & Max Flow (Edmonds-Karp)'
        ]
      }
    ]
  },
  {
    id: 'dp',
    title: 'Dynamic Programming',
    subtitle: 'Memoization, 1D Tables & Optimal Substructure',
    description: 'Build bottom-up DP tables step by step from base cases to optimal solutions.',
    badge: 'Track 04',
    accent: '#f59e0b',
    status: 'available',
    tags: ['Climbing Stairs', 'House Robber', 'Coin Change', 'LIS'],
    syllabus: [
      {
        level: 'intermediate',
        topics: ['0/1 Knapsack', 'Longest Common Subsequence (LCS)']
      },
      {
        level: 'advanced',
        topics: [
          'Edit Distance & Matrix Chain Multiplication',
          'Longest Palindromic Subsequence',
          'DP on Trees & Graphs',
          'Digit DP & Bitmask DP'
        ]
      }
    ]
  }
];

export function getModuleById(id: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === id);
}
