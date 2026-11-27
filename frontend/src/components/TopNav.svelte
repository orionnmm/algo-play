<script lang="ts">
  import type { LanguageId, ModuleMeta, LessonMeta } from '../types/learning';
  import { ALL_LESSONS } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  let {
    activeModule,
    activeLesson,
    onNavigateHome,
    onNavigateModule
  }: {
    activeModule?: ModuleMeta;
    activeLesson?: LessonMeta;
    onNavigateHome: () => void;
    onNavigateModule: (moduleId: string) => void;
  } = $props();

  const totalCount = ALL_LESSONS.length;
  const completedCount = $derived(
    ALL_LESSONS.filter((l) => progressStore.isCompleted(l.moduleId, l.id)).length
  );

  const langs: { id: LanguageId; label: string }[] = [
    { id: 'go', label: 'Go' },
    { id: 'java', label: 'Java' },
    { id: 'csharp', label: 'C#' }
  ];
</script>

<header class="topnav">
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
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="3" height="6" />
          <rect x="8.5" y="7" width="3" height="10" />
          <rect x="14" y="3" width="3" height="14" />
        </svg>
      </span>
      <span class="brand-name">AlgoPlay</span>
    </button>

    {#if activeModule}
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
    <div class="seg-control" role="group" aria-label="Preferred code language">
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

    <button
      class="icon-btn"
      onclick={() => void progressStore.toggleSound()}
      title={progressStore.soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
      aria-label={progressStore.soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
    >
      {#if progressStore.soundMuted}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      {/if}
      <span class="icon-lbl">{progressStore.soundMuted ? 'Muted' : 'Sound'}</span>
    </button>

    <button
      class="icon-btn"
      onclick={() => {
        soundEngine.playClick();
        void progressStore.toggleTheme();
      }}
      title={progressStore.theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
      aria-label={progressStore.theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
    >
      {#if progressStore.theme === 'dark'}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" /><path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" /><path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      {/if}
      <span class="icon-lbl">{progressStore.theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>

    <div class="progress-badge tabular-nums" title="Saved learning progress">
      <span>{completedCount}/{totalCount} Done</span>
    </div>
  </div>
</header>

<style>
  .topnav {
    position: sticky;
    top: 0;
    z-index: 30;
    height: 52px;
    padding: 0 20px 0 86px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: var(--nav-bg);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    --wails-draggable: drag;
  }

  .nav-left,
  .nav-right {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  button,
  .seg-control,
  .progress-badge {
    --wails-draggable: no-drag;
  }

  .brand-btn {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    background: none;
    border: none;
    color: var(--text);
    cursor: pointer;
    padding: 4px 6px;
    border-radius: 7px;
  }

  .brand-btn:hover {
    background: var(--surface-hover);
  }

  .brand-mark {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .brand-mark svg {
    width: 15px;
    height: 15px;
  }

  .brand-name {
    font-weight: 750;
    font-size: 0.94rem;
    letter-spacing: -0.02em;
  }

  .crumb-sep {
    color: var(--text-muted);
    font-size: 0.85rem;
  }

  .crumb-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.84rem;
    font-weight: 500;
    cursor: pointer;
    padding: 4px 7px;
    border-radius: 6px;
    white-space: nowrap;
  }

  .crumb-btn:hover {
    color: var(--text);
    background: var(--surface-hover);
  }

  .crumb-current {
    color: var(--text);
    font-size: 0.84rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .seg-control {
    display: inline-flex;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 2px;
    gap: 2px;
  }

  .seg-btn {
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 0.74rem;
    font-weight: 600;
    padding: 4px 9px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .seg-btn:hover {
    color: var(--text);
  }

  .seg-btn.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .icon-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    padding: 5px 10px;
    border-radius: 8px;
    font-size: 0.74rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .icon-btn:hover {
    background: var(--surface-hover);
    color: var(--text);
    border-color: var(--border-strong);
  }

  .icon-btn svg {
    width: 14px;
    height: 14px;
  }

  .progress-badge {
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--text);
    background: var(--surface-2);
    border: 1px solid var(--border);
    padding: 5px 10px;
    border-radius: 8px;
    white-space: nowrap;
  }

  @media (max-width: 820px) {
    .icon-lbl {
      display: none;
    }
  }
</style>
