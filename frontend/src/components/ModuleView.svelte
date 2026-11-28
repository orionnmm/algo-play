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
  let showSyllabus = $state(false);

  const lessons = $derived(getLessonsForModule(moduleMeta.id));
  const completedCount = $derived(
    progressStore.countCompletedForModule(
      moduleMeta.id,
      lessons.map((l) => l.id)
    )
  );
  const pct = $derived(lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0);

  const levels: { id: DifficultyLevel; title: string }[] = [
    { id: 'basic', title: 'Basic' },
    { id: 'intermediate', title: 'Intermediate' },
    { id: 'advanced', title: 'Advanced' }
  ];

  const visibleLevels = $derived(
    selectedLevel === 'all' ? levels : levels.filter((lvl) => lvl.id === selectedLevel)
  );

  function lessonsByLevel(lvl: DifficultyLevel): LessonMeta[] {
    return lessons.filter((l) => l.level === lvl);
  }
</script>

<main class="mod-page">
  <header class="mod-top">
    <div class="mod-title-block">
      <button
        class="btn-2d back-btn"
        onclick={() => {
          soundEngine.playClick();
          onBackHome();
        }}
      >
        ← modules
      </button>
      <h1>{moduleMeta.title}</h1>
      <p>{moduleMeta.subtitle}</p>
    </div>

    <div class="mod-stat-card tabular-nums">
      <div class="ms-row">
        <span>DONE</span>
        <strong>{completedCount}/{lessons.length} ({pct}%)</strong>
      </div>
      <div class="ms-bar">
        <div class="ms-fill" style="width: {pct}%"></div>
      </div>
    </div>
  </header>

  <div class="toolbar-row">
    <div class="seg-2d" role="tablist" aria-label="Filter lessons by level">
      <button
        class="seg-btn"
        class:is-active={selectedLevel === 'all'}
        onclick={() => {
          soundEngine.playClick();
          selectedLevel = 'all';
        }}
      >
        ALL ({lessons.length})
      </button>
      {#each levels as lvl}
        {@const count = lessonsByLevel(lvl.id).length}
        <button
          class="seg-btn"
          class:is-active={selectedLevel === lvl.id}
          onclick={() => {
            soundEngine.playClick();
            selectedLevel = lvl.id;
          }}
        >
          {lvl.title.toUpperCase()} ({count})
        </button>
      {/each}
    </div>

    {#if moduleMeta.syllabus && moduleMeta.syllabus.length > 0}
      <button
        class="btn-2d"
        onclick={() => {
          soundEngine.playClick();
          showSyllabus = !showSyllabus;
        }}
      >
        {showSyllabus ? 'hide syllabus' : 'curriculum index'}
      </button>
    {/if}
  </div>

  {#if showSyllabus && moduleMeta.syllabus}
    <section class="syllabus-box">
      <div class="syl-head">MODULES.md — Upcoming Topics in {moduleMeta.title}</div>
      <div class="syl-grid">
        {#each moduleMeta.syllabus as grp}
          <div class="syl-col">
            <span class="syl-lvl">{grp.level.toUpperCase()}</span>
            <ul>
              {#each grp.topics as topic}
                <li>{topic}</li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <div class="levels-stack">
    {#each visibleLevels as lvl}
      {@const items = lessonsByLevel(lvl.id)}
      {#if items.length > 0}
        <section class="level-section">
          <div class="lvl-bar">
            <h2>{lvl.title}</h2>
            <span class="tabular-nums">{items.length}</span>
          </div>

          <div class="lesson-grid">
            {#each items as lesson, idx}
              {@const done = progressStore.isCompleted(moduleMeta.id, lesson.id)}
              {@const started = progressStore.isStarted(moduleMeta.id, lesson.id)}
              <button
                type="button"
                class="lesson-2d"
                class:is-done={done}
                onclick={() => {
                  soundEngine.playClick();
                  onOpenLesson(moduleMeta.id, lesson.id);
                }}
              >
                <div class="l2d-top">
                  <span class="l2d-idx tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  {#if done}
                    <span class="l2d-badge done">DONE</span>
                  {:else if started}
                    <span class="l2d-badge">RESUME</span>
                  {:else}
                    <span class="l2d-badge">{lesson.level.toUpperCase()}</span>
                  {/if}
                </div>

                <h3>{lesson.title}</h3>
                <p class="l2d-desc">{lesson.summary}</p>

                <div class="l2d-foot">
                  <span class="l2d-cx">{lesson.timeComplexity} · {lesson.spaceComplexity}</span>
                  <span class="l2d-go">open →</span>
                </div>
              </button>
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
    max-width: 1140px;
    margin: 0 auto;
    padding: 24px 24px 56px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .mod-top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    padding-bottom: 20px;
    border-bottom: 1.5px solid var(--border);
  }

  .mod-title-block h1 {
    margin: 12px 0 4px;
    font-size: 1.75rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text);
  }

  .mod-title-block p {
    margin: 0;
    font-size: 0.84rem;
    color: var(--text-secondary);
  }

  .btn-2d {
    padding: 6px 12px;
    border-radius: 4px;
    border: 1.5px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    font-size: 0.76rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }
  .btn-2d:hover {
    background: var(--surface-hover);
  }
  .btn-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }

  .mod-stat-card {
    min-width: 220px;
    padding: 12px 14px;
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    background: var(--surface);
    box-shadow: 3px 3px 0 var(--shadow-2d);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ms-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.74rem;
    color: var(--text-muted);
  }
  .ms-row strong { color: var(--text); }

  .ms-bar {
    height: 6px;
    border: 1px solid var(--border-2d);
    background: var(--surface-2);
    border-radius: 2px;
    overflow: hidden;
  }

  .ms-fill {
    height: 100%;
    background: var(--text);
  }

  .toolbar-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .seg-2d {
    display: inline-flex;
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    overflow: hidden;
    background: var(--surface);
  }

  .seg-btn {
    border: none;
    border-right: 1px solid var(--border);
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.73rem;
    font-weight: 700;
    padding: 7px 13px;
    cursor: pointer;
  }
  .seg-btn:last-child { border-right: none; }
  .seg-btn:hover { background: var(--surface-hover); color: var(--text); }
  .seg-btn.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .syllabus-box {
    padding: 16px;
    border: 1.5px dashed var(--border-2d);
    border-radius: 4px;
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .syl-head {
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--text);
  }

  .syl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 14px;
  }

  .syl-lvl {
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--text-muted);
  }

  .syl-col ul {
    margin: 6px 0 0;
    padding-left: 16px;
    font-size: 0.77rem;
    color: var(--text-secondary);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .levels-stack {
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .lvl-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    margin-bottom: 12px;
    border-bottom: 1px solid var(--border);
  }

  .lvl-bar h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 800;
    color: var(--text);
  }

  .lvl-bar span {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .lesson-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
    gap: 14px;
  }

  .lesson-2d {
    text-align: left;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: pointer;
    color: var(--text);
    box-shadow: 3px 3px 0 var(--shadow-2d);
    transition: transform 0.08s ease, box-shadow 0.08s ease, background-color 0.12s ease;
  }

  .lesson-2d:hover {
    transform: translate(-1px, -1px);
    box-shadow: 5px 5px 0 var(--shadow-2d);
    background: var(--bg-subtle);
  }

  .lesson-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-2d);
  }

  .l2d-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .l2d-idx {
    font-size: 0.72rem;
    color: var(--text-muted);
    font-weight: 700;
  }

  .l2d-badge {
    font-size: 0.67rem;
    font-weight: 700;
    padding: 2px 6px;
    border: 1px solid var(--border-2d);
    border-radius: 3px;
    color: var(--text-secondary);
    background: var(--surface-2);
  }

  .l2d-badge.done {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  .lesson-2d h3 {
    margin: 2px 0 0;
    font-size: 0.98rem;
    font-weight: 750;
    color: var(--text);
  }

  .l2d-desc {
    margin: 0;
    font-size: 0.78rem;
    line-height: 1.45;
    color: var(--text-secondary);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    flex: 1;
  }

  .l2d-foot {
    margin-top: 6px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.71rem;
  }

  .l2d-cx {
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .l2d-go {
    font-weight: 700;
    color: var(--text);
    flex-shrink: 0;
  }

  @media (max-width: 680px) {
    .mod-page {
      padding: 16px 14px 40px;
      gap: 18px;
    }

    .mod-title-block h1 {
      font-size: 1.45rem;
    }

    .mod-stat-card {
      min-width: 0;
      width: 100%;
    }

    .seg-2d {
      display: flex;
      flex-wrap: wrap;
      width: 100%;
    }

    .seg-btn {
      flex: 1 1 auto;
      padding: 6px 8px;
      font-size: 0.68rem;
      border-bottom: 1px solid var(--border);
    }
  }
</style>
