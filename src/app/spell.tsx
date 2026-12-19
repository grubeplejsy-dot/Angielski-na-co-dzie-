import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Bar, Btn, Card, CatChips, Chips, Feedback, H, P, Picture, Row, Screen, SpeakBtn, Subtitles, Tag } from '../components/ui';
import { BY } from '../data/words';
import { say } from '../lib/speech';
import { checkTyped, Grade, pick, Progress, shuffle } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Mode = 'tiles' | 'type';
type Round = { list: string[]; i: number; good: number; res: Grade | null; val: string; got: number; miss: number; tiles: { ch: string; used: boolean }[]; bad: number };

const letters = (en: string) => en.split('').filter(c => /[a-zA-Z']/.test(c));
const tilesFor = (id: string) => shuffle(letters(BY[id].en.toLowerCase())).map(ch => ({ ch, used: false }));

function newRound(S: Progress): Round {
  const list = pick(S, 8).map(w => w.id);
  return { list, i: 0, good: 0, res: null, val: '', got: 0, miss: 0, tiles: list.length ? tilesFor(list[0]) : [], bad: -1 };
}

export default function Spell() {
  const t = useTheme();
  const { S, grade } = useProgress();
  const k = S.lvl + '|' + S.cat;
  const [mode, setMode] = useState<Mode>(S.lvl === 'kids' ? 'tiles' : 'type');
  const [st, setSt] = useState<{ k: string; R: Round }>(() => ({ k, R: newRound(S) }));
  if (st.k !== k) setSt({ k, R: newRound(S) });
  const R = st.R;
  const set = (r: Round) => setSt({ k, R: r });
  const w = R.i < R.list.length ? BY[R.list[R.i]] : null;

  useEffect(() => {
    if (w && R.res === null) say(w.en);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w?.id]);

  if (!w)
    return (
      <Screen>
        <View style={{ alignItems: 'center', paddingVertical: 30, gap: 8 }}>
          <H>Koniec pisowni</H>
          <Text style={{ color: t.red, fontSize: 52, fontWeight: '800' }}>
            {R.good}/{R.list.length}
          </Text>
          <P mute>Słowa napisane bez błędu.</P>
        </View>
        <Btn title="Jeszcze raz" onPress={() => set(newRound(S))} />
      </Screen>
    );

  const target = letters(w.en.toLowerCase());

  function finish(res: Grade, val = R.val) {
    grade(w!.id, res);
    set({ ...R, res, val, good: R.good + (res === 2 ? 1 : 0) });
    say(w!.en);
  }

  function tap(idx: number) {
    if (R.res !== null) return;
    const tile = R.tiles[idx];
    if (tile.used) return;
    if (tile.ch === target[R.got]) {
      const tiles = R.tiles.map((x, j) => (j === idx ? { ...x, used: true } : x));
      const got = R.got + 1;
      if (got === target.length) {
        const res: Grade = R.miss === 0 ? 2 : R.miss <= 2 ? 1 : 0;
        grade(w!.id, res);
        set({ ...R, tiles, got, bad: -1, res, good: R.good + (res === 2 ? 1 : 0) });
        say(w!.en);
      } else set({ ...R, tiles, got, bad: -1 });
    } else set({ ...R, miss: R.miss + 1, bad: idx });
  }

  // ułożone litery z odstępami tam, gdzie są w słowie
  let n = 0;
  const shown = w.en.split('').map(c => (/[a-zA-Z']/.test(c) ? (n++ < R.got ? c.toLowerCase() : '_') : c)).join(' ');

  const nextWord = () => {
    const i = R.i + 1;
    set({ ...R, i, res: null, val: '', got: 0, miss: 0, bad: -1, tiles: i < R.list.length ? tilesFor(R.list[i]) : [] });
  };

  return (
    <Screen>
      <Bar value={R.i / R.list.length} />
      <Chips<Mode> items={[{ id: 'tiles', name: 'Ułóż z liter' }, { id: 'type', name: 'Wpisz' }]} value={mode} onChange={setMode} />
      <CatChips />
      <Card style={{ minHeight: 180, justifyContent: 'center' }}>
        <Tag text="Posłuchaj i napisz po angielsku" />
        <Picture img={w.img} size={w.lvl === 'kids' ? 88 : 56} />
        <Text style={{ color: t.ink, fontSize: 26, fontWeight: '700', textAlign: 'center' }}>{w.pl}</Text>
        <SpeakBtn text={w.en} />
      </Card>
      <Subtitles />

      {mode === 'tiles' ? (
        <>
          <Text style={{ color: t.ink, fontSize: 30, fontWeight: '800', textAlign: 'center', letterSpacing: 2, marginBottom: 14 }} accessibilityLabel={'Ułożone: ' + shown}>
            {shown}
          </Text>
          {R.res === null ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
              {R.tiles.map((x, j) => (
                <Pressable
                  key={j}
                  onPress={() => tap(j)}
                  disabled={x.used}
                  accessibilityRole="button"
                  accessibilityLabel={'Litera ' + x.ch}
                  style={{ width: 54, height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: R.bad === j ? t.red : t.line, backgroundColor: x.used ? t.soft : t.bg, opacity: x.used ? 0.3 : 1 }}
                >
                  <Text style={{ color: t.ink, fontSize: 24, fontWeight: '800' }}>{x.ch}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {R.bad >= 0 && R.res === null ? <Feedback kind="mid">Nie ta litera. Posłuchaj jeszcze raz i spróbuj innej.</Feedback> : null}
          {R.res === null ? (
            <Btn kind="alt" title="Podpowiedz literę" onPress={() => { const j = R.tiles.findIndex(x => !x.used && x.ch === target[R.got]); if (j >= 0) { set({ ...R, miss: R.miss + 1 }); setTimeout(() => tap(j), 0); } }} />
          ) : null}
        </>
      ) : R.res === null ? (
        <>
          <TextInput
            value={R.val}
            onChangeText={val => set({ ...R, val })}
            onSubmitEditing={() => R.val.trim() && finish(checkTyped(R.val, w.en))}
            placeholder="Napisz po angielsku"
            placeholderTextColor={t.mute}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType="done"
            style={{ minHeight: 52, borderWidth: 2, borderColor: t.line, borderRadius: 14, paddingHorizontal: 16, fontSize: 18, color: t.ink, marginBottom: 12 }}
          />
          <Row>
            <Btn kind="alt" title="Nie wiem" onPress={() => finish(0, '')} />
            <Btn title="Sprawdź" disabled={!R.val.trim()} onPress={() => finish(checkTyped(R.val, w.en))} />
          </Row>
        </>
      ) : null}

      {R.res !== null ? (
        <>
          <Feedback kind={R.res === 2 ? 'good' : R.res === 1 ? 'mid' : 'bad'}>
            {R.res === 2 ? 'Bezbłędnie! ' : R.res === 1 ? 'Prawie! ' : 'Zapamiętaj pisownię: '}
            <Text style={{ fontWeight: '800' }}>{w.en}</Text>
            {mode === 'type' && R.val && R.res !== 2 ? `  (napisałeś: ${R.val})` : ''}
          </Feedback>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn kind="alt" icon="volume-high" title="Posłuchaj" onPress={() => say(w.en)} />
            <Btn title="Dalej" onPress={nextWord} />
          </View>
        </>
      ) : null}
      <View style={{ height: 8 }} />
    </Screen>
  );
}
