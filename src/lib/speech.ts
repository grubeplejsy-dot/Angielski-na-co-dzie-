import * as Speech from 'expo-speech';
import { useSyncExternalStore } from 'react';

/** Co lektor właśnie mówi, żeby pokazać napisy i podświetlić bieżące słowo. */
type Now = { text: string; lang: 'en' | 'pl'; at: number } | null;
let now: Now = null;
const subs = new Set<() => void>();
const emit = (n: Now) => {
  now = n;
  subs.forEach(f => f());
};
export const useSpeaking = () =>
  useSyncExternalStore(
    f => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => now,
  );

/** Mówi tekst i kończy się, gdy lektor skończy. */
export function say(text: string, lang: 'en' | 'pl' = 'en', rate = 0.9): Promise<void> {
  Speech.stop();
  return new Promise(resolve => {
    const done = () => {
      if (now && now.text === text) emit(null);
      resolve();
    };
    emit({ text, lang, at: 0 });
    Speech.speak(text, {
      language: lang === 'en' ? 'en-GB' : 'pl-PL',
      rate,
      onBoundary: (e: { charIndex?: number }) => {
        if (now && now.text === text && typeof e?.charIndex === 'number') emit({ text, lang, at: e.charIndex });
      },
      onDone: done,
      onStopped: done,
      onError: done,
    });
  });
}

export function stopSpeaking() {
  Speech.stop();
  emit(null);
}
