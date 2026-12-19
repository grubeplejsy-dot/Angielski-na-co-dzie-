import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Bar, Btn, Card, CatChips, Chips, Done, LevelChips, P, Picture, Screen, SpeakBtn, Tag, Text } from '../components/ui';
import { PHRASES } from '../data/phrases';
import { QUESTIONS } from '../data/questions';
import { fits, Level, levelName, Word, WORDS } from '../data/words';
import { say } from '../lib/speech';
import { pick, pool, Progress, shuffle } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

/**
 * Quiz z kilku rodzajów pytań, zawsze z aktualnego poziomu:
 * en: co znaczy słowo, pl: jak to powiedzieć, ear: słuchanie, gap: luka w zdaniu,
 * phr: zwrot po angielsku, ans: najlepsza odpowiedź na pytanie.
 */
type Kind = 'en' | 'pl' | 'ear' | 'gap' | 'phr' | 'ans';
type Opt = { key: string; label: string };
type Q = { kind: Kind; id: string; prompt: string; img?: string; voice: string; opts: Opt[]; right: string; after?: string };
type Round = { list: Q[]; i: number; ans: string | null; good: number };

const TAGS: Record<Kind, string> = {
  en: 'Co to znaczy po polsku?',
  pl: 'Jak to powiesz po angielsku?',
  ear: 'Posłuchaj i wybierz znaczenie',
  gap: 'Uzupełnij zdanie',
  phr: 'Jak to powiesz po angielsku?',
  ans: 'Wybierz najlepszą odpowiedź',
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Trzy inne słowa jako złe odpowiedzi: najpierw z tego samego zestawu, bez powtórzeń etykiet. */
function wrongWords(w: Word, field: 'en' | 'pl'): Word[] {
  const same = WORDS.filter(x => x.lvl === w.lvl && x.cat === w.cat && x.id !== w.id);
  const other = WORDS.filter(x => x.lvl === w.lvl && x.id !== w.id);
  const out: Word[] = [];
  const used = new Set([w[field].toLowerCase()]);
  for (const x of [...shuffle(same), ...shuffle(other).slice(0, 60)]) {
    const k = x[field].toLowerCase();
    if (used.has(k)) continue;
    used.add(k);
    out.push(x);
    if (out.length === 3) break;
  }
  return out;
}

function wordQ(w: Word, kind: 'en' | 'pl' | 'ear' | 'gap'): Q {
  if (kind === 'gap') {
    const prompt = w.ex.replace(new RegExp('\\b' + esc(w.en) + '\\b', 'i'), '_____');
    const opts = shuffle([w, ...wrongWords(w, 'en')]).map(x => ({ key: x.id, label: x.en }));
    return { kind, id: w.id, prompt, voice: w.ex, opts, right: w.id, after: w.pl };
  }
  const field = kind === 'pl' ? 'en' : 'pl';
  const opts = shuffle([w, ...wrongWords(w, field)]).map(x => ({ key: x.id, label: x[field] }));
  return { kind, id: w.id, prompt: kind === 'pl' ? w.pl : w.en, img: w.img, voice: w.en, opts, right: w.id, after: w.ex || (kind === 'pl' ? undefined : undefined) };
}

function newRound(S: Progress): Round {
  const n = S.qn ?? 20;
  const lvl = S.lvl as Level;
  const words = pick(S, n);
  const phr = PHRASES.filter(p => fits(p.lvl, lvl));
  const qs = QUESTIONS.filter(q => fits(q.lvl, lvl));
  const kids = lvl === 'kids';
  const extra = S.cat === 'all' && !kids; // zwroty i pytania, gdy nie wybrano zestawu słów
  const list: Q[] = [];
  let wi = 0;
  for (let i = 0; i < n && (wi < words.length || extra); i++) {
    const r = Math.random();
    if (extra && phr.length >= 4 && r < 0.12) {
      const p = phr[Math.floor(Math.random() * phr.length)];
      const others = shuffle(phr.filter(x => x.id !== p.id)).slice(0, 3);
      list.push({ kind: 'phr', id: p.id, prompt: p.pl, voice: p.en, opts: shuffle([p, ...others]).map(x => ({ key: x.id, label: x.en })), right: p.id, after: p.tip });
      continue;
    }
    if (extra && qs.length >= 4 && r < 0.24) {
      const q = qs[Math.floor(Math.random() * qs.length)];
      const others = shuffle(qs.filter(x => x.id !== q.id)).slice(0, 3);
      list.push({ kind: 'ans', id: q.id, prompt: q.q, voice: q.q, opts: shuffle([q, ...others]).map(x => ({ key: x.id, label: x.model })), right: q.id, after: q.pl });
      continue;
    }
    const w = words[wi++];
    if (!w) break;
    const gapOk = !!w.ex && new RegExp('\\b' + esc(w.en) + '\\b', 'i').test(w.ex);
    const k: 'en' | 'pl' | 'ear' | 'gap' = gapOk && Math.random() < 0.35 ? 'gap' : (['en', 'pl', 'ear', 'en', 'pl'] as const)[i % 5];
    list.push(wordQ(w, kids && k === 'gap' ? 'en' : k));
  }
  return { list, i: 0, ans: null, good: 0 };
}

export default function Quiz() {
  const t = useTheme();
  const { S, grade, update } = useProgress();
  const k = S.lvl + '|' + S.cat + '|' + (S.qn ?? 20);
  const [st, setSt] = useState<{ k: string; R: Round }>(() => ({ k, R: newRound(S) }));
  if (st.k !== k) setSt({ k, R: newRound(S) });
  const R = st.R;
  const set = (r: Round) => setSt({ k, R: r });
  const q = R.list[R.i];

  // ile pytań da się ułożyć na tym poziomie: każde słowo na 3–4 sposoby, do tego zwroty i pytania
  const total = useMemo(() => {
    const lvl = S.lvl as Level;
    const ws = pool(S).length;
    return ws * 3 + PHRASES.filter(p => fits(p.lvl, lvl)).length + QUESTIONS.filter(x => fits(x.lvl, lvl)).length;
  }, [S]);

  // pytanie ze słuchu: lektor czyta od razu
  useEffect(() => {
    if (q && q.kind === 'ear' && !R.ans) say(q.voice);
  }, [q, R.ans]);

  if (!q || R.i >= R.list.length)
    return (
      <Screen lesson="quiz">
        <Done title="Koniec rundy" good={R.good} total={R.list.length} note={`Poziom ${levelName(S.lvl as Level)}. Następna runda ma nowe pytania.`} onAgain={() => set(newRound(S))} />
      </Screen>
    );

  function choose(key: string) {
    if (R.ans) return;
    const ok = key === q.right;
    grade(q.id, ok ? 2 : 0);
    set({ ...R, ans: key, good: R.good + (ok ? 1 : 0) });
    say(q.kind === 'gap' ? q.voice : q.kind === 'ans' ? (q.opts.find(o => o.key === q.right)?.label ?? q.voice) : q.voice);
  }

  const english = q.kind === 'en' || q.kind === 'gap' || q.kind === 'ans';

  return (
    <Screen lesson="quiz">
      <LevelChips />
      <Chips items={[10, 20, 50].map(n => ({ id: String(n), name: n + ' pytań' }))} value={String(S.qn ?? 20)} onChange={v => update({ qn: Number(v) })} />
      <CatChips />
      <Bar value={R.i / R.list.length} label={`${R.i + 1}/${R.list.length}`} />
      <Card style={{ minHeight: 170, justifyContent: 'center' }}>
        <Tag text={TAGS[q.kind]} />
        {q.img && (q.kind !== 'ear' || R.ans) ? <Picture img={q.img} size={72} /> : null}
        {q.kind === 'ear' && !R.ans ? (
          <Pressable onPress={() => say(q.voice)} accessibilityRole="button" accessibilityLabel="Posłuchaj jeszcze raz" style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: t.blue, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="volume-high" size={44} color="#fff" />
          </Pressable>
        ) : (
          <Text style={{ color: t.ink, fontSize: q.prompt.length > 40 ? 22 : q.prompt.length > 18 ? 28 : 36, fontWeight: '900', textAlign: 'center' }}>{q.prompt}</Text>
        )}
        {english && q.kind !== 'ear' ? <SpeakBtn text={q.kind === 'gap' ? q.prompt.replace('_____', '…') : q.voice} small={q.kind !== 'en'} /> : null}
      </Card>
      <View style={{ gap: 10 }}>
        {q.opts.map((o, n) => {
          const good = R.ans && o.key === q.right;
          const bad = R.ans === o.key && o.key !== q.right;
          return (
            <Pressable
              key={o.key + n}
              accessibilityRole="button"
              onPress={() => choose(o.key)}
              style={({ pressed }) => ({ minHeight: 60, borderRadius: 18, borderWidth: 2, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: good ? t.ok : bad ? t.red : t.line, backgroundColor: good ? t.mint : bad ? t.rose : t.card, transform: [{ scale: pressed ? 0.98 : 1 }] })}
            >
              <View style={{ width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: good ? t.ok : bad ? t.red : t.soft }}>
                <Text style={{ color: good || bad ? '#fff' : t.mute, fontWeight: '900' }}>{'ABCD'[n]}</Text>
              </View>
              <Text style={{ color: t.ink, fontSize: o.label.length > 40 ? 16 : 18, fontWeight: '700', flexShrink: 1 }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {R.ans ? (
        <View style={{ marginTop: 14, gap: 10 }}>
          {q.kind === 'ear' ? <P style={{ textAlign: 'center', fontWeight: '800' }}>To było: {q.voice}</P> : null}
          {q.after ? <P mute style={{ textAlign: 'center' }}>{q.kind === 'phr' ? 'Jak zapamiętać: ' : ''}{q.after}</P> : null}
          <Btn title="Dalej" onPress={() => set({ ...R, i: R.i + 1, ans: null })} />
        </View>
      ) : null}
      <P mute style={{ textAlign: 'center', fontSize: 13, marginTop: 14 }}>
        Na tym poziomie jest ok. {total.toLocaleString('pl-PL')} pytań. Każda runda losuje nowe.
      </P>
    </Screen>
  );
}
