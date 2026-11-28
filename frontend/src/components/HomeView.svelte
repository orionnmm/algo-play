<script lang="ts">
  import { MODULES } from '../data/modules';
  import { ALL_LESSONS, getLesson, getLessonsForModule } from '../data/lessons';
  import { APP_META, openExternalUrl } from '../data/appMeta';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  let {
    onOpenModule,
    onOpenLesson,
    onOpenAbout
  }: {
    onOpenModule: (moduleId: string) => void;
    onOpenLesson: (moduleId: string, lessonId: string) => void;
    onOpenAbout: () => void;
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
  <section class="hero-row">
    <div class="hero-left">
      <h1 class="hero-title">AlgoPlay</h1>
      <p class="hero-sub">Visual DSA &amp; Algorithm studio synced with Go, Java, and C#.</p>

      <div class="hero-cta">
        {#if resumeLesson}
          <button
            class="btn-2d primary"
            onclick={() => {
              soundEngine.playClick();
              onOpenLesson(resumeLesson.moduleId, resumeLesson.id);
            }}
          >
            resume: {resumeLesson.title} →
          </button>
        {:else}
          <button
            class="btn-2d primary"
            onclick={() => {
              soundEngine.playClick();
              onOpenModule('algorithms');
            }}
          >
            start learning →
          </button>
        {/if}
      </div>
    </div>

    <div class="progress-box">
      <div class="pb-row">
        <span class="pb-lbl">PROGRESS</span>
        <strong class="pb-val tabular-nums">{completedLessons}/{totalLessons} ({progressPct}%)</strong>
      </div>
      <div class="pb-track">
        <div class="pb-fill" style="width: {progressPct}%"></div>
      </div>
      <div class="pb-foot">
        <span class="tabular-nums">
          B:{ALL_LESSONS.filter((l) => l.level === 'basic' && progressStore.isCompleted(l.moduleId, l.id)).length}
          · I:{ALL_LESSONS.filter((l) => l.level === 'intermediate' && progressStore.isCompleted(l.moduleId, l.id)).length}
          · A:{ALL_LESSONS.filter((l) => l.level === 'advanced' && progressStore.isCompleted(l.moduleId, l.id)).length}
        </span>
        <button class="reset-link" onclick={handleReset}>
          {confirmReset ? 'confirm reset?' : 'reset'}
        </button>
      </div>
    </div>
  </section>

  <section class="modules-section">
    <div class="sec-bar">
      <span>MODULES</span>
      <span class="sec-count tabular-nums">{MODULES.length} TRACKS</span>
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

        <button
          type="button"
          class="card-2d"
          onclick={() => {
            soundEngine.playClick();
            onOpenModule(mod.id);
          }}
        >
          <div class="c2d-top">
            <span class="c2d-num tabular-nums">[{String(idx + 1).padStart(2, '0')}]</span>
            <span class="c2d-stat tabular-nums">{done}/{lessons.length}</span>
          </div>

          <h2>{mod.title}</h2>
          <p class="c2d-sub">{mod.subtitle}</p>

          <div class="c2d-bottom">
            <div class="c2d-levels tabular-nums">
              <span>Basic {basicCount}</span>
              <span>Inter {interCount}</span>
              <span>Adv {advCount}</span>
            </div>
            <div class="c2d-bar">
              <div class="c2d-bar-fill" style="width: {modPct}%"></div>
            </div>
            <span class="c2d-go">open →</span>
          </div>
        </button>
      {/each}
    </div>
  </section>

  <footer class="home-footer">
    <span class="hf-meta tabular-nums">
      {APP_META.name} v{APP_META.version} · Developed by <strong>{APP_META.developedBy}</strong>
    </span>
    <div class="hf-links">
      <button class="hf-link" onclick={() => { soundEngine.playClick(); void openExternalUrl(APP_META.githubUrl); }}>
        GitHub ↗
      </button>
      <button class="hf-link" onclick={() => { soundEngine.playClick(); void openExternalUrl(APP_META.websiteUrl); }}>
        Website ↗
      </button>
      <button class="hf-link" onclick={() => { soundEngine.playClick(); void openExternalUrl(`mailto:${APP_META.contactEmail}`); }}>
        Contact ↗
      </button>
      <button class="hf-link is-about" onclick={() => { soundEngine.playClick(); onOpenAbout(); }}>
        About →
      </button>
    </div>
  </footer>
</main>

<style>
  .home-page {
    width: 100%;
    max-width: 1140px;
    margin: 0 auto;
    padding: 36px 24px 56px;
    display: flex;
    flex-direction: column;
    gap: 34px;
  }

  .hero-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
    padding-bottom: 26px;
    border-bottom: 1.5px solid var(--border);
  }

  .hero-left {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 600px;
  }

  .hero-title {
    margin: 0;
    font-size: 2.2rem;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: var(--text);
  }

  .hero-sub {
    margin: 0;
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.5;
  }

  .hero-cta {
    margin-top: 6px;
    display: flex;
    gap: 10px;
  }

  .btn-2d {
    padding: 9px 16px;
    border-radius: 4px;
    border: 1.5px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 3px 3px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }

  .btn-2d.primary {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--border-strong);
  }

  .btn-2d:hover {
    transform: translate(-1px, -1px);
    box-shadow: 4px 4px 0 var(--shadow-btn);
  }

  .btn-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }

  .progress-box {
    min-width: 280px;
    flex: 0 1 330px;
    padding: 16px 18px;
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    background: var(--surface);
    box-shadow: 3px 3px 0 var(--shadow-2d);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pb-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.76rem;
  }

  .pb-lbl {
    color: var(--text-muted);
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .pb-val {
    color: var(--text);
    font-size: 0.84rem;
  }

  .pb-track {
    width: 100%;
    height: 7px;
    border: 1px solid var(--border-2d);
    background: var(--surface-2);
    border-radius: 2px;
    overflow: hidden;
  }

  .pb-fill {
    height: 100%;
    background: var(--text);
    transition: width 0.25s ease;
  }

  .pb-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .reset-link {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.72rem;
    text-decoration: underline;
    cursor: pointer;
    padding: 0;
  }
  .reset-link:hover { color: var(--text); }

  .sec-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin-bottom: 14px;
  }

  .modules-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .card-2d {
    text-align: left;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    cursor: pointer;
    color: var(--text);
    box-shadow: 4px 4px 0 var(--shadow-2d);
    transition: transform 0.1s ease, box-shadow 0.1s ease, background-color 0.12s ease;
  }

  .card-2d:hover {
    transform: translate(-2px, -2px);
    box-shadow: 6px 6px 0 var(--shadow-2d);
    background: var(--bg-subtle);
  }

  .card-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 1px 1px 0 var(--shadow-2d);
  }

  .c2d-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.74rem;
    font-weight: 700;
  }

  .c2d-num {
    color: var(--text-muted);
  }

  .c2d-stat {
    padding: 2px 7px;
    border: 1px solid var(--border-2d);
    border-radius: 3px;
    background: var(--surface-2);
  }

  .card-2d h2 {
    margin: 2px 0 0;
    font-size: 1.24rem;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .c2d-sub {
    margin: 0;
    font-size: 0.8rem;
    color: var(--text-secondary);
    line-height: 1.45;
  }

  .c2d-bottom {
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .c2d-levels {
    display: flex;
    gap: 12px;
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .c2d-bar {
    height: 5px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 2px;
    overflow: hidden;
  }

  .c2d-bar-fill {
    height: 100%;
    background: var(--text);
  }

  .c2d-go {
    align-self: flex-end;
    font-size: 0.76rem;
    font-weight: 700;
    color: var(--text);
  }

  .home-footer {
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .hf-meta strong {
    color: var(--text);
  }

  .hf-links {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .hf-link {
    background: none;
    border: none;
    padding: 0;
    color: var(--text-secondary);
    font-size: 0.74rem;
    font-weight: 600;
    cursor: pointer;
  }

  .hf-link:hover {
    color: var(--text);
    text-decoration: underline;
  }

  .hf-link.is-about {
    color: var(--text);
    font-weight: 700;
  }

  @media (max-width: 760px) {
    .home-page {
      padding: 20px 14px 40px;
      gap: 24px;
    }

    .hero-row {
      padding-bottom: 20px;
      gap: 16px;
    }

    .hero-title {
      font-size: 1.75rem;
    }

    .progress-box {
      min-width: 0;
      width: 100%;
      flex: 1 1 100%;
    }

    .modules-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
