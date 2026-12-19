import { useMemo, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CatChips, LevelChips, Picture, s as ui, SpeakBtn, Text } from '../components/ui';
import { DICT } from '../data/words';
import { level, pool } from '../lib/srs';
import { useProgress } from '../lib/store';
import { shadow, useTheme } from '../lib/theme';

type Row = { key: string; en: string; pl: string; pron?: string; img?: string; lvl?: 0 | 1 | 2 };

/** Normalizacja do wyszukiwania: małe litery, bez polskich znaków. */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
const FOLDED = DICT.map(([en, tr]) => [fold(en), fold(tr)] as const);

export default function Words() {
  const t = useTheme();
  const { S } = useProgress();
  const [q, setQ] = useState('');
  const ql = fold(q.trim());

  const rows: Row[] = useMemo(() => {
    if (ql.length >= 2) {
      // cały słownik: najpierw słowa zaczynające się od wpisanego tekstu, potem pozostałe trafienia
      const starts: Row[] = [];
      const other: Row[] = [];
      for (let i = 0; i < DICT.length && starts.length < 150; i++) {
        const [en, pl] = FOLDED[i];
        const hit = en.startsWith(ql) || pl.split('; ').some(x => x.startsWith(ql));
        const any = hit || en.includes(ql) || pl.includes(ql);
        if (!any) continue;
        const [w, tr, pron] = DICT[i];
        (hit ? starts : other).push({ key: 'x' + i, en: w, pl: tr, pron });
      }
      return [...starts, ...other].slice(0, 150);
    }
    return pool(S).map(w => ({ key: w.id, en: w.en, pl: w.pl, img: w.img, lvl: level(S, w.id) }));
  }, [ql, S]);

  const dot = [t.line, t.warn, t.ok];
  const header = (
    <View>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={`Szukaj w słowniku (${DICT.length.toLocaleString('pl-PL')} haseł)`}
        placeholderTextColor={t.mute}
        autoCapitalize="none"
        autoCorrect={false}
        style={[{ minHeight: 54, borderRadius: 16, paddingHorizontal: 16, fontSize: 17, color: t.ink, marginBottom: 12, backgroundColor: t.card, fontFamily: 'Nunito_600SemiBold' }, shadow(0.6)]}
      />
      {ql.length >= 2 ? (
        <Text style={{ color: t.mute, fontSize: 14, marginBottom: 6 }}>{rows.length ? `Wyniki dla „${q.trim()}”` : 'Nic nie znaleziono.'}</Text>
      ) : (
        <>
          <LevelChips />
          <CatChips />
          <View style={{ flexDirection: 'row', gap: 16, marginBottom: 6 }}>
            {['nowe', 'w nauce', 'umiesz'].map((l, i) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dot[i] }} />
                <Text style={{ color: t.mute, fontSize: 14 }}>{l}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      <FlatList
        data={rows}
        keyExtractor={r => r.key}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[ui.wrap, { paddingBottom: 40 }]}
        initialNumToRender={30}
        renderItem={({ item: w }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
            {w.lvl !== undefined ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dot[w.lvl] }} /> : null}
            {w.img ? <Picture img={w.img} size={28} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.ink, fontSize: 17, fontWeight: '800' }}>
                {w.en}
                {w.pron ? <Text style={{ color: t.mute, fontSize: 14, fontWeight: '400' }}>{'  /' + w.pron + '/'}</Text> : null}
              </Text>
              <Text style={{ color: t.mute, fontSize: 15 }}>{w.pl}</Text>
            </View>
            <SpeakBtn text={w.en} small />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
