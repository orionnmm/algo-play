<script lang="ts">
  import { onMount } from 'svelte';
  import { getModuleById } from './data/modules';
  import { getLesson } from './data/lessons';
  import { progressStore } from './lib/progressStore.svelte';

  import TopNav from './components/TopNav.svelte';
  import HomeView from './components/HomeView.svelte';
  import ModuleView from './components/ModuleView.svelte';
  import LessonWorkspace from './components/LessonWorkspace.svelte';
  import AboutView from './components/AboutView.svelte';

  type RouteState =
    | { view: 'home' }
    | { view: 'about' }
    | { view: 'module'; moduleId: string }
    | { view: 'lesson'; moduleId: string; lessonId: string };

  function parseHash(): RouteState {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) return { view: 'home' };
    const parts = raw.split('/').filter(Boolean);
    if (parts[0] === 'about') {
      return { view: 'about' };
    }
    if (parts[0] === 'module' && parts[1]) {
      return { view: 'module', moduleId: parts[1] };
    }
    if (parts[0] === 'lesson' && parts[1] && parts[2]) {
      return { view: 'lesson', moduleId: parts[1], lessonId: parts[2] };
    }
    return { view: 'home' };
  }

  let route = $state<RouteState>(parseHash());

  onMount(() => {
    void progressStore.init();

    const onHashChange = () => {
      route = parseHash();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  });

  function navigateHome() {
    window.location.hash = '#/';
    route = { view: 'home' };
  }

  function navigateAbout() {
    window.location.hash = '#/about';
    route = { view: 'about' };
  }

  function navigateModule(moduleId: string) {
    window.location.hash = `#/module/${moduleId}`;
    route = { view: 'module', moduleId };
  }

  function navigateLesson(moduleId: string, lessonId: string) {
    window.location.hash = `#/lesson/${moduleId}/${lessonId}`;
    route = { view: 'lesson', moduleId, lessonId };
  }

  const activeModule = $derived(
    route.view === 'module' || route.view === 'lesson' ? getModuleById(route.moduleId) : undefined
  );
  const activeLesson = $derived(
    route.view === 'lesson' ? getLesson(route.moduleId, route.lessonId) : undefined
  );
</script>

<div class="app-shell">
  <TopNav
    {activeModule}
    {activeLesson}
    isAbout={route.view === 'about'}
    onNavigateHome={navigateHome}
    onNavigateModule={navigateModule}
    onNavigateAbout={navigateAbout}
  />

  {#if route.view === 'about'}
    <AboutView onBackHome={navigateHome} />
  {:else if route.view === 'lesson' && activeModule && activeLesson}
    <LessonWorkspace
      moduleMeta={activeModule}
      lesson={activeLesson}
      onBackModule={navigateModule}
      onOpenLesson={navigateLesson}
    />
  {:else if route.view === 'module' && activeModule && activeModule.status === 'available'}
    <ModuleView
      moduleMeta={activeModule}
      onBackHome={navigateHome}
      onOpenLesson={navigateLesson}
    />
  {:else}
    <HomeView
      onOpenModule={navigateModule}
      onOpenLesson={navigateLesson}
      onOpenAbout={navigateAbout}
    />
  {/if}
</div>

<style>
  .app-shell {
    min-height: 100vh;
    width: 100%;
    display: flex;
    flex-direction: column;
    --wails-draggable: no-drag;
  }
</style>
