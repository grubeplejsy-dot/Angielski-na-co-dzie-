import { fits, Level } from '../data/words';
import { SCENES } from '../data/scenes';
import { Progress, today } from './srs';

/** Lekcja dnia: ok. 15 minut, po kolei różne ćwiczenia. */
export const LESSON_MIN = 15;

export type StepKey = 'cards' | 'quiz' | 'scene' | 'spell' | 'talk';
export const STEPS: { key: StepKey; title: string; sub: string; icon: string; route: string }[] = [
  { key: 'cards', title: 'Fiszki', sub: 'powtórki i nowe słowa', icon: 'albums', route: '/cards' },
  { key: 'quiz', title: 'Quiz', sub: '10 pytań', icon: 'help-circle', route: '/quiz' },
  { key: 'scene', title: 'Scenka z życia', sub: 'rozmowa w prawdziwej sytuacji', icon: 'cafe', route: '/talk' },
  { key: 'spell', title: 'Pisownia', sub: 'ułóż i napisz słowa', icon: 'create', route: '/spell' },
  { key: 'talk', title: 'Rozmowa z lektorem', sub: 'do końca 15 minut', icon: 'mic', route: '/talk' },
];

/** Scenka na dziś: kolejna z poziomu, zmienia się codziennie. */
export function sceneFor(S: Progress) {
  const list = SCENES.filter(s => fits(s.lvl, S.lvl as Level));
  const n = Math.floor(Date.now() / 86400000);
  return (list[n % list.length] ?? SCENES[0]).id;
}

export type LessonState = { active: boolean; step: number; scene: string; done: boolean; sec: number; started: boolean };

export function lessonOf(S: Progress): LessonState {
  const t = today();
  const sec = S.tm && S.tm.d === t ? S.tm.s : 0;
  const ls = S.ls && S.ls.d === t ? S.ls : null;
  const step = ls ? ls.step : 0;
  const done = !!ls && (step >= STEPS.length || (step === STEPS.length - 1 && sec >= LESSON_MIN * 60));
  return { active: !!ls && !done, started: !!ls, step: Math.min(step, STEPS.length - 1), scene: ls ? ls.scene : sceneFor(S), done, sec };
}

/** Adres ekranu dla kroku lekcji (scenka dostaje parametr). */
export function hrefFor(step: number, scene: string) {
  const st = STEPS[step];
  if (st.key === 'scene') return `/talk?scene=${scene}&k=${Date.now()}`;
  if (st.key === 'talk') return `/talk?mode=q&k=${Date.now()}`;
  return st.route;
}

export const minutes = (sec: number) => Math.floor(sec / 60);
