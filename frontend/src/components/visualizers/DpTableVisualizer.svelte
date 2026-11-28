<script lang="ts">
  import type { DpTableState } from '../../types/learning';

  let { stateData }: { stateData: DpTableState } = $props();
</script>

<div class="dp-wrap">
  {#if stateData.coins && stateData.coins.length > 0}
    <div class="dp-coins">
      <span class="dp-lbl">Coins:</span>
      {#each stateData.coins as coin}
        <span class="coin-chip" class:is-active={stateData.currentCoin === coin}>
          {coin}
        </span>
      {/each}
    </div>
  {:else if stateData.sourceValues && stateData.sourceValues.length > 0}
    <div class="dp-coins">
      <span class="dp-lbl">{stateData.sourceLabel ?? 'Input'}:</span>
      {#each stateData.sourceValues as val, idx}
        <span class="coin-chip" class:is-active={stateData.currentAmount === idx}>
          <small>[{idx}]</small> {val}
        </span>
      {/each}
    </div>
  {/if}

  <div class="dp-grid">
    {#each stateData.dp as val, idx}
      {@const isCurrent = stateData.currentAmount === idx}
      {@const isSub = stateData.subIndex === idx}
      {@const isUpdated = stateData.updatedIndex === idx}
      <div
        class="dp-cell"
        class:is-current={isCurrent}
        class:is-sub={isSub}
        class:is-updated={isUpdated}
      >
        <span class="dp-idx">dp[{idx}]</span>
        <span class="dp-val">{val}</span>
      </div>
    {/each}
  </div>

  <div class="dp-legend">
    <span><i class="dot c-cur"></i> Current amount a</span>
    <span><i class="dot c-sub"></i> Subproblem dp[a - coin]</span>
    <span><i class="dot c-upd"></i> Updated optimal</span>
  </div>
</div>

<style>
  .dp-wrap {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 10px 4px;
  }

  .dp-coins {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .dp-lbl {
    font-size: 0.78rem;
    color: var(--viz-label);
  }

  .coin-chip {
    padding: 4px 12px;
    border-radius: 999px;
    font-weight: 700;
    font-size: 0.82rem;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    color: var(--viz-node-text);
  }

  .coin-chip.is-active {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.22);
  }

  .dp-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    width: 100%;
  }

  .dp-cell {
    min-width: 58px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    transition: all 0.2s ease;
  }

  .dp-cell.is-sub {
    border-color: #a855f7;
    background: rgba(168, 85, 247, 0.2);
  }

  .dp-cell.is-current {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.2);
  }

  .dp-cell.is-updated {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.22);
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);
  }

  .dp-idx {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.68rem;
    color: var(--viz-label);
  }

  .dp-val {
    font-size: 1rem;
    font-weight: 700;
    color: var(--viz-node-text);
  }

  .dp-legend {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 0.73rem;
    color: var(--viz-label);
  }
  .dp-legend span { display: inline-flex; align-items: center; gap: 6px; }
  .dot { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }
  .c-cur { background: #f59e0b; }
  .c-sub { background: #a78bfa; }
  .c-upd { background: #34d399; }

  @media (max-width: 640px) {
    .dp-cell {
      min-width: 48px;
      padding: 6px 8px;
    }

    .dp-val {
      font-size: 0.9rem;
    }
  }
</style>
