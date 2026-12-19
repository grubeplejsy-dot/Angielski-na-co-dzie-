import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { streak } from '../lib/srs';
import { ProgressProvider, useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Icon = keyof typeof Ionicons.glyphMap;
const TABS: { name: string; title: string; icon: Icon }[] = [
  { name: 'index', title: 'Start', icon: 'home' },
  { name: 'talk', title: 'Rozmowa', icon: 'chatbubbles' },
  { name: 'cards', title: 'Fiszki', icon: 'albums' },
  { name: 'quiz', title: 'Quiz', icon: 'help-circle' },
  { name: 'spell', title: 'Pisownia', icon: 'create' },
];

function Badges() {
  const { S } = useProgress();
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginRight: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,.16)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
        <Ionicons name="flame" size={16} color="#fff" />
        <Text style={{ color: '#fff', fontWeight: '700' }}>{streak(S)}</Text>
      </View>
      <View style={{ backgroundColor: 'rgba(255,255,255,.16)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>{S.xp} pkt</Text>
      </View>
    </View>
  );
}

function AppTabs() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.blue },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '800' },
        headerRight: () => <Badges />,
        tabBarActiveTintColor: t.red,
        tabBarInactiveTintColor: t.mute,
        tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.line },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {TABS.map(x => (
        <Tabs.Screen
          key={x.name}
          name={x.name}
          options={{ title: x.title, headerTitle: x.name === 'index' ? 'Angielski na co dzień' : x.title, tabBarIcon: ({ color, size }) => <Ionicons name={x.icon} color={String(color)} size={size} /> }}
        />
      ))}
      <Tabs.Screen name="words" options={{ href: null, title: 'Słówka' }} />
    </Tabs>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <StatusBar style="light" />
        <AppTabs />
      </ProgressProvider>
    </SafeAreaProvider>
  );
}
