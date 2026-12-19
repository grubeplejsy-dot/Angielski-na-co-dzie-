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

/* ---------- wybór głosów ---------- */
export type VoiceInfo = { id: string; name: string; lang: string; local: boolean; good: boolean };
let voices: { en: VoiceInfo[]; pl: VoiceInfo[] } | null = null;
let chosen: { en?: string; pl?: string } = {};

const label = (v: Speech.Voice) => {
  const l = v.language.toLowerCase().replace('_', '-');
  const region = l.includes('gb') ? 'brytyjski' : l.includes('us') ? 'amerykański' : l.includes('au') ? 'australijski' : l.includes('in') ? 'indyjski' : l.startsWith('pl') ? 'polski' : 'angielski';
  return region;
};

function score(v: VoiceInfo, pref: string) {
  let s = 0;
  if (v.lang === pref) s += 4;
  if (v.local) s += 2;
  if (v.good) s += 1;
  return s;
}

/** Wczytuje głosy telefonu. Android czasem oddaje pustą listę za pierwszym razem, więc próbujemy kilka razy. */
export async function loadVoices(): Promise<{ en: VoiceInfo[]; pl: VoiceInfo[] }> {
  if (voices && voices.en.length) return voices;
  let list: Speech.Voice[] = [];
  for (let i = 0; i < 4 && !list.length; i++) {
    try {
      list = await Speech.getAvailableVoicesAsync();
    } catch {
      list = [];
    }
    if (!list.length) await new Promise(r => setTimeout(r, 600));
  }
  const map = (v: Speech.Voice): VoiceInfo => {
    const lang = v.language.toLowerCase().replace('_', '-');
    const id = v.identifier;
    const net = /network/i.test(id) || /network/i.test(v.name);
    return { id, name: label(v), lang, local: !net, good: String(v.quality) === 'Enhanced' };
  };
  const all = list.map(map);
  const en = all.filter(v => v.lang.startsWith('en')).sort((a, b) => score(b, 'en-us') - score(a, 'en-us') || (b.lang === 'en-gb' ? 1 : 0) - (a.lang === 'en-gb' ? 1 : 0));
  const pl = all.filter(v => v.lang.startsWith('pl')).sort((a, b) => score(b, 'pl-pl') - score(a, 'pl-pl'));
  // nazwy do wyboru: „amerykański 1”, „amerykański 2”…
  const n: Record<string, number> = {};
  for (const v of en) v.name = v.name + ' ' + (n[v.name] = (n[v.name] || 0) + 1);
  voices = { en, pl };
  return voices;
}

export function setVoices(c: { en?: string; pl?: string }) {
  chosen = { ...chosen, ...c };
}

function voiceFor(lang: 'en' | 'pl') {
  const list = voices?.[lang] ?? [];
  const id = chosen[lang];
  if (id && list.some(v => v.id === id)) return id;
  return list[0]?.id;
}

/** Mówi tekst i kończy się, gdy lektor skończy. */
export function say(text: string, lang: 'en' | 'pl' = 'en', rate = 0.9): Promise<void> {
  Speech.stop();
  return new Promise(resolve => {
    const done = () => {
      if (now && now.text === text) emit(null);
      resolve();
    };
    emit({ text, lang, at: 0 });
    const voice = voiceFor(lang);
    const vLang = voice ? voices?.[lang].find(v => v.id === voice)?.lang : undefined;
    Speech.speak(text, {
      language: vLang ?? (lang === 'en' ? 'en-US' : 'pl-PL'),
      voice,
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
