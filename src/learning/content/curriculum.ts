/**
 * The curriculum: 8 core modules in FR-012 order, then the Hong Kong module (feature 002). A module becomes available once its content exists
 * (its index.ts is registered in BUILT); until then it is shown as "Coming soon" (FR-055).
 */
import { m1 } from './m1-introduction';
import { m2 } from './m2-tiles';
import { m3 } from './m3-hand-structure';
import { m4 } from './m4-setup';
import { m5 } from './m5-gameplay';
import { m6 } from './m6-winning-hand';
import { m7 } from './m7-strategy';
import { m8 } from './m8-scoring';
import { hk } from './hk-hong-kong';
import type { Curriculum, Lesson, LessonId, Module, ModuleId, ModuleMeta } from './types';

export const CONTENT_VERSION = '2027.1.0';

export const MODULE_META: readonly ModuleMeta[] = [
  {
    id: 'm1',
    order: 1,
    title: 'Introduction to Mahjong',
    summary: 'What Mahjong is, who plays, and how a game unfolds.',
  },
  {
    id: 'm2',
    order: 2,
    title: 'Understanding the Tiles',
    summary: 'Meet all 144 tiles: the suits, the honors and the bonus tiles.',
  },
  {
    id: 'm3',
    order: 3,
    title: 'Structure of a Hand',
    summary: 'Pairs, Chows, Pungs and Kongs: the building blocks of every hand.',
  },
  {
    id: 'm4',
    order: 4,
    title: 'Setting Up the Game',
    summary: 'Shuffling, building the wall, seats, winds and dealing.',
  },
  {
    id: 'm5',
    order: 5,
    title: 'Understanding Gameplay',
    summary: 'Drawing, discarding and claiming, turn by turn.',
  },
  {
    id: 'm6',
    order: 6,
    title: 'Building a Winning Hand',
    summary: 'Four sets and a pair, waits, and how a hand is won.',
  },
  {
    id: 'm7',
    order: 7,
    title: 'Beginner Strategy',
    summary: 'What to keep, what to discard, and reading the table.',
  },
  {
    id: 'm8',
    order: 8,
    title: 'Scoring and Winning',
    summary: 'How a winning hand is scored and paid, step by step.',
  },
  {
    id: 'hk',
    order: 9,
    title: 'Hong Kong Mahjong',
    summary:
      'The same game with Hong Kong scoring: faan, the 3-faan minimum, the 10-faan limit, and who pays.',
    track: 'hong-kong',
    requires: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'],
  },
];

/** Modules whose content exists. Each story's module index task adds its module here. */
const BUILT: Partial<Record<ModuleId, Omit<Module, keyof ModuleMeta | 'available'>>> = {
  m1,
  m2,
  m3,
  m4,
  m5,
  m6,
  m7,
  m8,
  hk,
};

export function buildCurriculum(built = BUILT, version = CONTENT_VERSION): Curriculum {
  return {
    version,
    modules: MODULE_META.map((meta) => {
      const content = built[meta.id];
      return content
        ? { ...meta, ...content, available: true }
        : {
            ...meta,
            lessons: [],
            testOut: { questions: [], passThreshold: 0.8 },
            available: false,
          };
    }),
  };
}

export const CURRICULUM: Curriculum = buildCurriculum();

/** Every lesson of the available modules, in curriculum order. */
export function allLessons(curriculum: Curriculum = CURRICULUM): Lesson[] {
  return curriculum.modules.filter((m) => m.available).flatMap((m) => m.lessons);
}

export function findLesson(id: LessonId, curriculum: Curriculum = CURRICULUM): Lesson | undefined {
  return allLessons(curriculum).find((l) => l.id === id);
}

export function findModule(id: string, curriculum: Curriculum = CURRICULUM): Module | undefined {
  return curriculum.modules.find((m) => m.id === id);
}
