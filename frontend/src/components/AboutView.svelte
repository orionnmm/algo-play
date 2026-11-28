<script lang="ts">
  import { APP_META, openExternalUrl } from '../data/appMeta';
  import { ALL_LESSONS } from '../data/lessons';
  import { MODULES } from '../data/modules';
  import { soundEngine } from '../lib/soundEngine';

  let { onBackHome }: { onBackHome: () => void } = $props();

  const links = [
    { label: 'GITHUB', value: APP_META.githubUrl.replace('https://', ''), href: APP_META.githubUrl },
    { label: 'WEBSITE', value: APP_META.websiteUrl.replace('https://', ''), href: APP_META.websiteUrl },
    { label: 'CONTACT', value: APP_META.contactEmail, href: `mailto:${APP_META.contactEmail}` }
  ];
</script>

<main class="about-page">
  <div class="about-top">
    <button
      class="btn-2d"
      onclick={() => {
        soundEngine.playClick();
        onBackHome();
      }}
    >
      ← home
    </button>
  </div>

  <section class="panel-2d about-hero">
    <div class="icon-frame">
      <img src="./appicon.svg" alt="AlgoPlay app icon" class="app-icon-img" />
    </div>

    <div class="about-info">
      <div class="about-head">
        <h1>{APP_META.name}</h1>
        <span class="ver-badge tabular-nums">v{APP_META.version}</span>
      </div>
      <p class="about-desc">{APP_META.about}</p>

      <div class="meta-pills">
        <span class="meta-pill">DEVELOPED BY <strong>{APP_META.developedBy}</strong></span>
        <span class="meta-pill tabular-nums">{MODULES.length} TRACKS · {ALL_LESSONS.length} LESSONS</span>
        <span class="meta-pill">GO · JAVA · C#</span>
      </div>
    </div>
  </section>

  <section class="links-grid">
    {#each links as item}
      <button
        type="button"
        class="card-2d link-card"
        onclick={() => {
          soundEngine.playClick();
          void openExternalUrl(item.href);
        }}
      >
        <div class="lc-top">
          <span class="lc-lbl">{item.label}</span>
          <span class="lc-ext">↗</span>
        </div>
        <span class="lc-val">{item.value}</span>
      </button>
    {/each}
  </section>

  <section class="panel-2d stack-card">
    <div class="sc-head">RUNTIME // ARCHITECTURE</div>
    <div class="sc-row">
      {#each APP_META.stack as tech}
        <span class="tech-chip">{tech}</span>
      {/each}
    </div>
  </section>
</main>

<style>
  .about-page {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
    padding: 28px 24px 56px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .about-top {
    display: flex;
    align-items: center;
  }

  .btn-2d {
    padding: 6px 12px;
    border-radius: 4px;
    border: 1.5px solid var(--border-2d);
    background: var(--surface);
    color: var(--text);
    font-size: 0.76rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 2px 2px 0 var(--shadow-btn);
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }
  .btn-2d:hover { background: var(--surface-hover); }
  .btn-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-btn);
  }

  .panel-2d {
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    box-shadow: 4px 4px 0 var(--shadow-2d);
  }

  .about-hero {
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 22px;
    flex-wrap: wrap;
  }

  .icon-frame {
    width: 84px;
    height: 84px;
    border: 1.5px solid var(--border-2d);
    border-radius: 16px;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: 3px 3px 0 var(--shadow-2d);
    background: #09090b;
  }

  .app-icon-img {
    width: 100%;
    height: 100%;
    display: block;
  }

  .about-info {
    flex: 1 1 320px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .about-head {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .about-head h1 {
    margin: 0;
    font-size: 1.65rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text);
  }

  .ver-badge {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 2px 8px;
    border: 1px solid var(--border-2d);
    border-radius: 3px;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-fg);
  }

  .about-desc {
    margin: 0;
    font-size: 0.83rem;
    line-height: 1.58;
    color: var(--text-secondary);
  }

  .meta-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 2px;
  }

  .meta-pill {
    font-size: 0.71rem;
    padding: 4px 9px;
    border: 1px solid var(--border);
    border-radius: 3px;
    background: var(--bg-subtle);
    color: var(--text-muted);
  }
  .meta-pill strong { color: var(--text); }

  .links-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  .card-2d {
    text-align: left;
    background: var(--surface);
    border: 1.5px solid var(--border-2d);
    border-radius: 4px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: pointer;
    color: var(--text);
    box-shadow: 3px 3px 0 var(--shadow-2d);
    transition: transform 0.08s ease, box-shadow 0.08s ease, background-color 0.12s ease;
  }

  .card-2d:hover {
    transform: translate(-1px, -1px);
    box-shadow: 5px 5px 0 var(--shadow-2d);
    background: var(--bg-subtle);
  }

  .card-2d:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 var(--shadow-2d);
  }

  .lc-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .lc-lbl {
    font-size: 0.69rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  .lc-ext {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text);
  }

  .lc-val {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--text);
    word-break: break-all;
  }

  .stack-card {
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .sc-head {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  .sc-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .tech-chip {
    font-size: 0.72rem;
    padding: 3px 9px;
    border: 1px solid var(--border);
    border-radius: 3px;
    background: var(--bg-subtle);
    color: var(--text-secondary);
  }

  @media (max-width: 720px) {
    .about-page {
      padding: 16px 14px 40px;
    }

    .about-hero {
      padding: 16px;
      gap: 14px;
    }

    .icon-frame {
      width: 64px;
      height: 64px;
    }

    .about-head h1 {
      font-size: 1.35rem;
    }

    .links-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
