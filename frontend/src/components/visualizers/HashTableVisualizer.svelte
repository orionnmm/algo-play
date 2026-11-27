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
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.14);
    border: 1px solid rgba(56, 189, 248, 0.35);
    color: #7dd3fc;
  }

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
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(148, 163, 184, 0.2);
    transition: all 0.2s ease;
  }

  .bucket-row.is-active {
    border-color: rgba(56, 189, 248, 0.65);
    background: rgba(30, 58, 138, 0.25);
  }

  .bucket-idx {
    width: 34px;
    height: 30px;
    border-radius: 7px;
    background: rgba(30, 41, 59, 0.95);
    border: 1px solid rgba(148, 163, 184, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.78rem;
    font-weight: 700;
    color: #cbd5e1;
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
    color: #64748b;
    font-style: italic;
  }

  .chain-arrow {
    color: #64748b;
    font-weight: 700;
  }

  .entry-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 8px;
    background: rgba(30, 41, 59, 0.95);
    border: 1.5px solid rgba(148, 163, 184, 0.35);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.8rem;
  }

  .entry-chip.state-inserted,
  .entry-chip.state-found {
    border-color: #34d399;
    background: rgba(6, 78, 59, 0.65);
    box-shadow: 0 0 12px rgba(52, 211, 153, 0.3);
  }

  .entry-chip.state-active {
    border-color: #f59e0b;
    background: rgba(120, 53, 15, 0.65);
  }

  .e-key { color: #93c5fd; font-weight: 700; }
  .e-sep { color: #64748b; }
  .e-val { color: #f8fafc; font-weight: 700; }
</style>
