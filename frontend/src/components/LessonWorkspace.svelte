<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import type { LanguageId, LessonMeta, ModuleMeta } from '../types/learning';
  import { getNextPrevLesson } from '../data/lessons';
  import { highlightLine } from '../lib/syntaxHighlight';
  import { progressStore } from '../lib/progressStore.svelte';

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

  // Interactive form states
  let arrayText = $state('');
  let targetText = $state('');
  let opNumberText = $state('45');
  let hashKeyText = $state('zig');
  let hashValText = $state('2016');
  let dpAmountText = $state('11');
  let dpCoinsText = $state('1, 3, 4');

  let codeContainerEl = $state<HTMLElement | null>(null);
  let playTimer: ReturnType<typeof setInterval> | null = null;
  let lastLessonKey = '';

  const lang = $derived(progressStore.preferredLanguage);
  const completed = $derived(progressStore.isCompleted(moduleMeta.id, lesson.id));
  const navNeighbors = $derived(getNextPrevLesson(moduleMeta.id, lesson.id));

  function stopPlayback() {
    playing = false;
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }

  function syncFormFromInput(inp: Record<string, unknown>) {
    if (Array.isArray(inp.values)) {
      arrayText = (inp.values as number[]).join(', ');
    }
    if (inp.target !== undefined) {
      targetText = String(inp.target);
    }
    if (inp.amount !== undefined) {
      dpAmountText = String(inp.amount);
    }
    if (Array.isArray(inp.coins)) {
      dpCoinsText = (inp.coins as number[]).join(', ');
    }
  }

  // Re-initialize whenever the lesson changes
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

  // Map each 1-based line number in current language -> step indices where that line fires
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

  // Auto-scroll active line into view gently
  $effect(() => {
    const ln = activeLine;
    void tick().then(() => {
      if (!codeContainerEl) return;
      const el = codeContainerEl.querySelector(`[data-line="${ln}"]`) as HTMLElement | null;
      if (el) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  });

  onDestroy(() => {
    stopPlayback();
  });

  function goToStep(nextIdx: number) {
    const clamped = Math.min(Math.max(0, nextIdx), trace.length - 1);
    stepIndex = clamped;
    void progressStore.recordLessonVisit(moduleMeta.id, lesson.id, clamped, clamped + 1);
  }

  function stepForward() {
    if (safeIndex < trace.length - 1) {
      goToStep(safeIndex + 1);
    } else {
      stopPlayback();
    }
  }

  function stepBack() {
    stopPlayback();
    if (safeIndex > 0) {
      goToStep(safeIndex - 1);
    }
  }

  function resetSteps() {
    stopPlayback();
    goToStep(0);
  }

  function togglePlay() {
    if (playing) {
      stopPlayback();
      return;
    }
    if (safeIndex >= trace.length - 1) {
      stepIndex = 0;
    }
    playing = true;
    playTimer = setInterval(() => {
      if (stepIndex < trace.length - 1) {
        goToStep(stepIndex + 1);
      } else {
        stopPlayback();
      }
    }, speedMs);
  }

  function changeSpeed(newSpeed: number) {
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
    goToStep(nextAfterCurrent ?? stepsForLine[0]);
  }

  function applyArrayInput() {
    stopPlayback();
    const nums = arrayText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 10);
    if (nums.length < 3) return;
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
    const len = 7;
    const vals = Array.from({ length: len }, () => Math.floor(Math.random() * 48) + 6);
    if (lesson.inputConfig.type === 'array-target') {
      vals.sort((a, b) => a - b);
      const pickTarget = Math.random() > 0.25 ? vals[Math.floor(Math.random() * vals.length)] : vals[0] + vals[vals.length - 1];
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
    // Jump near the start of the newly appended operation
    goToStep(Math.max(0, nextTrace.length - 2));
  }

  function resetDefaultInput() {
    stopPlayback();
    const cloned = structuredClone(lesson.defaultInput);
    currentInput = cloned;
    syncFormFromInput(cloned);
    goToStep(0);
  }

  function applyDpInput() {
    stopPlayback();
    const amt = Math.min(14, Math.max(4, Math.round(Number(dpAmountText) || 11)));
    const coins = dpCoinsText
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 10)
      .slice(0, 4);
    currentInput = { amount: amt, coins: coins.length > 0 ? coins : [1, 3, 4] };
    syncFormFromInput(currentInput);
    goToStep(0);
  }

  function switchGraphMode(mode: 'bfs' | 'dfs') {
    stopPlayback();
    currentInput = { ...currentInput, mode };
    goToStep(0);
  }

  function switchGraphStart(start: string) {
    stopPlayback();
    currentInput = { ...currentInput, start };
    goToStep(0);
  }

  const langs: { id: LanguageId; label: string }[] = [
    { id: 'go', label: 'Go' },
    { id: 'java', label: 'Java' },
    { id: 'csharp', label: 'C#' }
  ];
</script>

<main class="workspace">
  <!-- Lesson Header -->
  <section class="ws-header">
    <div class="ws-title-group">
      <button class="ws-back" onclick={() => onBackModule(moduleMeta.id)}>
        ← {moduleMeta.title}
      </button>
      <div class="ws-title-row">
        <h1>{lesson.title}</h1>
        <span class="lvl-pill lvl-{lesson.level}">{lesson.level}</span>
      </div>
      <p class="ws-concept">{lesson.concept}</p>
    </div>

    <div class="ws-meta-actions">
      <div class="complexity-chips">
        <span class="c-chip">Time: <strong>{lesson.timeComplexity}</strong></span>
        <span class="c-chip">Space: <strong>{lesson.spaceComplexity}</strong></span>
      </div>

      <div class="action-buttons">
        <button
          class="complete-btn"
          class:is-done={completed}
          onclick={() => progressStore.setLessonCompleted(moduleMeta.id, lesson.id, !completed)}
        >
          {completed ? '✓ Completed' : 'Mark as Completed'}
        </button>

        <div class="prev-next">
          <button
            class="nav-step-btn"
            disabled={!navNeighbors.prev}
            onclick={() => navNeighbors.prev && onOpenLesson(moduleMeta.id, navNeighbors.prev.id)}
            title={navNeighbors.prev?.title ?? 'No previous lesson'}
          >
            ← Prev
          </button>
          <button
            class="nav-step-btn"
            disabled={!navNeighbors.next}
            onclick={() => navNeighbors.next && onOpenLesson(moduleMeta.id, navNeighbors.next.id)}
            title={navNeighbors.next?.title ?? 'No next lesson'}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- Split Interactive Studio -->
  <section class="studio-grid">
    <!-- Left Column: Visualizer Chart + Controls + Step Explanation -->
    <div class="viz-pane">
      <!-- Interactive Data / Operations Toolbar -->
      <div class="input-bar">
        <div class="ib-title">
          <strong>{lesson.inputConfig.label}</strong>
          <span>{lesson.inputConfig.hint}</span>
        </div>

        <div class="ib-controls">
          {#if lesson.inputConfig.type === 'array' || lesson.inputConfig.type === 'array-target'}
            <input
              class="ib-input"
              type="text"
              bind:value={arrayText}
              aria-label="Array values"
              placeholder="e.g. 24, 12, 40, 8"
            />
            {#if lesson.inputConfig.type === 'array-target'}
              <label class="target-lbl">
                Target
                <input class="ib-input small" type="number" bind:value={targetText} />
              </label>
            {/if}
            <button class="ib-btn primary" onclick={applyArrayInput}>Apply</button>
            <button class="ib-btn" onclick={randomizeArray}>Randomize</button>
          {:else if lesson.inputConfig.type === 'stack-ops'}
            <input class="ib-input small" type="number" bind:value={opNumberText} />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'push', value: Number(opNumberText) || 0 })}>Push</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'pop' })}>Pop</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'peek' })}>Peek</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'queue-ops'}
            <input class="ib-input small" type="number" bind:value={opNumberText} />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'enqueue', value: Number(opNumberText) || 0 })}>Enqueue</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'dequeue' })}>Dequeue</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'peek' })}>Peek</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'linked-list-ops'}
            <input class="ib-input small" type="number" bind:value={opNumberText} />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'append', value: Number(opNumberText) || 0 })}>Append</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'prepend', value: Number(opNumberText) || 0 })}>Prepend</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'delete', value: Number(opNumberText) || 0 })}>Delete</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'bst-ops'}
            <input class="ib-input small" type="number" bind:value={opNumberText} />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'insert', value: Number(opNumberText) || 0 })}>Insert</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'search', value: Number(opNumberText) || 0 })}>Search</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'hash-ops'}
            <input class="ib-input small-text" type="text" bind:value={hashKeyText} placeholder="key" />
            <input class="ib-input small" type="number" bind:value={hashValText} placeholder="val" />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'put', key: hashKeyText || 'key', value: Number(hashValText) || 1 })}>Put</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'get', key: hashKeyText || 'key' })}>Get</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'heap-ops'}
            <input class="ib-input small" type="number" bind:value={opNumberText} />
            <button class="ib-btn primary" onclick={() => appendOperation({ op: 'insert', value: Number(opNumberText) || 0 })}>Insert</button>
            <button class="ib-btn" onclick={() => appendOperation({ op: 'extractMin' })}>ExtractMin</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {:else if lesson.inputConfig.type === 'graph-traversal'}
            <button
              class="ib-btn"
              class:primary={currentInput.mode !== 'dfs'}
              onclick={() => switchGraphMode('bfs')}
            >
              BFS (Queue)
            </button>
            <button
              class="ib-btn"
              class:primary={currentInput.mode === 'dfs'}
              onclick={() => switchGraphMode('dfs')}
            >
              DFS (Stack)
            </button>
            <span class="start-lbl">Start:</span>
            {#each ['A', 'B', 'C', 'D', 'E', 'F'] as nodeId}
              <button
                class="node-pick"
                class:is-active={(currentInput.start ?? 'A') === nodeId}
                onclick={() => switchGraphStart(nodeId)}
              >
                {nodeId}
              </button>
            {/each}
          {:else if lesson.inputConfig.type === 'dijkstra'}
            <span class="start-lbl">Source:</span>
            {#each ['A', 'B', 'C', 'D', 'E', 'F'] as nodeId}
              <button
                class="node-pick"
                class:is-active={(currentInput.start ?? 'A') === nodeId}
                onclick={() => switchGraphStart(nodeId)}
              >
                {nodeId}
              </button>
            {/each}
          {:else if lesson.inputConfig.type === 'dp-coins'}
            <label class="target-lbl">
              Amount
              <input class="ib-input small" type="number" min="4" max="14" bind:value={dpAmountText} />
            </label>
            <label class="target-lbl">
              Coins
              <input class="ib-input small-text" type="text" bind:value={dpCoinsText} />
            </label>
            <button class="ib-btn primary" onclick={applyDpInput}>Compute</button>
            <button class="ib-btn ghost" onclick={resetDefaultInput}>Reset</button>
          {/if}
        </div>
      </div>

      <!-- Live Chart Stage -->
      <div class="viz-stage">
        {#if currentStep?.arrayState}
          <ArrayBarVisualizer
            stateData={currentStep.arrayState}
            kind={lesson.visualizerKind === 'search' ? 'search' : 'array'}
          />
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

      <!-- Playback & Scrubber -->
      <div class="playback-bar">
        <div class="pb-buttons">
          <button class="pb-btn" onclick={resetSteps} title="Reset to step 1">⏮ Reset</button>
          <button class="pb-btn" onclick={stepBack} disabled={safeIndex === 0}>◀ Step Back</button>
          <button class="pb-btn play-btn" onclick={togglePlay}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button class="pb-btn" onclick={stepForward} disabled={safeIndex >= trace.length - 1}>Step Next ▶</button>
        </div>

        <div class="pb-scrubber">
          <span class="step-counter">Step <strong>{safeIndex + 1}</strong> / {trace.length}</span>
          <input
            type="range"
            min="0"
            max={Math.max(0, trace.length - 1)}
            value={safeIndex}
            oninput={(e) => {
              stopPlayback();
              goToStep(Number((e.target as HTMLInputElement).value));
            }}
            aria-label="Execution step scrubber"
          />
          <div class="speed-group">
            {#each [{ label: '0.5x', ms: 1300 }, { label: '1x', ms: 750 }, { label: '2x', ms: 380 }, { label: '3x', ms: 200 }] as sp}
              <button
                class="speed-pill"
                class:is-active={speedMs === sp.ms}
                onclick={() => changeSpeed(sp.ms)}
              >
                {sp.label}
              </button>
            {/each}
          </div>
        </div>
      </div>

      <!-- Line-to-Chart Effect Explanation & Live Variables -->
      {#if currentStep}
        <div class="effect-card">
          <div class="ec-head">
            <span class="ec-phase">{currentStep.title}</span>
            <span class="ec-line-badge">
              Pointing at {lang === 'csharp' ? 'C#' : lang.toUpperCase()} Line {activeLine}
            </span>
          </div>
          <p class="ec-text">{currentStep.explanation}</p>

          {#if currentStep.variables && Object.keys(currentStep.variables).length > 0}
            <div class="vars-row">
              <span class="vars-lbl">State:</span>
              {#each Object.entries(currentStep.variables) as [k, v]}
                <span class="var-chip"><code>{k}</code> = <strong>{v}</strong></span>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Right Column: Multi-Language Synchronized Source Code -->
    <div class="code-pane">
      <div class="code-header">
        <div class="ch-left">
          <span class="ch-title">Sample Source Code</span>
          <span class="ch-hint">Click any highlighted line to jump to its chart effect</span>
        </div>
        <div class="code-lang-tabs" role="tablist">
          {#each langs as l}
            <button
              class="cl-tab"
              class:is-active={lang === l.id}
              onclick={() => progressStore.setPreferredLanguage(l.id)}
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
            title={note || (hits.length > 0 ? `Jump to execution of line ${lineNum}` : undefined)}
          >
            <span class="ln-arrow">{isActive ? '▶' : ''}</span>
            <span class="ln-num">{lineNum}</span>
            <span class="ln-code">{@html highlightLine(rawLine, lang)}</span>
            {#if hits.length > 0}
              <span class="ln-hits" title="Executed {hits.length} time(s) in this trace">×{hits.length}</span>
            {/if}
          </button>
        {/each}
      </div>

      <div class="code-line-note">
        {#if hoveredLine && lesson.lineNotes[lang]?.[hoveredLine]}
          <span class="note-tag">Line {hoveredLine}</span>
          <span>{lesson.lineNotes[lang][hoveredLine]}</span>
        {:else if lesson.lineNotes[lang]?.[activeLine]}
          <span class="note-tag active">Active Line {activeLine}</span>
          <span>{lesson.lineNotes[lang][activeLine]}</span>
        {:else}
          <span class="note-tag">Tip</span>
          <span>Hover any line or click a line with a <code>×N</code> badge to inspect how it affects the visualizer chart.</span>
        {/if}
      </div>
    </div>
  </section>
</main>

<style>
  .workspace {
    max-width: 1380px;
    margin: 0 auto;
    padding: 18px 22px 40px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .ws-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    padding: 18px 20px;
    border-radius: 15px;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.18);
  }

  .ws-title-group {
    flex: 1 1 500px;
  }

  .ws-back {
    background: none;
    border: none;
    color: #7dd3fc;
    font-size: 0.8rem;
    font-weight: 700;
    padding: 0;
    cursor: pointer;
    margin-bottom: 6px;
  }
  .ws-back:hover { text-decoration: underline; }

  .ws-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-title-row h1 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 850;
    color: #f8fafc;
  }

  .lvl-pill {
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 3px 9px;
    border-radius: 999px;
  }
  .lvl-basic { background: rgba(16, 185, 129, 0.18); color: #6ee7b7; }
  .lvl-intermediate { background: rgba(245, 158, 11, 0.18); color: #fcd34d; }
  .lvl-advanced { background: rgba(244, 63, 94, 0.18); color: #fda4af; }

  .ws-concept {
    margin: 6px 0 0;
    color: #94a3b8;
    font-size: 0.86rem;
    line-height: 1.5;
  }

  .ws-meta-actions {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 10px;
  }

  .complexity-chips {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .c-chip {
    font-size: 0.75rem;
    color: #94a3b8;
    background: rgba(9, 13, 24, 0.75);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 8px;
    padding: 5px 10px;
  }
  .c-chip strong { color: #e2e8f0; }

  .action-buttons {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .complete-btn {
    padding: 8px 14px;
    border-radius: 9px;
    border: 1px solid rgba(52, 211, 153, 0.45);
    background: rgba(16, 185, 129, 0.14);
    color: #a7f3d0;
    font-weight: 700;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .complete-btn.is-done {
    background: #10b981;
    color: #042016;
    border-color: #34d399;
  }

  .prev-next {
    display: flex;
    gap: 6px;
  }

  .nav-step-btn {
    padding: 8px 12px;
    border-radius: 9px;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: rgba(30, 41, 59, 0.85);
    color: #e2e8f0;
    font-size: 0.79rem;
    font-weight: 700;
    cursor: pointer;
  }
  .nav-step-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  /* Studio Grid */
  .studio-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.95fr;
    gap: 18px;
    align-items: start;
  }

  .viz-pane,
  .code-pane {
    background: rgba(15, 23, 42, 0.88);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-radius: 15px;
    overflow: hidden;
  }

  .viz-pane {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .input-bar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(9, 13, 24, 0.68);
    border: 1px solid rgba(148, 163, 184, 0.15);
  }

  .ib-title {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ib-title strong { font-size: 0.82rem; color: #e2e8f0; }
  .ib-title span { font-size: 0.75rem; color: #94a3b8; }

  .ib-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .ib-input {
    flex: 1 1 180px;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.28);
    border-radius: 8px;
    padding: 6px 10px;
    color: #f8fafc;
    font-size: 0.82rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    -webkit-user-select: text;
    user-select: text;
  }
  .ib-input.small {
    flex: 0 0 78px;
  }
  .ib-input.small-text {
    flex: 0 0 110px;
  }

  .target-lbl,
  .start-lbl {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.76rem;
    color: #94a3b8;
    font-weight: 600;
  }

  .ib-btn,
  .node-pick {
    padding: 6px 11px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(30, 41, 59, 0.92);
    color: #e2e8f0;
    font-size: 0.77rem;
    font-weight: 700;
    cursor: pointer;
  }
  .ib-btn.primary,
  .node-pick.is-active {
    background: rgba(56, 189, 248, 0.22);
    border-color: #38bdf8;
    color: #e0f2fe;
  }
  .ib-btn.ghost {
    background: transparent;
    color: #94a3b8;
  }

  .viz-stage {
    min-height: 270px;
    padding: 16px;
    border-radius: 12px;
    background: radial-gradient(circle at top, rgba(30, 41, 59, 0.55), rgba(9, 13, 24, 0.85));
    border: 1px solid rgba(148, 163, 184, 0.14);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .playback-bar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(9, 13, 24, 0.7);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }

  .pb-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pb-btn {
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.24);
    background: rgba(30, 41, 59, 0.9);
    color: #e2e8f0;
    font-size: 0.79rem;
    font-weight: 700;
    cursor: pointer;
  }
  .pb-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .pb-btn.play-btn {
    background: linear-gradient(135deg, #38bdf8, #6366f1);
    color: #061020;
    border: none;
    min-width: 92px;
  }

  .pb-scrubber {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .step-counter {
    font-size: 0.78rem;
    color: #94a3b8;
    min-width: 92px;
  }
  .step-counter strong { color: #f8fafc; }

  .pb-scrubber input[type='range'] {
    flex: 1 1 160px;
    accent-color: #38bdf8;
    cursor: pointer;
  }

  .speed-group {
    display: inline-flex;
    gap: 3px;
    background: rgba(15, 23, 42, 0.9);
    padding: 2px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.2);
  }

  .speed-pill {
    border: none;
    background: transparent;
    color: #94a3b8;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 4px 8px;
    border-radius: 6px;
    cursor: pointer;
  }
  .speed-pill.is-active {
    background: rgba(56, 189, 248, 0.22);
    color: #7dd3fc;
  }

  .effect-card {
    padding: 14px 16px;
    border-radius: 12px;
    background: rgba(30, 41, 59, 0.55);
    border: 1px solid rgba(56, 189, 248, 0.28);
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .ec-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }

  .ec-phase {
    font-size: 0.76rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #38bdf8;
  }

  .ec-line-badge {
    font-size: 0.72rem;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(245, 158, 11, 0.16);
    border: 1px solid rgba(245, 158, 11, 0.4);
    color: #fde68a;
  }

  .ec-text {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.5;
    color: #f1f5f9;
  }

  .vars-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .vars-lbl {
    font-size: 0.74rem;
    color: #94a3b8;
    font-weight: 600;
  }

  .var-chip {
    font-size: 0.75rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.2);
    color: #cbd5e1;
  }
  .var-chip strong { color: #7dd3fc; }

  /* Code Pane */
  .code-pane {
    display: flex;
    flex-direction: column;
  }

  .code-header {
    padding: 12px 16px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    background: rgba(9, 13, 24, 0.65);
  }

  .ch-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ch-title { font-size: 0.88rem; font-weight: 800; color: #f8fafc; }
  .ch-hint { font-size: 0.73rem; color: #94a3b8; }

  .code-lang-tabs {
    display: inline-flex;
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 8px;
    padding: 2px;
    gap: 2px;
  }

  .cl-tab {
    border: none;
    background: transparent;
    color: #94a3b8;
    font-size: 0.76rem;
    font-weight: 700;
    padding: 5px 11px;
    border-radius: 6px;
    cursor: pointer;
  }
  .cl-tab.is-active {
    background: rgba(167, 139, 250, 0.22);
    color: #ddd6fe;
  }

  .code-scroll {
    padding: 10px 0;
    overflow-x: auto;
    max-height: 520px;
    overflow-y: auto;
    background: #090d16;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.81rem;
    line-height: 1.55;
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
    color: #e2e8f0;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    cursor: default;
    transition: background 0.12s ease;
    border-left: 3px solid transparent;
  }

  .code-line.is-clickable {
    cursor: pointer;
  }

  .code-line:hover {
    background: rgba(148, 163, 184, 0.08);
  }

  .code-line.is-active {
    background: rgba(245, 158, 11, 0.16);
    border-left-color: #f59e0b;
  }

  .ln-arrow {
    width: 14px;
    font-size: 0.72rem;
    color: #fbbf24;
    flex-shrink: 0;
  }

  .ln-num {
    width: 24px;
    text-align: right;
    color: #475569;
    font-size: 0.74rem;
    flex-shrink: 0;
    user-select: none;
  }

  .code-line.is-active .ln-num {
    color: #fbbf24;
    font-weight: 700;
  }

  .ln-code {
    flex: 1;
    white-space: pre;
    -webkit-user-select: text;
    user-select: text;
  }

  .ln-hits {
    font-size: 0.68rem;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.14);
    color: #7dd3fc;
    flex-shrink: 0;
  }

  .code-line-note {
    padding: 11px 16px;
    border-top: 1px solid rgba(148, 163, 184, 0.16);
    background: rgba(15, 23, 42, 0.92);
    font-size: 0.8rem;
    color: #cbd5e1;
    display: flex;
    align-items: center;
    gap: 10px;
    line-height: 1.45;
  }

  .note-tag {
    font-size: 0.69rem;
    font-weight: 800;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(148, 163, 184, 0.18);
    color: #e2e8f0;
    flex-shrink: 0;
  }

  .note-tag.active {
    background: rgba(245, 158, 11, 0.22);
    color: #fde68a;
  }

  /* Syntax Highlight Tokens */
  :global(.tok-kw) { color: #c084fc; font-weight: 600; }
  :global(.tok-type) { color: #38bdf8; }
  :global(.tok-fn) { color: #60a5fa; }
  :global(.tok-string) { color: #34d399; }
  :global(.tok-number) { color: #fbbf24; }
  :global(.tok-comment) { color: #64748b; font-style: italic; }
  :global(.tok-op) { color: #94a3b8; }

  @media (max-width: 1050px) {
    .studio-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
