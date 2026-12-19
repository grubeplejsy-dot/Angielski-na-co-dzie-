import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useSpeaking } from '../lib/speech';
import { Subtitles } from './ui';

/** Lektor: przyjazny skalar. Gdy mówi, kołysze się i otwiera pyszczek. */
const BODY = 'M14 50 C 22 30, 46 22, 66 38 L 86 26 C 82 40, 82 60, 86 74 L 66 62 C 46 78, 22 70, 14 50 Z';

export function Skalar({ size = 40, live = true, bg }: { size?: number; live?: boolean; bg?: string }) {
  const speaking = !!useSpeaking() && live;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!speaking) {
      bob.stopAnimation();
      Animated.timing(bob, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 450, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: -1, duration: 450, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [speaking, bob]);

  const translateY = bob.interpolate({ inputRange: [-1, 1], outputRange: [-size * 0.05, size * 0.05] });
  const rotate = bob.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] });

  return (
    <Animated.View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg ?? '#bfe6ff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: [{ translateY }, { rotate }] }}>
      <Svg width={size * 0.94} height={size * 0.94} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="sk-body" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ffe28a" />
            <Stop offset="1" stopColor="#ffb340" />
          </LinearGradient>
          <ClipPath id="sk-clip">
            <Path d={BODY} />
          </ClipPath>
        </Defs>
        {/* płetwy: grzbietowa i odbytowa, długie jak u skalara */}
        <Path d="M34 36 C 34 18, 46 4, 58 4 C 54 14, 54 26, 58 36 Z" fill="#ff9b2f" />
        <Path d="M34 64 C 34 82, 46 96, 58 96 C 54 86, 54 74, 58 64 Z" fill="#ff9b2f" />
        <Path d="M36 64 C 30 78, 30 88, 26 96" stroke="#ff9b2f" strokeWidth={3} strokeLinecap="round" fill="none" />
        <Path d={BODY} fill="url(#sk-body)" />
        {/* paski */}
        <G clipPath="url(#sk-clip)">
          <Rect x="38" y="0" width="7" height="100" fill="#1c3f94" opacity={0.85} />
          <Rect x="56" y="0" width="6" height="100" fill="#1c3f94" opacity={0.85} />
          <Rect x="74" y="0" width="5" height="100" fill="#1c3f94" opacity={0.85} />
        </G>
        {/* płetwa piersiowa */}
        <Path d="M46 54 C 52 52, 56 56, 54 62 C 50 60, 47 58, 46 54 Z" fill="#ff8a1f" opacity={0.9} />
        {/* oko */}
        <Circle cx="27" cy="45" r="8" fill="#fff" />
        <Circle cx="25.5" cy="45.5" r="4.6" fill="#132a63" />
        <Circle cx="24" cy="43.5" r="1.6" fill="#fff" />
        {/* policzek */}
        <Ellipse cx="30" cy="57" rx="4" ry="2.4" fill="#ff7a7a" opacity={0.55} />
        {/* pyszczek */}
        {speaking ? <Ellipse cx="17.5" cy="54" rx="3.2" ry="3.6" fill="#7a1f2b" /> : <Path d="M14 52 Q 18 57, 23 54" stroke="#7a1f2b" strokeWidth={2.4} strokeLinecap="round" fill="none" />}
      </Svg>
    </Animated.View>
  );
}

/** Napisy z mówiącym skalarem obok; nic, gdy lektor milczy. */
export function TutorSubtitles() {
  const now = useSpeaking();
  if (!now) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ marginBottom: 12 }}>
        <Skalar size={54} />
      </View>
      <View style={{ flex: 1 }}>
        <Subtitles />
      </View>
    </View>
  );
}
