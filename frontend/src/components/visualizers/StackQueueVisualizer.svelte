<script lang="ts">
  import type { StackQueueState } from '../../types/learning';

  let { stateData }: { stateData: StackQueueState } = $props();
</script>

<div class="sq-wrap">
  {#if stateData.action}
    <div class="action-pill action-{stateData.action}">
      {stateData.action.toUpperCase()}
      {#if stateData.actionValue !== undefined}
        <span>({stateData.actionValue})</span>
      {/if}
    </div>
  {/if}

  {#if stateData.mode === 'stack'}
    <div class="stack-stage">
      {#if stateData.items.length === 0}
        <div class="empty-box">Empty Stack</div>
      {:else}
        <div class="stack-tower">
          {#each [...stateData.items].reverse() as val, revIdx}
            {@const realIdx = stateData.items.length - 1 - revIdx}
            {@const isTop = realIdx === stateData.items.length - 1}
            {@const isHighlighted = stateData.highlightIndex === realIdx}
            <div class="stack-item" class:is-top={isTop} class:is-hl={isHighlighted}>
              <span class="item-idx">[{realIdx}]</span>
              <span class="item-val">{val}</span>
              {#if isTop}
                <span class="role-badge">TOP</span>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {:else}
    <div class="queue-stage">
      {#if stateData.items.length === 0}
        <div class="empty-box">Empty Queue</div>
      {:else}
        <div class="queue-belt">
          {#each stateData.items as val, idx}
            {@const isFront = idx === 0}
            {@const isRear = idx === stateData.items.length - 1}
            {@const isHighlighted = stateData.highlightIndex === idx}
            <div class="queue-item" class:is-hl={isHighlighted}>
              <div class="queue-tags">
                {#if isFront}<span class="role-badge front">FRONT</span>{/if}
                {#if isRear}<span class="role-badge rear">REAR</span>{/if}
              </div>
              <div class="queue-box">{val}</div>
              <span class="item-idx">[{idx}]</span>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .sq-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 240px;
    justify-content: center;
  }

  .action-pill {
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(59, 130, 246, 0.16);
    border: 1px solid rgba(59, 130, 246, 0.45);
    color: #2563eb;
  }
  :global([data-theme='dark']) .action-pill { color: #60a5fa; }

  .action-pop, .action-dequeue, .action-error {
    background: rgba(244, 63, 94, 0.16);
    border-color: rgba(244, 63, 94, 0.45);
    color: #e11d48;
  }
  :global([data-theme='dark']) .action-pop,
  :global([data-theme='dark']) .action-dequeue,
  :global([data-theme='dark']) .action-error { color: #fda4af; }

  .action-peek {
    background: rgba(245, 158, 11, 0.16);
    border-color: rgba(245, 158, 11, 0.45);
    color: #b45309;
  }
  :global([data-theme='dark']) .action-peek { color: #fde68a; }

  .empty-box {
    padding: 26px 40px;
    border: 1.5px dashed var(--viz-node-border);
    border-radius: 12px;
    color: var(--viz-label);
    font-size: 0.9rem;
  }

  .stack-stage {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .stack-tower {
    display: flex;
    flex-direction: column;
    gap: 7px;
    width: min(220px, 100%);
    padding: 12px;
    border-left: 2px solid var(--viz-node-border);
    border-right: 2px solid var(--viz-node-border);
    border-bottom: 3px solid var(--viz-node-border);
    border-radius: 0 0 12px 12px;
    background: var(--viz-strip-bg);
  }

  .stack-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-radius: 8px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    transition: all 0.2s ease;
  }

  .stack-item.is-top {
    border-color: #3b82f6;
  }

  .stack-item.is-hl,
  .queue-item.is-hl .queue-box {
    background: rgba(16, 185, 129, 0.22);
    border-color: #10b981;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.28);
  }

  .item-val {
    font-weight: 700;
    font-size: 1rem;
    color: var(--viz-node-text);
  }

  .item-idx {
    font-size: 0.72rem;
    color: var(--viz-label);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .role-badge {
    font-size: 0.64rem;
    font-weight: 800;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(59, 130, 246, 0.18);
    color: #2563eb;
    border: 1px solid rgba(59, 130, 246, 0.4);
  }
  :global([data-theme='dark']) .role-badge { color: #93c5fd; }

  .role-badge.front {
    background: rgba(16, 185, 129, 0.18);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.45);
  }
  :global([data-theme='dark']) .role-badge.front { color: #6ee7b7; }

  .role-badge.rear {
    background: rgba(168, 85, 247, 0.18);
    color: #7e22ce;
    border-color: rgba(168, 85, 247, 0.45);
  }
  :global([data-theme='dark']) .role-badge.rear { color: #d8b4fe; }

  .queue-stage {
    width: 100%;
    overflow-x: auto;
    display: flex;
    padding: 12px 4px;
  }

  .queue-belt {
    margin: 0 auto;
    display: flex;
    align-items: flex-end;
    gap: 10px;
    padding: 14px 18px;
    border-top: 2px dashed var(--viz-node-border);
    border-bottom: 2px dashed var(--viz-node-border);
    background: var(--viz-strip-bg);
    border-radius: 10px;
  }

  .queue-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }

  .queue-tags {
    min-height: 20px;
    display: flex;
    gap: 4px;
  }

  .queue-box {
    width: 58px;
    height: 52px;
    border-radius: 10px;
    background: var(--viz-node-bg);
    border: 1.5px solid var(--viz-node-border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 1rem;
    color: var(--viz-node-text);
    transition: all 0.2s ease;
  }
</style>
