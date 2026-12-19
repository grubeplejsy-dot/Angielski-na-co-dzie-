import { useState } from 'react';
import { View } from 'react-native';
import { Bar, Btn, Card, CatChips, H, P, Picture, Row, Screen, SpeakBtn, Subtitles, Tag, Done, Text } from '../components/ui';
import { AskAi } from '../components/AskAi';
import { BY } from '../data/words';
import { say } from '../lib/speech';
import { dueList, Grade, today } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Round = { q: string[]; i: number; show: boolean; good: number; total: number; seen: Record<string, 1> };

export default function Cards() {
  const t = useTheme();
  const { S, grade, update } = useProgress();
  const [R, setR] = useState<Round | null>(null);
  const [key, setKey] = useState('');

  // nowa runda przy zmianie poziomu lub zestawu
  const k = S.lvl + '|' + S.cat;
  let r = R;
  if (!r || key !== k) {
    const { due, fresh } = dueList(S);
    r = { q: [...due, ...fresh].map(w => w.id), i: 0, show: false, good: 0, total: 0, seen: {} };
    if (key !== k) {
      setKey(k);
      setR(r);
    }
  }
  const round = r;

  if (!round.q.length)
    return (
      <Screen lesson="cards">
        <H>Na dziś wszystko</H>
        <P mute style={{ marginBottom: 14 }}>W tym zestawie nie ma fiszek do powtórki. Wybierz inny zestaw albo dodaj nowe słówka.</P>
        <CatChips />
        <Btn
          kind="alt"
          title="Dodaj 10 nowych słówek"
          onPress={() => {
            update({ nw: { d: today(), n: Math.max(0, (S.nw.d === today() ? S.nw.n : 0) - 10) } });
            setKey('');
          }}
        />
      </Screen>
    );

  if (round.i >= round.q.length)
    return (
      <Screen lesson="cards">
        <Done title="Koniec fiszek" good={round.good} total={round.total} note="Tyle razy odpowiedziałeś „umiem”." onAgain={() => setKey('')} />
      </Screen>
    );

  const w = BY[round.q[round.i]];
  const isNew = !S.p[w.id];

  function rate(g: Grade) {
    grade(w.id, g);
    const q = round.q.slice();
    const seen = { ...round.seen };
    if (g === 0 && !seen[w.id]) {
      seen[w.id] = 1;
      q.push(w.id);
    }
    setR({ ...round, q, seen, i: round.i + 1, show: false, total: round.total + 1, good: round.good + (g === 2 ? 1 : 0) });
  }

  return (
    <Screen lesson="cards">
      <Bar value={round.i / round.q.length} label={`${round.i + 1}/${round.q.length}`} />
      <Card style={{ minHeight: 320, justifyContent: 'center', borderRadius: 30 }}>
        <Tag text={isNew ? 'Nowe słówko' : w.cat} color={isNew ? t.sand : t.sky} />
        <Picture img={w.img} size={w.lvl === 'kids' ? 96 : 64} />
        <Text style={{ color: t.ink, fontSize: 42, fontWeight: '900', textAlign: 'center' }}>{w.en}</Text>
        <SpeakBtn text={w.en} />
        {round.show ? (
          <>
            <Text style={{ color: t.red, fontSize: 24, fontWeight: '700', textAlign: 'center' }}>{w.pl}</Text>
            {w.ex ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: t.mute, fontSize: 17, flexShrink: 1, textAlign: 'center' }}>„{w.ex}”</Text>
                <SpeakBtn text={w.ex} small />
              </View>
            ) : null}
          </>
        ) : (
          <P mute>Pomyśl, co to znaczy, i odkryj odpowiedź.</P>
        )}
      </Card>
      <Subtitles match={w.ex} />
      {round.show ? (
        <Row>
          <Btn title="Nie wiem" onPress={() => rate(0)} />
          <Btn kind="warn" title="Trudne" onPress={() => rate(1)} />
          <Btn kind="ok" title="Umiem" onPress={() => rate(2)} />
        </Row>
      ) : null}
      {round.show ? (
        <View style={{ flexDirection: 'row', marginTop: 10 }}>
          <AskAi question={`Uczę się angielskiego. Wyjaśnij po polsku słowo "${w.en}" (${w.pl}): jak się je wymawia, kiedy go używać, podaj 3 przykładowe zdania z tłumaczeniem i sposób na zapamiętanie.`} label="Wyjaśnij to słowo (AI)" />
        </View>
      ) : (
        <Btn
          kind="alt"
          title="Pokaż tłumaczenie"
          onPress={() => {
            setR({ ...round, show: true });
            say(w.en);
          }}
        />
      )}
    </Screen>
  );
}
