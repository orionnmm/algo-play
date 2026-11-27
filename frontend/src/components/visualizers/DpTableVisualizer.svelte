<script lang="ts">
  import type { DpTableState } from '../../types/learning';

  let { stateData }: { stateData: DpTableState } = $props();
</script>

<div class="dp-wrap">
  <div class="dp-coins">
    <span class="dp-lbl">Available coins:</span>
    {#each stateData.coins as coin}
      <span class="coin-chip" class:is-active={stateData.currentCoin === coin}>
        {coin}
      </span>
    {/each}
  </div>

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
    color: #94a3b8;
  }

  .coin-chip {
    padding: 4px 12px;
    border-radius: 999px;
    font-weight: 700;
    font-size: 0.82rem;
    background: rgba(30, 41, 59, 0.9);
    border: 1.5px solid rgba(148, 163, 184, 0.35);
    color: #cbd5e1;
  }

  .coin-chip.is-active {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.22);
    color: #fde68a;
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
    background: rgba(30, 41, 59, 0.92);
    border: 1.5px solid rgba(148, 163, 184, 0.3);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    transition: all 0.2s ease;
  }

  .dp-cell.is-sub {
    border-color: #a78bfa;
    background: rgba(76, 29, 149, 0.45);
  }

  .dp-cell.is-current {
    border-color: #f59e0b;
    background: rgba(120, 53, 15, 0.55);
  }

  .dp-cell.is-updated {
    border-color: #34d399;
    background: rgba(6, 78, 59, 0.65);
    box-shadow: 0 0 14px rgba(52, 211, 153, 0.35);
  }

  .dp-idx {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.68rem;
    color: #94a3b8;
  }

  .dp-val {
    font-size: 1rem;
    font-weight: 700;
    color: #f8fafc;
  }

  .dp-legend {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
    font-size: 0.73rem;
    color: #94a3b8;
  }
  .dp-legend span { display: inline-flex; align-items: center; gap: 6px; }
  .dot { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }
  .c-cur { background: #f59e0b; }
  .c-sub { background: #a78bfa; }
  .c-upd { background: #34d399; }
</style>
