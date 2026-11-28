<script lang="ts">
  import type { LanguageId, ModuleMeta, LessonMeta } from '../types/learning';
  import { ALL_LESSONS } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  let {
    activeModule,
    activeLesson,
    isAbout = false,
    onNavigateHome,
    onNavigateModule,
    onNavigateAbout
  }: {
    activeModule?: ModuleMeta;
    activeLesson?: LessonMeta;
    isAbout?: boolean;
    onNavigateHome: () => void;
    onNavigateModule: (moduleId: string) => void;
    onNavigateAbout: () => void;
  } = $props();

  const totalCount = ALL_LESSONS.length;
  const completedCount = $derived(
    ALL_LESSONS.filter((l) => progressStore.isCompleted(l.moduleId, l.id)).length
  );

  const langs: { id: LanguageId; label: string }[] = [
    { id: 'go', label: 'GO' },
    { id: 'java', label: 'JAVA' },
    { id: 'csharp', label: 'C#' }
  ];
</script>

<header class="topnav" class:is-browser={progressStore.persistenceMode === 'browser'}>
  <div class="nav-left">
    <button
      class="brand-btn"
      onclick={() => {
        soundEngine.playClick();
        onNavigateHome();
      }}
      title="AlgoPlay Home"
    >
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="currentColor">
          <rect x="2" y="11" width="4" height="7" />
          <rect x="8" y="6" width="4" height="12" />
          <rect x="14" y="2" width="4" height="16" />
        </svg>
      </span>
      <span class="brand-name">algoplay</span>
    </button>

    {#if isAbout}
      <span class="crumb-sep">/</span>
      <span class="crumb-current">About</span>
    {:else if activeModule}
      <span class="crumb-sep">/</span>
      <button
        class="crumb-btn"
        onclick={() => {
          soundEngine.playClick();
          onNavigateModule(activeModule.id);
        }}
      >
        {activeModule.title}
      </button>
    {/if}

    {#if activeLesson}
      <span class="crumb-sep">/</span>
      <span class="crumb-current">{activeLesson.title}</span>
    {/if}
  </div>

  <div class="nav-right">
    <div class="seg-2d" role="group" aria-label="Preferred code language">
      {#each langs as lang}
        <button
          class="seg-btn"
          class:is-active={progressStore.preferredLanguage === lang.id}
          onclick={() => {
            soundEngine.playClick();
            void progressStore.setPreferredLanguage(lang.id);
          }}
        >
          {lang.label}
        </button>
      {/each}
    </div>

    <div class="nav-tools">
      <button
        class="btn-2d-icon"
        onclick={() => void progressStore.toggleSound()}
        title={progressStore.soundMuted ? 'Unmute audio' : 'Mute audio'}
        aria-label={progressStore.soundMuted ? 'Unmute audio' : 'Mute audio'}
      >
        {#if progressStore.soundMuted}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        {/if}
      </button>

      <button
        class="btn-2d-icon"
        onclick={() => {
          soundEngine.playClick();
          void progressStore.toggleTheme();
        }}
        title={progressStore.theme === 'dark' ? 'Light theme' : 'Dark theme'}
        aria-label={progressStore.theme === 'dark' ? 'Light theme' : 'Dark theme'}
      >
        {#if progressStore.theme === 'dark'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        {/if}
      </button>

      <button
        class="about-btn"
        class:is-active={isAbout}
        onclick={() => {
          soundEngine.playClick();
          onNavigateAbout();
        }}
        title="About AlgoPlay"
      >
        about
      </button>

      <div class="stat-2d tabular-nums">{completedCount}/{totalCount}</div>
    </div>
  </div>
</header>

<style>
  .topnav {
    position: sticky;
    top: 0;
    z-index: 30;
    min-height: 50px;
    padding: 8px 20px 8px 86px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--nav-bg);
    border-bottom: 1.5px solid var(--border);
    --wails-draggable: drag;
  }

  .topnav.is-browser {
    padding-left: 20px;
  }

  .nav-left {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    flex: 1 1 auto;
    overflow: hidden;
  }

  .nav-right,
  .nav-tools {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  button,
  .seg-2d,
  .stat-2d,
  .about-btn {
    --wails-draggable: no-drag;
  }

  .brand-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    color: var(--text);
    cursor: pointer;
    padding: 4px 6px;
    border-radius: 3px;
    flex-shrink: 0;
  }

  .brand-btn:hover {
    background: var(--surface-hover);
  }

  .brand-mark {
    width: 22px;
    height: 22px;
    border-radius: 3px;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    flex-shrink: 0;
  }

  .brand-mark svg {
    width: 100%;
    height: 100%;
  }

  .brand-name {
    font-weight: 800;
    font-size: 0.92rem;
    letter-spacing: -0.02em;
  }

  .crumb-sep {
    color: var(--text-muted);
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .crumb-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    padding: 3px 6px;
    border-radius: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 160px;
  }

  .crumb-btn:hover {
    color: var(--text);
    background: var(--surface-hover);
  }

  .crumb-current {
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .seg-2d {
    display: inline-flex;
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    overflow: hidden;
    background: var(--surface);
  }

  .seg-btn {
    background: transparent;
    border: none;
    border-right: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.71rem;
    font-weight: 700;
    padding: 5px 10px;
    cursor: pointer;
  }
  .seg-btn:last-child {
    border-right: none;
  }
  .seg-btn:hover {
    background: var(--surface-hover);
    color: var(--text);
  }
  .seg-btn.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .btn-2d-icon {
    width: 30px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    color: var(--text);
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }

  .btn-2d-icon:hover {
    background: var(--surface-hover);
  }

  .btn-2d-icon:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }

  .btn-2d-icon svg {
    width: 14px;
    height: 14px;
  }

  .about-btn {
    padding: 4px 10px;
    border-radius: 4px;
    border: 1.5px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }
  .about-btn:hover {
    background: var(--surface-hover);
  }
  .about-btn.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
    border-color: var(--pill-active-bg);
  }
  .about-btn:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }

  .stat-2d {
    font-size: 0.73rem;
    font-weight: 700;
    color: var(--text);
    background: var(--surface-2);
    border: 1.5px solid var(--border-2d);
    padding: 4px 9px;
    border-radius: 4px;
    white-space: nowrap;
  }

  @media (max-width: 780px) {
    .topnav,
    .topnav.is-browser {
      padding: 8px 12px;
      flex-wrap: wrap;
      row-gap: 8px;
    }

    .nav-left {
      flex: 1 1 100%;
    }

    .nav-right {
      width: 100%;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
    }

    .nav-tools {
      gap: 6px;
    }

    .seg-btn {
      padding: 4px 8px;
      font-size: 0.68rem;
    }

    .crumb-btn {
      max-width: 120px;
      font-size: 0.74rem;
      padding: 2px 4px;
    }

    .crumb-current {
      font-size: 0.74rem;
    }
  }
</style>
