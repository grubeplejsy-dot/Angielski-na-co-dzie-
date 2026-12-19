import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { applyGrade, Grade, INITIAL, Progress, today } from './srs';

const KEY = 'angielski-v1';

type Store = {
  S: Progress;
  loaded: boolean;
  grade: (id: string, q: Grade) => void;
  update: (patch: Partial<Progress>) => void;
  reset: () => void;
  /** Dolicza sekundy nauki do dzisiejszego licznika. */
  tick: (sec: number) => void;
};

const Ctx = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [S, setS] = useState<Progress>(INITIAL);
  const [loaded, setLoaded] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (raw) {
          const s = JSON.parse(raw);
          if (s && s.p) setS({ ...INITIAL, ...s });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (first.current) {
      first.current = false;
      return;
    }
    AsyncStorage.setItem(KEY, JSON.stringify(S)).catch(() => {});
  }, [S, loaded]);

  const grade = useCallback((id: string, q: Grade) => setS(s => applyGrade(s, id, q)), []);
  const update = useCallback((patch: Partial<Progress>) => setS(s => ({ ...s, ...patch, t: Date.now() })), []);
  const tick = useCallback(
    (sec: number) =>
      setS(s => {
        const d = today();
        return { ...s, tm: { d, s: (s.tm && s.tm.d === d ? s.tm.s : 0) + sec } };
      }),
    [],
  );
  const reset = useCallback(() => setS(s => ({ ...INITIAL, goal: s.goal, t: Date.now() })), []);

  return <Ctx.Provider value={{ S, loaded, grade, update, reset, tick }}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useProgress poza ProgressProvider');
  return c;
}
