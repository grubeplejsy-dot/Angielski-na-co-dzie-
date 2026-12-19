import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Chips, Picture, s as ui, Subtitles } from '../components/ui';
import { Phrase, PHRASES, PBY } from '../data/phrases';
import { LEVELS } from '../data/words';
import { canListen, listen, stopListening } from '../lib/listen';
import { matchAnswer } from '../lib/match';
import { say, stopSpeaking } from '../lib/speech';
import { Progress, shuffle, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Msg = { id: number; from: 'tutor' | 'me'; text: string; en?: string; img?: string; tone?: 'good' | 'mid' | 'bad' };
type Mode = 'ask' | 'repeat' | 'done';

/** Kolejka zwrotów: najpierw te do powtórki, potem nowe, potem reszta. */
function buildQueue(S: Progress, topic: string): string[] {
  const t = today();
  const list = PHRASES.filter(p => p.lvl === S.lvl && (topic === 'all' || p.topic === topic));
  const due = list.filter(p => S.p[p.id] && S.p[p.id][1] <= t);
  const fresh = list.filter(p => !S.p[p.id]);
  const rest = list.filter(p => S.p[p.id] && S.p[p.id][1] > t);
  return [...shuffle(due), ...fresh, ...shuffle(rest)].map(p => p.id);
}

const answersOf = (p: Phrase) => [p.en, ...(p.alt ?? [])];

export default function Talk() {
  const t = useTheme();
  const { S, grade } = useProgress();
  const [topic, setTopic] = useState('all');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [queue, setQueue] = useState<string[]>([]);
  const [cur, setCur] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('ask');
  const [tries, setTries] = useState(0);
  const [text, setText] = useState('');
  const [live, setLive] = useState(false);
  const [heard, setHeard] = useState('');
  const countRef = useRef({ good: 0, all: 0 });
  const setCount = (f: { good: number; all: number } | ((c: { good: number; all: number }) => { good: number; all: number })) => {
    countRef.current = typeof f === 'function' ? f(countRef.current) : f;
  };
  const nextId = useRef(1);
  const scroll = useRef<ScrollViewInstance>(null);
  const mic = useMemo(canListen, []);

  const topics = useMemo(() => {
    const ts = [...new Set(PHRASES.filter(p => p.lvl === S.lvl).map(p => p.topic))];
    return [{ id: 'all', name: 'Wszystkie' }, ...ts.map(x => ({ id: x, name: x }))];
  }, [S.lvl]);

  const add = (m: Omit<Msg, 'id'>) => setMsgs(ms => [...ms, { ...m, id: nextId.current++ }]);

  async function ask(id: string, intro?: string) {
    const p = PBY[id];
    setCur(id);
    setMode('ask');
    setTries(0);
    setHeard('');
    add({ from: 'tutor', text: (intro ? intro + ' ' : '') + 'Jak powiesz po angielsku:', img: p.img });
    add({ from: 'tutor', text: '„' + p.pl + '”' });
    await say((intro ? intro + ' ' : '') + 'Jak powiesz po angielsku: ' + p.pl, 'pl', 1);
  }

  function begin(tp = topic) {
    stopSpeaking();
    const q = buildQueue(S, tp);
    setMsgs([]);
    setCount({ good: 0, all: 0 });
    if (!q.length) return;
    const [first, ...rest] = q;
    setQueue(rest);
    const lvl = LEVELS.find(l => l.id === S.lvl)!.name.toLowerCase();
    ask(first, `Cześć! Ćwiczymy zwroty, poziom ${lvl}. Ja mówię po polsku, Ty odpowiadasz po angielsku.`);
  }

  // nowa rozmowa przy zmianie poziomu
  useEffect(() => {
    setTopic('all');
    begin('all');
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S.lvl]);

  useEffect(() => {
    const h = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(h);
  }, [msgs, live, heard]);

  function next() {
    stopSpeaking();
    if (!queue.length) {
      setMode('done');
      setCur(null);
      add({ from: 'tutor', text: `Koniec tej serii! Dobrze za pierwszym razem: ${countRef.current.good} z ${countRef.current.all}. Możesz zacząć od nowa albo wybrać inny temat.`, tone: 'good' });
      say('Koniec tej serii! Świetna robota.', 'pl', 1);
      return;
    }
    const [n, ...rest] = queue;
    setQueue(rest);
    ask(n);
  }

  /** Ten zwrot wraca jeszcze w tej rozmowie, za kilka pytań. */
  const again = (id: string) => setQueue(q => [...q.slice(0, 3), id, ...q.slice(3)]);

  async function reveal(p: Phrase, lead: string) {
    setMode('repeat');
    add({ from: 'tutor', text: lead, en: p.en, tone: 'bad' });
    if (p.tip) add({ from: 'tutor', text: 'Jak zapamiętać: ' + p.tip });
    add({ from: 'tutor', text: 'Powtórz za mną całe zdanie.' });
    await say(lead, 'pl', 1);
    await say(p.en, 'en', 0.85);
  }

  async function answer(said: string) {
    if (!cur || mode === 'done') return;
    const p = PBY[cur];
    const clean = said.trim();
    if (!clean) {
      add({ from: 'tutor', text: 'Nic nie usłyszałem. Spróbuj jeszcze raz, mów głośno i wyraźnie.' });
      return;
    }
    add({ from: 'me', text: clean });
    const m = matchAnswer(clean, mode === 'repeat' ? [p.en] : answersOf(p));

    if (mode === 'repeat') {
      if (m.score >= 1) {
        add({ from: 'tutor', text: 'Dobrze! Lecimy dalej.', tone: 'good' });
        await say('Dobrze!', 'pl', 1);
        next();
      } else {
        add({ from: 'tutor', text: 'Jeszcze raz, posłuchaj uważnie:', en: p.en, tone: 'mid' });
        await say(p.en, 'en', 0.8);
      }
      return;
    }

    if (m.score === 2) {
      setCount(c => ({ good: c.good + (tries === 0 ? 1 : 0), all: c.all + 1 }));
      grade(p.id, tries === 0 ? 2 : 1);
      const praise = tries === 0 ? ['Świetnie!', 'Brawo!', 'Idealnie!', 'Super!'][Math.floor(Math.random() * 4)] : 'Tak, teraz dobrze!';
      add({ from: 'tutor', text: praise, en: m.target, tone: 'good' });
      if (m.target !== p.en) add({ from: 'tutor', text: 'Można też powiedzieć:', en: p.en });
      await say(praise, 'pl', 1);
      await say(m.target, 'en');
      next();
      return;
    }

    if (m.score === 1) {
      setCount(c => ({ ...c, all: c.all + (tries === 0 ? 1 : 0) }));
      grade(p.id, 1);
      const parts: string[] = ['Prawie!'];
      if (m.missing.length) parts.push('Zabrakło: „' + m.missing.join(' ') + '”.');
      else if (m.extra.length) parts.push('Niepotrzebne: „' + m.extra.join(' ') + '”.');
      parts.push('Poprawnie mówimy:');
      await reveal(p, parts.join(' '));
      return;
    }

    if (tries === 0) {
      setTries(1);
      setCount(c => ({ ...c, all: c.all + 1 }));
      add({ from: 'tutor', text: 'Nie do końca. Podpowiedź: ' + p.hint, tone: 'mid' });
      add({ from: 'tutor', text: 'Spróbuj jeszcze raz.' });
      await say('Nie do końca. Podpowiedź: ' + p.hint + ' Spróbuj jeszcze raz.', 'pl', 1);
      return;
    }
    grade(p.id, 0);
    again(p.id);
    await reveal(p, 'Poprawnie mówimy:');
  }

  async function giveUp() {
    if (!cur || mode !== 'ask') return;
    const p = PBY[cur];
    if (tries === 0) setCount(c => ({ ...c, all: c.all + 1 }));
    grade(p.id, 0);
    again(p.id);
    add({ from: 'me', text: 'Nie wiem' });
    await reveal(p, 'Nic nie szkodzi. Mówimy tak:');
  }

  async function talk() {
    if (live) {
      stopListening();
      return;
    }
    stopSpeaking();
    setLive(true);
    setHeard('');
    try {
      const p = cur ? PBY[cur] : null;
      const said = await listen(setHeard, p ? answersOf(p) : []);
      setLive(false);
      setHeard('');
      await answer(said);
    } catch {
      setLive(false);
      add({ from: 'tutor', text: 'Nie mam dostępu do mikrofonu. Włącz go w ustawieniach telefonu albo wpisz odpowiedź.' });
    }
  }

  function send() {
    const v = text;
    setText('');
    answer(v);
  }

  const p = cur ? PBY[cur] : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={[ui.wrap, { paddingTop: 10, paddingBottom: 0 }]}>
          <Chips items={topics} value={topic} onChange={x => { setTopic(x); begin(x); }} />
        </View>
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={[ui.wrap, { paddingTop: 4, gap: 8, paddingBottom: 16 }]}>
          {msgs.map(m => (
            <View key={m.id} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
              <View
                style={{
                  backgroundColor: m.from === 'me' ? t.blue : t.soft,
                  borderRadius: 18,
                  borderBottomRightRadius: m.from === 'me' ? 4 : 18,
                  borderBottomLeftRadius: m.from === 'me' ? 18 : 4,
                  padding: 12,
                  borderLeftWidth: m.tone ? 4 : 0,
                  borderLeftColor: m.tone === 'good' ? t.ok : m.tone === 'mid' ? t.warn : t.red,
                  gap: 6,
                }}
              >
                {m.img ? <Picture img={m.img} size={56} /> : null}
                <Text style={{ color: m.from === 'me' ? '#fff' : t.ink, fontSize: 17, lineHeight: 24 }}>{m.text}</Text>
                {m.en ? (
                  <Pressable onPress={() => say(m.en!, 'en')} accessibilityRole="button" accessibilityLabel={'Posłuchaj: ' + m.en} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="volume-high" size={20} color={t.red} />
                    <Text style={{ color: t.ink, fontSize: 20, fontWeight: '800', flexShrink: 1 }}>{m.en}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))}
          {live ? (
            <View style={{ alignSelf: 'flex-end', backgroundColor: t.soft, borderRadius: 18, padding: 12, maxWidth: '88%' }}>
              <Text style={{ color: t.mute, fontSize: 17 }}>{heard || 'Słucham…'}</Text>
            </View>
          ) : null}
          {!msgs.length ? <Text style={{ color: t.mute, fontSize: 16 }}>Brak zwrotów w tym temacie.</Text> : null}
        </ScrollView>

        <View style={[ui.wrap, { paddingTop: 8, paddingBottom: 10, borderTopWidth: 1, borderTopColor: t.line }]}>
          <Subtitles />
          {mode === 'done' || !p ? (
            <Btn icon="refresh" title="Zacznij nową rozmowę" onPress={() => begin()} />
          ) : (
            <>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <TextInput
                  value={text}
                  onChangeText={setText}
                  onSubmitEditing={send}
                  placeholder={mic ? 'Powiedz albo wpisz po angielsku' : 'Wpisz po angielsku'}
                  placeholderTextColor={t.mute}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="send"
                  style={{ flex: 1, minHeight: 48, borderWidth: 2, borderColor: t.line, borderRadius: 14, paddingHorizontal: 14, fontSize: 17, color: t.ink, backgroundColor: t.bg }}
                />
                {text.trim() ? (
                  <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Wyślij" style={[ui.round, { width: 52, height: 52, backgroundColor: t.blue }]}>
                    <Ionicons name="send" size={22} color="#fff" />
                  </Pressable>
                ) : mic ? (
                  <Pressable onPress={talk} accessibilityRole="button" accessibilityLabel={live ? 'Zakończ mówienie' : 'Mów'} style={[ui.round, { width: 60, height: 60, backgroundColor: live ? t.ink : t.red }]}>
                    <Ionicons name={live ? 'stop' : 'mic'} size={28} color={live ? t.bg : '#fff'} />
                  </Pressable>
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {mode === 'ask' ? <Btn kind="alt" title="Nie wiem" onPress={giveUp} style={{ minHeight: 44 }} /> : <Btn kind="alt" title="Pomiń" onPress={next} style={{ minHeight: 44 }} />}
                <Btn kind="alt" icon="volume-high" title={mode === 'ask' ? 'Powtórz pytanie' : 'Posłuchaj'} onPress={() => (mode === 'ask' ? say('Jak powiesz po angielsku: ' + p.pl, 'pl', 1) : say(p.en, 'en', 0.8))} style={{ minHeight: 44 }} />
              </View>
              {!mic ? <Text style={{ color: t.mute, fontSize: 13, marginTop: 8 }}>Mówienie do mikrofonu działa w zainstalowanej wersji aplikacji. W Expo Go wpisuj odpowiedzi.</Text> : null}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
