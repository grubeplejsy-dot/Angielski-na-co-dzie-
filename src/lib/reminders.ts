import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { addDays, Progress, streak, today } from './srs';

/**
 * Codzienne przypomnienie. Planujemy powiadomienia na 7 dni naprzód z aktualną serią
 * (dzisiejsze pomijamy, jeśli już była nauka). Plan odświeża się przy każdej zmianie postępu.
 */
N.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

let channelReady = false;
async function channel() {
  if (channelReady || Platform.OS !== 'android') return;
  await N.setNotificationChannelAsync('lekcja', { name: 'Przypomnienie o lekcji', importance: N.AndroidImportance.DEFAULT });
  channelReady = true;
}

export async function askPermission(): Promise<boolean> {
  try {
    const cur = await N.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    const r = await N.requestPermissionsAsync();
    return r.granted;
  } catch {
    return false;
  }
}

const LINES = [
  'Masz 15 minut? Lekcja dnia już czeka.',
  'Kilka słówek i krótka rozmowa. Zaczynamy?',
  'Dziś nowa scenka z życia. Sprawdź, czy dasz radę!',
  'Krótka rozmowa po angielsku dobrze Ci zrobi.',
];

export async function planReminders(S: Progress) {
  try {
    await N.cancelAllScheduledNotificationsAsync();
    if (S.rem == null) return;
    const perm = await N.getPermissionsAsync();
    if (!perm.granted) return;
    await channel();
    const st = streak(S);
    const t = today();
    const done = !!S.days[t];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const [y, m, d] = addDays(t, i).split('-').map(Number);
      const when = new Date(y, m - 1, d, S.rem, 0, 0);
      if (when <= now) continue;
      if (i === 0 && done) continue;
      // seria w dniu i (zakładając, że wcześniejsze dni będą zaliczone, liczymy od dzisiejszej)
      const s = i === 0 || (i === 1 && done) ? st : 0;
      const title = s > 0 ? `🔥 Seria: ${s} ${s === 1 ? 'dzień' : 'dni'}. Nie przerywaj!` : 'Angielski na co dzień';
      await N.scheduleNotificationAsync({
        content: { title, body: LINES[(d + i) % LINES.length] },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'lekcja' },
      });
    }
  } catch {
    // brak modułu (np. Expo Go) – bez przypomnień
  }
}
