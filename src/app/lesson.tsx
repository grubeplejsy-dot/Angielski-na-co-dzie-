import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Btn, Card, H, P, Screen, Text } from '../components/ui';
import { SCENES } from '../data/scenes';
import { hrefFor, LESSON_MIN, lessonOf, minutes, sceneFor, STEPS } from '../lib/lesson';
import { streak, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

export default function Lesson() {
  const t = useTheme();
  const { S, update } = useProgress();
  const L = lessonOf(S);
  const scene = SCENES.find(s => s.id === L.scene);

  function start() {
    if (L.started && !L.done) {
      router.navigate(hrefFor(L.step, L.scene) as never);
      return;
    }
    const sc = sceneFor(S);
    update({ ls: { d: today(), step: 0, scene: sc } });
    router.navigate(hrefFor(0, sc) as never);
  }

  return (
    <Screen>
      <Card style={{ alignItems: 'stretch', backgroundColor: t.blue }}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 26 }}>{L.done ? 'Lekcja zaliczona! 🎉' : 'Lekcja dnia'}</Text>
        <Text style={{ color: 'rgba(255,255,255,.9)', fontSize: 16 }}>
          {L.done
            ? `Dziś uczyłeś się ${minutes(L.sec)} min. Seria: ${streak(S)} dni. Wróć jutro po nową scenkę.`
            : `Około ${LESSON_MIN} minut, wszystko po kolei. Dziś: ${minutes(L.sec)}/${LESSON_MIN} min.`}
        </Text>
        <View style={{ height: 10, borderRadius: 10, backgroundColor: 'rgba(255,255,255,.25)', overflow: 'hidden', marginTop: 6 }}>
          <View style={{ height: 10, width: `${Math.min(100, (L.sec / (LESSON_MIN * 60)) * 100)}%`, backgroundColor: '#ffc23d' }} />
        </View>
      </Card>

      {STEPS.map((st, i) => {
        const state = L.done || (L.started && i < L.step) ? 'done' : L.started && i === L.step ? 'now' : 'todo';
        return (
          <View key={st.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: state === 'now' ? 2 : 0, borderColor: t.red }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: state === 'done' ? t.mint : t.soft }}>
              <Ionicons name={(state === 'done' ? 'checkmark' : st.icon) as never} size={22} color={state === 'done' ? t.ok : t.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 17, color: t.ink }}>
                {i + 1}. {st.title}
              </Text>
              <Text style={{ color: t.mute }}>{st.key === 'scene' && scene ? `${scene.img} ${scene.title}` : st.sub}</Text>
            </View>
          </View>
        );
      })}

      {L.done ? (
        <Btn icon="chatbubbles" title="Porozmawiaj jeszcze" onPress={() => router.navigate('/talk')} />
      ) : (
        <Btn icon="play" title={L.started ? 'Kontynuuj lekcję' : 'Zacznij lekcję'} onPress={start} />
      )}
      <H size={18} style={{ marginTop: 18 }}>Jak to działa?</H>
      <P mute>Na górze każdego ćwiczenia zobaczysz pasek lekcji. Gdy skończysz, stuknij „Dalej”. Czas liczy się sam, kiedy ćwiczysz.</P>
    </Screen>
  );
}
