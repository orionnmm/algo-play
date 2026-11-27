<script lang="ts">
  import { MODULES } from '../data/modules';
  import { ALL_LESSONS, getLesson, getLessonsForModule } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';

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
  <section class="hero-card">
    <div class="hero-copy">
      <div class="hero-eyebrow">
        <span class="eyebrow-pill">Desktop Interactive Studio</span>
        <span class="eyebrow-langs">Go · Java · C#</span>
      </div>

      <h1 class="hero-title">AlgoPlay</h1>
      <p class="hero-desc">
        Learn Algorithms and Data Structures visually. Step forward, backward, or point directly at
        any line of <strong>Go</strong>, <strong>Java</strong>, or <strong>C#</strong> source code
        to see how it mutates the live chart, pointers, and memory state—with your learning progress
        saved automatically on your computer.
      </p>

      <div class="hero-actions">
        {#if resumeLesson}
          <button
            class="btn-primary"
            onclick={() => onOpenLesson(resumeLesson.moduleId, resumeLesson.id)}
          >
            Continue: {resumeLesson.title} →
          </button>
        {:else}
          <button class="btn-primary" onclick={() => onOpenModule('algorithms')}>
            Start with Algorithms →
          </button>
        {/if}
        <button class="btn-secondary" onclick={() => onOpenModule('dsa')}>
          Explore Data Structures
        </button>
      </div>
    </div>

    <aside class="progress-card">
      <div class="pc-head">
        <div>
          <span class="pc-label">Your Learning Progress</span>
          <div class="pc-stat">{completedLessons} <small>/ {totalLessons} lessons</small></div>
        </div>
        <span class="pc-pct">{progressPct}%</span>
      </div>

      <div class="pc-bar-track">
        <div class="pc-bar-fill" style="width: {progressPct}%"></div>
      </div>

      <div class="pc-levels">
        {#each ['basic', 'intermediate', 'advanced'] as lvl}
          {@const lvlLessons = ALL_LESSONS.filter((l) => l.level === lvl)}
          {@const lvlDone = lvlLessons.filter((l) => progressStore.isCompleted(l.moduleId, l.id)).length}
          <div class="pc-lvl-row">
            <span class="lvl-name">{lvl}</span>
            <span class="lvl-count">{lvlDone}/{lvlLessons.length}</span>
          </div>
        {/each}
      </div>

      <div class="pc-foot">
        <span class="save-mode">
          {progressStore.persistenceMode === 'desktop' ? 'Saved locally on disk' : 'Browser preview storage'}
        </span>
        <button class="reset-btn" onclick={handleReset}>
          {confirmReset ? 'Click again to confirm' : 'Reset progress'}
        </button>
      </div>
    </aside>
  </section>

  <section class="modules-section">
    <div class="sec-header">
      <div>
        <h2>Learning Modules</h2>
        <p>Structured tracks from Basic foundations to Advanced optimizations—built to expand with new modules.</p>
      </div>
    </div>

    <div class="modules-grid">
      {#each MODULES as mod}
        {@const lessons = getLessonsForModule(mod.id)}
        {@const done = progressStore.countCompletedForModule(
          mod.id,
          lessons.map((l) => l.id)
        )}
        {@const modPct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0}
        {@const basicCount = lessons.filter((l) => l.level === 'basic').length}
        {@const interCount = lessons.filter((l) => l.level === 'intermediate').length}
        {@const advCount = lessons.filter((l) => l.level === 'advanced').length}

        <article
          class="module-card"
          class:is-soon={mod.status === 'coming-soon'}
          style="--mod-accent: {mod.accent}"
        >
          <div class="mc-top">
            <span class="mc-badge" class:soon={mod.status === 'coming-soon'}>{mod.badge}</span>
            {#if mod.status === 'available'}
              <span class="mc-done">{done}/{lessons.length} completed</span>
            {/if}
          </div>

          <h3>{mod.title}</h3>
          <p class="mc-sub">{mod.subtitle}</p>
          <p class="mc-desc">{mod.description}</p>

          <div class="mc-tags">
            {#each mod.tags as tag}
              <span class="mc-tag">{tag}</span>
            {/each}
          </div>

          {#if mod.status === 'available'}
            <div class="mc-level-pills">
              <span>Basic ({basicCount})</span>
              <span>Intermediate ({interCount})</span>
              <span>Advanced ({advCount})</span>
            </div>

            <div class="mc-progress">
              <div class="mc-bar">
                <div class="mc-bar-fill" style="width: {modPct}%"></div>
              </div>
              <button class="mc-open-btn" onclick={() => onOpenModule(mod.id)}>
                Open Module →
              </button>
            </div>
          {:else}
            <div class="mc-planned">
              <span class="planned-label">Planned Topics:</span>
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
    max-width: 1220px;
    margin: 0 auto;
    padding: 28px 26px 48px;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .hero-card {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 24px;
    padding: 28px;
    border-radius: 18px;
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.74));
    border: 1px solid rgba(148, 163, 184, 0.18);
    box-shadow: 0 20px 44px rgba(2, 6, 23, 0.45);
  }

  .hero-eyebrow {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }

  .eyebrow-pill {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.16);
    color: #7dd3fc;
    border: 1px solid rgba(56, 189, 248, 0.32);
  }

  .eyebrow-langs {
    font-size: 0.78rem;
    font-weight: 700;
    color: #a78bfa;
  }

  .hero-title {
    margin: 0 0 10px;
    font-size: 2.35rem;
    font-weight: 850;
    letter-spacing: -0.03em;
    background: linear-gradient(90deg, #f8fafc 0%, #93c5fd 55%, #c4b5fd 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .hero-desc {
    margin: 0 0 22px;
    color: #cbd5e1;
    line-height: 1.62;
    font-size: 0.96rem;
    max-width: 650px;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .btn-primary,
  .btn-secondary {
    padding: 10px 18px;
    border-radius: 10px;
    font-weight: 700;
    font-size: 0.88rem;
    cursor: pointer;
    transition: transform 0.15s ease, filter 0.15s ease, background 0.15s ease;
  }

  .btn-primary {
    border: none;
    background: linear-gradient(135deg, #38bdf8 0%, #6366f1 100%);
    color: #061020;
    box-shadow: 0 8px 20px rgba(56, 189, 248, 0.28);
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    filter: brightness(1.06);
  }

  .btn-secondary {
    background: rgba(30, 41, 59, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.28);
    color: #e2e8f0;
  }

  .btn-secondary:hover {
    background: rgba(51, 65, 85, 0.85);
  }

  .progress-card {
    background: rgba(9, 13, 24, 0.72);
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 14px;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
  }

  .pc-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  .pc-label {
    font-size: 0.76rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #94a3b8;
    font-weight: 700;
  }

  .pc-stat {
    font-size: 1.65rem;
    font-weight: 800;
    color: #f8fafc;
    margin-top: 2px;
  }

  .pc-stat small {
    font-size: 0.88rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .pc-pct {
    font-size: 1.1rem;
    font-weight: 800;
    color: #34d399;
  }

  .pc-bar-track {
    width: 100%;
    height: 9px;
    border-radius: 999px;
    background: rgba(51, 65, 85, 0.7);
    overflow: hidden;
  }

  .pc-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #38bdf8, #34d399);
    transition: width 0.3s ease;
  }

  .pc-levels {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .pc-lvl-row {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(148, 163, 184, 0.14);
    border-radius: 8px;
    padding: 7px 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .lvl-name {
    font-size: 0.7rem;
    text-transform: capitalize;
    color: #94a3b8;
  }

  .lvl-count {
    font-size: 0.86rem;
    font-weight: 700;
    color: #e2e8f0;
  }

  .pc-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.74rem;
    color: #64748b;
  }

  .reset-btn {
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 0.74rem;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }

  .reset-btn:hover {
    color: #fda4af;
  }

  .sec-header h2 {
    margin: 0 0 4px;
    font-size: 1.35rem;
    font-weight: 800;
    color: #f8fafc;
  }

  .sec-header p {
    margin: 0;
    color: #94a3b8;
    font-size: 0.9rem;
  }

  .modules-grid {
    margin-top: 16px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 18px;
  }

  .module-card {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-top: 3px solid var(--mod-accent);
    border-radius: 15px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
  }

  .module-card:not(.is-soon):hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 30px rgba(2, 6, 23, 0.4);
  }

  .module-card.is-soon {
    opacity: 0.78;
    border-style: dashed;
    border-top-style: solid;
  }

  .mc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .mc-badge {
    font-size: 0.7rem;
    font-weight: 700;
    padding: 3px 9px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--mod-accent) 18%, transparent);
    color: var(--mod-accent);
  }

  .mc-badge.soon {
    background: rgba(148, 163, 184, 0.16);
    color: #cbd5e1;
  }

  .mc-done {
    font-size: 0.76rem;
    font-weight: 700;
    color: #34d399;
  }

  .module-card h3 {
    margin: 2px 0 0;
    font-size: 1.22rem;
    font-weight: 800;
    color: #f8fafc;
  }

  .mc-sub {
    margin: 0;
    font-size: 0.83rem;
    font-weight: 600;
    color: var(--mod-accent);
  }

  .mc-desc {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.55;
    color: #94a3b8;
    flex: 1;
  }

  .mc-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }

  .mc-tag {
    font-size: 0.71rem;
    padding: 3px 8px;
    border-radius: 6px;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.16);
    color: #cbd5e1;
  }

  .mc-level-pills {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 0.73rem;
    color: #94a3b8;
    margin-top: 2px;
  }

  .mc-level-pills span {
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.16);
    border-radius: 6px;
    padding: 3px 8px;
  }

  .mc-progress {
    margin-top: 6px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .mc-bar {
    height: 6px;
    border-radius: 999px;
    background: rgba(51, 65, 85, 0.75);
    overflow: hidden;
  }

  .mc-bar-fill {
    height: 100%;
    background: var(--mod-accent);
    border-radius: 999px;
    transition: width 0.3s ease;
  }

  .mc-open-btn {
    width: 100%;
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--mod-accent) 45%, transparent);
    background: color-mix(in srgb, var(--mod-accent) 16%, transparent);
    color: #f8fafc;
    font-weight: 700;
    font-size: 0.86rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .mc-open-btn:hover {
    background: color-mix(in srgb, var(--mod-accent) 28%, transparent);
  }

  .mc-planned {
    margin-top: 4px;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(30, 41, 59, 0.45);
    border: 1px solid rgba(148, 163, 184, 0.12);
    font-size: 0.78rem;
    color: #94a3b8;
  }

  .planned-label {
    font-weight: 700;
    color: #cbd5e1;
  }

  .mc-planned ul {
    margin: 6px 0 0;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  @media (max-width: 900px) {
    .hero-card {
      grid-template-columns: 1fr;
    }
  }
</style>
