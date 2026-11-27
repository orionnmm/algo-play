export type LanguageId = 'go' | 'java' | 'csharp';

export type DifficultyLevel = 'basic' | 'intermediate' | 'advanced';

export type VisualizerKind =
  | 'array'
  | 'search'
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'tree'
  | 'hash-table'
  | 'graph'
  | 'dp-table';

export interface SyllabusGroup {
  level: DifficultyLevel;
  topics: string[];
}

export interface ModuleMeta {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  accent: string;
  status: 'available' | 'coming-soon';
  tags: string[];
  syllabus?: SyllabusGroup[];
}

export interface ArrayState {
  values: number[];
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  active?: number[];
  eliminated?: number[];
  pivot?: number;
  foundIndex?: number;
  pointers?: Record<string, number>;
  aux?: number[];
  range?: [number, number];
}

export interface StackQueueState {
  mode: 'stack' | 'queue';
  items: number[];
  highlightIndex?: number;
  action?: 'push' | 'pop' | 'enqueue' | 'dequeue' | 'peek' | 'error';
  actionValue?: number;
}

export interface LinkedListNodeState {
  id: string;
  value: number;
  nextId: string | null;
}

export interface LinkedListState {
  nodes: LinkedListNodeState[];
  headId: string | null;
  pointers?: Record<string, string | null>;
  highlightedIds?: string[];
  newNodeId?: string;
}

export interface TreeNodeState {
  id: string;
  value: number;
  leftId: string | null;
  rightId: string | null;
}

export interface TreeState {
  mode: 'bst' | 'heap';
  nodes: TreeNodeState[];
  rootId: string | null;
  activeId?: string | null;
  visitedIds?: string[];
  foundId?: string | null;
  swappedIds?: string[];
  heapArray?: number[];
}

export interface HashEntryState {
  key: string;
  value: number;
  state?: 'normal' | 'active' | 'found' | 'inserted';
}

export interface HashTableState {
  bucketCount: number;
  buckets: HashEntryState[][];
  activeBucket?: number;
  hashCalc?: string;
}

export interface GraphNodeState {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdgeState {
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

export interface GraphState {
  nodes: GraphNodeState[];
  edges: GraphEdgeState[];
  visited: string[];
  frontier: string[];
  current?: string;
  activeEdge?: [string, string];
  distances?: Record<string, number | string>;
  order?: string[];
  frontierLabel?: string;
}

export interface DpTableState {
  amount: number;
  coins?: number[];
  sourceLabel?: string;
  sourceValues?: (number | string)[];
  cellPrefix?: string;
  dp: (number | string)[];
  currentAmount?: number;
  currentCoin?: number;
  subIndex?: number;
  updatedIndex?: number;
}

export interface TraceStep {
  id: number;
  title: string;
  explanation: string;
  line: Record<LanguageId, number>;
  variables?: Record<string, string | number>;
  arrayState?: ArrayState;
  stackQueueState?: StackQueueState;
  linkedListState?: LinkedListState;
  treeState?: TreeState;
  hashTableState?: HashTableState;
  graphState?: GraphState;
  dpState?: DpTableState;
}

export interface InputControlConfig {
  type:
    | 'array'
    | 'array-target'
    | 'stack-ops'
    | 'queue-ops'
    | 'linked-list-ops'
    | 'bst-ops'
    | 'hash-ops'
    | 'heap-ops'
    | 'graph-traversal'
    | 'dijkstra'
    | 'dp-coins'
    | 'parens-input'
    | 'tree-traversal'
    | 'single-number'
    | 'static-preset';
  label: string;
  hint: string;
}

export interface LessonDocs {
  whatIsIt: string;
  howItWorks: string[];
  whenToUse: string;
  caveat: string;
}

export interface LessonMeta {
  id: string;
  moduleId: string;
  title: string;
  level: DifficultyLevel;
  summary: string;
  concept: string;
  timeComplexity: string;
  spaceComplexity: string;
  visualizerKind: VisualizerKind;
  inputConfig: InputControlConfig;
  defaultInput: Record<string, unknown>;
  code: Record<LanguageId, string>;
  lineNotes: Record<LanguageId, Record<number, string>>;
  buildTrace: (input: Record<string, unknown>) => TraceStep[];
}
