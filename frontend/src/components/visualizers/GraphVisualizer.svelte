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
    {#each stateData.edges as edge}
      {@const a = nodeById.get(edge.from)}
      {@const b = nodeById.get(edge.to)}
      {#if a && b}
        {@const active = isActiveEdge(edge.from, edge.to)}
        <line
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          class="g-edge"
          class:is-active={active}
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
    stroke: rgba(148, 163, 184, 0.35);
    stroke-width: 2.4;
    transition: all 0.2s ease;
  }

  .g-edge.is-active {
    stroke: #f59e0b;
    stroke-width: 3.6;
  }

  .w-pill {
    fill: #0f172a;
    stroke: rgba(148, 163, 184, 0.35);
    stroke-width: 1;
  }
  .w-pill.is-active {
    stroke: #f59e0b;
    fill: #451a03;
  }
  .w-text {
    fill: #cbd5e1;
    font-size: 11px;
    font-weight: 700;
  }

  .g-node circle {
    fill: #1e293b;
    stroke: rgba(148, 163, 184, 0.55);
    stroke-width: 2.2;
    transition: all 0.2s ease;
  }

  .g-node text {
    fill: #f8fafc;
    font-size: 14px;
    font-weight: 700;
  }

  .g-node.is-frontier circle {
    fill: #312e81;
    stroke: #a78bfa;
  }

  .g-node.is-visited circle {
    fill: #064e3b;
    stroke: #34d399;
  }

  .g-node.is-current circle {
    fill: #78350f;
    stroke: #fbbf24;
    stroke-width: 3.2;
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
    background: rgba(15, 23, 42, 0.68);
    border: 1px solid rgba(148, 163, 184, 0.2);
  }

  .gp-title {
    font-size: 0.74rem;
    font-weight: 600;
    color: #94a3b8;
  }

  .gp-items {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .gp-empty {
    font-size: 0.75rem;
    color: #64748b;
  }

  .gp-chip {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.76rem;
    padding: 3px 8px;
    border-radius: 6px;
    background: rgba(51, 65, 85, 0.8);
    color: #e2e8f0;
    border: 1px solid rgba(148, 163, 184, 0.25);
  }

  .dist-chip.is-settled,
  .order-chip {
    border-color: rgba(52, 211, 153, 0.5);
    background: rgba(6, 78, 59, 0.55);
    color: #a7f3d0;
  }
</style>
