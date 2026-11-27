<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import type { LanguageId, LessonMeta, ModuleMeta } from '../types/learning';
  import { getNextPrevLesson } from '../data/lessons';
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
      if (el) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  });

  onDestroy(() => {
    stopPlayback();
  });

  function goToStep(nextIdx: number, playAudio = true) {
    const clamped = Math.min(Math.max(0, nextIdx), trace.length - 1);
    stepIndex = clamped;
    if (playAudio) {
      soundEngine.playStepForTrace(trace[clamped]);
    }
    void progressStore.recordLessonVisit(moduleMeta.id, lesson.id, clamped, clamped + 1);
  }

  function stepForward() {
    if (safeIndex < trace.length - 1) {
      goToStep(safeIndex + 1, true);
    } else {
      stopPlayback();
    }
  }

  function stepBack() {
    stopPlayback();
    if (safeIndex > 0) {
      goToStep(safeIndex - 1, true);
    }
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
    if (safeIndex >= trace.length - 1) {
      stepIndex = 0;
    }
    playing = true;
    soundEngine.playStepForTrace(trace[stepIndex]);
    playTimer = setInterval(() => {
      if (stepIndex < trace.length - 1) {
        goToStep(stepIndex + 1, true);
      } else {
        stopPlayback();
      }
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
    soundEngine.playClick();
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
    { id: 'go', label: 'Go' },
    { id: 'java', label: 'Java' },
    { id: 'csharp', label: 'C#' }
  ];
</script>

<main class="workspace">
  <section class="ws-header">
    <div class="ws-title-group">
      <button
        class="ws-back"
        onclick={() => {
          soundEngine.playClick();
          onBackModule(moduleMeta.id);
        }}
      >
        ← {moduleMeta.title}
      </button>
      <div class="ws-title-row">
        <h1>{lesson.title}</h1>
        <span class="lvl-pill">{lesson.level}</span>
      </div>
      <p class="ws-concept">{lesson.concept}</p>
    </div>

    <div class="ws-meta-actions">
      <div class="complexity-chips">
        <span class="c-chip">Time <strong>{lesson.timeComplexity}</strong></span>
        <span class="c-chip">Space <strong>{lesson.spaceComplexity}</strong></span>
      </div>

      <div class="action-buttons">
        <button
          class="complete-btn"
          class:is-done={completed}
          onclick={() => progressStore.setLessonCompleted(moduleMeta.id, lesson.id, !completed)}
        >
          {completed ? '✓ Completed' : 'Mark Completed'}
        </button>

        <div class="prev-next">
          <button
            class="nav-step-btn"
            disabled={!navNeighbors.prev}
            onclick={() => {
              soundEngine.playClick();
              if (navNeighbors.prev) onOpenLesson(moduleMeta.id, navNeighbors.prev.id);
            }}
            title={navNeighbors.prev?.title ?? 'No previous lesson'}
          >
            ← Prev
          </button>
          <button
            class="nav-step-btn"
            disabled={!navNeighbors.next}
            onclick={() => {
              soundEngine.playClick();
              if (navNeighbors.next) onOpenLesson(moduleMeta.id, navNeighbors.next.id);
            }}
            title={navNeighbors.next?.title ?? 'No next lesson'}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  </section>

  <section class="studio-grid">
    <!-- Left Column: Visualizer Chart + Controls + Step Effect -->
    <div class="viz-pane">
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

      <div class="playback-bar">
        <div class="pb-buttons">
          <button class="pb-btn" onclick={resetSteps} title="Reset to step 1">⏮ Reset</button>
          <button class="pb-btn" onclick={stepBack} disabled={safeIndex === 0}>◀ Back</button>
          <button class="pb-btn play-btn" onclick={togglePlay}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button class="pb-btn" onclick={stepForward} disabled={safeIndex >= trace.length - 1}>Next ▶</button>
        </div>

        <div class="pb-scrubber">
          <span class="step-counter tabular-nums">Step <strong>{safeIndex + 1}</strong> / {trace.length}</span>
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

      {#if currentStep}
        <div class="effect-card">
          <div class="ec-head">
            <span class="ec-phase">{currentStep.title}</span>
            <span class="ec-line-badge tabular-nums">
              {lang === 'csharp' ? 'C#' : lang.toUpperCase()} · Line {activeLine}
            </span>
          </div>
          <p class="ec-text">{currentStep.explanation}</p>

          {#if currentStep.variables && Object.keys(currentStep.variables).length > 0}
            <div class="vars-row">
              <span class="vars-lbl">Vars</span>
              {#each Object.entries(currentStep.variables) as [k, v]}
                <span class="var-chip"><code>{k}</code> = <strong>{v}</strong></span>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
    </div>

    <!-- Right Column: Multi-Language Source Code -->
    <div class="code-pane">
      <div class="code-header">
        <div class="ch-left">
          <span class="ch-title">Sample Source Code</span>
          <span class="ch-hint">Click any line with ×N to jump to its chart effect</span>
        </div>
        <div class="code-lang-tabs" role="tablist">
          {#each langs as l}
            <button
              class="cl-tab"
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
            title={note || (hits.length > 0 ? `Jump to execution of line ${lineNum}` : undefined)}
          >
            <span class="ln-arrow">{isActive ? '▶' : ''}</span>
            <span class="ln-num tabular-nums">{lineNum}</span>
            <span class="ln-code">{@html highlightLine(rawLine, lang)}</span>
            {#if hits.length > 0}
              <span class="ln-hits tabular-nums" title="Executed {hits.length} time(s)">×{hits.length}</span>
            {/if}
          </button>
        {/each}
      </div>

      <div class="code-line-note">
        {#if hoveredLine && lesson.lineNotes[lang]?.[hoveredLine]}
          <span class="note-tag">Line {hoveredLine}</span>
          <span>{lesson.lineNotes[lang][hoveredLine]}</span>
        {:else if lesson.lineNotes[lang]?.[activeLine]}
          <span class="note-tag active">Line {activeLine}</span>
          <span>{lesson.lineNotes[lang][activeLine]}</span>
        {:else}
          <span class="note-tag">Tip</span>
          <span>Hover any line or click a <code>×N</code> line to see how it updates the visualizer chart.</span>
        {/if}
      </div>
    </div>
  </section>
</main>

<style>
  .workspace {
    width: 100%;
    max-width: 1360px;
    margin: 0 auto;
    padding: 18px 22px 44px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .ws-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
    padding: 18px 20px;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
  }

  .ws-title-group {
    flex: 1 1 500px;
  }

  .ws-back {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.79rem;
    font-weight: 600;
    padding: 0;
    cursor: pointer;
    margin-bottom: 6px;
  }
  .ws-back:hover {
    color: var(--text);
    text-decoration: underline;
  }

  .ws-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .ws-title-row h1 {
    margin: 0;
    font-size: 1.48rem;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: var(--text);
  }

  .lvl-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 3px 8px;
    border-radius: 6px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text-secondary);
  }

  .ws-concept {
    margin: 6px 0 0;
    color: var(--text-secondary);
    font-size: 0.85rem;
    line-height: 1.52;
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
    font-size: 0.74rem;
    color: var(--text-muted);
    background: var(--bg-subtle);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 4px 10px;
  }
  .c-chip strong { color: var(--text); }

  .action-buttons {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .complete-btn {
    padding: 7px 14px;
    border-radius: 8px;
    border: 1px solid var(--border-strong);
    background: var(--surface-2);
    color: var(--text);
    font-weight: 600;
    font-size: 0.79rem;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .complete-btn:hover {
    background: var(--surface-hover);
  }

  .complete-btn.is-done {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  .prev-next {
    display: flex;
    gap: 6px;
  }

  .nav-step-btn {
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }
  .nav-step-btn:hover:not(:disabled) {
    background: var(--surface-hover);
    border-color: var(--border-strong);
  }
  .nav-step-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .studio-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.95fr;
    gap: 16px;
    align-items: start;
  }

  .viz-pane,
  .code-pane {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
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
    border-radius: 10px;
    background: var(--bg-subtle);
    border: 1px solid var(--border);
  }

  .ib-title {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ib-title strong { font-size: 0.81rem; color: var(--text); }
  .ib-title span { font-size: 0.74rem; color: var(--text-muted); }

  .ib-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
  }

  .ib-input {
    flex: 1 1 180px;
    background: var(--surface);
    border: 1px solid var(--border-strong);
    border-radius: 7px;
    padding: 6px 10px;
    color: var(--text);
    font-size: 0.81rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    -webkit-user-select: text;
    user-select: text;
  }
  .ib-input.small { flex: 0 0 76px; }
  .ib-input.small-text { flex: 0 0 110px; }

  .target-lbl,
  .start-lbl {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    color: var(--text-secondary);
    font-weight: 600;
  }

  .ib-btn,
  .node-pick {
    padding: 6px 11px;
    border-radius: 7px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
  }
  .ib-btn:hover,
  .node-pick:hover {
    background: var(--surface-hover);
  }
  .ib-btn.primary,
  .node-pick.is-active {
    background: var(--btn-primary-bg);
    border-color: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
  }
  .ib-btn.ghost {
    background: transparent;
    border-color: var(--border);
    color: var(--text-muted);
  }

  .viz-stage {
    min-height: 270px;
    padding: 16px;
    border-radius: 10px;
    background: var(--viz-stage-bg);
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .playback-bar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--bg-subtle);
    border: 1px solid var(--border);
  }

  .pb-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .pb-btn {
    padding: 7px 12px;
    border-radius: 7px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }
  .pb-btn:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  .pb-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .pb-btn.play-btn {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
    min-width: 90px;
  }

  .pb-scrubber {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .step-counter {
    font-size: 0.77rem;
    color: var(--text-muted);
    min-width: 90px;
  }
  .step-counter strong { color: var(--text); }

  .pb-scrubber input[type='range'] {
    flex: 1 1 160px;
    accent-color: var(--text);
    cursor: pointer;
  }

  .speed-group {
    display: inline-flex;
    gap: 2px;
    background: var(--surface);
    padding: 2px;
    border-radius: 7px;
    border: 1px solid var(--border);
  }

  .speed-pill {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.71rem;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 5px;
    cursor: pointer;
  }
  .speed-pill.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .effect-card {
    padding: 14px 16px;
    border-radius: 10px;
    background: var(--bg-subtle);
    border: 1px solid var(--border-strong);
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
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text);
  }

  .ec-line-badge {
    font-size: 0.71rem;
    font-weight: 700;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 3px 9px;
    border-radius: 6px;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
  }

  .ec-text {
    margin: 0;
    font-size: 0.87rem;
    line-height: 1.5;
    color: var(--text);
  }

  .vars-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .vars-lbl {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.71rem;
    color: var(--text-muted);
    font-weight: 600;
    text-transform: uppercase;
  }

  .var-chip {
    font-size: 0.74rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text-secondary);
  }
  .var-chip strong { color: var(--text); }

  /* Code Pane */
  .code-pane {
    display: flex;
    flex-direction: column;
  }

  .code-header {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    background: var(--bg-subtle);
  }

  .ch-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ch-title { font-size: 0.86rem; font-weight: 700; color: var(--text); }
  .ch-hint { font-size: 0.72rem; color: var(--text-muted); }

  .code-lang-tabs {
    display: inline-flex;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 2px;
    gap: 2px;
  }

  .cl-tab {
    border: none;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.75rem;
    font-weight: 600;
    padding: 5px 11px;
    border-radius: 6px;
    cursor: pointer;
  }
  .cl-tab.is-active {
    background: var(--pill-active-bg);
    color: var(--pill-active-fg);
  }

  .code-scroll {
    padding: 10px 0;
    overflow-x: auto;
    max-height: 520px;
    overflow-y: auto;
    background: var(--code-bg);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.81rem;
    line-height: 1.56;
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
    transition: background 0.12s ease;
    border-left: 3px solid transparent;
  }

  .code-line.is-clickable {
    cursor: pointer;
  }

  .code-line:hover {
    background: var(--code-line-hover);
  }

  .code-line.is-active {
    background: var(--code-line-active);
    border-left-color: var(--code-line-border);
  }

  .ln-arrow {
    width: 14px;
    font-size: 0.7rem;
    color: var(--text);
    flex-shrink: 0;
  }

  .ln-num {
    width: 24px;
    text-align: right;
    color: var(--code-num);
    font-size: 0.73rem;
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
    font-size: 0.67rem;
    padding: 1px 6px;
    border-radius: 5px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    flex-shrink: 0;
  }

  .code-line-note {
    padding: 11px 16px;
    border-top: 1px solid var(--border);
    background: var(--bg-subtle);
    font-size: 0.79rem;
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    gap: 10px;
    line-height: 1.45;
  }

  .note-tag {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 5px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    flex-shrink: 0;
  }

  .note-tag.active {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
    border-color: var(--btn-primary-bg);
  }

  :global(.tok-kw) { color: var(--tok-kw); font-weight: 700; }
  :global(.tok-type) { color: var(--tok-type); font-weight: 600; }
  :global(.tok-fn) { color: var(--tok-fn); font-weight: 600; }
  :global(.tok-string) { color: var(--tok-string); }
  :global(.tok-number) { color: var(--tok-number); }
  :global(.tok-comment) { color: var(--tok-comment); font-style: italic; }
  :global(.tok-op) { color: var(--tok-op); }

  @media (max-width: 1050px) {
    .studio-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
