import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { hrefFor, LESSON_MIN, lessonOf, minutes, StepKey, STEPS } from '../lib/lesson';
import { today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { shadow, useTheme } from '../lib/theme';
import { Text } from './Text';

/** Pasek lekcji dnia na górze ćwiczenia: krok, minuty i przycisk „Dalej”. */
export function LessonBar({ here }: { here: StepKey | StepKey[] }) {
  const t = useTheme();
  const { S, update } = useProgress();
  const L = lessonOf(S);
  const keys = Array.isArray(here) ? here : [here];
  if (!L.active || !keys.includes(STEPS[L.step].key)) return null;
  const last = L.step === STEPS.length - 1;
  const min = minutes(L.sec);

  function go() {
    const step = L.step + 1;
    update({ ls: { d: today(), step, scene: L.scene } });
    if (step >= STEPS.length) router.navigate('/lesson');
    else router.navigate(hrefFor(step, L.scene) as never);
  }

  return (
    <View style={[{ backgroundColor: t.blue, borderRadius: 18, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }, shadow(0.6)]}>
      <Ionicons name="today" size={22} color="#ffc23d" />
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 15 }}>
          Lekcja dnia · krok {L.step + 1}/{STEPS.length}
        </Text>
        <View style={{ height: 6, borderRadius: 6, backgroundColor: 'rgba(255,255,255,.25)', marginTop: 6, overflow: 'hidden' }}>
          <View style={{ height: 6, width: `${Math.min(100, (L.sec / (LESSON_MIN * 60)) * 100)}%`, backgroundColor: '#ffc23d' }} />
        </View>
        <Text style={{ color: 'rgba(255,255,255,.85)', fontSize: 13, marginTop: 4 }}>
          {min}/{LESSON_MIN} min{last ? (min >= LESSON_MIN ? ' · gotowe!' : ' · rozmawiaj do końca czasu') : ''}
        </Text>
      </View>
      <Pressable
        onPress={go}
        accessibilityRole="button"
        style={({ pressed }) => ({ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
      >
        <Text style={{ color: t.blue, fontWeight: '900' }}>{last ? 'Zakończ' : 'Dalej'}</Text>
      </Pressable>
    </View>
  );
}
