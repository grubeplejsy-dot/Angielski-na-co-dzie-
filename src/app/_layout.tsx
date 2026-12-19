import Ionicons from '@expo/vector-icons/Ionicons';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from '../components/Text';
import { loadVoices, setVoices } from '../lib/speech';
import { streak } from '../lib/srs';
import { ProgressProvider, useProgress } from '../lib/store';
import { useTheme } from '../lib/theme';

type Icon = keyof typeof Ionicons.glyphMap;
const TABS: { name: string; title: string; icon: Icon }[] = [
  { name: 'index', title: 'Start', icon: 'home' },
  { name: 'talk', title: 'Rozmowa', icon: 'chatbubbles' },
  { name: 'translate', title: 'Tłumacz', icon: 'language' },
  { name: 'cards', title: 'Fiszki', icon: 'albums' },
  { name: 'quiz', title: 'Quiz', icon: 'help-circle' },
];

function Badges() {
  const { S } = useProgress();
  const pill = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4, backgroundColor: 'rgba(255,255,255,.16)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 };
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginRight: 14 }}>
      <View style={pill}>
        <Ionicons name="flame" size={16} color="#ffc23d" />
        <Text style={{ color: '#fff', fontWeight: '800' }}>{streak(S)}</Text>
      </View>
      <View style={pill}>
        <Ionicons name="star" size={14} color="#ffc23d" />
        <Text style={{ color: '#fff', fontWeight: '800' }}>{S.xp}</Text>
      </View>
    </View>
  );
}

/** Wczytuje głosy telefonu i ustawia ten, który wybrał użytkownik. */
function VoiceSetup() {
  const { S, loaded } = useProgress();
  useEffect(() => {
    loadVoices().catch(() => {});
  }, []);
  useEffect(() => {
    if (loaded) setVoices({ en: S.voice });
  }, [S.voice, loaded]);
  return null;
}

function AppTabs() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.blue },
        headerShadowVisible: false,
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: 'Nunito_900Black', fontSize: 20 },
        headerRight: () => <Badges />,
        tabBarActiveTintColor: t.red,
        tabBarInactiveTintColor: t.mute,
        tabBarLabelStyle: { fontFamily: 'Nunito_700Bold', fontSize: 12 },
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 64, paddingTop: 6 },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {TABS.map(x => (
        <Tabs.Screen
          key={x.name}
          name={x.name}
          options={{
            title: x.title,
            headerShown: x.name !== 'index',
            tabBarIcon: ({ color, size, focused }) => <Ionicons name={(focused ? x.icon : x.icon + '-outline') as Icon} color={String(color)} size={size} />,
          }}
        />
      ))}
      <Tabs.Screen name="spell" options={{ href: null, title: 'Pisownia' }} />
      <Tabs.Screen name="words" options={{ href: null, title: 'Słownik' }} />
    </Tabs>
  );
}

export default function Layout() {
  const [fonts] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  if (!fonts) return <View style={{ flex: 1, backgroundColor: '#1c3f94' }} />;
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <StatusBar style="light" />
        <VoiceSetup />
        <AppTabs />
      </ProgressProvider>
    </SafeAreaProvider>
  );
}
