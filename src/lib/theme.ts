import { useColorScheme } from 'react-native';

const light = {
  bg: '#ffffff', ink: '#111827', mute: '#5b6676', soft: '#f1f4f9', line: '#dfe5ee',
  blue: '#0b3a75', red: '#d3132f', ok: '#0f8a4a', warn: '#b25e00', onAccent: '#ffffff',
};
const dark: typeof light = {
  bg: '#0f141c', ink: '#eef2f7', mute: '#9aa7b8', soft: '#182231', line: '#2a3646',
  blue: '#1b4a8a', red: '#ff5466', ok: '#3ad07e', warn: '#ffb347', onAccent: '#ffffff',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
