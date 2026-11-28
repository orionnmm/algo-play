<script lang="ts">
  import type { ArrayState } from '../../types/learning';

  let {
    stateData,
    kind = 'array'
  }: {
    stateData: ArrayState;
    kind?: 'array' | 'search';
  } = $props();

  const maxVal = $derived(Math.max(1, ...stateData.values.map((v) => Math.abs(v))));

  function getBarStatus(idx: number): string {
    if (stateData.foundIndex === idx) return 'is-found';
    if (stateData.swapping?.includes(idx)) return 'is-swapping';
    if (stateData.comparing?.includes(idx)) return 'is-comparing';
    if (stateData.pivot === idx) return 'is-pivot';
    if (stateData.active?.includes(idx)) return 'is-active';
    if (stateData.sorted?.includes(idx)) return 'is-sorted';
    if (stateData.eliminated?.includes(idx)) return 'is-eliminated';
    return '';
  }

  function pointerLabelsFor(idx: number): string[] {
    if (!stateData.pointers) return [];
    return Object.entries(stateData.pointers)
      .filter(([, pIdx]) => pIdx === idx)
      .map(([name]) => name);
  }
</script>

<div class="viz-array-wrap">
  {#if stateData.range}
    <div class="viz-subbanner">
      Active range: <strong>[{stateData.range[0]} .. {stateData.range[1]}]</strong>
    </div>
  {/if}

  {#if kind === 'array'}
    <div class="bars-stage">
      {#each stateData.values as val, idx}
        {@const status = getBarStatus(idx)}
        {@const ptrs = pointerLabelsFor(idx)}
        {@const pct = Math.max(14, Math.round((Math.abs(val) / maxVal) * 100))}
        {@const inRange = !stateData.range || (idx >= stateData.range[0] && idx <= stateData.range[1])}
        <div class="bar-col {status}" class:out-of-range={!inRange}>
          <div class="bar-track">
            <div class="bar-fill" style="height: {pct}%">
              <span class="bar-val">{val}</span>
            </div>
          </div>
          <span class="bar-idx">[{idx}]</span>
          <div class="ptr-row">
            {#each ptrs as ptr}
              <span class="ptr-tag">{ptr}</span>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div class="cells-stage">
      {#each stateData.values as val, idx}
        {@const status = getBarStatus(idx)}
        {@const ptrs = pointerLabelsFor(idx)}
        <div class="cell-col {status}">
          <div class="ptr-row top-ptrs">
            {#each ptrs as ptr}
              <span class="ptr-tag">{ptr}</span>
            {/each}
          </div>
          <div class="array-cell">
            <span class="cell-val">{val}</span>
          </div>
          <span class="bar-idx">[{idx}]</span>
        </div>
      {/each}
    </div>
  {/if}

  {#if stateData.aux && stateData.aux.length > 0}
    <div class="aux-strip">
      <span class="aux-label">tmp buffer:</span>
      <div class="aux-cells">
        {#each stateData.aux as v, i}
          <span class="aux-cell"><small>{i}</small>{v}</span>
        {/each}
      </div>
    </div>
  {/if}

  <div class="viz-legend">
    <span><i class="dot dot-compare"></i> Comparing</span>
    <span><i class="dot dot-swap"></i> Swapping / Shifting</span>
    <span><i class="dot dot-pivot"></i> Pivot / Key</span>
    <span><i class="dot dot-sorted"></i> Sorted / Found</span>
  </div>
</div>

<style>
  .viz-array-wrap {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }

  .viz-subbanner {
    align-self: center;
    font-size: 0.78rem;
    color: #38bdf8;
    background: rgba(56, 189, 248, 0.12);
    border: 1px solid rgba(56, 189, 248, 0.3);
    border-radius: 999px;
    padding: 3px 12px;
  }

  .bars-stage {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 10px;
    height: 230px;
    padding: 12px 10px 4px;
  }

  .bar-col {
    flex: 1 1 0;
    max-width: 64px;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }

  .bar-col.out-of-range {
    opacity: 0.32;
  }

  .bar-track {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .bar-fill {
    width: 100%;
    min-height: 28px;
    border-radius: 8px 8px 4px 4px;
    background: linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%);
    border: 1px solid rgba(147, 197, 253, 0.35);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 6px;
    transition: height 0.25s ease, background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    box-shadow: 0 4px 12px rgba(29, 78, 216, 0.25);
  }

  .bar-val {
    font-size: 0.78rem;
    font-weight: 700;
    color: #fff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }

  .bar-idx {
    margin-top: 6px;
    font-size: 0.7rem;
    color: var(--viz-label);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .ptr-row {
    min-height: 22px;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 3px;
    margin-top: 3px;
  }

  .top-ptrs {
    margin-top: 0;
    margin-bottom: 6px;
  }

  .ptr-tag {
    font-size: 0.65rem;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 1px 5px;
    border-radius: 4px;
    background: rgba(56, 189, 248, 0.18);
    color: #0284c7;
    border: 1px solid rgba(56, 189, 248, 0.45);
  }
  :global([data-theme='dark']) .ptr-tag {
    color: #7dd3fc;
  }

  /* State Colors */
  .is-comparing .bar-fill,
  .is-comparing .array-cell {
    background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
    border-color: #fde68a;
    box-shadow: 0 0 16px rgba(245, 158, 11, 0.45);
    transform: translateY(-3px);
  }

  .is-swapping .bar-fill,
  .is-swapping .array-cell {
    background: linear-gradient(180deg, #f43f5e 0%, #be123c 100%);
    border-color: #fda4af;
    box-shadow: 0 0 18px rgba(244, 63, 94, 0.5);
    transform: translateY(-5px);
  }

  .is-pivot .bar-fill,
  .is-active .bar-fill,
  .is-pivot .array-cell,
  .is-active .array-cell {
    background: linear-gradient(180deg, #a855f7 0%, #7e22ce 100%);
    border-color: #e9d5ff;
    box-shadow: 0 0 16px rgba(168, 85, 247, 0.45);
  }

  .is-sorted .bar-fill,
  .is-found .bar-fill,
  .is-sorted .array-cell,
  .is-found .array-cell {
    background: linear-gradient(180deg, #10b981 0%, #047857 100%);
    border-color: #6ee7b7;
    box-shadow: 0 0 14px rgba(16, 185, 129, 0.38);
  }

  .is-eliminated {
    opacity: 0.26;
  }

  /* Search / Array Cells */
  .cells-stage {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 10px;
    min-height: 170px;
    padding: 16px 8px;
  }

  .cell-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: opacity 0.2s ease;
  }

  .array-cell {
    width: 54px;
    height: 54px;
    border-radius: 10px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .cell-val {
    font-size: 1rem;
    font-weight: 700;
    color: var(--viz-node-text);
  }

  .is-comparing .cell-val,
  .is-swapping .cell-val,
  .is-pivot .cell-val,
  .is-active .cell-val,
  .is-sorted .cell-val,
  .is-found .cell-val {
    color: #ffffff;
  }

  .aux-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
    background: var(--viz-strip-bg);
    border: 1px dashed var(--viz-node-border);
    border-radius: 10px;
    padding: 8px 12px;
  }

  .aux-label {
    font-size: 0.74rem;
    color: var(--viz-label);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .aux-cells {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .aux-cell {
    font-size: 0.76rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 6px;
    background: var(--viz-node-bg);
    border: 1px solid var(--viz-node-border);
    color: var(--viz-node-text);
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .aux-cell small {
    color: var(--viz-label);
    font-size: 0.65rem;
  }

  .viz-legend {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 14px;
    font-size: 0.73rem;
    color: var(--viz-label);
  }

  .viz-legend span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    display: inline-block;
  }
  .dot-compare { background: #f59e0b; }
  .dot-swap { background: #f43f5e; }
  .dot-pivot { background: #a855f7; }
  .dot-sorted { background: #10b981; }

  @media (max-width: 640px) {
    .bars-stage {
      height: 185px;
      gap: 5px;
      padding: 8px 2px 2px;
    }

    .bar-fill {
      padding-top: 4px;
      border-radius: 5px 5px 3px 3px;
    }

    .bar-val {
      font-size: 0.66rem;
    }

    .bar-idx {
      font-size: 0.62rem;
    }

    .cells-stage {
      gap: 6px;
      min-height: 140px;
      padding: 10px 4px;
    }

    .array-cell {
      width: 42px;
      height: 42px;
      border-radius: 8px;
    }

    .cell-val {
      font-size: 0.86rem;
    }
  }
</style>
