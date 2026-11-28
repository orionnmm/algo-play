import { Browser } from '@wailsio/runtime';
import { progressStore } from '../lib/progressStore.svelte';

export const APP_META = {
  name: 'AlgoPlay',
  version: '0.1.0',
  developedBy: 'myintmyatt',
  about:
    'Interactive desktop studio for mastering Algorithms, Data Structures, Graph Theory, and Dynamic Programming with line-synced Go, Java, and C# code.',
  githubUrl: 'https://github.com/orionnmm/algo-play',
  websiteUrl: 'https://nyinyimyintmyat.com/',
  contactEmail: 'orion-dev@nyinyimyintmyat.com',
  stack: ['Go + Wails v3', 'Svelte 5 + TypeScript', 'Web Audio API']
} as const;

export async function openExternalUrl(url: string): Promise<void> {
  if (progressStore.persistenceMode === 'browser') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  try {
    await Browser.OpenURL(url);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
