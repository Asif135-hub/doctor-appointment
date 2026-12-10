import { useColorScheme } from 'react-native';

export type ThemeColors = {
  ink: string;
  muted: string;
  teal: string;
  pale: string;
  heroBg: string;
  heroArtBg: string;
  line: string;
  surface: string;
  bg: string;
  danger: string;
  buttonText: string;
};

export const lightColors: ThemeColors = {
  ink: '#152d2b',
  muted: '#586b68',
  teal: '#0b766e',
  pale: '#e3f3ef',
  heroBg: '#e9f4f0',
  heroArtBg: '#cce9df',
  line: '#dce6e2',
  surface: '#ffffff',
  bg: '#f6f8f7',
  danger: '#a33b3b',
  buttonText: '#ffffff',
};

export const darkColors: ThemeColors = {
  ink: '#e7f2ef',
  muted: '#9db4b0',
  teal: '#34b5a7',
  pale: '#153a36',
  heroBg: '#122927',
  heroArtBg: '#193d39',
  line: '#24403d',
  surface: '#112120',
  bg: '#0a1413',
  danger: '#f08a8a',
  buttonText: '#071716',
};

export function useThemeColors(): ThemeColors {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkColors : lightColors;
}
