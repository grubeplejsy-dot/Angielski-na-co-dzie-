import { Text as RNText, StyleSheet, TextProps } from 'react-native';

/** Text z czcionką Nunito: grubość z fontWeight zamienia na właściwy krój (Android nie robi tego sam). */
const FAM: Record<string, string> = {
  '400': 'Nunito_400Regular', normal: 'Nunito_400Regular', '500': 'Nunito_600SemiBold', '600': 'Nunito_600SemiBold',
  '700': 'Nunito_700Bold', bold: 'Nunito_700Bold', '800': 'Nunito_800ExtraBold', '900': 'Nunito_900Black',
};

export function Text({ style, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style) || {};
  const { fontWeight, ...other } = flat;
  return <RNText {...rest} style={[{ fontFamily: FAM[String(fontWeight ?? '400')] ?? FAM['400'] }, other]} />;
}
