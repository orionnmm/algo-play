<script lang="ts">
  import type { DifficultyLevel, LessonMeta, ModuleMeta } from '../types/learning';
  import { getLessonsForModule } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';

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
    { id: 'intermediate', title: 'Intermediate Level', subtitle: 'Divide & conquer, pointers, trees, and hash collision handling.' },
    { id: 'advanced', title: 'Advanced Level', subtitle: 'Dynamic programming tables, priority heaps, and graph algorithms.' }
  ];

  const visibleLevels = $derived(
    selectedLevel === 'all' ? levels : levels.filter((lvl) => lvl.id === selectedLevel)
  );

  function lessonsByLevel(lvl: DifficultyLevel): LessonMeta[] {
    return lessons.filter((l) => l.level === lvl);
  }
</script>

<main class="mod-page" style="--mod-accent: {moduleMeta.accent}">
  <div class="mod-header">
    <button class="back-btn" onclick={onBackHome}>← All Modules</button>

    <div class="mod-hero">
      <div class="mod-hero-text">
        <span class="mod-badge">{moduleMeta.badge}</span>
        <h1>{moduleMeta.title}</h1>
        <p>{moduleMeta.description}</p>
      </div>

      <div class="mod-progress-box">
        <div class="mp-top">
          <span>Module Mastery</span>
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
        onclick={() => (selectedLevel = 'all')}
      >
        All Levels ({lessons.length})
      </button>
      {#each levels as lvl}
        {@const count = lessonsByLevel(lvl.id).length}
        <button
          class="filter-pill"
          class:is-active={selectedLevel === lvl.id}
          onclick={() => (selectedLevel = lvl.id)}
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
            <span class="lvl-dot lvl-{lvl.id}"></span>
            <div>
              <h2>{lvl.title}</h2>
              <p>{lvl.subtitle}</p>
            </div>
          </div>

          <div class="lesson-grid">
            {#each items as lesson}
              {@const done = progressStore.isCompleted(moduleMeta.id, lesson.id)}
              {@const started = progressStore.isStarted(moduleMeta.id, lesson.id)}
              <article class="lesson-card" class:is-done={done}>
                <div class="lc-top">
                  <span class="lc-lvl lvl-{lesson.level}">{lesson.level}</span>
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
                  <span>Time: <strong>{lesson.timeComplexity}</strong></span>
                  <span>Space: <strong>{lesson.spaceComplexity}</strong></span>
                </div>

                <button
                  class="lc-btn"
                  onclick={() => onOpenLesson(moduleMeta.id, lesson.id)}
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
    max-width: 1220px;
    margin: 0 auto;
    padding: 24px 26px 52px;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .back-btn {
    align-self: flex-start;
    background: rgba(30, 41, 59, 0.75);
    border: 1px solid rgba(148, 163, 184, 0.22);
    color: #cbd5e1;
    font-size: 0.82rem;
    font-weight: 700;
    padding: 7px 13px;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 14px;
  }

  .back-btn:hover {
    background: rgba(51, 65, 85, 0.85);
    color: #fff;
  }

  .mod-hero {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
    padding: 24px;
    border-radius: 16px;
    background: rgba(15, 23, 42, 0.86);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-left: 4px solid var(--mod-accent);
  }

  .mod-hero-text {
    max-width: 680px;
  }

  .mod-badge {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--mod-accent) 18%, transparent);
    color: var(--mod-accent);
    margin-bottom: 8px;
  }

  .mod-hero h1 {
    margin: 0 0 8px;
    font-size: 1.9rem;
    font-weight: 850;
    color: #f8fafc;
  }

  .mod-hero p {
    margin: 0;
    color: #94a3b8;
    line-height: 1.58;
    font-size: 0.94rem;
  }

  .mod-progress-box {
    min-width: 240px;
    padding: 14px 16px;
    border-radius: 12px;
    background: rgba(9, 13, 24, 0.72);
    border: 1px solid rgba(148, 163, 184, 0.16);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .mp-top {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: #94a3b8;
  }

  .mp-top strong {
    color: #f8fafc;
  }

  .mp-bar {
    height: 8px;
    border-radius: 999px;
    background: rgba(51, 65, 85, 0.75);
    overflow: hidden;
  }

  .mp-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--mod-accent), #34d399);
    transition: width 0.3s ease;
  }

  .level-filters {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 16px;
  }

  .filter-pill {
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: rgba(15, 23, 42, 0.75);
    color: #94a3b8;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .filter-pill:hover {
    color: #f8fafc;
  }

  .filter-pill.is-active {
    background: color-mix(in srgb, var(--mod-accent) 20%, transparent);
    border-color: var(--mod-accent);
    color: #f8fafc;
  }

  .levels-stack {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .lvl-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }

  .lvl-dot {
    width: 11px;
    height: 11px;
    border-radius: 999px;
  }
  .lvl-dot.lvl-basic { background: #34d399; box-shadow: 0 0 10px rgba(52, 211, 153, 0.5); }
  .lvl-dot.lvl-intermediate { background: #f59e0b; box-shadow: 0 0 10px rgba(245, 158, 11, 0.5); }
  .lvl-dot.lvl-advanced { background: #f43f5e; box-shadow: 0 0 10px rgba(244, 63, 94, 0.5); }

  .lvl-head h2 {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 800;
    color: #f8fafc;
  }

  .lvl-head p {
    margin: 2px 0 0;
    font-size: 0.84rem;
    color: #94a3b8;
  }

  .lesson-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }

  .lesson-card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 14px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: transform 0.15s ease, border-color 0.15s ease;
  }

  .lesson-card:hover {
    transform: translateY(-2px);
    border-color: rgba(148, 163, 184, 0.35);
  }

  .lesson-card.is-done {
    border-color: rgba(52, 211, 153, 0.35);
  }

  .lc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .lc-lvl {
    font-size: 0.69rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 3px 8px;
    border-radius: 6px;
  }
  .lc-lvl.lvl-basic { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; }
  .lc-lvl.lvl-intermediate { background: rgba(245, 158, 11, 0.16); color: #fcd34d; }
  .lc-lvl.lvl-advanced { background: rgba(244, 63, 94, 0.16); color: #fda4af; }

  .lc-status {
    font-size: 0.74rem;
    font-weight: 700;
    color: #64748b;
  }
  .lc-status.done { color: #34d399; }
  .lc-status.started { color: #38bdf8; }

  .lesson-card h3 {
    margin: 0;
    font-size: 1.06rem;
    font-weight: 800;
    color: #f8fafc;
  }

  .lc-summary {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.5;
    color: #94a3b8;
    flex: 1;
  }

  .lc-meta {
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 0.75rem;
    color: #94a3b8;
    padding: 8px 10px;
    border-radius: 8px;
    background: rgba(9, 13, 24, 0.6);
  }

  .lc-meta strong {
    color: #cbd5e1;
  }

  .lc-btn {
    margin-top: 2px;
    padding: 9px 14px;
    border-radius: 9px;
    border: 1px solid rgba(56, 189, 248, 0.35);
    background: rgba(56, 189, 248, 0.14);
    color: #e0f2fe;
    font-size: 0.83rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .lc-btn:hover {
    background: rgba(56, 189, 248, 0.25);
  }
</style>
