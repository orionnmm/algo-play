import type { DifficultyLevel, LessonDocs, LessonMeta } from '../../types/learning';
import { SORTING_LESSONS } from './sorting';
import { SEARCHING_AND_ADVANCED_ALGO_LESSONS } from './searchingAndGraphAlgo';
import { LINEAR_DSA_LESSONS } from './linearDsa';
import { NONLINEAR_DSA_LESSONS } from './nonlinearDsa';
import { NEW_LESSONS } from './newLessons';
import { LESSON_DOCS } from './lessonDocs';

const LEVEL_ORDER: Record<DifficultyLevel, number> = {
  basic: 0,
  intermediate: 1,
  advanced: 2
};

export const ALL_LESSONS: LessonMeta[] = [
  ...SORTING_LESSONS,
  ...SEARCHING_AND_ADVANCED_ALGO_LESSONS,
  ...LINEAR_DSA_LESSONS,
  ...NONLINEAR_DSA_LESSONS,
  ...NEW_LESSONS
].sort((a, b) => {
  if (a.moduleId !== b.moduleId) return a.moduleId.localeCompare(b.moduleId);
  return LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level];
});

export function getLessonsForModule(moduleId: string): LessonMeta[] {
  return ALL_LESSONS.filter((l) => l.moduleId === moduleId);
}

export function getLesson(moduleId: string, lessonId: string): LessonMeta | undefined {
  return ALL_LESSONS.find((l) => l.moduleId === moduleId && l.id === lessonId);
}

export function getNextPrevLesson(
  moduleId: string,
  lessonId: string
): { prev?: LessonMeta; next?: LessonMeta } {
  const list = getLessonsForModule(moduleId);
  const idx = list.findIndex((l) => l.id === lessonId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx < list.length - 1 ? list[idx + 1] : undefined
  };
}

export function getLessonDocs(lessonId: string): LessonDocs | undefined {
  return LESSON_DOCS[lessonId];
}
