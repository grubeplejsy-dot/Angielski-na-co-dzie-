import { Level, WORDS, Word } from '../data/words';

/** Stan postępu: p[id] = [pudełko, dzień następnej powtórki, liczba odpowiedzi] */
export type Progress = {
  p: Record<string, [number, string, number]>;
  days: Record<string, number>;
  xp: number;
  nw: { d: string; n: number };
  goal: number;
  cat: string;
  lvl: Level;
  voice?: string; // wybrany angielski głos
  ls?: { d: string; step: number; scene: string }; // lekcja dnia
  tm?: { d: string; s: number }; // sekundy nauki dzisiaj
  rem?: number | null; // godzina przypomnienia, null = wyłączone
  qn?: number; // pytań w rundzie quizu
  t: number;
};

export const INITIAL: Progress = { p: {}, days: {}, xp: 0, nw: { d: '', n: 0 }, goal: 20, cat: 'all', lvl: 'a1', t: 0 };
export const INT = [0, 1, 3, 7, 14, 30, 60];
export const NEW_PER_DAY = 10;
export type Grade = 0 | 1 | 2; // 0 źle, 1 trudne, 2 dobrze

const pad = (n: number) => String(n).padStart(2, '0');
export const dstr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => dstr(new Date());
export const addDays = (s: string, n: number) => {
  const [y, m, d] = s.split('-').map(Number);
  return dstr(new Date(y, m - 1, d + n));
};

export const pool = (S: Progress) => WORDS.filter(w => w.lvl === S.lvl && (S.cat === 'all' || w.cat === S.cat));
export const level = (S: Progress, id: string): 0 | 1 | 2 => {
  const p = S.p[id];
  return !p ? 0 : p[0] >= 3 ? 2 : 1;
};

export function applyGrade(S: Progress, id: string, q: Grade): Progress {
  const t = today();
  let nw = S.nw;
  let p = S.p[id];
  if (!p) {
    p = [0, t, 0];
    if (!/^[zqs]:/.test(id)) nw = { d: t, n: (S.nw.d === t ? S.nw.n : 0) + 1 };
  }
  let b = p[0];
  if (q === 0) b = 1;
  else if (q === 1) b = Math.max(1, b);
  else b = Math.min(b + 1, INT.length - 1);
  return {
    ...S,
    nw,
    p: { ...S.p, [id]: [b, addDays(t, q === 0 ? 1 : INT[b] || 1), (p[2] || 0) + 1] },
    days: { ...S.days, [t]: (S.days[t] || 0) + 1 },
    xp: S.xp + (q === 2 ? 10 : q === 1 ? 5 : 1),
    t: Date.now(),
  };
}

export function streak(S: Progress) {
  let d = today();
  let n = 0;
  if (!S.days[d]) d = addDays(d, -1);
  while (S.days[d]) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export const newLeft = (S: Progress) => (S.nw.d === today() ? Math.max(0, NEW_PER_DAY - S.nw.n) : NEW_PER_DAY);

export function dueList(S: Progress) {
  const t = today();
  const ws = pool(S);
  const due = ws.filter(w => S.p[w.id] && S.p[w.id][1] <= t).sort((a, b) => (S.p[a.id][1] < S.p[b.id][1] ? -1 : 1));
  const fresh = ws.filter(w => !S.p[w.id]).slice(0, newLeft(S));
  return { due, fresh };
}

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Losuje słówka, częściej te już widziane i słabsze. */
export function pick(S: Progress, n: number): Word[] {
  const ws = pool(S);
  const seen = ws.filter(w => S.p[w.id]);
  const base = seen.length >= 6 ? seen.concat(seen.filter(w => S.p[w.id][0] <= 2)) : ws;
  const out: Word[] = [];
  const used = new Set<string>();
  for (const w of shuffle(base)) {
    if (!used.has(w.id)) {
      used.add(w.id);
      out.push(w);
    }
    if (out.length >= n) break;
  }
  return out;
}

export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(to|a|an|the) /, '');

export function lev(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Ocena wpisanej odpowiedzi: 2 dobrze, 1 literówka, 0 źle. */
export function checkTyped(input: string, target: string): Grade {
  const a = norm(input);
  const b = norm(target);
  if (a === b) return 2;
  return b.length > 4 && lev(a, b) <= 1 ? 1 : 0;
}
