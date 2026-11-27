<script lang="ts">
  import type { TreeNodeState, TreeState } from '../../types/learning';

  let { stateData }: { stateData: TreeState } = $props();

  interface PositionedNode extends TreeNodeState {
    x: number;
    y: number;
  }

  const layout = $derived.by(() => {
    const map = new Map<string, TreeNodeState>();
    for (const n of stateData.nodes) map.set(n.id, n);

    const positioned: PositionedNode[] = [];
    const posMap = new Map<string, PositionedNode>();

    function place(id: string | null, depth: number, minX: number, maxX: number) {
      if (!id) return;
      const node = map.get(id);
      if (!node) return;
      const x = (minX + maxX) / 2;
      const y = 38 + depth * 64;
      const p: PositionedNode = { ...node, x, y };
      positioned.push(p);
      posMap.set(id, p);
      place(node.leftId, depth + 1, minX, x);
      place(node.rightId, depth + 1, x, maxX);
    }

    place(stateData.rootId, 0, 30, 530);

    const edges: { x1: number; y1: number; x2: number; y2: number; active: boolean }[] = [];
    for (const p of positioned) {
      if (p.leftId && posMap.has(p.leftId)) {
        const c = posMap.get(p.leftId)!;
        edges.push({
          x1: p.x,
          y1: p.y,
          x2: c.x,
          y2: c.y,
          active:
            Boolean(stateData.visitedIds?.includes(p.id) && stateData.visitedIds?.includes(c.id)) ||
            stateData.activeId === c.id
        });
      }
      if (p.rightId && posMap.has(p.rightId)) {
        const c = posMap.get(p.rightId)!;
        edges.push({
          x1: p.x,
          y1: p.y,
          x2: c.x,
          y2: c.y,
          active:
            Boolean(stateData.visitedIds?.includes(p.id) && stateData.visitedIds?.includes(c.id)) ||
            stateData.activeId === c.id
        });
      }
    }

    const maxDepth = positioned.reduce((m, n) => Math.max(m, n.y), 60);
    return { positioned, edges, height: Math.max(210, maxDepth + 44) };
  });

  function nodeClass(id: string): string {
    if (stateData.foundId === id) return 'is-found';
    if (stateData.swappedIds?.includes(id)) return 'is-swapped';
    if (stateData.activeId === id) return 'is-active';
    if (stateData.visitedIds?.includes(id)) return 'is-visited';
    return '';
  }
</script>

<div class="tree-wrap">
  {#if !stateData.rootId || layout.positioned.length === 0}
    <div class="tree-empty">Empty {stateData.mode === 'heap' ? 'Min-Heap' : 'Binary Search Tree'}</div>
  {:else}
    <svg class="tree-svg" viewBox="0 0 560 {layout.height}">
      {#each layout.edges as edge}
        <line
          x1={edge.x1}
          y1={edge.y1}
          x2={edge.x2}
          y2={edge.y2}
          class="tree-edge"
          class:is-active={edge.active}
        />
      {/each}

      {#each layout.positioned as node}
        <g class="tree-node {nodeClass(node.id)}" transform="translate({node.x}, {node.y})">
          <circle r="20" />
          <text dy="5" text-anchor="middle">{node.value}</text>
        </g>
      {/each}
    </svg>
  {/if}

  {#if stateData.mode === 'heap' && stateData.heapArray}
    <div class="heap-array-strip">
      <span class="heap-arr-label">Array backing store:</span>
      {#if stateData.heapArray.length === 0}
        <span class="heap-empty">[]</span>
      {:else}
        <div class="heap-cells">
          {#each stateData.heapArray as val, idx}
            {@const nodeId = `h${idx}`}
            <div class="heap-cell {nodeClass(nodeId)}">
              <span class="hc-val">{val}</span>
              <span class="hc-idx">[{idx}]</span>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .tree-wrap {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .tree-empty {
    min-height: 210px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--viz-label);
    font-size: 0.9rem;
  }

  .tree-svg {
    width: 100%;
    max-width: 560px;
    height: auto;
    overflow: visible;
  }

  .tree-edge {
    stroke: var(--viz-edge);
    stroke-width: 2.2;
    transition: stroke 0.2s ease;
  }

  .tree-edge.is-active {
    stroke: #3b82f6;
    stroke-width: 3;
  }

  .tree-node circle {
    fill: var(--viz-node-bg);
    stroke: var(--viz-node-border);
    stroke-width: 2;
    transition: all 0.2s ease;
  }

  .tree-node text {
    fill: var(--viz-node-text);
    font-size: 13px;
    font-weight: 700;
    pointer-events: none;
  }

  .tree-node.is-visited circle {
    fill: #1d4ed8;
    stroke: #60a5fa;
  }
  .tree-node.is-visited text,
  .tree-node.is-active text,
  .tree-node.is-swapped text,
  .tree-node.is-found text {
    fill: #ffffff;
  }

  .tree-node.is-active circle {
    fill: #d97706;
    stroke: #fbbf24;
    stroke-width: 2.8;
  }

  .tree-node.is-swapped circle {
    fill: #e11d48;
    stroke: #fb7185;
    stroke-width: 2.8;
  }

  .tree-node.is-found circle {
    fill: #059669;
    stroke: #34d399;
    stroke-width: 2.8;
  }

  .heap-array-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--viz-strip-bg);
    border: 1px solid var(--viz-node-border);
  }

  .heap-arr-label {
    font-size: 0.74rem;
    color: var(--viz-label);
  }

  .heap-empty {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--viz-label);
    font-size: 0.8rem;
  }

  .heap-cells {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .heap-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 10px;
    border-radius: 7px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
  }

  .heap-cell.is-active { border-color: #f59e0b; background: rgba(245, 158, 11, 0.22); }
  .heap-cell.is-swapped { border-color: #fb7185; background: rgba(244, 63, 94, 0.22); }
  .heap-cell.is-found { border-color: #34d399; background: rgba(16, 185, 129, 0.22); }

  .hc-val {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--viz-node-text);
  }

  .hc-idx {
    font-size: 0.65rem;
    color: var(--viz-label);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
</style>
