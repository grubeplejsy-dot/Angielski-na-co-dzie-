import { Platform, useColorScheme, ViewStyle } from 'react-native';

const light = {
  bg: '#f4f6fb', card: '#ffffff', ink: '#0f1b33', mute: '#5d6a80', soft: '#eef1f7', line: '#e1e6ef',
  blue: '#1c3f94', blueDeep: '#12296a', red: '#ef3e4a', ok: '#14a463', warn: '#e08a00', sun: '#ffc23d',
  mint: '#d9f5e8', sky: '#dfe9ff', rose: '#ffe1e3', sand: '#fff1cf', onAccent: '#ffffff',
};
const dark: typeof light = {
  bg: '#0c1220', card: '#161f33', ink: '#eef2fa', mute: '#9ba8bf', soft: '#1d2840', line: '#2a3652',
  blue: '#2a56c4', blueDeep: '#182f6e', red: '#ff5a64', ok: '#38d18a', warn: '#ffb03a', sun: '#ffcf5c',
  mint: '#123628', sky: '#182b55', rose: '#3d1b22', sand: '#3a2f12', onAccent: '#ffffff',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);

/** Delikatny cień pod kartami. */
export const shadow = (level = 1): ViewStyle =>
  Platform.select({
    android: { elevation: 2 * level },
    default: { shadowColor: '#0f1b33', shadowOpacity: 0.08 * level, shadowRadius: 10 * level, shadowOffset: { width: 0, height: 3 * level } },
  }) as ViewStyle;
