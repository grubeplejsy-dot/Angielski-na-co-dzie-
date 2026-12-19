/**
 * Rozpoznawanie mowy. Działa w zbudowanej aplikacji (APK); w Expo Go moduł natywny nie istnieje,
 * więc aplikacja przechodzi na wpisywanie.
 */
import { Platform } from 'react-native';

type Sub = { remove: () => void };
let M: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  M = require('expo-speech-recognition').ExpoSpeechRecognitionModule;
} catch {
  M = null;
}

export function canListen(): boolean {
  // w przeglądarce (wersja na iPhone'a) mikrofon bywa zablokowany: odpowiedzi się wpisuje
  if (Platform.OS === 'web') return false;
  try {
    return !!M && M.isRecognitionAvailable();
  } catch {
    return false;
  }
}

// Android 13+ obsługuje tryb ciągły: mikrofon zostaje otwarty (bez piszczenia) aż do pierwszego pełnego zdania.
const CONTINUOUS = Platform.OS === 'android' && Number(Platform.Version) >= 33;

/**
 * Słucha jednej wypowiedzi. Zwraca rozpoznany tekst albo pusty napis, gdy nikt nic nie powiedział
 * (wtedy wywołujący po prostu słucha dalej).
 */
export async function listen(onPartial: (t: string) => void, hints: string[] = [], lang = 'en-US'): Promise<string> {
  if (!M) return '';
  const perm = await M.requestPermissionsAsync();
  if (!perm.granted) throw new Error('no-permission');
  return new Promise<string>(resolve => {
    let last = '';
    let done = false;
    const subs: Sub[] = [];
    const finish = (text: string) => {
      if (done) return;
      done = true;
      subs.forEach(s => s.remove());
      resolve(text);
    };
    subs.push(
      M.addListener('result', (e: { results: { transcript: string }[]; isFinal: boolean }) => {
        const tr = e.results[0]?.transcript ?? '';
        if (tr) {
          last = tr;
          onPartial(tr);
        }
        if (CONTINUOUS && e.isFinal && tr.trim()) {
          try {
            M.abort();
          } catch {}
          finish(tr);
        }
      }),
      M.addListener('end', () => finish(last)),
      M.addListener('error', () => finish(last)),
    );
    M.start({
      lang,
      interimResults: true,
      continuous: CONTINUOUS,
      contextualStrings: hints.slice(0, 50),
      // dłuższa cisza, zanim uznamy, że skończyłeś mówić (żeby można było się zastanowić w trakcie zdania)
      androidIntentOptions: {
        EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 2500,
        EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: 2000,
      },
    });
  });
}

export function stopListening() {
  try {
    M?.stop();
  } catch {}
}
