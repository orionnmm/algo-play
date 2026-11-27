<script lang="ts">
  import type { GraphState } from '../../types/learning';

  let { stateData }: { stateData: GraphState } = $props();

  const nodeById = $derived(new Map(stateData.nodes.map((n) => [n.id, n])));

  function isActiveEdge(from: string, to: string): boolean {
    if (!stateData.activeEdge) return false;
    const [a, b] = stateData.activeEdge;
    return (a === from && b === to) || (a === to && b === from);
  }

  function nodeClass(id: string): string {
    if (stateData.current === id) return 'is-current';
    if (stateData.visited.includes(id)) return 'is-visited';
    if (stateData.frontier.some((f) => f.split(':')[0] === id)) return 'is-frontier';
    return '';
  }
</script>

<div class="graph-wrap">
  <svg class="graph-svg" viewBox="0 0 600 300">
    <defs>
      <marker id="g-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--viz-edge)" />
      </marker>
      <marker id="g-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
      </marker>
    </defs>

    {#each stateData.edges as edge}
      {@const a = nodeById.get(edge.from)}
      {@const b = nodeById.get(edge.to)}
      {#if a && b}
        {@const active = isActiveEdge(edge.from, edge.to)}
        {@const dx = b.x - a.x}
        {@const dy = b.y - a.y}
        {@const dist = Math.hypot(dx, dy) || 1}
        {@const pad = edge.directed ? 25 : 0}
        {@const x2 = b.x - (dx / dist) * pad}
        {@const y2 = b.y - (dy / dist) * pad}
        <line
          x1={a.x}
          y1={a.y}
          x2={x2}
          y2={y2}
          class="g-edge"
          class:is-active={active}
          marker-end={edge.directed ? (active ? 'url(#g-arrow-active)' : 'url(#g-arrow)') : undefined}
        />
        {#if edge.weight !== undefined}
          {@const mx = (a.x + b.x) / 2}
          {@const my = (a.y + b.y) / 2}
          <g transform="translate({mx}, {my})">
            <rect x="-11" y="-10" width="22" height="20" rx="6" class="w-pill" class:is-active={active} />
            <text dy="4" text-anchor="middle" class="w-text">{edge.weight}</text>
          </g>
        {/if}
      {/if}
    {/each}

    {#each stateData.nodes as node}
      <g class="g-node {nodeClass(node.id)}" transform="translate({node.x}, {node.y})">
        <circle r="22" />
        <text dy="5" text-anchor="middle">{node.label}</text>
      </g>
    {/each}
  </svg>

  <div class="graph-panels">
    <div class="g-panel">
      <span class="gp-title">{stateData.frontierLabel ?? 'Frontier'}:</span>
      <div class="gp-items">
        {#if stateData.frontier.length === 0}
          <span class="gp-empty">empty</span>
        {:else}
          {#each stateData.frontier as item}
            <span class="gp-chip">{item}</span>
          {/each}
        {/if}
      </div>
    </div>

    {#if stateData.distances}
      <div class="g-panel">
        <span class="gp-title">Shortest Distances:</span>
        <div class="gp-items">
          {#each Object.entries(stateData.distances) as [id, d]}
            <span class="gp-chip dist-chip" class:is-settled={stateData.visited.includes(id)}>
              {id}: <strong>{d}</strong>
            </span>
          {/each}
        </div>
      </div>
    {:else if stateData.order}
      <div class="g-panel">
        <span class="gp-title">Discovery Order:</span>
        <div class="gp-items">
          {#if stateData.order.length === 0}
            <span class="gp-empty">—</span>
          {:else}
            {#each stateData.order as id}
              <span class="gp-chip order-chip">{id}</span>
            {/each}
          {/if}
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .graph-wrap {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .graph-svg {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    height: auto;
    display: block;
  }

  .g-edge {
    stroke: var(--viz-edge);
    stroke-width: 2.4;
    transition: all 0.2s ease;
  }

  .g-edge.is-active {
    stroke: #f59e0b;
    stroke-width: 3.6;
  }

  .w-pill {
    fill: var(--viz-node-bg);
    stroke: var(--viz-node-border);
    stroke-width: 1;
  }
  .w-pill.is-active {
    stroke: #f59e0b;
    fill: #d97706;
  }
  .w-text {
    fill: var(--viz-node-text);
    font-size: 11px;
    font-weight: 700;
  }

  .g-node circle {
    fill: var(--viz-node-bg);
    stroke: var(--viz-node-border);
    stroke-width: 2.2;
    transition: all 0.2s ease;
  }

  .g-node text {
    fill: var(--viz-node-text);
    font-size: 14px;
    font-weight: 700;
  }

  .g-node.is-frontier circle {
    fill: #6d28d9;
    stroke: #a78bfa;
  }

  .g-node.is-visited circle {
    fill: #059669;
    stroke: #34d399;
  }

  .g-node.is-current circle {
    fill: #d97706;
    stroke: #fbbf24;
    stroke-width: 3.2;
  }

  .g-node.is-frontier text,
  .g-node.is-visited text,
  .g-node.is-current text {
    fill: #ffffff;
  }

  .graph-panels {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .g-panel {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--viz-strip-bg);
    border: 1px solid var(--viz-node-border);
  }

  .gp-title {
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--viz-label);
  }

  .gp-items {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .gp-empty {
    font-size: 0.75rem;
    color: var(--viz-label);
  }

  .gp-chip {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.76rem;
    padding: 3px 8px;
    border-radius: 6px;
    background: var(--viz-node-bg);
    color: var(--viz-node-text);
    border: 1px solid var(--viz-node-border);
  }

  .dist-chip.is-settled,
  .order-chip {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.2);
    color: var(--viz-node-text);
  }
</style>
