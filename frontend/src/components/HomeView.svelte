<script lang="ts">
  import { MODULES } from '../data/modules';
  import { ALL_LESSONS, getLesson, getLessonsForModule } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  let {
    onOpenModule,
    onOpenLesson
  }: {
    onOpenModule: (moduleId: string) => void;
    onOpenLesson: (moduleId: string, lessonId: string) => void;
  } = $props();

  const totalLessons = ALL_LESSONS.length;
  const completedLessons = $derived(
    ALL_LESSONS.filter((l) => progressStore.isCompleted(l.moduleId, l.id)).length
  );
  const progressPct = $derived(totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0);

  const resumeLesson = $derived.by(() => {
    const mId = progressStore.data.lastModuleId;
    const lId = progressStore.data.lastLessonId;
    if (!mId || !lId) return undefined;
    return getLesson(mId, lId);
  });

  let confirmReset = $state(false);

  async function handleReset() {
    soundEngine.playClick();
    if (!confirmReset) {
      confirmReset = true;
      setTimeout(() => (confirmReset = false), 3500);
      return;
    }
    confirmReset = false;
    await progressStore.resetProgress();
  }
</script>

<main class="home-page">
  <section class="hero-grid">
    <div class="hero-main">
      <div class="hero-kicker">
        <span>DESKTOP STUDIO</span>
        <span class="dot-sep">·</span>
        <span>GO / JAVA / C#</span>
      </div>

      <h1 class="hero-title">AlgoPlay</h1>
      <p class="hero-desc">
        An interactive learning workspace for Algorithms and Data Structures. Step through live
        visualizer charts synchronized line-by-line with idiomatic Go, Java, and C# source code,
        with tactile sound feedback and local progress tracking.
      </p>

      <div class="hero-actions">
        {#if resumeLesson}
          <button
            class="btn-primary"
            onclick={() => {
              soundEngine.playClick();
              onOpenLesson(resumeLesson.moduleId, resumeLesson.id);
            }}
          >
            Continue: {resumeLesson.title} →
          </button>
        {:else}
          <button
            class="btn-primary"
            onclick={() => {
              soundEngine.playClick();
              onOpenModule('algorithms');
            }}
          >
            Start Algorithms →
          </button>
        {/if}
        <button
          class="btn-secondary"
          onclick={() => {
            soundEngine.playClick();
            onOpenModule('dsa');
          }}
        >
          Browse Data Structures
        </button>
      </div>
    </div>

    <aside class="progress-panel">
      <div class="pp-top">
        <div>
          <span class="pp-label">Progress</span>
          <div class="pp-count tabular-nums">
            {completedLessons}<span>/{totalLessons}</span>
          </div>
        </div>
        <span class="pp-pct tabular-nums">{progressPct}%</span>
      </div>

      <div class="pp-track">
        <div class="pp-fill" style="width: {progressPct}%"></div>
      </div>

      <div class="pp-levels">
        {#each ['basic', 'intermediate', 'advanced'] as lvl}
          {@const lvlLessons = ALL_LESSONS.filter((l) => l.level === lvl)}
          {@const lvlDone = lvlLessons.filter((l) => progressStore.isCompleted(l.moduleId, l.id)).length}
          <div class="pp-lvl">
            <span class="lvl-k">{lvl}</span>
            <span class="lvl-v tabular-nums">{lvlDone}/{lvlLessons.length}</span>
          </div>
        {/each}
      </div>

      <div class="pp-foot">
        <span class="save-mode">
          {progressStore.persistenceMode === 'desktop' ? 'Saved on disk' : 'Browser storage'}
        </span>
        <button class="reset-btn" onclick={handleReset}>
          {confirmReset ? 'Click again to reset' : 'Reset progress'}
        </button>
      </div>
    </aside>
  </section>

  <section class="modules-section">
    <div class="sec-head">
      <h2>Learning Modules</h2>
      <p>Structured progression from Basic fundamentals to Advanced algorithms—built to expand with new modules.</p>
    </div>

    <div class="modules-grid">
      {#each MODULES as mod, idx}
        {@const lessons = getLessonsForModule(mod.id)}
        {@const done = progressStore.countCompletedForModule(
          mod.id,
          lessons.map((l) => l.id)
        )}
        {@const modPct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0}
        {@const basicCount = lessons.filter((l) => l.level === 'basic').length}
        {@const interCount = lessons.filter((l) => l.level === 'intermediate').length}
        {@const advCount = lessons.filter((l) => l.level === 'advanced').length}

        <article class="module-card" class:is-soon={mod.status === 'coming-soon'}>
          <div class="mc-header">
            <span class="mc-index tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
            <span class="mc-badge" class:is-solid={mod.status === 'available'}>
              {mod.badge}
            </span>
          </div>

          <div class="mc-body">
            <h3>{mod.title}</h3>
            <p class="mc-sub">{mod.subtitle}</p>
            <p class="mc-desc">{mod.description}</p>
          </div>

          <div class="mc-tags">
            {#each mod.tags as tag}
              <span class="mc-tag">{tag}</span>
            {/each}
          </div>

          {#if mod.status === 'available'}
            <div class="mc-footer">
              <div class="mc-stats tabular-nums">
                <span>Basic {basicCount} · Inter {interCount} · Adv {advCount}</span>
                <strong>{done}/{lessons.length} done</strong>
              </div>
              <div class="mc-bar">
                <div class="mc-bar-fill" style="width: {modPct}%"></div>
              </div>
              <button
                class="mc-open-btn"
                onclick={() => {
                  soundEngine.playClick();
                  onOpenModule(mod.id);
                }}
              >
                Open Module →
              </button>
            </div>
          {:else}
            <div class="mc-planned">
              <span class="planned-title">Planned Curriculum</span>
              <ul>
                {#each mod.plannedTopics ?? [] as topic}
                  <li>{topic}</li>
                {/each}
              </ul>
            </div>
          {/if}
        </article>
      {/each}
    </div>
  </section>
</main>

<style>
  .home-page {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 32px 24px 56px;
    display: flex;
    flex-direction: column;
    gap: 36px;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.65fr 1fr;
    gap: 20px;
  }

  .hero-main,
  .progress-panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 28px;
  }

  .hero-main {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .hero-kicker {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin-bottom: 14px;
  }

  .dot-sep {
    opacity: 0.5;
  }

  .hero-title {
    margin: 0 0 12px;
    font-size: 2.5rem;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1.05;
    color: var(--text);
  }

  .hero-desc {
    margin: 0 0 24px;
    color: var(--text-secondary);
    line-height: 1.62;
    font-size: 0.95rem;
    max-width: 620px;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .btn-primary,
  .btn-secondary {
    padding: 10px 18px;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.86rem;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .btn-primary {
    border: 1px solid var(--btn-primary-bg);
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
  }

  .btn-primary:hover {
    opacity: 0.88;
  }

  .btn-secondary {
    background: var(--btn-secondary-bg);
    border: 1px solid var(--border-strong);
    color: var(--btn-secondary-fg);
  }

  .btn-secondary:hover {
    background: var(--surface-hover);
  }

  .progress-panel {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    background: var(--bg-subtle);
  }

  .pp-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  .pp-label {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    font-weight: 600;
  }

  .pp-count {
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text);
    margin-top: 2px;
  }

  .pp-count span {
    font-size: 1rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .pp-pct {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--text);
    padding: 4px 9px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface);
  }

  .pp-track {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--border);
    overflow: hidden;
  }

  .pp-fill {
    height: 100%;
    background: var(--text);
    border-radius: 999px;
    transition: width 0.28s ease;
  }

  .pp-levels {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .pp-lvl {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .lvl-k {
    font-size: 0.69rem;
    text-transform: capitalize;
    color: var(--text-muted);
  }

  .lvl-v {
    font-size: 0.86rem;
    font-weight: 700;
    color: var(--text);
  }

  .pp-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.74rem;
    color: var(--text-muted);
    padding-top: 6px;
    border-top: 1px solid var(--border);
  }

  .reset-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.74rem;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }

  .reset-btn:hover {
    color: var(--text);
  }

  .sec-head h2 {
    margin: 0 0 4px;
    font-size: 1.28rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .sec-head p {
    margin: 0;
    color: var(--text-secondary);
    font-size: 0.88rem;
  }

  .modules-grid {
    margin-top: 16px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(275px, 1fr));
    gap: 16px;
  }

  .module-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    transition: border-color 0.15s ease, transform 0.15s ease;
  }

  .module-card:not(.is-soon):hover {
    border-color: var(--border-strong);
    transform: translateY(-2px);
  }

  .module-card.is-soon {
    background: var(--bg-subtle);
    border-style: dashed;
    opacity: 0.84;
  }

  .mc-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .mc-index {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--text-muted);
  }

  .mc-badge {
    font-size: 0.69rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 6px;
    border: 1px solid var(--border);
    color: var(--text-secondary);
    background: var(--surface-2);
  }

  .mc-badge.is-solid {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  .mc-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .mc-body h3 {
    margin: 0;
    font-size: 1.16rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .mc-sub {
    margin: 0;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  .mc-desc {
    margin: 4px 0 0;
    font-size: 0.84rem;
    line-height: 1.52;
    color: var(--text-muted);
  }

  .mc-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .mc-tag {
    font-size: 0.7rem;
    padding: 3px 8px;
    border-radius: 6px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text-secondary);
  }

  .mc-footer {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
  }

  .mc-stats {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .mc-stats strong {
    color: var(--text);
  }

  .mc-bar {
    height: 4px;
    border-radius: 999px;
    background: var(--border);
    overflow: hidden;
  }

  .mc-bar-fill {
    height: 100%;
    background: var(--text);
    border-radius: 999px;
    transition: width 0.28s ease;
  }

  .mc-open-btn {
    width: 100%;
    padding: 9px 14px;
    border-radius: 8px;
    border: 1px solid var(--border-strong);
    background: var(--surface-2);
    color: var(--text);
    font-weight: 600;
    font-size: 0.84rem;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .mc-open-btn:hover {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  .mc-planned {
    padding: 12px;
    border-radius: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
    font-size: 0.77rem;
    color: var(--text-muted);
  }

  .planned-title {
    font-weight: 600;
    color: var(--text-secondary);
  }

  .mc-planned ul {
    margin: 6px 0 0;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  @media (max-width: 900px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
