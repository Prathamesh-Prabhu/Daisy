import { ThemeId } from '../../shared/types';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
  isDark: boolean;
  isGlass: boolean;
  bg: string;
  surface: string;
  surfaceGlass: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceContainerLowest: string;
  border: string;
  borderHighlight: string;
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
    name: 'Dark',
    emoji: '🌙',
    description: 'Deep Obsidian & Electric Purple Neo-Brutalist theme',
    isDark: true,
    isGlass: false,
    bg: '#131313',
    surface: '#131313',
    surfaceGlass: 'rgba(19, 19, 19, 0.95)',
    surfaceContainer: '#201f1f',
    surfaceContainerHigh: '#2a2a2a',
    surfaceContainerHighest: '#353534',
    surfaceContainerLowest: '#0e0e0e',
    border: '#ffffff',
    borderHighlight: '#ffffff',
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
    name: 'Light',
    emoji: '☀️',
    description: 'Crisp Off-White & Daisy Yellow Neo-Brutalist theme',
    isDark: false,
    isGlass: false,
    bg: '#f5f5f5',
    surface: '#ffffff',
    surfaceGlass: 'rgba(255, 255, 255, 0.95)',
    surfaceContainer: '#f0ede6',
    surfaceContainerHigh: '#e8e4db',
    surfaceContainerHighest: '#dfdad0',
    surfaceContainerLowest: '#ffffff',
    border: '#000000',
    borderHighlight: '#000000',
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
  metallic: {
    id: 'metallic',
    name: 'Metallic Glass',
    emoji: '◈',
    description: 'Smoked Titanium & Frosted Glass professional desktop theme',
    isDark: true,
    isGlass: true,
    bg: '#0f141c',
    surface: '#161d2b',
    surfaceGlass: 'rgba(22, 29, 43, 0.75)',
    surfaceContainer: '#1c2436',
    surfaceContainerHigh: '#242f45',
    surfaceContainerHighest: '#2e3b56',
    surfaceContainerLowest: '#0a0e14',
    border: '#475569',
    borderHighlight: 'rgba(180, 205, 237, 0.35)',
    outlineVariant: '#334155',
    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    primary: '#f59e0b',
    onPrimary: '#0f172a',
    primaryContainer: '#452a05',
    onPrimaryContainer: '#fde68a',
    secondary: '#38bdf8',
    onSecondary: '#0f172a',
    secondaryContainer: '#0c384e',
    onSecondaryContainer: '#bae6fd',
    tertiary: '#818cf8',
    onTertiary: '#0f172a',
    tertiaryContainer: '#1e244d',
    onTertiaryContainer: '#e0e7ff',
    error: '#f87171',
    onError: '#450a0a',
    errorContainer: '#4c1d1d',
    onErrorContainer: '#fecaca',
    accent: '#f59e0b',
    accentHover: '#fbbf24',
    accentSoft: 'rgba(245, 158, 11, 0.15)',
    neoBorder: '2px solid #475569',
    neoShadow: '4px 4px 0px 0px rgba(100, 116, 139, 0.45)',
    categoryColors: {
      Contest: '#f59e0b',
      Study: '#38bdf8',
      College: '#818cf8',
      Reminder: '#f87171',
      Personal: '#c084fc',
      Other: '#94a3b8',
    },
  },
};

export function getTheme(themeId?: string): ThemeTokens {
  if (themeId === 'light' || themeId === 'dark' || themeId === 'metallic') {
    return THEMES[themeId];
  }
  return THEMES.dark;
}
