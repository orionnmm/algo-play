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
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.16);
    border: 1px solid rgba(56, 189, 248, 0.4);
    color: #7dd3fc;
  }
  .action-pop, .action-dequeue {
    background: rgba(244, 63, 94, 0.16);
    border-color: rgba(244, 63, 94, 0.45);
    color: #fda4af;
  }
  .action-peek {
    background: rgba(245, 158, 11, 0.16);
    border-color: rgba(245, 158, 11, 0.45);
    color: #fde68a;
  }

  .empty-box {
    padding: 26px 40px;
    border: 1.5px dashed rgba(148, 163, 184, 0.35);
    border-radius: 12px;
    color: #94a3b8;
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
    width: 220px;
    padding: 12px;
    border-left: 2px solid rgba(148, 163, 184, 0.35);
    border-right: 2px solid rgba(148, 163, 184, 0.35);
    border-bottom: 3px solid rgba(148, 163, 184, 0.55);
    border-radius: 0 0 12px 12px;
    background: rgba(15, 23, 42, 0.45);
  }

  .stack-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-radius: 8px;
    background: rgba(30, 41, 59, 0.95);
    border: 1.5px solid rgba(100, 116, 139, 0.4);
    transition: all 0.2s ease;
  }

  .stack-item.is-top {
    border-color: rgba(56, 189, 248, 0.6);
  }

  .stack-item.is-hl,
  .queue-item.is-hl .queue-box {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.28), rgba(56, 189, 248, 0.28));
    border-color: #34d399;
    box-shadow: 0 0 14px rgba(52, 211, 153, 0.35);
  }

  .item-val {
    font-weight: 700;
    font-size: 1rem;
    color: #f8fafc;
  }

  .item-idx {
    font-size: 0.72rem;
    color: #94a3b8;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .role-badge {
    font-size: 0.64rem;
    font-weight: 800;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(56, 189, 248, 0.22);
    color: #7dd3fc;
    border: 1px solid rgba(56, 189, 248, 0.4);
  }
  .role-badge.front {
    background: rgba(16, 185, 129, 0.22);
    color: #6ee7b7;
    border-color: rgba(16, 185, 129, 0.45);
  }
  .role-badge.rear {
    background: rgba(168, 85, 247, 0.22);
    color: #d8b4fe;
    border-color: rgba(168, 85, 247, 0.45);
  }

  .queue-stage {
    width: 100%;
    overflow-x: auto;
    display: flex;
    justify-content: center;
    padding: 12px 4px;
  }

  .queue-belt {
    display: flex;
    align-items: flex-end;
    gap: 10px;
    padding: 14px 18px;
    border-top: 2px dashed rgba(148, 163, 184, 0.3);
    border-bottom: 2px dashed rgba(148, 163, 184, 0.3);
    background: rgba(15, 23, 42, 0.45);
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
    background: rgba(30, 41, 59, 0.95);
    border: 1.5px solid rgba(100, 116, 139, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 1rem;
    color: #f8fafc;
    transition: all 0.2s ease;
  }
</style>
