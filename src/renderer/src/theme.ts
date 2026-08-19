import { ThemeId } from '../../shared/types';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceContainerLowest: string;
  border: string;
  outlineVariant: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  neoBorder: string;
  neoShadow: string;
  categoryColors: {
    Contest: string;
    Study: string;
    College: string;
    Reminder: string;
    Personal: string;
    Other: string;
  };
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  dark: {
    id: 'dark',
    name: 'Daisy Dark',
    emoji: '🌙',
    description: 'Deep Obsidian & Electric Purple Neo-Brutalist theme',
    isDark: true,
    bg: '#131313',
    surface: '#131313',
    surfaceContainer: '#201f1f',
    surfaceContainerHigh: '#2a2a2a',
    surfaceContainerHighest: '#353534',
    surfaceContainerLowest: '#0e0e0e',
    border: '#ffffff',
    outlineVariant: '#484555',
    textPrimary: '#e5e2e1',
    textSecondary: '#c9c4d8',
    textMuted: '#928ea1',
    primary: '#c9bfff',
    onPrimary: '#2e009c',
    primaryContainer: '#917eff',
    onPrimaryContainer: '#28008a',
    secondary: '#fff9ef',
    onSecondary: '#3a3000',
    secondaryContainer: '#ffdb3c',
    onSecondaryContainer: '#725f00',
    tertiary: '#00dce7',
    onTertiary: '#00373a',
    tertiaryContainer: '#00a0a9',
    onTertiaryContainer: '#002f32',
    error: '#ffb4ab',
    onError: '#690005',
    errorContainer: '#93000a',
    onErrorContainer: '#ffdad6',
    accent: '#c9bfff',
    accentHover: '#917eff',
    accentSoft: 'rgba(201, 191, 255, 0.15)',
    neoBorder: '2px solid #ffffff',
    neoShadow: '4px 4px 0px 0px rgba(255, 255, 255, 1)',
    categoryColors: {
      Contest: '#ffdb3c',
      Study: '#00dce7',
      College: '#917eff',
      Reminder: '#ffb4ab',
      Personal: '#c9bfff',
      Other: '#928ea1',
    },
  },
  light: {
    id: 'light',
    name: 'Daisy Light',
    emoji: '☀️',
    description: 'Crisp Off-White & Daisy Yellow Neo-Brutalist theme',
    isDark: false,
    bg: '#f5f5f5',
    surface: '#ffffff',
    surfaceContainer: '#f0ede6',
    surfaceContainerHigh: '#e8e4db',
    surfaceContainerHighest: '#dfdad0',
    surfaceContainerLowest: '#ffffff',
    border: '#000000',
    outlineVariant: '#b8b2a5',
    textPrimary: '#131313',
    textSecondary: '#484555',
    textMuted: '#716e7d',
    primary: '#6b4fe8',
    onPrimary: '#ffffff',
    primaryContainer: '#e5deff',
    onPrimaryContainer: '#28008a',
    secondary: '#3a3000',
    onSecondary: '#ffffff',
    secondaryContainer: '#ffd600',
    onSecondaryContainer: '#725f00',
    tertiary: '#00838f',
    onTertiary: '#ffffff',
    tertiaryContainer: '#e0f7fa',
    onTertiaryContainer: '#00373a',
    error: '#ba1a1a',
    onError: '#ffffff',
    errorContainer: '#ffdad6',
    onErrorContainer: '#410002',
    accent: '#6b4fe8',
    accentHover: '#5438d1',
    accentSoft: 'rgba(107, 79, 232, 0.12)',
    neoBorder: '2px solid #000000',
    neoShadow: '4px 4px 0px 0px rgba(0, 0, 0, 1)',
    categoryColors: {
      Contest: '#e6a800',
      Study: '#00838f',
      College: '#6b4fe8',
      Reminder: '#ba1a1a',
      Personal: '#8e24aa',
      Other: '#716e7d',
    },
  },
};

export function getTheme(themeId?: string): ThemeTokens {
  if (themeId === 'light' || themeId === 'dark') {
    return THEMES[themeId];
  }
  return THEMES.dark;
}
