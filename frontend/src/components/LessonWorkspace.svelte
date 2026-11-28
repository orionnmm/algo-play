<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import type { LanguageId, LessonMeta, ModuleMeta } from '../types/learning';
  import { getLessonDocs, getNextPrevLesson } from '../data/lessons';
  import { highlightLine } from '../lib/syntaxHighlight';
  import { progressStore } from '../lib/progressStore.svelte';
  import { soundEngine } from '../lib/soundEngine';

  import ArrayBarVisualizer from './visualizers/ArrayBarVisualizer.svelte';
  import StackQueueVisualizer from './visualizers/StackQueueVisualizer.svelte';
  import LinkedListVisualizer from './visualizers/LinkedListVisualizer.svelte';
  import TreeVisualizer from './visualizers/TreeVisualizer.svelte';
  import HashTableVisualizer from './visualizers/HashTableVisualizer.svelte';
  import GraphVisualizer from './visualizers/GraphVisualizer.svelte';
  import DpTableVisualizer from './visualizers/DpTableVisualizer.svelte';

  let {
    moduleMeta,
    lesson,
    onBackModule,
    onOpenLesson
  }: {
    moduleMeta: ModuleMeta;
    lesson: LessonMeta;
    onBackModule: (moduleId: string) => void;
    onOpenLesson: (moduleId: string, lessonId: string) => void;
  } = $props();

  let currentInput = $state<Record<string, unknown>>({});
  let stepIndex = $state(0);
  let playing = $state(false);
  let speedMs = $state(750);
  let hoveredLine = $state<number | null>(null);

  let arrayText = $state('');
  let targetText = $state('');
  let opNumberText = $state('45');
  let hashKeyText = $state('zig');
  let hashValText = $state('2016');
  let dpAmountText = $state('11');
  let dpCoinsText = $state('1, 3, 4');
  let parensText = $state('({[]})');
  let singleNumText = $state('7');

  let codeContainerEl = $state<HTMLElement | null>(null);
  let playTimer: ReturnType<typeof setInterval> | null = null;
  let lastLessonKey = '';

  const lang = $derived(progressStore.preferredLanguage);
  const completed = $derived(progressStore.isCompleted(moduleMeta.id, lesson.id));
  const navNeighbors = $derived(getNextPrevLesson(moduleMeta.id, lesson.id));
  const docs = $derived(getLessonDocs(lesson.id));

  function stopPlayback() {
    playing = false;
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }

  function syncFormFromInput(inp: Record<string, unknown>) {
    if (Array.isArray(inp.values)) arrayText = (inp.values as number[]).join(', ');
    if (inp.target !== undefined) targetText = String(inp.target);
    if (inp.amount !== undefined) dpAmountText = String(inp.amount);
    if (Array.isArray(inp.coins)) dpCoinsText = (inp.coins as number[]).join(', ');
    if (typeof inp.expr === 'string') parensText = inp.expr;
    if (inp.n !== undefined) singleNumText = String(inp.n);
  }

  $effect(() => {
    const key = `${moduleMeta.id}/${lesson.id}`;
    if (key !== lastLessonKey) {
      lastLessonKey = key;
      stopPlayback();
      const cloned = structuredClone(lesson.defaultInput);
      currentInput = cloned;
      syncFormFromInput(cloned);
      const saved = progressStore.getLessonProgress(moduleMeta.id, lesson.id);
      const traceLen = lesson.buildTrace(cloned).length;
      stepIndex = saved && saved.lastStep > 0 && saved.lastStep < traceLen ? saved.lastStep : 0;
      hoveredLine = null;
      void progressStore.recordLessonVisit(moduleMeta.id, lesson.id, stepIndex, stepIndex + 1);
    }
  });

  const trace = $derived(lesson.buildTrace(currentInput));
  const safeIndex = $derived(Math.min(Math.max(0, stepIndex), Math.max(0, trace.length - 1)));
  const currentStep = $derived(trace[safeIndex]);
  const codeLines = $derived(lesson.code[lang].split('\n'));
  const activeLine = $derived(currentStep?.line[lang] ?? 1);

  const lineHits = $derived.by(() => {
    const hits = new Map<number, number[]>();
    trace.forEach((st, idx) => {
      const ln = st.line[lang];
      const arr = hits.get(ln) ?? [];
      arr.push(idx);
      hits.set(ln, arr);
    });
    return hits;
  });

  $effect(() => {
    const ln = activeLine;
    void tick().then(() => {
      if (!codeContainerEl) return;
      const el = codeContainerEl.querySelector(`[data-line="${ln}"]`) as HTMLElement | null;
      if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  });

  onDestroy(() => stopPlayback());

  function goToStep(nextIdx: number, playAudio = true) {
    const clamped = Math.min(Math.max(0, nextIdx), trace.length - 1);
    stepIndex = clamped;
    if (playAudio) soundEngine.playStepForTrace(trace[clamped]);
    void progressStore.recordLessonVisit(moduleMeta.id, lesson.id, clamped, clamped + 1);
  }

  function stepForward() {
    if (safeIndex < trace.length - 1) goToStep(safeIndex + 1, true);
    else stopPlayback();
  }

  function stepBack() {
    stopPlayback();
    if (safeIndex > 0) goToStep(safeIndex - 1, true);
  }

  function resetSteps() {
    stopPlayback();
    soundEngine.playClick();
    goToStep(0, false);
  }

  function togglePlay() {
    if (playing) {
      stopPlayback();
      soundEngine.playClick();
      return;
    }
    if (safeIndex >= trace.length - 1) stepIndex = 0;
    playing = true;
    soundEngine.playStepForTrace(trace[stepIndex]);
    playTimer = setInterval(() => {
      if (stepIndex < trace.length - 1) goToStep(stepIndex + 1, true);
      else stopPlayback();
    }, speedMs);
  }

  function changeSpeed(newSpeed: number) {
    soundEngine.playClick();
    speedMs = newSpeed;
    if (playing) {
      stopPlayback();
      togglePlay();
    }
  }

  function jumpToLine(lineNum: number) {
    const stepsForLine = lineHits.get(lineNum);
    if (!stepsForLine || stepsForLine.length === 0) return;
    stopPlayback();
    const nextAfterCurrent = stepsForLine.find((idx) => idx > safeIndex);
    goToStep(nextAfterCurrent ?? stepsForLine[0], true);
  }

  function applyArrayInput() {
    stopPlayback();
    soundEngine.playClick();
    const nums = arrayText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 10);
    if (nums.length < 2) return;
    const next: Record<string, unknown> = { ...currentInput, values: nums };
    if (lesson.inputConfig.type === 'array-target') {
      const t = Number(targetText);
      if (Number.isFinite(t)) next.target = t;
    }
    currentInput = next;
    stepIndex = 0;
  }

  function randomizeArray() {
    stopPlayback();
    soundEngine.playClick();
    const vals = Array.from({ length: 7 }, () => Math.floor(Math.random() * 48) + 6);
    if (lesson.inputConfig.type === 'array-target') {
      if (lesson.id === 'binary-search' || lesson.id === 'array-two-pointers') vals.sort((a, b) => a - b);
      const pickTarget = lesson.id === 'sliding-window' ? 3 : vals[Math.floor(Math.random() * vals.length)];
      currentInput = { values: vals, target: pickTarget };
    } else {
      currentInput = { values: vals };
    }
    syncFormFromInput(currentInput);
    stepIndex = 0;
  }

  function appendOperation(opPayload: Record<string, unknown>) {
    stopPlayback();
    const existing = Array.isArray(currentInput.operations)
      ? [...(currentInput.operations as Record<string, unknown>[])]
      : [];
    const nextOps = [...existing, opPayload].slice(-14);
    currentInput = { ...currentInput, operations: nextOps };
    const nextTrace = lesson.buildTrace(currentInput);
    goToStep(Math.max(0, nextTrace.length - 2), true);
  }

  function resetDefaultInput() {
    stopPlayback();
    soundEngine.playClick();
    const cloned = structuredClone(lesson.defaultInput);
    currentInput = cloned;
    syncFormFromInput(cloned);
    goToStep(0, false);
  }

  function applyDpInput() {
    stopPlayback();
    soundEngine.playClick();
    const amt = Math.min(14, Math.max(4, Math.round(Number(dpAmountText) || 11)));
    const coins = dpCoinsText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 10)
      .slice(0, 4);
    currentInput = { amount: amt, coins: coins.length > 0 ? coins : [1, 3, 4] };
    syncFormFromInput(currentInput);
    goToStep(0, false);
  }

  function applyParens() {
    stopPlayback();
    soundEngine.playClick();
    currentInput = { expr: parensText || '({[]})' };
    goToStep(0, false);
  }

  function applySingleNum() {
    stopPlayback();
    soundEngine.playClick();
    currentInput = { n: Math.min(10, Math.max(3, Math.round(Number(singleNumText) || 7))) };
    syncFormFromInput(currentInput);
    goToStep(0, false);
  }

  function switchTreeOrder(order: string) {
    stopPlayback();
    soundEngine.playClick();
    currentInput = { order };
    goToStep(0, false);
  }

  function switchGraphMode(mode: 'bfs' | 'dfs') {
    stopPlayback();
    soundEngine.playClick();
    currentInput = { ...currentInput, mode };
    goToStep(0, false);
  }

  function switchGraphStart(start: string) {
    stopPlayback();
    soundEngine.playClick();
    currentInput = { ...currentInput, start };
    goToStep(0, false);
  }

  const langs: { id: LanguageId; label: string }[] = [
    { id: 'go', label: 'GO' },
    { id: 'java', label: 'JAVA' },
    { id: 'csharp', label: 'C#' }
  ];
</script>

<main class="workspace">
  <header class="ws-bar">
    <div class="ws-left">
      <button
        class="btn-2d"
        onclick={() => {
          soundEngine.playClick();
          onBackModule(moduleMeta.id);
        }}
      >
        ← {moduleMeta.title}
      </button>
      <div class="ws-title">
        <h1>{lesson.title}</h1>
        <span class="badge-2d">{lesson.level.toUpperCase()}</span>
        <span class="cx-tag">{lesson.timeComplexity} · {lesson.spaceComplexity}</span>
      </div>
    </div>

    <div class="ws-right">
      <button
        class="btn-2d"
        class:primary={completed}
        onclick={() => progressStore.setLessonCompleted(moduleMeta.id, lesson.id, !completed)}
      >
        {completed ? '✓ DONE' : 'MARK DONE'}
      </button>

      <div class="prev-next">
        <button
          class="btn-2d"
          disabled={!navNeighbors.prev}
          onclick={() => {
            soundEngine.playClick();
            if (navNeighbors.prev) onOpenLesson(moduleMeta.id, navNeighbors.prev.id);
          }}
        >
          ←
        </button>
        <button
          class="btn-2d"
          disabled={!navNeighbors.next}
          onclick={() => {
            soundEngine.playClick();
            if (navNeighbors.next) onOpenLesson(moduleMeta.id, navNeighbors.next.id);
          }}
        >
          →
        </button>
      </div>
    </div>
  </header>

  <section class="studio-grid">
    <!-- Left Column: Visualizer Chart + Controls -->
    <div class="panel-2d viz-pane">
      <div class="input-strip">
        <span class="strip-lbl">{lesson.inputConfig.label}</span>

        <div class="ib-controls">
          {#if lesson.inputConfig.type === 'array' || lesson.inputConfig.type === 'array-target'}
            <input class="in-2d" type="text" bind:value={arrayText} aria-label="Array values" />
            {#if lesson.inputConfig.type === 'array-target'}
              <input class="in-2d small" type="number" bind:value={targetText} aria-label="Target" />
            {/if}
            <button class="btn-2d primary" onclick={applyArrayInput}>Apply</button>
            <button class="btn-2d" onclick={randomizeArray}>Random</button>
          {:else if lesson.inputConfig.type === 'stack-ops'}
            <input class="in-2d small" type="number" bind:value={opNumberText} />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'push', value: Number(opNumberText) || 0 })}>Push</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'pop' })}>Pop</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'peek' })}>Peek</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'queue-ops'}
            <input class="in-2d small" type="number" bind:value={opNumberText} />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'enqueue', value: Number(opNumberText) || 0 })}>Enqueue</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'dequeue' })}>Dequeue</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'peek' })}>Peek</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'linked-list-ops'}
            <input class="in-2d small" type="number" bind:value={opNumberText} />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'append', value: Number(opNumberText) || 0 })}>Append</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'prepend', value: Number(opNumberText) || 0 })}>Prepend</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'delete', value: Number(opNumberText) || 0 })}>Delete</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'bst-ops'}
            <input class="in-2d small" type="number" bind:value={opNumberText} />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'insert', value: Number(opNumberText) || 0 })}>Insert</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'search', value: Number(opNumberText) || 0 })}>Search</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'hash-ops'}
            <input class="in-2d small-text" type="text" bind:value={hashKeyText} placeholder="key" />
            <input class="in-2d small" type="number" bind:value={hashValText} placeholder="val" />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'put', key: hashKeyText || 'key', value: Number(hashValText) || 1 })}>Put</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'get', key: hashKeyText || 'key' })}>Get</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'heap-ops'}
            <input class="in-2d small" type="number" bind:value={opNumberText} />
            <button class="btn-2d primary" onclick={() => appendOperation({ op: 'insert', value: Number(opNumberText) || 0 })}>Insert</button>
            <button class="btn-2d" onclick={() => appendOperation({ op: 'extractMin' })}>ExtractMin</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'graph-traversal'}
            <button class="btn-2d" class:primary={currentInput.mode !== 'dfs'} onclick={() => switchGraphMode('bfs')}>BFS</button>
            <button class="btn-2d" class:primary={currentInput.mode === 'dfs'} onclick={() => switchGraphMode('dfs')}>DFS</button>
            {#each ['A', 'B', 'C', 'D', 'E', 'F'] as nodeId}
              <button class="btn-2d mini" class:primary={(currentInput.start ?? 'A') === nodeId} onclick={() => switchGraphStart(nodeId)}>{nodeId}</button>
            {/each}
          {:else if lesson.inputConfig.type === 'dijkstra'}
            {#each ['A', 'B', 'C', 'D', 'E', 'F'] as nodeId}
              <button class="btn-2d mini" class:primary={(currentInput.start ?? 'A') === nodeId} onclick={() => switchGraphStart(nodeId)}>{nodeId}</button>
            {/each}
          {:else if lesson.inputConfig.type === 'dp-coins'}
            <input class="in-2d small" type="number" min="4" max="14" bind:value={dpAmountText} />
            <input class="in-2d small-text" type="text" bind:value={dpCoinsText} />
            <button class="btn-2d primary" onclick={applyDpInput}>Compute</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'parens-input'}
            <input class="in-2d" type="text" bind:value={parensText} placeholder="({[]})" />
            <button class="btn-2d primary" onclick={applyParens}>Run</button>
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'tree-traversal'}
            {#each ['inorder', 'preorder', 'postorder', 'level'] as ord}
              <button class="btn-2d" class:primary={(currentInput.order ?? 'inorder') === ord} onclick={() => switchTreeOrder(ord)}>{ord}</button>
            {/each}
          {:else if lesson.inputConfig.type === 'single-number'}
            <input class="in-2d small" type="number" min="3" max="10" bind:value={singleNumText} />
            <button class="btn-2d primary" onclick={applySingleNum}>Compute</button>
          {:else}
            <button class="btn-2d" onclick={resetDefaultInput}>Reset</button>
          {/if}
        </div>
      </div>

      <div class="viz-stage">
        {#if currentStep?.arrayState}
          <ArrayBarVisualizer stateData={currentStep.arrayState} kind={lesson.visualizerKind === 'search' ? 'search' : 'array'} />
        {:else if currentStep?.stackQueueState}
          <StackQueueVisualizer stateData={currentStep.stackQueueState} />
        {:else if currentStep?.linkedListState}
          <LinkedListVisualizer stateData={currentStep.linkedListState} />
        {:else if currentStep?.treeState}
          <TreeVisualizer stateData={currentStep.treeState} />
        {:else if currentStep?.hashTableState}
          <HashTableVisualizer stateData={currentStep.hashTableState} />
        {:else if currentStep?.graphState}
          <GraphVisualizer stateData={currentStep.graphState} />
        {:else if currentStep?.dpState}
          <DpTableVisualizer stateData={currentStep.dpState} />
        {/if}
      </div>

      <div class="playback-strip">
        <div class="pb-row">
          <div class="pb-btns">
            <button class="btn-2d" onclick={resetSteps}>⏮</button>
            <button class="btn-2d" onclick={stepBack} disabled={safeIndex === 0}>◀</button>
            <button class="btn-2d primary play-w" onclick={togglePlay}>{playing ? '⏸ PAUSE' : '▶ PLAY'}</button>
            <button class="btn-2d" onclick={stepForward} disabled={safeIndex >= trace.length - 1}>▶</button>
          </div>

          <div class="seg-2d">
            {#each [{ label: '0.5x', ms: 1300 }, { label: '1x', ms: 750 }, { label: '2x', ms: 380 }, { label: '3x', ms: 200 }] as sp}
              <button class="seg-btn" class:is-active={speedMs === sp.ms} onclick={() => changeSpeed(sp.ms)}>{sp.label}</button>
            {/each}
          </div>
        </div>

        <div class="scrubber-row">
          <span class="step-num tabular-nums">{safeIndex + 1}/{trace.length}</span>
          <input
            type="range"
            min="0"
            max={Math.max(0, trace.length - 1)}
            value={safeIndex}
            oninput={(e) => {
              stopPlayback();
              goToStep(Number((e.target as HTMLInputElement).value), true);
            }}
            aria-label="Execution step scrubber"
          />
        </div>
      </div>

      {#if currentStep}
        <div class="effect-box">
          <div class="ef-top">
            <span class="ef-title">{currentStep.title}</span>
            <span class="ef-line tabular-nums">{lang === 'csharp' ? 'C#' : lang.toUpperCase()}:L{activeLine}</span>
          </div>
          <p class="ef-desc">{currentStep.explanation}</p>
          {#if currentStep.variables && Object.keys(currentStep.variables).length > 0}
            <div class="vars-row">
              {#each Object.entries(currentStep.variables) as [k, v]}
                <span class="var-chip">{k}=<strong>{v}</strong></span>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Right Column: Syntax-Highlighted Multi-Language Code -->
    <div class="panel-2d code-pane">
      <div class="code-head">
        <span class="ch-title">SOURCE</span>
        <div class="seg-2d" role="tablist">
          {#each langs as l}
            <button
              class="seg-btn"
              class:is-active={lang === l.id}
              onclick={() => {
                soundEngine.playClick();
                void progressStore.setPreferredLanguage(l.id);
              }}
            >
              {l.label}
            </button>
          {/each}
        </div>
      </div>

      <div class="code-scroll" bind:this={codeContainerEl}>
        {#each codeLines as rawLine, idx}
          {@const lineNum = idx + 1}
          {@const isActive = lineNum === activeLine}
          {@const hits = lineHits.get(lineNum) ?? []}
          {@const note = lesson.lineNotes[lang]?.[lineNum]}
          <button
            type="button"
            data-line={lineNum}
            class="code-line"
            class:is-active={isActive}
            class:is-clickable={hits.length > 0}
            onmouseenter={() => (hoveredLine = lineNum)}
            onmouseleave={() => (hoveredLine = null)}
            onclick={() => jumpToLine(lineNum)}
            title={note || (hits.length > 0 ? `Jump to line ${lineNum}` : undefined)}
          >
            <span class="ln-arrow">{isActive ? '▶' : ''}</span>
            <span class="ln-num tabular-nums">{lineNum}</span>
            <span class="ln-code">{@html highlightLine(rawLine, lang)}</span>
            {#if hits.length > 0}
              <span class="ln-hits tabular-nums">×{hits.length}</span>
            {/if}
          </button>
        {/each}
      </div>

      <div class="code-note">
        {#if hoveredLine && lesson.lineNotes[lang]?.[hoveredLine]}
          <span class="note-k">L{hoveredLine}</span>
          <span>{lesson.lineNotes[lang][hoveredLine]}</span>
        {:else if lesson.lineNotes[lang]?.[activeLine]}
          <span class="note-k active">L{activeLine}</span>
          <span>{lesson.lineNotes[lang][activeLine]}</span>
        {:else}
          <span class="note-k">TIP</span>
          <span>Click any line with ×N to jump to its step on the chart.</span>
        {/if}
      </div>
    </div>
  </section>

  <!-- Topic Documentation Below Visualizer & Code -->
  {#if docs}
    <section class="panel-2d docs-section" aria-label="Topic documentation">
      <div class="docs-head">
        <span class="docs-kicker">DOCS // {lesson.title.toUpperCase()}</span>
        <span class="docs-cx tabular-nums">Time {lesson.timeComplexity} · Space {lesson.spaceComplexity}</span>
      </div>

      <div class="docs-grid">
        <div class="docs-col">
          <div class="doc-block">
            <h2>01 // WHAT IS {lesson.title.toUpperCase()}?</h2>
            <p>{docs.whatIsIt}</p>
          </div>

          <div class="doc-meta-grid">
            <div class="doc-mini">
              <span class="dm-label">WHEN TO USE</span>
              <p>{docs.whenToUse}</p>
            </div>
            <div class="doc-mini">
              <span class="dm-label">WATCH OUT</span>
              <p>{docs.caveat}</p>
            </div>
          </div>
        </div>

        <div class="docs-col">
          <div class="doc-block">
            <h2>02 // HOW IT WORKS</h2>
            <ol class="doc-steps">
              {#each docs.howItWorks as stepText, idx}
                <li>
                  <span class="ds-num tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{stepText}</span>
                </li>
              {/each}
            </ol>
          </div>
        </div>
      </div>
    </section>
  {/if}
</main>

<style>
  .workspace {
    width: 100%;
    max-width: 1360px;
    margin: 0 auto;
    padding: 16px 22px 44px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .ws-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    padding-bottom: 12px;
    border-bottom: 1.5px solid var(--border);
  }

  .ws-left,
  .ws-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-title {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-title h1 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--text);
  }

  .badge-2d {
    font-size: 0.68rem;
    font-weight: 700;
    padding: 2px 7px;
    border: 1px solid var(--border-2d);
    border-radius: 3px;
    background: var(--surface-2);
    color: var(--text-secondary);
  }

  .cx-tag {
    font-size: 0.74rem;
    color: var(--text-muted);
  }

  .prev-next {
    display: flex;
    gap: 6px;
  }

  .btn-2d {
    padding: 6px 11px;
    border-radius: 4px;
    border: 1.5px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    font-size: 0.75rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }
  .btn-2d.mini { padding: 5px 8px; }
  .btn-2d.play-w { min-width: 86px; }
  .btn-2d.primary {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--border-strong);
  }
  .btn-2d:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  .btn-2d.primary:hover:not(:disabled) {
    background: var(--btn-primary-bg);
    opacity: 0.9;
  }
  .btn-2d:active:not(:disabled) {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }
  .btn-2d:disabled {
    opacity: 0.35;
    cursor: not-allowed;
    box-shadow: none;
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
    font-size: 0.71rem;
    font-weight: 700;
    padding: 5px 10px;
    cursor: pointer;
  }
  .seg-btn:last-child { border-right: none; }
  .seg-btn:hover { background: var(--surface-hover); color: var(--text); }
  .seg-btn.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .studio-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.95fr;
    gap: 16px;
    align-items: start;
  }

  .panel-2d {
    min-width: 0;
    width: 100%;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    box-shadow: 4px 4px 0 var(--shadow-2d);
    overflow: hidden;
  }

  .viz-pane {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .input-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--bg-subtle);
  }

  .strip-lbl {
    font-size: 0.73rem;
    font-weight: 700;
    color: var(--text-secondary);
  }

  .ib-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .in-2d {
    width: 170px;
    max-width: 100%;
    min-width: 0;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    padding: 5px 8px;
    color: var(--text);
    font-size: 0.78rem;
    -webkit-user-select: text;
    user-select: text;
  }
  .in-2d.small { width: 64px; }
  .in-2d.small-text { width: 96px; }

  .viz-stage {
    min-height: 268px;
    padding: 14px;
    border-radius: 4px;
    background: var(--viz-stage-bg);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .playback-strip {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--bg-subtle);
  }

  .pb-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pb-btns {
    display: flex;
    gap: 6px;
  }

  .scrubber-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .step-num {
    font-size: 0.75rem;
    font-weight: 700;
    min-width: 58px;
    color: var(--text-secondary);
  }

  .scrubber-row input[type='range'] {
    flex: 1;
    accent-color: var(--text);
    cursor: pointer;
  }

  .effect-box {
    padding: 12px 14px;
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ef-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ef-title {
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--text);
  }

  .ef-line {
    font-size: 0.71rem;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 3px;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
  }

  .ef-desc {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.48;
    color: var(--text-secondary);
  }

  .vars-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .var-chip {
    font-size: 0.72rem;
    padding: 2px 7px;
    border: 1px solid var(--border);
    border-radius: 3px;
    background: var(--surface);
    color: var(--text-secondary);
  }
  .var-chip strong { color: var(--text); }

  /* Code Pane */
  .code-pane {
    display: flex;
    flex-direction: column;
  }

  .code-head {
    padding: 10px 14px;
    border-bottom: 1.5px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--bg-subtle);
  }

  .ch-title {
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }

  .code-scroll {
    padding: 10px 0;
    overflow-x: auto;
    max-height: 510px;
    overflow-y: auto;
    background: var(--code-bg);
    font-size: 0.8rem;
    line-height: 1.58;
  }

  .code-line {
    width: 100%;
    border: none;
    background: transparent;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 14px 2px 10px;
    text-align: left;
    color: var(--text);
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    cursor: default;
    border-left: 3px solid transparent;
  }

  .code-line.is-clickable { cursor: pointer; }
  .code-line:hover { background: var(--code-line-hover); }
  .code-line.is-active {
    background: var(--code-line-active);
    border-left-color: var(--code-line-border);
  }

  .ln-arrow {
    width: 12px;
    font-size: 0.68rem;
    color: var(--code-line-border);
    flex-shrink: 0;
  }

  .ln-num {
    width: 22px;
    text-align: right;
    color: var(--code-num);
    font-size: 0.72rem;
    flex-shrink: 0;
    user-select: none;
  }

  .code-line.is-active .ln-num {
    color: var(--text);
    font-weight: 700;
  }

  .ln-code {
    flex: 1;
    white-space: pre;
    -webkit-user-select: text;
    user-select: text;
  }

  .ln-hits {
    font-size: 0.66rem;
    padding: 1px 5px;
    border-radius: 3px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .code-note {
    padding: 10px 14px;
    border-top: 1.5px solid var(--border);
    background: var(--bg-subtle);
    font-size: 0.76rem;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    gap: 8px;
    line-height: 1.4;
  }

  .note-k {
    font-size: 0.68rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 3px;
    border: 1px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    flex-shrink: 0;
  }

  .note-k.active {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  /* Preserved color syntax highlighting for Go, Java, C# */
  :global(.tok-kw) { color: var(--tok-kw); font-weight: 700; }
  :global(.tok-type) { color: var(--tok-type); font-weight: 600; }
  :global(.tok-fn) { color: var(--tok-fn); font-weight: 600; }
  :global(.tok-string) { color: var(--tok-string); }
  :global(.tok-number) { color: var(--tok-number); }
  :global(.tok-comment) { color: var(--tok-comment); font-style: italic; }
  :global(.tok-op) { color: var(--tok-op); }

  /* Topic Documentation Panel */
  .docs-section {
    display: flex;
    flex-direction: column;
  }

  .docs-head {
    padding: 10px 16px;
    border-bottom: 1.5px solid var(--border);
    background: var(--bg-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .docs-kicker {
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text);
  }

  .docs-cx {
    font-size: 0.72rem;
    color: var(--text-muted);
  }

  .docs-grid {
    padding: 18px 20px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
  }

  .docs-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .doc-block h2 {
    margin: 0 0 8px;
    font-size: 0.76rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  .doc-block p {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.62;
    color: var(--text-secondary);
  }

  .doc-meta-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .doc-mini {
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--bg-subtle);
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .dm-label {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  .doc-mini p {
    margin: 0;
    font-size: 0.77rem;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  .doc-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .doc-steps li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 8px 10px;
    border: 1px solid var(--border);
    border-radius: 4px;
    background: var(--bg-subtle);
    font-size: 0.8rem;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  .ds-num {
    font-size: 0.71rem;
    font-weight: 700;
    padding: 1px 6px;
    border: 1px solid var(--border-2d);
    border-radius: 3px;
    background: var(--surface);
    color: var(--text);
    flex-shrink: 0;
    margin-top: 1px;
  }

  @media (max-width: 1050px) {
    .studio-grid,
    .docs-grid,
    .doc-meta-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .workspace {
      padding: 12px 12px 36px;
      gap: 12px;
    }

    .ws-title h1 {
      font-size: 1.12rem;
    }

    .ws-right {
      width: 100%;
      justify-content: space-between;
    }

    .viz-pane {
      padding: 10px;
    }

    .viz-stage {
      padding: 10px 8px;
      min-height: 220px;
    }

    .in-2d {
      flex: 1 1 130px;
      width: auto;
    }

    .pb-btns {
      flex-wrap: wrap;
    }

    .code-scroll {
      max-height: 360px;
      font-size: 0.74rem;
    }

    .docs-grid {
      padding: 14px;
      gap: 16px;
    }
  }
</style>
