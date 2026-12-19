import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Bar, Btn, Card, CatChips, H, P, Picture, Screen, SpeakBtn, Tag, Done, Text } from '../components/ui';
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
      <Screen lesson="quiz">
        <Done title="Koniec quizu" good={R.good} total={R.list.length} note="Dobre odpowiedzi w tej rundzie." onAgain={() => set(newRound(S))} />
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
    <Screen lesson="quiz">
      <Bar value={R.i / R.list.length} label={`${R.i + 1}/${R.list.length}`} />
      <CatChips />
      <Card style={{ minHeight: 170, justifyContent: 'center' }}>
        <Tag text={q.dir === 'en' ? 'Co to znaczy po polsku?' : 'Jak to powiesz po angielsku?'} />
        {w.lvl === 'kids' ? <Picture img={w.img} size={72} /> : null}
        <Text style={{ color: t.ink, fontSize: 36, fontWeight: '900', textAlign: 'center' }}>{q.dir === 'en' ? w.en : w.pl}</Text>
        {q.dir === 'en' ? <SpeakBtn text={w.en} /> : null}
      </Card>
      <View style={{ gap: 10 }}>
        {q.opts.map((id, n) => {
          const o = BY[id];
          const good = R.ans && id === q.id;
          const bad = R.ans === id && id !== q.id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => choose(id)}
              style={({ pressed }) => ({ minHeight: 60, borderRadius: 18, borderWidth: 2, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: good ? t.ok : bad ? t.red : t.line, backgroundColor: good ? t.mint : bad ? t.rose : t.card, transform: [{ scale: pressed ? 0.98 : 1 }] })}
            >
              <View style={{ width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: good ? t.ok : bad ? t.red : t.soft }}>
                <Text style={{ color: good || bad ? '#fff' : t.mute, fontWeight: '900' }}>{'ABCD'[n]}</Text>
              </View>
              <Text style={{ color: t.ink, fontSize: 18, fontWeight: '700', flexShrink: 1 }}>{q.dir === 'en' ? o.pl : o.en}</Text>
            </Pressable>
          );
        })}
      </View>
      {R.ans ? (
        <View style={{ marginTop: 14, gap: 10 }}>
          {w.ex ? <P mute style={{ textAlign: 'center' }}>„{w.ex}”</P> : null}
          <Btn title="Dalej" onPress={() => set({ ...R, i: R.i + 1, ans: null })} />
        </View>
      ) : null}
    </Screen>
  );
}
