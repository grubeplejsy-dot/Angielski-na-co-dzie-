import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { AskAi } from '../components/AskAi';
import { Skalar } from '../components/Skalar';
import { Btn, Card, Chips, H, IconName, P, s as ui, Text } from '../components/ui';
import { DICT, LEVELS, WORDS } from '../data/words';
import { LESSON_MIN, lessonOf, minutes, STEPS } from '../lib/lesson';
import { askPermission } from '../lib/reminders';
import { loadVoices, say, VoiceInfo } from '../lib/speech';
import { addDays, dueList, level, streak, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { shadow, useTheme } from '../lib/theme';

const WD = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];

function Ring({ value, size = 120 }: { value: number; size?: number }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.18)" strokeWidth={12} fill="none" />
      <Circle cx={size / 2} cy={size / 2} r={r} stroke="#ffc23d" strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={`${c}`} strokeDashoffset={c * (1 - Math.min(1, value))} />
    </Svg>
  );
}

function Tile({ icon, title, sub, bg, fg, onPress }: { icon: IconName; title: string; sub: string; bg: string; fg: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [{ flexBasis: '47%', flexGrow: 1, backgroundColor: t.card, borderRadius: 22, padding: 16, gap: 10, transform: [{ scale: pressed ? 0.97 : 1 }] }, shadow(1)]}>
      <View style={[ui.round, { width: 48, height: 48, backgroundColor: bg }]}>
        <Ionicons name={icon} size={26} color={fg} />
      </View>
      <View>
        <Text style={{ color: t.ink, fontSize: 18, fontWeight: '900' }}>{title}</Text>
        <Text style={{ color: t.mute, fontSize: 14 }}>{sub}</Text>
      </View>
    </Pressable>
  );
}

export default function Home() {
  const t = useTheme();
  const ins = useSafeAreaInsets();
  const { S, update, reset } = useProgress();
  const L = lessonOf(S);
  const lessonScene = L.scene;
  const [remNote, setRemNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [voices, setVoicesList] = useState<VoiceInfo[] | null>(null);
  useEffect(() => {
    loadVoices().then(v => setVoicesList(v.en)).catch(() => setVoicesList([]));
  }, []);

  const d = today();
  const done = S.days[d] || 0;
  const { due, fresh } = dueList(S);
  const n = due.length + fresh.length;
  const mine = WORDS.filter(w => w.lvl === S.lvl);
  const learned = mine.filter(w => level(S, w.id) === 2).length;
  const days = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6));
  const max = Math.max(S.goal, ...days.map(x => S.days[x] || 0));
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Dzień dobry!' : hour < 18 ? 'Cześć!' : 'Dobry wieczór!';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* pasek powitalny z celem dnia */}
      <View style={{ backgroundColor: t.blue, paddingTop: ins.top + 18, paddingBottom: 34, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
        <View style={[ui.wrap, { paddingTop: 0, flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Skalar size={46} live={false} />
              <Text style={{ color: '#ffffffcc', fontSize: 16, fontWeight: '700', flex: 1 }}>{hello} Tu Skalar, Twój lektor.</Text>
            </View>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '900', lineHeight: 34, marginVertical: 4 }}>
              {done >= S.goal ? 'Cel na dziś zrobiony!' : done ? 'Jeszcze trochę!' : 'Ćwiczymy angielski?'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Ionicons name="flame" size={16} color={t.sun} />
                <Text style={{ color: '#fff', fontWeight: '800' }}>{streak(S)} dni</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,.15)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Ionicons name="star" size={15} color={t.sun} />
                <Text style={{ color: '#fff', fontWeight: '800' }}>{S.xp} pkt</Text>
              </View>
            </View>
          </View>
          <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ position: 'absolute' }}>
              <Ring value={done / S.goal} />
            </View>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '900' }}>{done}</Text>
            <Text style={{ color: '#ffffffbb', fontSize: 13, fontWeight: '700' }}>z {S.goal} dziś</Text>
          </View>
        </View>
      </View>

      <View style={[ui.wrap, { marginTop: -18 }]}>
        <Pressable onPress={() => router.navigate('/lesson')} accessibilityRole="button" style={({ pressed }) => [{ backgroundColor: L.done ? t.ok : t.red, borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow(2)]}>
          <View style={[ui.round, { width: 54, height: 54, backgroundColor: 'rgba(255,255,255,.2)' }]}>
            <Ionicons name={L.done ? 'checkmark-done' : 'today'} size={30} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900' }}>{L.done ? 'Lekcja dnia zaliczona' : L.started ? 'Kontynuuj lekcję dnia' : 'Lekcja dnia'}</Text>
            <Text style={{ color: '#ffffffdd', fontSize: 15 }}>
              {L.done ? `${minutes(L.sec)} min nauki dziś. Brawo!` : L.started ? `Krok ${L.step + 1}/${STEPS.length}: ${STEPS[L.step].title} · ${minutes(L.sec)}/${LESSON_MIN} min` : `${LESSON_MIN} minut: słówka, quiz, scenka i rozmowa`}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={26} color="#fff" />
        </Pressable>

        <Pressable onPress={() => router.navigate('/talk')} accessibilityRole="button" style={({ pressed }) => [{ backgroundColor: t.blue, borderRadius: 24, padding: 16, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 14, transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow(1)]}>
          <View style={[ui.round, { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,.2)' }]}>
            <Ionicons name="mic" size={26} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900' }}>Porozmawiaj z lektorem</Text>
            <Text style={{ color: '#ffffffdd', fontSize: 15 }}>Pytania po angielsku, bez klikania</Text>
          </View>
          <Ionicons name="chevron-forward" size={26} color="#fff" />
        </Pressable>

        <H size={20} style={{ marginTop: 24 }}>Co dziś ćwiczymy?</H>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Tile icon="albums" title="Fiszki" sub={n ? `${n} na dziś` : 'Wszystko zrobione'} bg={t.sky} fg={t.blue} onPress={() => router.navigate('/cards')} />
          <Tile icon="help-circle" title="Quiz" sub="10 pytań" bg={t.sand} fg={t.warn} onPress={() => router.navigate('/quiz')} />
          <Tile icon="create" title="Pisownia" sub="Ułóż lub wpisz" bg={t.mint} fg={t.ok} onPress={() => router.navigate('/spell')} />
          <Tile icon="cafe" title="Scenki" sub="Kawiarnia, lotnisko…" bg={t.sand} fg={t.warn} onPress={() => router.navigate(`/talk?scene=${lessonScene}&k=${Date.now()}` as never)} />
          <Tile icon="language" title="Tłumacz" sub="Rozmowa PL ↔ EN" bg={t.sky} fg={t.blue} onPress={() => router.navigate('/translate')} />
          <Tile icon="book" title="Słownik" sub={`${DICT.length.toLocaleString('pl-PL')} haseł`} bg={t.rose} fg={t.red} onPress={() => router.navigate('/words')} />
        </View>

        <Card style={{ alignItems: 'stretch', marginTop: 16, gap: 8 }}>
          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '900' }}>Nie wiesz, jak coś powiedzieć?</Text>
          <Text style={{ color: t.mute, fontSize: 15 }}>Zapytaj darmowy czat AI o słowo, zwrot albo gramatykę. Odpowie po polsku.</Text>
          <View style={{ flexDirection: 'row' }}>
            <AskAi question="Uczę się angielskiego. Jak powiedzieć po angielsku: " label="Zapytaj AI" />
          </View>
        </Card>

        <H size={20} style={{ marginTop: 10 }}>Twój poziom</H>
        <View style={{ gap: 10 }}>
          {LEVELS.map(l => {
            const on = l.id === S.lvl;
            return (
              <Pressable key={l.id} onPress={() => update({ lvl: l.id, cat: 'all' })} accessibilityRole="button" accessibilityState={{ selected: on }} style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20, backgroundColor: t.card, borderWidth: 2, borderColor: on ? t.blue : 'transparent' }, shadow(on ? 1 : 0.5)]}>
                <View style={[ui.round, { width: 46, height: 46, backgroundColor: on ? t.blue : t.soft }]}>
                  {l.id === 'kids' ? <Ionicons name="happy" size={24} color={on ? '#fff' : t.mute} /> : <Text style={{ color: on ? '#fff' : t.mute, fontWeight: '900', fontSize: 17 }}>{l.short}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>{l.name}</Text>
                  <Text style={{ color: t.mute, fontSize: 14 }}>{l.desc}</Text>
                </View>
                {on ? <Ionicons name="checkmark-circle" size={26} color={t.blue} /> : null}
              </Pressable>
            );
          })}
        </View>

        <H size={20} style={{ marginTop: 26 }}>Ostatni tydzień</H>
        <Card style={{ alignItems: 'stretch' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 }}>
            {days.map(x => {
              const v = S.days[x] || 0;
              const [y, m, dd] = x.split('-').map(Number);
              return (
                <View key={x} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
                  <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700' }}>{v || ''}</Text>
                  <View style={{ width: '78%', height: Math.max(6, (v / max) * 80), borderRadius: 8, backgroundColor: v >= S.goal ? t.red : v ? t.blue : t.line }} />
                  <Text style={{ color: x === d ? t.ink : t.mute, fontSize: 12, fontWeight: x === d ? '900' : '600' }}>{WD[new Date(y, m - 1, dd).getDay()]}</Text>
                </View>
              );
            })}
          </View>
          <Text style={{ color: t.mute, fontSize: 14, marginTop: 6 }}>Umiesz już {learned} z {mine.length} słów na tym poziomie.</Text>
        </Card>

        <H size={20} style={{ marginTop: 14 }}>Ustawienia</H>
        <Card style={{ alignItems: 'stretch', gap: 6 }}>
          <Text style={{ color: t.ink, fontSize: 16, fontWeight: '800' }}>Cel dzienny (odpowiedzi)</Text>
          <Chips items={[10, 20, 30, 50].map(g => ({ id: String(g), name: String(g) }))} value={String(S.goal)} onChange={g => update({ goal: Number(g) })} />

          <Text style={{ color: t.ink, fontSize: 16, fontWeight: '800' }}>Codzienne przypomnienie</Text>
          <Chips
            items={[{ id: 'off', name: 'Wyłączone' }, ...[8, 12, 16, 18, 20].map(h => ({ id: String(h), name: h + ':00' }))]}
            value={S.rem == null ? 'off' : String(S.rem)}
            onChange={async v => {
              if (v === 'off') {
                update({ rem: null });
                setRemNote('');
                return;
              }
              const ok = await askPermission();
              update({ rem: Number(v) });
              setRemNote(ok ? `Przypomnę Ci o ${v}:00, jeśli tego dnia jeszcze nie ćwiczyłeś.` : 'Telefon nie pozwala na powiadomienia. Włącz je dla tej aplikacji w ustawieniach Androida.');
            }}
          />
          {remNote ? <P mute style={{ fontSize: 14 }}>{remNote}</P> : null}

          <Text style={{ color: t.ink, fontSize: 16, fontWeight: '800' }}>Głos lektora</Text>
          {voices === null ? (
            <P mute>Szukam angielskich głosów w telefonie…</P>
          ) : voices.length ? (
            <>
              <Chips items={voices.slice(0, 8).map(v => ({ id: v.id, name: v.name }))} value={S.voice && voices.some(v => v.id === S.voice) ? S.voice : voices[0].id} onChange={voice => { update({ voice }); setTimeout(() => say('Hello! Nice to meet you.'), 50); }} />
              <P mute style={{ fontSize: 14 }}>Stuknij głos, żeby go posłuchać. Brzmi źle? Pobierz lepsze głosy w ustawieniach syntezy mowy.</P>
            </>
          ) : (
            <P>Telefon nie ma angielskiego głosu, więc lektor może czytać z polskim akcentem. Wejdź w Ustawienia, potem „Zamiana tekstu na mowę”, wybierz Google i pobierz język angielski.</P>
          )}
          <Btn kind="alt" icon="settings-outline" title="Ustawienia syntezy mowy" onPress={() => Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings())} style={{ flexGrow: 0, marginTop: 6 }} />

          <View style={{ height: 10 }} />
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
              <Text style={{ color: t.mute, textDecorationLine: 'underline' }}>Zacznij naukę od nowa</Text>
            </Pressable>
          )}
        </Card>
      </View>
    </ScrollView>
  );
}
