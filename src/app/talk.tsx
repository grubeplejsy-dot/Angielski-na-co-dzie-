import { CLevel, fits, Level } from '../data/words';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AskAi } from '../components/AskAi';
import { LessonBar } from '../components/LessonBar';
import { Skalar, TutorSubtitles } from '../components/Skalar';
import { Btn, Chips, Picture, s as ui, Subtitles, Text } from '../components/ui';
import { PHRASES, PBY } from '../data/phrases';
import { QBY, QUESTIONS } from '../data/questions';
import { SBY, SCENES, sceneSteps } from '../data/scenes';
import { canListen, listen, stopListening } from '../lib/listen';
import { matchAnswer } from '../lib/match';
import { say, stopSpeaking } from '../lib/speech';
import { Progress, shuffle, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { shadow, useTheme } from '../lib/theme';

type Kind = 'q' | 'p' | 's'; // q: pytania po angielsku, p: „jak powiesz po angielsku”, s: scenki z życia
type Msg = { id: number; from: 'tutor' | 'me'; text?: string; en?: string; pl?: string; img?: string; tone?: 'good' | 'mid' | 'bad' };
type Mode = 'ask' | 'repeat' | 'done';
type Line = [string, 'en' | 'pl'];

/** Jedno zadanie w rozmowie, wspólne dla obu trybów. */
type Item = { id: string; ask: Omit<Msg, 'id'>[]; speech: Line[]; answers: string[]; model: string; hint: string; reask: Line[]; tip?: string; hints: string[] };

function itemOf(id: string): Item {
  if (id.startsWith('q:') || id.startsWith('s:')) {
    const q = id.startsWith('s:') ? SBY[id] : QBY[id];
    return {
      id,
      ask: [{ from: 'tutor', en: q.q, pl: q.pl, img: q.img }],
      speech: [[q.q, 'en']],
      answers: q.accept,
      model: q.model,
      hint: q.hint,
      reask: [[q.q, 'en']],
      hints: [q.model, ...q.accept.filter(a => !a.includes('*'))],
    };
  }
  const p = PBY[id];
  return {
    id,
    ask: [{ from: 'tutor', text: 'Jak powiesz po angielsku:', img: p.img }, { from: 'tutor', text: '„' + p.pl + '”' }],
    speech: [['Jak powiesz po angielsku: ' + p.pl, 'pl']],
    answers: [p.en, ...(p.alt ?? [])],
    model: p.en,
    hint: 'Podpowiedź: ' + p.hint,
    reask: [],
    tip: p.tip,
    hints: [p.en, ...(p.alt ?? [])],
  };
}

/** Kolejka: najpierw do powtórki, potem nowe, potem reszta. */
function buildQueue(S: Progress, kind: Kind, topic: string): string[] {
  if (kind === 's') {
    const sc = SCENES.find(x => x.id === topic) ?? SCENES.find(x => fits(x.lvl, S.lvl as Level)) ?? SCENES[0];
    return sceneSteps(sc.id);
  }
  const t = today();
  const src: { id: string; lvl: CLevel; topic: string }[] = kind === 'q' ? QUESTIONS : PHRASES;
  const list = src.filter(p => fits(p.lvl, S.lvl as Level) && (topic === 'all' || p.topic === topic));
  const due = list.filter(p => S.p[p.id] && S.p[p.id][1] <= t);
  const fresh = list.filter(p => !S.p[p.id]);
  const rest = list.filter(p => S.p[p.id] && S.p[p.id][1] > t);
  return [...shuffle(due), ...shuffle(fresh), ...shuffle(rest)].map(p => p.id);
}

/** Gotowe pytanie do czatu AI o bieżące zadanie. */
function aiQuestion(it: Item): string {
  if (it.id.startsWith('q:') || it.id.startsWith('s:')) {
    const q = it.id.startsWith('s:') ? SBY[it.id] : QBY[it.id];
    return `Uczę się angielskiego. Ktoś zapytał mnie: "${q.q}". Wyjaśnij po polsku, co znaczy to pytanie i jak mogę na nie odpowiedzieć. Podaj 3 proste, naturalne odpowiedzi z tłumaczeniem.`;
  }
  const p = PBY[it.id];
  return `Uczę się angielskiego. Jak powiedzieć po angielsku "${p.pl}"? Znam wersję "${p.en}". Wyjaśnij po polsku, kiedy się jej używa, podaj inne naturalne sposoby i 3 przykłady.`;
}

const firstTopicFor = (k: Kind, lvl: string) => (k === 's' ? SCENES.find(x => fits(x.lvl, lvl as Level))?.id ?? 'all' : 'all');

/** Krótkie, przyjazne wtrącenia przed naturalną wersją odpowiedzi. */
const RECAST = ['Got it! You can say:', 'I understand! Native speakers say:', 'Nice! Even better:', 'Yes, I get it! We usually say:'];

const PRAISE = ['Great!', 'Well done!', 'Perfect!', 'Excellent!', 'Nice!'];

export default function Talk() {
  const t = useTheme();
  const { S, grade } = useProgress();
  const mic = useMemo(canListen, []);
  const [kind, setKind] = useState<Kind>('q');
  const [topic, setTopic] = useState('all');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [live, setLive] = useState(false);
  const [heard, setHeard] = useState('');
  const [auto, setAuto] = useState(true);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const scroll = useRef<ScrollViewInstance>(null);
  const nextId = useRef(1);
  // stan rozmowy w refie, żeby asynchroniczne kroki (mówienie, słuchanie) widziały aktualne wartości
  const G = useRef({ sess: 0, cur: null as Item | null, mode: 'ask' as Mode, tries: 0, queue: [] as string[], good: 0, all: 0, silent: 0, paused: false, listening: false, focused: true, auto: true, lastId: '' as string | undefined });
  G.current.auto = auto;
  const SRef = useRef(S);
  SRef.current = S;

  const add = (m: Omit<Msg, 'id'>) => setMsgs(ms => [...ms, { ...m, id: nextId.current++ }]);

  /** Mówi kolejne zdania; zwraca false, jeśli w międzyczasie rozmowa się zmieniła. */
  async function speak(lines: Line[], sess: number) {
    for (const [txt, lang] of lines) {
      if (G.current.sess !== sess) return false;
      await say(txt, lang, lang === 'pl' ? 1 : 0.9);
    }
    return G.current.sess === sess;
  }

  /** Po wypowiedzi lektora: w trybie bez rąk od razu zaczynamy słuchać. */
  function yourTurn(sess: number) {
    const g = G.current;
    if (g.sess !== sess || !g.auto || !mic || g.paused || !g.focused || g.mode === 'done') return;
    setTimeout(() => G.current.sess === sess && hear(sess), 250);
  }

  async function hear(sess: number) {
    const g = G.current;
    if (g.listening || !g.cur) return;
    g.listening = true;
    setLive(true);
    setHeard('');
    let said = '';
    try {
      said = await listen(setHeard, g.cur.hints);
    } catch {
      g.listening = false;
      setLive(false);
      add({ from: 'tutor', text: 'Nie mam dostępu do mikrofonu. Zezwól na niego w ustawieniach telefonu albo wpisz odpowiedź.' });
      g.paused = true;
      bump();
      return;
    }
    g.listening = false;
    setLive(false);
    setHeard('');
    if (G.current.sess !== sess) return;
    if (!said.trim()) {
      // cisza: mikrofon zostaje włączony, możesz się spokojnie zastanowić
      if (g.paused || !g.focused || !g.auto) {
        g.paused = true;
        bump();
      } else setTimeout(() => G.current.sess === sess && hear(sess), 150);
      return;
    }
    g.silent = 0;
    answer(said);
  }

  async function ask(id: string, intro?: Line) {
    const g = G.current;
    const sess = g.sess;
    const it = itemOf(id);
    g.cur = it;
    g.lastId = id;
    g.mode = 'ask';
    g.tries = 0;
    bump();
    it.ask.forEach(add);
    if (await speak(intro ? [intro, ...it.speech] : it.speech, sess)) yourTurn(sess);
  }

  function begin(k: Kind = kind, tp: string = topic) {
    const g = G.current;
    g.sess++;
    stopSpeaking();
    stopListening();
    g.queue = buildQueue(SRef.current, k, tp);
    g.good = 0;
    g.all = 0;
    g.silent = 0;
    g.paused = false;
    g.cur = null;
    g.mode = 'ask';
    setMsgs([]);
    const first = g.queue.shift();
    if (!first) {
      g.mode = 'done';
      add({ from: 'tutor', text: 'Brak pytań w tym temacie.' });
      bump();
      return;
    }
    const sc = k === 's' ? SCENES.find(x => x.id === tp) ?? SCENES.find(x => fits(x.lvl, SRef.current.lvl as Level)) : undefined;
    const intro: Line =
      k === 's' && sc
        ? [`Scenka: ${sc.title}. Ja jestem ${sc.role}, a Ty ${sc.you}. Odpowiadaj po angielsku.`, 'pl']
        : k === 'q'
          ? ['Cześć! Ja pytam po angielsku, a Ty odpowiadasz po angielsku. Gdy utkniesz, pomogę.', 'pl']
          : ['Cześć! Ja mówię po polsku, a Ty mówisz to po angielsku.', 'pl'];
    add({ from: 'tutor', text: intro[0] });
    ask(first, intro);
  }

  // wejście z lekcji dnia: ?scene=… albo ?mode=q (k zmienia się przy każdym wejściu)
  const params = useLocalSearchParams<{ scene?: string; mode?: string; k?: string }>();
  const lastK = useRef<string | undefined>(undefined);

  // nowa rozmowa przy zmianie poziomu albo wejściu z lekcji
  useEffect(() => {
    if (params.k && params.k !== lastK.current) {
      lastK.current = params.k;
      if (params.scene && SCENES.some(x => x.id === params.scene)) {
        setKind('s');
        setTopic(params.scene);
        begin('s', params.scene);
        return;
      }
      if (params.mode === 'q') {
        setKind('q');
        setTopic('all');
        begin('q', 'all');
        return;
      }
    }
    const tp = firstTopicFor(kind, S.lvl);
    setTopic(tp);
    begin(kind, tp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S.lvl, params.k]);

  // zatrzymaj mówienie i słuchanie, gdy wychodzimy z ekranu
  useFocusEffect(
    useCallback(() => {
      G.current.focused = true;
      return () => {
        G.current.focused = false;
        G.current.paused = true;
        stopSpeaking();
        stopListening();
      };
    }, []),
  );

  useEffect(() => {
    const h = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(h);
  }, [msgs, live, heard]);

  async function next() {
    const g = G.current;
    const sess = g.sess;
    stopSpeaking();
    stopListening();
    const n = g.queue.shift();
    if (!n) {
      g.mode = 'done';
      g.cur = null;
      bump();
      const scene = g.queue.length === 0 && g.lastId?.startsWith('s:');
      add({ from: 'tutor', text: `${scene ? 'Koniec scenki!' : 'Koniec tej serii!'} Za pierwszym razem dobrze: ${g.good} z ${g.all}.`, tone: 'good' });
      await speak([[scene ? 'Brawo, scenka zaliczona!' : 'Koniec tej serii! Świetna robota.', 'pl']], sess);
      return;
    }
    ask(n);
  }

  /** Ten punkt wraca jeszcze w tej rozmowie, za kilka pytań. */
  const again = (id: string) => {
    if (id.startsWith('s:')) return; // w scence trzymamy kolejność
    const q = G.current.queue;
    G.current.queue = [...q.slice(0, 3), id, ...q.slice(3)];
  };

  async function reveal(it: Item, lead: string, sess: number) {
    G.current.mode = 'repeat';
    bump();
    add({ from: 'tutor', text: lead, en: it.model, tone: 'bad' });
    if (it.tip) add({ from: 'tutor', text: 'Jak zapamiętać: ' + it.tip });
    add({ from: 'tutor', text: 'Powtórz za mną.' });
    if (await speak([[lead, 'pl'], [it.model, 'en'], ['Powtórz za mną.', 'pl']], sess)) yourTurn(sess);
  }

  async function firstHint(it: Item, sess: number) {
    G.current.tries = 1;
    bump();
    add({ from: 'tutor', text: it.hint, tone: 'mid' });
    add({ from: 'tutor', text: 'Spróbuj jeszcze raz.' });
    if (await speak([[it.hint + ' Spróbuj jeszcze raz.', 'pl'], ...it.reask], sess)) yourTurn(sess);
  }

  async function answer(said: string) {
    const g = G.current;
    const it = g.cur;
    const sess = g.sess;
    if (!it || g.mode === 'done') return;
    const clean = said.trim();
    if (!clean) return;
    add({ from: 'me', text: clean });

    if (g.mode === 'repeat') {
      const m = matchAnswer(clean, [it.model, ...it.answers]);
      if (m.score >= 1) {
        add({ from: 'tutor', text: 'Dobrze! Lecimy dalej.', tone: 'good' });
        if (await speak([['Good!', 'en']], sess)) next();
      } else {
        add({ from: 'tutor', text: 'Jeszcze raz, posłuchaj uważnie:', en: it.model, tone: 'mid' });
        if (await speak([[it.model, 'en']], sess)) yourTurn(sess);
      }
      return;
    }

    const m = matchAnswer(clean, it.answers);
    if (g.tries === 0) g.all++;

    if (m.score === 2) {
      if (g.tries === 0) g.good++;
      grade(it.id, g.tries === 0 ? 2 : 1);
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      add({ from: 'tutor', text: g.tries === 0 ? 'Świetnie!' : 'Tak, teraz dobrze!', en: praise, tone: 'good' });
      if (!it.id.startsWith('q:') && m.target !== it.model) add({ from: 'tutor', text: 'Można też powiedzieć:', en: it.model });
      if (it.id.startsWith('q:') && g.tries > 0) add({ from: 'tutor', text: 'Przykładowa odpowiedź:', en: it.model });
      if (await speak([[praise, 'en']], sess)) next();
      return;
    }

    if (m.score === 1) {
      // zrozumiałe, tylko forma nie ta: bez wykładu z gramatyki, pokazujemy poprawną wersję i lecimy dalej
      if (g.tries === 0) g.good++;
      grade(it.id, 1);
      const fix = m.target.includes('*') ? it.model : m.target.charAt(0).toUpperCase() + m.target.slice(1);
      // jak życzliwy rozmówca: pochwała, naturalna wersja wtrącona w rozmowę i lecimy dalej
      const lead = RECAST[Math.floor(Math.random() * RECAST.length)];
      add({ from: 'tutor', text: '👍 Rozumiem Cię! Tak to brzmi naturalnie:', en: lead + ' ' + fix, tone: 'mid' });
      if (await speak([[lead, 'en'], [fix, 'en']], sess)) next();
      return;
    }

    if (g.tries === 0) {
      await firstHint(it, sess);
      return;
    }
    grade(it.id, 0);
    again(it.id);
    await reveal(it, 'Możesz odpowiedzieć tak:', sess);
  }

  async function dontKnow() {
    const g = G.current;
    const it = g.cur;
    if (!it || g.mode !== 'ask') return;
    stopListening();
    stopSpeaking();
    add({ from: 'me', text: 'Nie wiem' });
    if (g.tries === 0) {
      g.all++;
      await firstHint(it, g.sess);
    } else {
      grade(it.id, 0);
      again(it.id);
      await reveal(it, 'Nic nie szkodzi. Możesz powiedzieć tak:', g.sess);
    }
  }

  function tapMic() {
    const g = G.current;
    if (live) {
      g.paused = true;
      stopListening();
      bump();
      return;
    }
    g.paused = false;
    g.silent = 0;
    stopSpeaking();
    hear(g.sess);
  }

  function send() {
    const v = text;
    setText('');
    stopListening();
    answer(v);
  }

  const g = G.current;
  const topics = useMemo(() => {
    if (kind === 's') return SCENES.filter(x => fits(x.lvl, S.lvl as Level)).map(x => ({ id: x.id, name: x.img + ' ' + x.title }));
    const src: { lvl: CLevel; topic: string }[] = kind === 'q' ? QUESTIONS : PHRASES;
    const ts = [...new Set(src.filter(p => fits(p.lvl, S.lvl as Level)).map(p => p.topic))];
    return [{ id: 'all', name: 'Wszystkie tematy' }, ...ts.map(x => ({ id: x, name: x }))];
  }, [S.lvl, kind]);

  const MODES: [Kind, string][] = [
    ['q', 'Pytania'],
    ['s', 'Scenki'],
    ['p', 'Jak to powiedzieć?'],
  ];
  const firstTopic = (k: Kind) => firstTopicFor(k, S.lvl);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={[ui.wrap, { paddingTop: 10, paddingBottom: 0 }]}>
          <LessonBar here={['scene', 'talk']} />
          <View style={{ flexDirection: 'row', backgroundColor: t.soft, borderRadius: 16, padding: 4, marginBottom: 8 }}>
            {MODES.map(([k, l]) => (
              <Pressable
                key={k}
                onPress={() => {
                  const tp = firstTopic(k);
                  setKind(k);
                  setTopic(tp);
                  begin(k, tp);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: kind === k }}
                style={[{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, kind === k ? [{ backgroundColor: t.card }, shadow(0.6)] : null]}
              >
                <Text style={{ color: kind === k ? t.ink : t.mute, fontWeight: '800', fontSize: 15 }}>{l}</Text>
              </Pressable>
            ))}
          </View>
          <Chips
            items={topics}
            value={topic}
            onChange={x => {
              setTopic(x);
              begin(kind, x);
            }}
          />
        </View>

        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={[ui.wrap, { paddingTop: 2, gap: 8, paddingBottom: 16 }]}>
          {msgs.map(m => {
            const me = m.from === 'me';
            return (
              <View key={m.id} style={{ flexDirection: 'row', alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '90%', gap: 8, alignItems: 'flex-end' }}>
                {!me ? (
                  <Skalar size={38} live={false} />
                ) : null}
                <View
                  style={[
                    {
                      backgroundColor: me ? t.blue : m.tone === 'good' ? t.mint : m.tone === 'mid' ? t.sand : m.tone === 'bad' ? t.rose : t.card,
                      borderRadius: 20,
                      borderBottomRightRadius: me ? 6 : 20,
                      borderBottomLeftRadius: me ? 20 : 6,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      gap: 6,
                      flexShrink: 1,
                    },
                    me ? null : shadow(0.5),
                  ]}
                >
                  {m.img ? <Picture img={m.img} size={54} /> : null}
                  {m.text ? <Text style={{ color: me ? '#fff' : t.ink, fontSize: 17, lineHeight: 24 }}>{m.text}</Text> : null}
                  {m.en ? (
                    <Pressable onPress={() => say(m.en!, 'en')} accessibilityRole="button" accessibilityLabel={'Posłuchaj: ' + m.en} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="volume-high" size={20} color={t.red} />
                      <Text style={{ color: t.ink, fontSize: 21, fontWeight: '900', flexShrink: 1, lineHeight: 27 }}>{m.en}</Text>
                    </Pressable>
                  ) : null}
                  {m.pl ? <Text style={{ color: t.mute, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{m.pl}</Text> : null}
                </View>
              </View>
            );
          })}
          {live ? (
            <View style={{ alignSelf: 'flex-end', backgroundColor: t.soft, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '88%', flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Ionicons name="mic" size={18} color={t.red} />
              <Text style={{ color: t.mute, fontSize: 17, flexShrink: 1 }}>{heard || 'Słucham…'}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={[{ backgroundColor: t.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingTop: 12, paddingBottom: 12 }, shadow(2)]}>
          <View style={[ui.wrap, { paddingTop: 0 }]}>
            <TutorSubtitles />
            {g.mode === 'done' || !g.cur ? (
              kind === 's' ? (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Btn kind="alt" icon="refresh" title="Jeszcze raz" onPress={() => begin()} />
                  <Btn
                    icon="arrow-forward"
                    title="Następna scenka"
                    onPress={() => {
                      const list = SCENES.filter(x => fits(x.lvl, S.lvl as Level));
                      const i = list.findIndex(x => x.id === topic);
                      const nx = list[(i + 1) % list.length]?.id ?? topic;
                      setTopic(nx);
                      begin('s', nx);
                    }}
                  />
                </View>
              ) : (
                <Btn icon="refresh" title="Zacznij nową rozmowę" onPress={() => begin()} />
              )
            ) : (
              <>
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <TextInput
                    value={text}
                    onChangeText={setText}
                    onFocus={() => {
                      G.current.paused = true;
                      stopListening();
                    }}
                    onSubmitEditing={send}
                    placeholder={mic ? 'Mów albo wpisz po angielsku' : 'Wpisz po angielsku'}
                    placeholderTextColor={t.mute}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="send"
                    style={{ flex: 1, minHeight: 50, borderRadius: 16, paddingHorizontal: 16, fontSize: 17, color: t.ink, backgroundColor: t.soft, fontFamily: 'Nunito_600SemiBold' }}
                  />
                  {text.trim() ? (
                    <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Wyślij" style={[ui.round, { width: 54, height: 54, backgroundColor: t.blue }]}>
                      <Ionicons name="send" size={22} color="#fff" />
                    </Pressable>
                  ) : mic ? (
                    <Pressable onPress={tapMic} accessibilityRole="button" accessibilityLabel={live ? 'Przestań słuchać' : 'Mów'} style={({ pressed }) => [ui.round, shadow(1.5), { width: 64, height: 64, backgroundColor: live ? t.ink : t.red, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                      <Ionicons name={live ? 'stop' : 'mic'} size={30} color={live ? t.bg : '#fff'} />
                    </Pressable>
                  ) : null}
                </View>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  {g.mode === 'ask' ? (
                    <Btn kind="alt" icon="help-buoy-outline" title={g.tries ? 'Pokaż odpowiedź' : 'Podpowiedz'} onPress={dontKnow} style={{ minHeight: 46 }} />
                  ) : (
                    <Btn kind="alt" icon="play-skip-forward-outline" title="Dalej" onPress={next} style={{ minHeight: 46 }} />
                  )}
                  <Btn
                    kind="alt"
                    icon="volume-high-outline"
                    title="Powtórz"
                    onPress={() => {
                      const it = g.cur!;
                      stopListening();
                      speak(g.mode === 'ask' ? (it.reask.length ? it.reask : it.speech) : [[it.model, 'en']], g.sess).then(ok => ok && yourTurn(g.sess));
                    }}
                    style={{ minHeight: 46 }}
                  />
                </View>
                <View style={{ flexDirection: 'row', marginTop: 8 }}>
                  <AskAi question={aiQuestion(g.cur)} label="Nie rozumiem, zapytaj AI" />
                </View>
                {mic ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 10 }}>
                    <Text style={{ color: t.mute, fontSize: 14, flexShrink: 1 }}>{auto ? 'Bez rąk: mikrofon słucha cały czas, nie spiesz się' : 'Bez rąk wyłączone: stukaj mikrofon'}</Text>
                    <Switch
                      value={auto}
                      onValueChange={v => {
                        setAuto(v);
                        G.current.auto = v;
                        if (v) G.current.paused = false;
                        else stopListening();
                      }}
                      trackColor={{ true: t.ok, false: t.line }}
                    />
                  </View>
                ) : (
                  <Text style={{ color: t.mute, fontSize: 13, marginTop: 8 }}>Mikrofon nie jest dostępny na tym telefonie, więc wpisuj odpowiedzi.</Text>
                )}
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
