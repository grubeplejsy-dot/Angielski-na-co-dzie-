import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catsFor, LEVELS } from '../data/words';
import { say, useSpeaking } from '../lib/speech';
import { useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const t = useTheme();
  const body = <View style={s.wrap}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

type BtnKind = 'main' | 'alt' | 'ok' | 'warn';
export function Btn({ title, onPress, kind = 'main', icon, disabled, style }: { title: string; onPress: () => void; kind?: BtnKind; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const bg = { main: t.red, alt: t.soft, ok: t.ok, warn: t.warn }[kind];
  const fg = kind === 'alt' ? t.ink : t.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1, borderColor: kind === 'alt' ? t.line : bg }, style]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export const Row = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.row, style]}>{children}</View>;

export function H({ children, size = 28, style }: { children: ReactNode; size?: number; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ color: t.ink, fontSize: size, fontWeight: '800', lineHeight: size * 1.12, marginBottom: 10 }, style]}>{children}</Text>;
}

export function P({ children, mute, style }: { children: ReactNode; mute?: boolean; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ color: mute ? t.mute : t.ink, fontSize: 16, lineHeight: 23 }, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, { backgroundColor: t.soft, borderColor: t.line }, style]}>{children}</View>;
}

export function Tag({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={[s.tag, { borderColor: t.line, backgroundColor: t.bg }]}>
      <Text style={{ color: t.mute, fontSize: 13 }}>{text}</Text>
    </View>
  );
}

export function SpeakBtn({ text, lang = 'en', small }: { text: string; lang?: 'en' | 'pl'; small?: boolean }) {
  const t = useTheme();
  const n = small ? 44 : 56;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={'Posłuchaj: ' + text} onPress={() => say(text, lang)} style={[s.round, { width: n, height: n, backgroundColor: small ? t.bg : t.blue }]} hitSlop={6}>
      <Ionicons name="volume-high" size={small ? 20 : 26} color={small ? t.ink : '#fff'} />
    </Pressable>
  );
}

/** Napisy: pokazuje to, co lektor właśnie mówi, z podświetleniem bieżącego słowa. */
export function Subtitles({ match }: { match?: string }) {
  const t = useTheme();
  const now = useSpeaking();
  if (!now || (match && now.text !== match)) return null;
  const before = now.text.slice(0, now.at);
  const rest = now.text.slice(now.at);
  const m = rest.match(/^\S*/);
  const cur = m ? m[0] : '';
  return (
    <View style={[s.sub, { backgroundColor: t.ink }]} accessibilityLiveRegion="polite">
      <Text style={{ color: t.bg, fontSize: 18, lineHeight: 26, textAlign: 'center' }}>
        {before}
        <Text style={{ color: t.red, fontWeight: '800' }}>{cur}</Text>
        {rest.slice(cur.length)}
      </Text>
    </View>
  );
}

export function Bar({ value }: { value: number }) {
  const t = useTheme();
  return (
    <View style={[s.bar, { backgroundColor: t.soft }]}>
      <View style={{ width: `${Math.round(Math.min(1, value) * 100)}%`, height: '100%', backgroundColor: t.red, borderRadius: 9 }} />
    </View>
  );
}

export function Feedback({ kind, children }: { kind: 'good' | 'mid' | 'bad'; children: ReactNode }) {
  const t = useTheme();
  const c = { good: t.ok, mid: t.warn, bad: t.red }[kind];
  return (
    <View style={[s.fb, { borderColor: c, backgroundColor: t.soft }]}>
      <Text style={{ color: t.ink, fontSize: 17, lineHeight: 24 }}>{children}</Text>
    </View>
  );
}

export function Chips<T extends string>({ items, value, onChange }: { items: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }} style={{ marginBottom: 12, flexGrow: 0 }}>
      {items.map(i => {
        const on = i.id === value;
        return (
          <Pressable key={i.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(i.id)} style={[s.chip, { borderColor: on ? t.ink : t.line, backgroundColor: on ? t.ink : t.bg }]}>
            <Text style={{ color: on ? t.bg : t.ink, fontSize: 15 }}>{i.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function LevelChips() {
  const { S, update } = useProgress();
  return <Chips items={LEVELS.map(l => ({ id: l.id, name: l.name }))} value={S.lvl} onChange={lvl => update({ lvl, cat: 'all' })} />;
}

export function CatChips() {
  const { S, update } = useProgress();
  const items = [{ id: 'all', name: 'Wszystkie' }, ...catsFor(S.lvl).map(c => ({ id: c, name: c }))];
  return <Chips items={items} value={S.cat} onChange={cat => update({ cat })} />;
}

export function Picture({ img, size = 72 }: { img?: string; size?: number }) {
  if (!img) return null;
  return (
    <Text style={{ fontSize: size, lineHeight: size * 1.2, textAlign: 'center' }} accessibilityElementsHidden importantForAccessibility="no">
      {img}
    </Text>
  );
}

export const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 16 },
  btn: { minHeight: 52, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, flexGrow: 1, flexBasis: 0 },
  btnText: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  card: { borderWidth: 1, borderRadius: 22, padding: 22, alignItems: 'center', gap: 10, marginBottom: 16 },
  tag: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  round: { borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  sub: { borderRadius: 14, padding: 12, marginBottom: 12 },
  bar: { height: 8, borderRadius: 9, overflow: 'hidden', marginBottom: 14 },
  fb: { borderLeftWidth: 5, borderRadius: 12, padding: 14, marginBottom: 12 },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
});
