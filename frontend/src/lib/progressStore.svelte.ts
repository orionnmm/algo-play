import { ProgressService } from '../../bindings/changeme';
import type { LessonProgress, UserProgress } from '../../bindings/changeme/models';
import type { LanguageId } from '../types/learning';
import { soundEngine } from './soundEngine';

const LOCAL_KEY = 'algoplay_progress_v1';

export type ThemeMode = 'dark' | 'light';

function normalizeProgress(raw?: Partial<UserProgress> | null): UserProgress {
  const lang =
    raw?.preferredLanguage === 'java' || raw?.preferredLanguage === 'csharp'
      ? raw.preferredLanguage
      : 'go';
  const theme: ThemeMode = raw?.theme === 'light' ? 'light' : 'dark';

  return {
    preferredLanguage: lang,
    theme,
    soundMuted: Boolean(raw?.soundMuted),
    lastModuleId: raw?.lastModuleId || undefined,
    lastLessonId: raw?.lastLessonId || undefined,
    lessons: raw?.lessons ? { ...raw.lessons } : {},
    updatedAt: raw?.updatedAt
  };
}

function applyThemeAndAudio(prog: UserProgress): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', prog.theme === 'light' ? 'light' : 'dark');
  }
  soundEngine.setMuted(Boolean(prog.soundMuted));
}

function readLocalFallback(): UserProgress {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return normalizeProgress(null);
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return normalizeProgress(null);
  }
}

function writeLocalFallback(prog: UserProgress): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(prog));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

class ProgressStore {
  data = $state<UserProgress>(normalizeProgress(null));
  loaded = $state(false);
  saving = $state(false);
  persistenceMode = $state<'desktop' | 'browser'>('desktop');

  get preferredLanguage(): LanguageId {
    const lang = this.data.preferredLanguage;
    if (lang === 'java' || lang === 'csharp') return lang;
    return 'go';
  }

  get theme(): ThemeMode {
    return this.data.theme === 'light' ? 'light' : 'dark';
  }

  get soundMuted(): boolean {
    return Boolean(this.data.soundMuted);
  }

  async init(): Promise<void> {
    try {
      const res = await ProgressService.GetProgress();
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
      writeLocalFallback(this.data);
    } catch {
      this.data = readLocalFallback();
      this.persistenceMode = 'browser';
    } finally {
      applyThemeAndAudio(this.data);
      this.loaded = true;
    }
  }

  async setPreferredLanguage(lang: LanguageId): Promise<void> {
    this.data = { ...this.data, preferredLanguage: lang };
    writeLocalFallback(this.data);
    if (this.persistenceMode === 'browser') return;
    try {
      const res = await ProgressService.SetPreferredLanguage(lang);
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    }
  }

  async setTheme(theme: ThemeMode): Promise<void> {
    this.data = { ...this.data, theme };
    applyThemeAndAudio(this.data);
    writeLocalFallback(this.data);
    if (this.persistenceMode === 'browser') return;
    try {
      const res = await ProgressService.SetTheme(theme);
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    }
  }

  async toggleTheme(): Promise<void> {
    await this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
  }

  async setSoundMuted(muted: boolean): Promise<void> {
    this.data = { ...this.data, soundMuted: muted };
    applyThemeAndAudio(this.data);
    writeLocalFallback(this.data);
    if (!muted) soundEngine.playClick();
    if (this.persistenceMode === 'browser') return;
    try {
      const res = await ProgressService.SetSoundMuted(muted);
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    }
  }

  async toggleSound(): Promise<void> {
    await this.setSoundMuted(!this.soundMuted);
  }

  async recordLessonVisit(moduleId: string, lessonId: string, lastStep: number, stepsExplored: number): Promise<void> {
    const key = `${moduleId}/${lessonId}`;
    const prev = this.data.lessons?.[key];
    const nextEntry: LessonProgress = {
      moduleId,
      lessonId,
      completed: prev?.completed ?? false,
      completedAt: prev?.completedAt,
      lastVisitedAt: new Date().toISOString(),
      lastStep: Math.max(0, lastStep),
      stepsExplored: Math.max(prev?.stepsExplored ?? 0, stepsExplored)
    };
    this.data = {
      ...this.data,
      lastModuleId: moduleId,
      lastLessonId: lessonId,
      lessons: {
        ...(this.data.lessons ?? {}),
        [key]: nextEntry
      }
    };
    writeLocalFallback(this.data);
    if (this.persistenceMode === 'browser') return;

    try {
      const res = await ProgressService.RecordLessonVisit(moduleId, lessonId, lastStep, stepsExplored);
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    }
  }

  async setLessonCompleted(moduleId: string, lessonId: string, completed: boolean): Promise<void> {
    this.saving = true;
    const key = `${moduleId}/${lessonId}`;
    const prev = this.data.lessons?.[key];
    const now = new Date().toISOString();
    const nextEntry: LessonProgress = {
      moduleId,
      lessonId,
      completed,
      completedAt: completed ? now : undefined,
      lastVisitedAt: now,
      lastStep: prev?.lastStep ?? 0,
      stepsExplored: prev?.stepsExplored ?? 1
    };
    this.data = {
      ...this.data,
      lastModuleId: moduleId,
      lastLessonId: lessonId,
      lessons: {
        ...(this.data.lessons ?? {}),
        [key]: nextEntry
      }
    };
    writeLocalFallback(this.data);
    if (completed) {
      soundEngine.playComplete();
    } else {
      soundEngine.playClick();
    }
    if (this.persistenceMode === 'browser') {
      this.saving = false;
      return;
    }

    try {
      const res = await ProgressService.SetLessonCompleted(moduleId, lessonId, completed);
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    } finally {
      this.saving = false;
    }
  }

  async resetProgress(): Promise<void> {
    this.saving = true;
    this.data = normalizeProgress({
      preferredLanguage: this.preferredLanguage,
      theme: this.theme,
      soundMuted: this.soundMuted
    });
    writeLocalFallback(this.data);
    if (this.persistenceMode === 'browser') {
      this.saving = false;
      return;
    }
    try {
      const res = await ProgressService.ResetProgress();
      this.data = normalizeProgress(res);
      this.persistenceMode = 'desktop';
    } catch {
      this.persistenceMode = 'browser';
    } finally {
      this.saving = false;
    }
  }

  getLessonProgress(moduleId: string, lessonId: string): LessonProgress | undefined {
    return this.data.lessons?.[`${moduleId}/${lessonId}`];
  }

  isCompleted(moduleId: string, lessonId: string): boolean {
    return Boolean(this.getLessonProgress(moduleId, lessonId)?.completed);
  }

  isStarted(moduleId: string, lessonId: string): boolean {
    const entry = this.getLessonProgress(moduleId, lessonId);
    return Boolean(entry && !entry.completed && (entry.lastVisitedAt || entry.stepsExplored > 0));
  }

  countCompletedForModule(moduleId: string, lessonIds: string[]): number {
    return lessonIds.filter((id) => this.isCompleted(moduleId, id)).length;
  }
}

export const progressStore = new ProgressStore();
