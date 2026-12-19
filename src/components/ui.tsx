import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catsFor, LEVELS } from '../data/words';
import { say, useSpeaking } from '../lib/speech';
import { useProgress } from '../lib/store';
import { shadow, useTheme } from '../lib/theme';
import { Text } from './Text';
import { LessonBar } from './LessonBar';
import type { StepKey } from '../lib/lesson';

export { Text };
export type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children, scroll = true, lesson }: { children: ReactNode; scroll?: boolean; lesson?: StepKey }) {
  const t = useTheme();
  const body = (
    <View style={s.wrap}>
      {lesson ? <LessonBar here={lesson} /> : null}
      {children}
    </View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={['left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

type BtnKind = 'main' | 'alt' | 'ok' | 'warn' | 'blue';
export function Btn({ title, onPress, kind = 'main', icon, disabled, style }: { title: string; onPress: () => void; kind?: BtnKind; icon?: IconName; disabled?: boolean; style?: ViewStyle }) {
  const t = useTheme();
  const bg = { main: t.red, alt: t.card, ok: t.ok, warn: t.warn, blue: t.blue }[kind];
  const fg = kind === 'alt' ? t.ink : t.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        kind === 'alt' ? { borderWidth: 1.5, borderColor: t.line } : shadow(1),
        { backgroundColor: bg, opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={fg} /> : null}
      <Text style={[s.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export const Row = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => <View style={[s.row, style]}>{children}</View>;

export function H({ children, size = 28, style }: { children: ReactNode; size?: number; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ color: t.ink, fontSize: size, fontWeight: '900', lineHeight: size * 1.15, marginBottom: 10 }, style]}>{children}</Text>;
}

export function P({ children, mute, style }: { children: ReactNode; mute?: boolean; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[{ color: mute ? t.mute : t.ink, fontSize: 16, lineHeight: 23 }, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[s.card, shadow(1), { backgroundColor: t.card }, style]}>{children}</View>;
}

export function Tag({ text, color }: { text: string; color?: string }) {
  const t = useTheme();
  return (
    <View style={[s.tag, { backgroundColor: color ?? t.sky }]}>
      <Text style={{ color: t.ink, fontSize: 13, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

export function SpeakBtn({ text, lang = 'en', small }: { text: string; lang?: 'en' | 'pl'; small?: boolean }) {
  const t = useTheme();
  const n = small ? 44 : 60;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Posłuchaj: ' + text}
      onPress={() => say(text, lang)}
      style={({ pressed }) => [s.round, small ? { backgroundColor: t.soft } : shadow(1), { width: n, height: n, backgroundColor: small ? t.soft : t.blue, transform: [{ scale: pressed ? 0.94 : 1 }] }]}
      hitSlop={6}
    >
      <Ionicons name="volume-high" size={small ? 20 : 28} color={small ? t.blue : '#fff'} />
    </Pressable>
  );
}

/** Napisy: to, co lektor właśnie mówi, z podświetleniem bieżącego słowa. */
export function Subtitles({ match }: { match?: string }) {
  const t = useTheme();
  const now = useSpeaking();
  if (!now || (match && now.text !== match)) return null;
  const before = now.text.slice(0, now.at);
  const rest = now.text.slice(now.at);
  const m = rest.match(/^\S*/);
  const cur = m ? m[0] : '';
  return (
    <View style={[s.sub, { backgroundColor: t.blueDeep }]} accessibilityLiveRegion="polite">
      <Ionicons name={now.lang === 'en' ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline'} size={18} color="#ffffffaa" />
      <Text style={{ color: '#fff', fontSize: 18, lineHeight: 26, flexShrink: 1, fontWeight: '600' }}>
        {before}
        <Text style={{ color: t.sun, fontWeight: '900' }}>{cur}</Text>
        {rest.slice(cur.length)}
      </Text>
    </View>
  );
}

export function Bar({ value, label }: { value: number; label?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
      <View style={[s.bar, { backgroundColor: t.line }]}>
        <View style={{ width: `${Math.round(Math.min(1, value) * 100)}%`, height: '100%', backgroundColor: t.ok, borderRadius: 9 }} />
      </View>
      {label ? <Text style={{ color: t.mute, fontSize: 14, fontWeight: '700' }}>{label}</Text> : null}
    </View>
  );
}

export function Feedback({ kind, children }: { kind: 'good' | 'mid' | 'bad'; children: ReactNode }) {
  const t = useTheme();
  const c = { good: t.ok, mid: t.warn, bad: t.red }[kind];
  const bg = { good: t.mint, mid: t.sand, bad: t.rose }[kind];
  const icon: IconName = { good: 'checkmark-circle', mid: 'alert-circle', bad: 'close-circle' }[kind] as IconName;
  return (
    <View style={[s.fb, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={24} color={c} />
      <Text style={{ color: t.ink, fontSize: 17, lineHeight: 24, flexShrink: 1 }}>{children}</Text>
    </View>
  );
}

export function Chips<T extends string>({ items, value, onChange }: { items: { id: T; name: string }[]; value: T; onChange: (v: T) => void }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4, paddingRight: 8 }} style={{ marginBottom: 12, flexGrow: 0 }}>
      {items.map(i => {
        const on = i.id === value;
        return (
          <Pressable key={i.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(i.id)} style={[s.chip, { borderColor: on ? t.blue : t.line, backgroundColor: on ? t.blue : t.card }]}>
            <Text style={{ color: on ? '#fff' : t.ink, fontSize: 15, fontWeight: '700' }}>{i.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function LevelChips() {
  const { S, update } = useProgress();
  return <Chips items={LEVELS.map(l => ({ id: l.id, name: l.short }))} value={S.lvl} onChange={lvl => update({ lvl, cat: 'all' })} />;
}

export function CatChips() {
  const { S, update } = useProgress();
  const items = [{ id: 'all', name: 'Wszystkie' }, ...catsFor(S.lvl).map(c => ({ id: c, name: c }))];
  return <Chips items={items} value={S.cat} onChange={cat => update({ cat })} />;
}

export function Picture({ img, size = 72 }: { img?: string; size?: number }) {
  if (!img) return null;
  return (
    <Text style={{ fontSize: size, lineHeight: size * 1.25, textAlign: 'center' }} accessibilityElementsHidden importantForAccessibility="no">
      {img}
    </Text>
  );
}

/** Ekran zakończenia rundy. */
export function Done({ title, good, total, note, onAgain }: { title: string; good: number; total: number; note: string; onAgain: () => void }) {
  const t = useTheme();
  const pct = total ? good / total : 0;
  return (
    <Card style={{ paddingVertical: 34, marginTop: 10 }}>
      <View style={[s.round, { width: 84, height: 84, backgroundColor: pct >= 0.7 ? t.mint : t.sand }]}>
        <Ionicons name={pct >= 0.7 ? 'trophy' : 'ribbon'} size={44} color={pct >= 0.7 ? t.ok : t.warn} />
      </View>
      <H style={{ marginTop: 8, marginBottom: 0 }}>{title}</H>
      <Text style={{ color: t.red, fontSize: 52, fontWeight: '900' }}>
        {good}/{total}
      </Text>
      <P mute style={{ marginBottom: 12 }}>{note}</P>
      <Btn icon="refresh" title="Jeszcze raz" onPress={onAgain} style={{ alignSelf: 'stretch', flexGrow: 0 }} />
    </Card>
  );
}

export const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 16 },
  btn: { minHeight: 54, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, flexGrow: 1, flexBasis: 0 },
  btnText: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  card: { borderRadius: 26, padding: 22, alignItems: 'center', gap: 10, marginBottom: 16 },
  tag: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4 },
  round: { borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  sub: { borderRadius: 16, padding: 12, marginBottom: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bar: { flex: 1, height: 10, borderRadius: 9, overflow: 'hidden' },
  fb: { borderRadius: 16, padding: 14, marginBottom: 12, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  chip: { borderWidth: 1.5, borderRadius: 99, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
});
