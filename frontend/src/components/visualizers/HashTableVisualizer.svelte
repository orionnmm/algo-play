<script lang="ts">
  import type { HashTableState } from '../../types/learning';

  let { stateData }: { stateData: HashTableState } = $props();
</script>

<div class="ht-wrap">
  {#if stateData.hashCalc}
    <div class="hash-calc-pill">{stateData.hashCalc}</div>
  {/if}

  <div class="buckets-list">
    {#each stateData.buckets as chain, bIdx}
      {@const isActiveBucket = stateData.activeBucket === bIdx}
      <div class="bucket-row" class:is-active={isActiveBucket}>
        <div class="bucket-idx">[{bIdx}]</div>
        <div class="bucket-chain">
          {#if chain.length === 0}
            <span class="chain-empty">empty</span>
          {:else}
            {#each chain as entry, eIdx}
              {#if eIdx > 0}
                <span class="chain-arrow">→</span>
              {/if}
              <div class="entry-chip state-{entry.state ?? 'normal'}">
                <span class="e-key">"{entry.key}"</span>
                <span class="e-sep">:</span>
                <span class="e-val">{entry.value}</span>
              </div>
            {/each}
          {/if}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .ht-wrap {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .hash-calc-pill {
    align-self: center;
    max-width: 100%;
    text-align: center;
    word-break: break-word;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(59, 130, 246, 0.14);
    border: 1px solid rgba(59, 130, 246, 0.4);
    color: #2563eb;
  }
  :global([data-theme='dark']) .hash-calc-pill { color: #93c5fd; }

  .buckets-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .bucket-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--viz-strip-bg);
    border: 1px solid var(--viz-node-border);
    transition: all 0.2s ease;
  }

  .bucket-row.is-active {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.12);
  }

  .bucket-idx {
    width: 34px;
    height: 30px;
    border-radius: 7px;
    background: var(--viz-node-bg);
    border: 1px solid var(--viz-node-border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    font-weight: 700;
    color: var(--viz-node-text);
    flex-shrink: 0;
  }

  .bucket-chain {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .chain-empty {
    font-size: 0.76rem;
    color: var(--viz-label);
    font-style: italic;
  }

  .chain-arrow {
    color: var(--viz-label);
    font-weight: 700;
  }

  .entry-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 8px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.8rem;
  }

  .entry-chip.state-inserted,
  .entry-chip.state-found {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.2);
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.25);
  }

  .entry-chip.state-active {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.2);
  }

  .e-key { color: #3b82f6; font-weight: 700; }
  .e-sep { color: var(--viz-label); }
  .e-val { color: var(--viz-node-text); font-weight: 700; }
</style>
