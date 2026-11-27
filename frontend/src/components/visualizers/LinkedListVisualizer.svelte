<script lang="ts">
  import type { LinkedListState } from '../../types/learning';

  let { stateData }: { stateData: LinkedListState } = $props();

  function pointerTagsFor(nodeId: string): string[] {
    if (!stateData.pointers) return [];
    return Object.entries(stateData.pointers)
      .filter(([, id]) => id === nodeId)
      .map(([name]) => name);
  }
</script>

<div class="ll-wrap">
  {#if stateData.nodes.length === 0}
    <div class="ll-empty">
      <span class="ptr-badge">head</span>
      <span class="arrow">→</span>
      <span class="null-pill">null</span>
    </div>
  {:else}
    <div class="ll-chain">
      {#each stateData.nodes as node, idx}
        {@const ptrs = pointerTagsFor(node.id)}
        {@const isHl = stateData.highlightedIds?.includes(node.id)}
        <div class="ll-node-col">
          <div class="ll-ptrs">
            {#each ptrs as p}
              <span class="ptr-badge" class:is-head={p === 'head'}>{p}</span>
            {/each}
          </div>
          <div class="ll-node" class:is-hl={isHl}>
            <div class="ll-data">{node.value}</div>
            <div class="ll-next">next</div>
          </div>
          <span class="ll-pos">node #{idx}</span>
        </div>
        <div class="ll-arrow" aria-hidden="true">
          <svg width="34" height="20" viewBox="0 0 34 20">
            <line x1="2" y1="10" x2="26" y2="10" stroke="#64748b" stroke-width="2" />
            <polyline points="21,5 28,10 21,15" fill="none" stroke="#64748b" stroke-width="2" />
          </svg>
        </div>
      {/each}
      <div class="null-pill">null</div>
    </div>
  {/if}
</div>

<style>
  .ll-wrap {
    width: 100%;
    min-height: 220px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-x: auto;
    padding: 18px 8px;
  }

  .ll-empty {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ll-chain {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 20px;
  }

  .ll-node-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  .ll-ptrs {
    min-height: 22px;
    display: flex;
    gap: 4px;
  }

  .ptr-badge {
    font-size: 0.66rem;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(168, 85, 247, 0.22);
    color: #e9d5ff;
    border: 1px solid rgba(168, 85, 247, 0.45);
  }

  .ptr-badge.is-head {
    background: rgba(56, 189, 248, 0.22);
    color: #7dd3fc;
    border-color: rgba(56, 189, 248, 0.45);
  }

  .ll-node {
    display: flex;
    border-radius: 10px;
    overflow: hidden;
    border: 1.5px solid rgba(148, 163, 184, 0.45);
    background: rgba(30, 41, 59, 0.95);
    transition: all 0.2s ease;
  }

  .ll-node.is-hl {
    border-color: #34d399;
    box-shadow: 0 0 16px rgba(52, 211, 153, 0.4);
    transform: translateY(-2px);
  }

  .ll-data {
    padding: 11px 16px;
    font-weight: 700;
    font-size: 1rem;
    color: #f8fafc;
    border-right: 1px solid rgba(148, 163, 184, 0.3);
  }

  .ll-next {
    padding: 11px 10px;
    font-size: 0.7rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: #94a3b8;
    background: rgba(15, 23, 42, 0.7);
    display: flex;
    align-items: center;
  }

  .ll-pos {
    font-size: 0.68rem;
    color: #64748b;
  }

  .ll-arrow {
    display: flex;
    align-items: center;
    padding-top: 6px;
  }

  .null-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px dashed rgba(148, 163, 184, 0.4);
    color: #94a3b8;
    background: rgba(15, 23, 42, 0.55);
  }
</style>
