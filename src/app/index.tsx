import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, CatChips, Chips, H, LevelChips, P, Screen } from '../components/ui';
import { LEVELS, WORDS } from '../data/words';
import { addDays, dueList, level, streak, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

const WD = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];

export default function Home() {
  const t = useTheme();
  const { S, update, reset } = useProgress();
  const [confirm, setConfirm] = useState(false);
  const d = today();
  const done = S.days[d] || 0;
  const { due, fresh } = dueList(S);
  const n = due.length + fresh.length;
  const mine = WORDS.filter(w => w.lvl === S.lvl);
  const learned = mine.filter(w => level(S, w.id) === 2).length;
  const learning = mine.filter(w => level(S, w.id) === 1).length;
  const days = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6));
  const max = Math.max(S.goal, ...days.map(x => S.days[x] || 0));
  const lvl = LEVELS.find(l => l.id === S.lvl)!;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <View style={{ width: 112, height: 112, borderRadius: 56, borderWidth: 12, borderColor: done >= S.goal ? t.red : t.soft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: t.ink, fontSize: 28, fontWeight: '800' }}>{done}</Text>
          <Text style={{ color: t.mute, fontSize: 13 }}>z {S.goal} dziś</Text>
        </View>
        <View style={{ flex: 1 }}>
          <H size={24}>{done >= S.goal ? 'Cel na dziś zrobiony!' : done ? 'Dobra robota, jeszcze trochę' : 'Cześć! Zaczynamy?'}</H>
          <P mute>{n ? `Czeka ${due.length} do powtórki i ${fresh.length} nowych słówek.` : 'Fiszki na dziś zrobione. Pogadaj z lektorem!'}</P>
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <Btn icon="chatbubbles" title="Rozmowa z lektorem" onPress={() => router.navigate('/talk')} />
        <Btn kind="alt" icon="albums" title={n ? `Fiszki (${n})` : 'Fiszki'} onPress={() => router.navigate('/cards')} />
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginVertical: 16 }}>
        {[[streak(S), 'dni z rzędu'], [learned, 'umiesz'], [learning, 'w nauce']].map(([v, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: t.soft, borderRadius: 14, padding: 12 }}>
            <Text style={{ color: t.ink, fontSize: 26, fontWeight: '800' }}>{v}</Text>
            <Text style={{ color: t.mute, fontSize: 13 }}>{l}</Text>
          </View>
        ))}
      </View>

      <H size={18}>Poziom</H>
      <LevelChips />
      <P mute style={{ marginTop: -6, marginBottom: 14 }}>{lvl.desc}</P>
      <H size={18}>Zestaw słówek</H>
      <CatChips />

      <H size={18} style={{ marginTop: 8 }}>Ostatni tydzień</H>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 6, marginBottom: 18 }}>
        {days.map(x => {
          const v = S.days[x] || 0;
          const [y, m, dd] = x.split('-').map(Number);
          return (
            <View key={x} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
              <Text style={{ color: t.mute, fontSize: 12 }}>{v || ''}</Text>
              <View style={{ width: '80%', height: Math.max(4, (v / max) * 72), borderRadius: 6, backgroundColor: v >= S.goal ? t.red : t.line }} />
              <Text style={{ color: t.mute, fontSize: 12 }}>{WD[new Date(y, m - 1, dd).getDay()]}</Text>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 10 }}>
        <Btn kind="alt" icon="list" title={`Wszystkie słówka (${mine.length})`} onPress={() => router.navigate('/words')} />
      </View>

      <H size={18} style={{ marginTop: 22 }}>Cel dzienny (odpowiedzi)</H>
      <Chips items={[10, 20, 30, 50].map(g => ({ id: String(g), name: String(g) }))} value={String(S.goal)} onChange={g => update({ goal: Number(g) })} />

      {confirm ? (
        <View style={{ gap: 10 }}>
          <P>Na pewno? Postępy, seria dni i punkty zostaną usunięte.</P>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn kind="alt" title="Anuluj" onPress={() => setConfirm(false)} />
            <Btn title="Tak, usuń" onPress={() => { reset(); setConfirm(false); }} />
          </View>
        </View>
      ) : (
        <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: t.mute, textDecorationLine: 'underline' }}>Zacznij od nowa</Text>
        </Pressable>
      )}
    </Screen>
  );
}
