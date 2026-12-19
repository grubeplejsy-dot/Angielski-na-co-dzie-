import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bar, Btn, Card, CatChips, H, P, Picture, Screen, SpeakBtn, Tag } from '../components/ui';
import { BY, Word, WORDS } from '../data/words';
import { say } from '../lib/speech';
import { pick, Progress, shuffle } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Q = { id: string; dir: 'en' | 'pl'; opts: string[] };
type Round = { list: Q[]; i: number; ans: string | null; good: number };

function newRound(S: Progress): Round {
  const ws = pick(S, 10);
  return {
    list: ws.map((w, k) => {
      const same = WORDS.filter(x => x.lvl === w.lvl && x.cat === w.cat && x.id !== w.id);
      const other = WORDS.filter(x => x.lvl === w.lvl && x.id !== w.id);
      const wrong = shuffle(same.length >= 3 ? same : other).slice(0, 3);
      return { id: w.id, dir: k % 2 ? 'pl' : 'en', opts: shuffle<Word>([w, ...wrong]).map(x => x.id) };
    }),
    i: 0,
    ans: null,
    good: 0,
  };
}

export default function Quiz() {
  const t = useTheme();
  const { S, grade } = useProgress();
  const k = S.lvl + '|' + S.cat;
  const [st, setSt] = useState<{ k: string; R: Round }>(() => ({ k, R: newRound(S) }));
  if (st.k !== k) setSt({ k, R: newRound(S) });
  const R = st.R;
  const set = (r: Round) => setSt({ k, R: r });

  if (R.i >= R.list.length)
    return (
      <Screen>
        <View style={{ alignItems: 'center', paddingVertical: 30, gap: 8 }}>
          <H>Koniec quizu</H>
          <Text style={{ color: t.red, fontSize: 52, fontWeight: '800' }}>
            {R.good}/{R.list.length}
          </Text>
          <P mute>Dobre odpowiedzi.</P>
        </View>
        <Btn title="Jeszcze raz" onPress={() => set(newRound(S))} />
      </Screen>
    );

  const q = R.list[R.i];
  const w = BY[q.id];

  function choose(id: string) {
    if (R.ans) return;
    const ok = id === q.id;
    grade(q.id, ok ? 2 : 0);
    set({ ...R, ans: id, good: R.good + (ok ? 1 : 0) });
    say(w.en);
  }

  return (
    <Screen>
      <Bar value={R.i / R.list.length} />
      <CatChips />
      <Card style={{ minHeight: 170, justifyContent: 'center' }}>
        <Tag text={q.dir === 'en' ? 'Co to znaczy po polsku?' : 'Jak to powiesz po angielsku?'} />
        {w.lvl === 'kids' ? <Picture img={w.img} size={72} /> : null}
        <Text style={{ color: t.ink, fontSize: 34, fontWeight: '800', textAlign: 'center' }}>{q.dir === 'en' ? w.en : w.pl}</Text>
        {q.dir === 'en' ? <SpeakBtn text={w.en} /> : null}
      </Card>
      <View style={{ gap: 10 }}>
        {q.opts.map(id => {
          const o = BY[id];
          const good = R.ans && id === q.id;
          const bad = R.ans === id && id !== q.id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => choose(id)}
              style={{ minHeight: 56, borderRadius: 14, borderWidth: 2, paddingHorizontal: 16, justifyContent: 'center', borderColor: good ? t.ok : bad ? t.red : t.line, backgroundColor: good || bad ? t.soft : t.bg }}
            >
              <Text style={{ color: t.ink, fontSize: 18 }}>{q.dir === 'en' ? o.pl : o.en}</Text>
            </Pressable>
          );
        })}
      </View>
      {R.ans ? (
        <View style={{ marginTop: 14, gap: 10 }}>
          <P mute style={{ textAlign: 'center' }}>„{w.ex}”</P>
          <Btn title="Dalej" onPress={() => set({ ...R, i: R.i + 1, ans: null })} />
        </View>
      ) : null}
    </Screen>
  );
}
