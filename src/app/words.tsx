import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CatChips, LevelChips, Picture, Screen, SpeakBtn } from '../components/ui';
import { level, pool } from '../lib/srs';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

export default function Words() {
  const t = useTheme();
  const { S } = useProgress();
  const [q, setQ] = useState('');
  const ql = q.trim().toLowerCase();
  const ws = pool(S).filter(w => !ql || w.en.toLowerCase().includes(ql) || w.pl.toLowerCase().includes(ql));
  const dot = [t.line, t.warn, t.ok];
  return (
    <Screen>
      <TextInput value={q} onChangeText={setQ} placeholder="Szukaj po angielsku lub po polsku" placeholderTextColor={t.mute} autoCapitalize="none" style={{ minHeight: 52, borderWidth: 2, borderColor: t.line, borderRadius: 14, paddingHorizontal: 16, fontSize: 17, color: t.ink, marginBottom: 12 }} />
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
      {ws.map(w => (
        <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.line }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: dot[level(S, w.id)] }} />
          {w.img ? <Picture img={w.img} size={28} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.ink, fontSize: 17, fontWeight: '700' }}>{w.en}</Text>
            <Text style={{ color: t.mute, fontSize: 15 }}>{w.pl}</Text>
          </View>
          <SpeakBtn text={w.en} small />
        </View>
      ))}
      {!ws.length ? <Text style={{ color: t.mute, marginTop: 10 }}>Nic nie znaleziono.</Text> : null}
    </Screen>
  );
}
