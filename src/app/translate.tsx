import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { prepareTranslator, translate, translatorAvailable, translatorReady } from '../../modules/ml-translate/src';
import { AskAi } from '../components/AskAi';
import { s as ui, Text } from '../components/ui';
import { canListen, listen, stopListening } from '../lib/listen';
import { say, stopSpeaking } from '../lib/speech';
import { shadow, useTheme } from '../lib/theme';

type Lang = 'pl' | 'en';
type Entry = { id: number; from: Lang; said: string; out: string };
const other = (l: Lang): Lang => (l === 'pl' ? 'en' : 'pl');
const SPEECH: Record<Lang, string> = { pl: 'pl-PL', en: 'en-US' };

export default function Translator() {
  const t = useTheme();
  const mic = canListen();
  const available = translatorAvailable();
  const [ready, setReady] = useState<'checking' | 'missing' | 'loading' | 'ok' | 'error'>('checking');
  const [items, setItems] = useState<Entry[]>([]);
  const [turn, setTurn] = useState<Lang | null>(null); // kto teraz mówi
  const [heard, setHeard] = useState('');
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(true);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const G = useRef({ sess: 0, auto: true, focused: true, silent: 0 });
  G.current.auto = auto;
  const nextId = useRef(1);

  useEffect(() => {
    if (!available) return;
    Promise.all([translatorReady('pl'), translatorReady('en')])
      .then(([a, b]) => setReady(a && b ? 'ok' : 'missing'))
      .catch(() => setReady('missing'));
  }, [available]);

  useFocusEffect(
    useCallback(() => {
      G.current.focused = true;
      return () => {
        G.current.focused = false;
        G.current.sess++;
        stopListening();
        stopSpeaking();
        setTurn(null);
      };
    }, []),
  );

  useEffect(() => {
    const h = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(h);
  }, [items, heard]);

  async function download() {
    setReady('loading');
    try {
      await prepareTranslator('pl', 'en');
      await prepareTranslator('en', 'pl');
      setReady('ok');
    } catch {
      setReady('error');
    }
  }

  /** Tłumaczy, pokazuje i czyta tłumaczenie na głos. */
  async function handle(said: string, from: Lang, sess: number) {
    setBusy(true);
    let out = '';
    try {
      out = await translate(said, from, other(from));
    } catch {
      setBusy(false);
      setMsg('Nie udało się przetłumaczyć. Sprawdź internet przy pierwszym użyciu.');
      return false;
    }
    setBusy(false);
    if (G.current.sess !== sess) return false;
    setItems(xs => [...xs, { id: nextId.current++, from, said, out }]);
    await say(out, other(from), from === 'pl' ? 0.95 : 1);
    return G.current.sess === sess;
  }

  async function hear(lang: Lang) {
    const sess = ++G.current.sess;
    stopSpeaking();
    setMsg('');
    setTurn(lang);
    setHeard('');
    let said = '';
    try {
      said = await listen(setHeard, [], SPEECH[lang]);
    } catch {
      setTurn(null);
      setMsg('Zezwól aplikacji na mikrofon w ustawieniach telefonu.');
      return;
    }
    setHeard('');
    if (G.current.sess !== sess) return;
    if (!said.trim()) {
      // cisza: słuchamy dalej, dopóki ktoś nie zacznie mówić albo nie stukniesz „stop”
      if (!G.current.focused) {
        setTurn(null);
        return;
      }
      setTimeout(() => G.current.sess === sess && hear(lang), 150);
      return;
    }
    G.current.silent = 0;
    setTurn(null);
    const ok = await handle(said.trim(), lang, sess);
    // na zmianę: po tłumaczeniu słuchamy drugiej osoby
    if (ok && G.current.auto && G.current.focused) setTimeout(() => G.current.sess === sess && hear(other(lang)), 300);
  }

  function stop() {
    G.current.sess++;
    stopListening();
    stopSpeaking();
    setTurn(null);
  }

  async function sendTyped(from: Lang) {
    const v = text.trim();
    if (!v) return;
    setText('');
    stop();
    await handle(v, from, G.current.sess);
  }

  if (!available)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
        <View style={ui.wrap}>
          <Text style={{ color: t.ink, fontSize: 18 }}>Tłumacz działa w aplikacji zainstalowanej na Androidzie.</Text>
        </View>
      </SafeAreaView>
    );

  if (ready !== 'ok')
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
        <View style={[ui.wrap, { gap: 14 }]}>
          <View style={[{ backgroundColor: t.card, borderRadius: 26, padding: 22, gap: 12, alignItems: 'center' }, shadow(1)]}>
            <View style={[ui.round, { width: 72, height: 72, backgroundColor: t.sky }]}>
              <Ionicons name="language" size={40} color={t.blue} />
            </View>
            <Text style={{ color: t.ink, fontSize: 24, fontWeight: '900', textAlign: 'center' }}>Tłumacz rozmowy</Text>
            <Text style={{ color: t.mute, fontSize: 16, textAlign: 'center', lineHeight: 23 }}>
              Ty mówisz po polsku, telefon mówi po angielsku. Rozmówca odpowiada po angielsku, a Ty słyszysz to po polsku. Za pierwszym razem trzeba pobrać pakiety językowe (około 60 MB), potem tłumacz działa także bez internetu.
            </Text>
            {ready === 'checking' ? (
              <Text style={{ color: t.mute }}>Sprawdzam…</Text>
            ) : (
              <Pressable onPress={download} disabled={ready === 'loading'} accessibilityRole="button" style={[{ backgroundColor: t.red, borderRadius: 16, minHeight: 54, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: ready === 'loading' ? 0.6 : 1 }, shadow(1)]}>
                <Ionicons name="download" size={20} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{ready === 'loading' ? 'Pobieram, chwilę…' : ready === 'error' ? 'Spróbuj jeszcze raz' : 'Pobierz tłumacza'}</Text>
              </Pressable>
            )}
            {ready === 'error' ? <Text style={{ color: t.red, textAlign: 'center' }}>Nie udało się pobrać. Sprawdź internet.</Text> : null}
          </View>
        </View>
      </SafeAreaView>
    );

  const Person = ({ lang }: { lang: Lang }) => {
    const on = turn === lang;
    const me = lang === 'pl';
    const bg = me ? t.red : t.blue;
    return (
      <Pressable
        onPress={() => (on ? stop() : (G.current.silent = 0, hear(lang)))}
        disabled={!mic}
        accessibilityRole="button"
        accessibilityLabel={me ? 'Mówię ja, po polsku' : 'Mówi rozmówca, po angielsku'}
        style={({ pressed }) => [{ flex: 1, backgroundColor: on ? t.ink : bg, borderRadius: 24, paddingVertical: 16, alignItems: 'center', gap: 6, transform: [{ scale: pressed ? 0.97 : 1 }], opacity: mic ? 1 : 0.5 }, shadow(1.5)]}
      >
        <Ionicons name={on ? 'stop' : 'mic'} size={30} color={on ? t.bg : '#fff'} />
        <Text style={{ color: on ? t.bg : '#fff', fontSize: 17, fontWeight: '900' }}>{me ? 'Ja' : 'Rozmówca'}</Text>
        <Text style={{ color: on ? t.bg : '#ffffffcc', fontSize: 13, fontWeight: '700' }}>{me ? 'mówię po polsku' : 'speaks English'}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={[ui.wrap, { gap: 10, paddingBottom: 16 }]}>
          {!items.length && !turn ? (
            <View style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
              <Ionicons name="chatbubbles-outline" size={46} color={t.mute} />
              <Text style={{ color: t.mute, fontSize: 16, textAlign: 'center', lineHeight: 23 }}>
                Stuknij „Ja” i mów po polsku. Telefon przetłumaczy i powie to po angielsku, a potem sam posłucha odpowiedzi rozmówcy.
              </Text>
            </View>
          ) : null}
          {items.map(e => {
            const me = e.from === 'pl';
            return (
              <View key={e.id} style={[{ alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '92%', backgroundColor: t.card, borderRadius: 22, padding: 14, gap: 6, borderLeftWidth: me ? 0 : 5, borderRightWidth: me ? 5 : 0, borderColor: me ? t.red : t.blue }, shadow(0.6)]}>
                <Text style={{ color: t.mute, fontSize: 15 }}>
                  {me ? 'Ty: ' : 'Rozmówca: '}
                  {e.said}
                </Text>
                <Pressable onPress={() => say(e.out, other(e.from))} accessibilityRole="button" accessibilityLabel={'Powtórz: ' + e.out} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                  <Ionicons name="volume-high" size={22} color={me ? t.red : t.blue} style={{ marginTop: 3 }} />
                  <Text style={{ color: t.ink, fontSize: 22, fontWeight: '900', lineHeight: 29, flexShrink: 1 }}>{e.out}</Text>
                </Pressable>
                {e.id === items[items.length - 1]?.id ? (
                  <View style={{ flexDirection: 'row' }}>
                    <AskAi compact label="Wyjaśnij (AI)" question={e.from === 'pl' ? `Chcę powiedzieć po angielsku: "${e.said}". Tłumacz podał: "${e.out}". Czy to brzmi naturalnie? Wyjaśnij po polsku i podaj lepsze lub prostsze wersje.` : `Ktoś powiedział mi po angielsku: "${e.said}". Tłumacz podał: "${e.out}". Wyjaśnij po polsku dokładnie, co to znaczy, i jak mogę odpowiedzieć po angielsku.`} />
                  </View>
                ) : null}
              </View>
            );
          })}
          {turn ? (
            <View style={{ alignSelf: turn === 'pl' ? 'flex-end' : 'flex-start', backgroundColor: t.soft, borderRadius: 22, padding: 14, maxWidth: '92%', flexDirection: 'row', gap: 8 }}>
              <Ionicons name="mic" size={20} color={turn === 'pl' ? t.red : t.blue} />
              <Text style={{ color: t.mute, fontSize: 18, flexShrink: 1 }}>{heard || (turn === 'pl' ? 'Słucham po polsku…' : 'Listening in English…')}</Text>
            </View>
          ) : null}
          {busy ? <Text style={{ color: t.mute, textAlign: 'center' }}>Tłumaczę…</Text> : null}
          {msg ? <Text style={{ color: t.warn, textAlign: 'center', fontSize: 15 }}>{msg}</Text> : null}
        </ScrollView>

        <View style={[{ backgroundColor: t.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingVertical: 12 }, shadow(2)]}>
          <View style={[ui.wrap, { paddingTop: 0, gap: 10 }]}>
            {mic ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Person lang="pl" />
                <Person lang="en" />
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Albo wpisz tekst"
                placeholderTextColor={t.mute}
                onFocus={stop}
                style={{ flex: 1, minHeight: 48, borderRadius: 16, paddingHorizontal: 14, fontSize: 16, color: t.ink, backgroundColor: t.soft, fontFamily: 'Nunito_600SemiBold' }}
              />
              <Pressable onPress={() => sendTyped('pl')} accessibilityRole="button" accessibilityLabel="Przetłumacz z polskiego na angielski" style={[ui.round, { height: 48, paddingHorizontal: 12, borderRadius: 14, backgroundColor: t.rose }]}>
                <Text style={{ color: t.ink, fontWeight: '900' }}>PL→EN</Text>
              </Pressable>
              <Pressable onPress={() => sendTyped('en')} accessibilityRole="button" accessibilityLabel="Przetłumacz z angielskiego na polski" style={[ui.round, { height: 48, paddingHorizontal: 12, borderRadius: 14, backgroundColor: t.sky }]}>
                <Text style={{ color: t.ink, fontWeight: '900' }}>EN→PL</Text>
              </Pressable>
            </View>
            {mic ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <Text style={{ color: t.mute, fontSize: 14, flexShrink: 1 }}>{auto ? 'Na zmianę: po tłumaczeniu słucham drugiej osoby' : 'Ręcznie: stukaj, kto mówi'}</Text>
                <Switch value={auto} onValueChange={setAuto} trackColor={{ true: t.ok, false: t.line }} />
              </View>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
