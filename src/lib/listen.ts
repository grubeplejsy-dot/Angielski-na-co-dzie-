/**
 * Rozpoznawanie mowy. Działa w wersji zbudowanej (development build / sklep).
 * W Expo Go moduł natywny nie istnieje, więc aplikacja przechodzi na wpisywanie.
 */
type Sub = { remove: () => void };
let M: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  M = require('expo-speech-recognition').ExpoSpeechRecognitionModule;
} catch {
  M = null;
}

export function canListen(): boolean {
  try {
    return !!M && M.isRecognitionAvailable();
  } catch {
    return false;
  }
}

/** Słucha jednej wypowiedzi (domyślnie po angielsku). Zwraca rozpoznany tekst (pusty, gdy nic nie usłyszał). */
export async function listen(onPartial: (t: string) => void, hints: string[] = [], lang = 'en-US'): Promise<string> {
  if (!M) return '';
  const perm = await M.requestPermissionsAsync();
  if (!perm.granted) throw new Error('no-permission');
  return new Promise<string>(resolve => {
    let last = '';
    const subs: Sub[] = [];
    const finish = () => {
      subs.forEach(s => s.remove());
      resolve(last);
    };
    subs.push(
      M.addListener('result', (e: { results: { transcript: string }[]; isFinal: boolean }) => {
        last = e.results[0]?.transcript ?? last;
        onPartial(last);
      }),
      M.addListener('end', finish),
      M.addListener('error', finish),
    );
    M.start({ lang, interimResults: true, continuous: false, contextualStrings: hints.slice(0, 50) });
  });
}

export function stopListening() {
  try {
    M?.stop();
  } catch {}
}
