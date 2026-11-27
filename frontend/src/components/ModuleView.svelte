<script lang="ts">
  import type { DifficultyLevel, LessonMeta, ModuleMeta } from '../types/learning';
  import { getLessonsForModule } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  let {
    moduleMeta,
    onBackHome,
    onOpenLesson
  }: {
    moduleMeta: ModuleMeta;
    onBackHome: () => void;
    onOpenLesson: (moduleId: string, lessonId: string) => void;
  } = $props();

  let selectedLevel = $state<'all' | DifficultyLevel>('all');

  const lessons = $derived(getLessonsForModule(moduleMeta.id));
  const completedCount = $derived(
    progressStore.countCompletedForModule(
      moduleMeta.id,
      lessons.map((l) => l.id)
    )
  );
  const pct = $derived(lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0);

  const levels: { id: DifficultyLevel; title: string; subtitle: string }[] = [
    { id: 'basic', title: 'Basic Level', subtitle: 'Core mechanics, linear scans, and fundamental invariants.' },
    { id: 'intermediate', title: 'Intermediate Level', subtitle: 'Divide & conquer, pointers, trees, and collision handling.' },
    { id: 'advanced', title: 'Advanced Level', subtitle: 'Dynamic programming tables, priority heaps, and graph algorithms.' }
  ];

  const visibleLevels = $derived(
    selectedLevel === 'all' ? levels : levels.filter((lvl) => lvl.id === selectedLevel)
  );

  function lessonsByLevel(lvl: DifficultyLevel): LessonMeta[] {
    return lessons.filter((l) => l.level === lvl);
  }
</script>

<main class="mod-page">
  <div class="mod-header">
    <button
      class="back-btn"
      onclick={() => {
        soundEngine.playClick();
        onBackHome();
      }}
    >
      ← All Modules
    </button>

    <div class="mod-hero">
      <div class="mod-hero-text">
        <span class="mod-badge">{moduleMeta.badge}</span>
        <h1>{moduleMeta.title}</h1>
        <p>{moduleMeta.description}</p>
      </div>

      <div class="mod-progress-box">
        <div class="mp-top tabular-nums">
          <span>Completion</span>
          <strong>{completedCount}/{lessons.length} ({pct}%)</strong>
        </div>
        <div class="mp-bar">
          <div class="mp-fill" style="width: {pct}%"></div>
        </div>
      </div>
    </div>

    <div class="level-filters" role="tablist" aria-label="Filter lessons by level">
      <button
        class="filter-pill"
        class:is-active={selectedLevel === 'all'}
        onclick={() => {
          soundEngine.playClick();
          selectedLevel = 'all';
        }}
      >
        All Levels ({lessons.length})
      </button>
      {#each levels as lvl}
        {@const count = lessonsByLevel(lvl.id).length}
        <button
          class="filter-pill"
          class:is-active={selectedLevel === lvl.id}
          onclick={() => {
            soundEngine.playClick();
            selectedLevel = lvl.id;
          }}
        >
          {lvl.title.replace(' Level', '')} ({count})
        </button>
      {/each}
    </div>
  </div>

  <div class="levels-stack">
    {#each visibleLevels as lvl}
      {@const items = lessonsByLevel(lvl.id)}
      {#if items.length > 0}
        <section class="level-section">
          <div class="lvl-head">
            <h2>{lvl.title}</h2>
            <p>{lvl.subtitle}</p>
          </div>

          <div class="lesson-grid">
            {#each items as lesson, idx}
              {@const done = progressStore.isCompleted(moduleMeta.id, lesson.id)}
              {@const started = progressStore.isStarted(moduleMeta.id, lesson.id)}
              <article class="lesson-card" class:is-done={done}>
                <div class="lc-top">
                  <span class="lc-lvl">{String(idx + 1).padStart(2, '0')} · {lesson.level}</span>
                  {#if done}
                    <span class="lc-status done">✓ Completed</span>
                  {:else if started}
                    <span class="lc-status started">In Progress</span>
                  {:else}
                    <span class="lc-status">Not Started</span>
                  {/if}
                </div>

                <h3>{lesson.title}</h3>
                <p class="lc-summary">{lesson.summary}</p>

                <div class="lc-meta">
                  <div><span>Time</span><strong>{lesson.timeComplexity}</strong></div>
                  <div><span>Space</span><strong>{lesson.spaceComplexity}</strong></div>
                </div>

                <button
                  class="lc-btn"
                  onclick={() => {
                    soundEngine.playClick();
                    onOpenLesson(moduleMeta.id, lesson.id);
                  }}
                >
                  {done ? 'Review Visualizer →' : started ? 'Resume Visualizer →' : 'Launch Visualizer →'}
                </button>
              </article>
            {/each}
          </div>
        </section>
      {/if}
    {/each}
  </div>
</main>

<style>
  .mod-page {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 24px 24px 56px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .back-btn {
    align-self: flex-start;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 7px 12px;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 14px;
  }

  .back-btn:hover {
    background: var(--surface-hover);
    color: var(--text);
    border-color: var(--border-strong);
  }

  .mod-hero {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
    padding: 24px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
  }

  .mod-hero-text {
    max-width: 660px;
  }

  .mod-badge {
    display: inline-block;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.69rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 3px 8px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--text-secondary);
    margin-bottom: 10px;
  }

  .mod-hero h1 {
    margin: 0 0 8px;
    font-size: 1.9rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text);
  }

  .mod-hero p {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.58;
    font-size: 0.92rem;
  }

  .mod-progress-box {
    min-width: 240px;
    padding: 14px 16px;
    border-radius: 10px;
    background: var(--bg-subtle);
    border: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mp-top {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  .mp-top strong {
    color: var(--text);
  }

  .mp-bar {
    height: 6px;
    border-radius: 999px;
    background: var(--border);
    overflow: hidden;
  }

  .mp-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--text);
    transition: width 0.28s ease;
  }

  .level-filters {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 16px;
  }

  .filter-pill {
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-secondary);
    font-size: 0.79rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .filter-pill:hover {
    color: var(--text);
    border-color: var(--border-strong);
  }

  .filter-pill.is-active {
    background: var(--pill-active-bg);
    border-color: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .levels-stack {
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  .lvl-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 10px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--border);
  }

  .lvl-head h2 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 750;
    letter-spacing: -0.015em;
    color: var(--text);
  }

  .lvl-head p {
    margin: 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .lesson-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 14px;
  }

  .lesson-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: transform 0.14s ease, border-color 0.14s ease;
  }

  .lesson-card:hover {
    transform: translateY(-2px);
    border-color: var(--border-strong);
  }

  .lesson-card.is-done {
    border-color: var(--border-strong);
  }

  .lc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .lc-lvl {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.69rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }

  .lc-status {
    font-size: 0.71rem;
    font-weight: 600;
    color: var(--text-muted);
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface-2);
  }

  .lc-status.done {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  .lc-status.started {
    color: var(--text);
    border-color: var(--border-strong);
  }

  .lesson-card h3 {
    margin: 2px 0 0;
    font-size: 1.04rem;
    font-weight: 750;
    letter-spacing: -0.015em;
    color: var(--text);
  }

  .lc-summary {
    margin: 0;
    font-size: 0.83rem;
    line-height: 1.5;
    color: var(--text-secondary);
    flex: 1;
  }

  .lc-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 0.74rem;
    color: var(--text-muted);
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--bg-subtle);
    border: 1px solid var(--border);
  }

  .lc-meta div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }

  .lc-meta strong {
    color: var(--text);
    font-weight: 600;
  }

  .lc-btn {
    margin-top: 2px;
    padding: 9px 14px;
    border-radius: 8px;
    border: 1px solid var(--border-strong);
    background: var(--surface-2);
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .lc-btn:hover {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }
</style>
