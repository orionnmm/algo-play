<script lang="ts">
  import type { LanguageId, ModuleMeta, LessonMeta } from '../types/learning';
  import { ALL_LESSONS } from '../data/lessons';
  import { progressStore } from '../lib/progressStore.svelte';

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
    <button class="brand-btn" onclick={onNavigateHome} title="AlgoPlay Home">
      <span class="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <polyline points="4 17 10 11 14 15 20 7" />
          <circle cx="4" cy="17" r="1.5" fill="currentColor" />
          <circle cx="10" cy="11" r="1.5" fill="currentColor" />
          <circle cx="14" cy="15" r="1.5" fill="currentColor" />
          <circle cx="20" cy="7" r="1.5" fill="currentColor" />
        </svg>
      </span>
      <span class="brand-name">AlgoPlay</span>
    </button>

    {#if activeModule}
      <span class="crumb-sep">/</span>
      <button class="crumb-btn" onclick={() => onNavigateModule(activeModule.id)}>
        {activeModule.title}
      </button>
    {/if}

    {#if activeLesson}
      <span class="crumb-sep">/</span>
      <span class="crumb-current">{activeLesson.title}</span>
    {/if}
  </div>

  <div class="nav-right">
    <div class="lang-switch" role="group" aria-label="Preferred code language">
      {#each langs as lang}
        <button
          class="lang-pill"
          class:is-active={progressStore.preferredLanguage === lang.id}
          onclick={() => progressStore.setPreferredLanguage(lang.id)}
        >
          {lang.label}
        </button>
      {/each}
    </div>

    <div class="progress-badge" title="Saved learning progress">
      <span class="p-dot"></span>
      <span>{completedCount}/{totalCount} Done</span>
    </div>
  </div>
</header>

<style>
  .topnav {
    position: sticky;
    top: 0;
    z-index: 30;
    height: 54px;
    padding: 0 20px 0 86px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    background: rgba(10, 14, 24, 0.86);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    --wails-draggable: drag;
  }

  .nav-left,
  .nav-right {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  button,
  .lang-switch,
  .progress-badge {
    --wails-draggable: no-drag;
  }

  .brand-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    color: #f8fafc;
    cursor: pointer;
    padding: 5px 8px;
    border-radius: 8px;
    transition: background 0.15s ease;
  }

  .brand-btn:hover {
    background: rgba(255, 255, 255, 0.06);
  }

  .brand-icon {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: linear-gradient(135deg, #38bdf8, #818cf8);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #08101e;
  }

  .brand-icon svg {
    width: 16px;
    height: 16px;
  }

  .brand-name {
    font-weight: 800;
    font-size: 0.96rem;
    letter-spacing: -0.02em;
  }

  .crumb-sep {
    color: #475569;
    font-size: 0.9rem;
  }

  .crumb-btn {
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 0.86rem;
    font-weight: 600;
    cursor: pointer;
    padding: 4px 7px;
    border-radius: 6px;
    white-space: nowrap;
  }

  .crumb-btn:hover {
    color: #f8fafc;
    background: rgba(255, 255, 255, 0.06);
  }

  .crumb-current {
    color: #e2e8f0;
    font-size: 0.86rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .lang-switch {
    display: inline-flex;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 8px;
    padding: 2px;
    gap: 2px;
  }

  .lang-pill {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 0.76rem;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .lang-pill:hover {
    color: #f8fafc;
  }

  .lang-pill.is-active {
    background: rgba(56, 189, 248, 0.22);
    color: #7dd3fc;
  }

  .progress-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 0.78rem;
    font-weight: 700;
    color: #cbd5e1;
    background: rgba(30, 41, 59, 0.78);
    border: 1px solid rgba(148, 163, 184, 0.2);
    padding: 5px 11px;
    border-radius: 999px;
    white-space: nowrap;
  }

  .p-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #34d399;
    box-shadow: 0 0 8px #34d399;
  }
</style>
