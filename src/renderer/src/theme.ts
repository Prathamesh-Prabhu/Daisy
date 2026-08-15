import { ThemeId } from '../../shared/types';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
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
  accent: string;
  accentHover: string;
  accentSoft: string;
  tertiary: string;
  tertiaryContainer: string;
  eventBg: string;
  taskBg: string;
  glassBlur?: string;
  ambientShadow: string;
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
  daisy: {
    id: 'daisy',
    name: 'Daisy',
    emoji: '🌼',
    description: 'Signature warm cream, golden yellow & sage green aesthetic',
    bg: '#FFF8EF',
    surface: '#FFF8EF',
    surfaceContainer: '#F6EDDA',
    surfaceContainerHigh: '#F0E7D5',
    surfaceContainerHighest: '#EAE2CF',
    surfaceContainerLowest: '#FFFFFF',
    border: '#EBE5D8',
    outlineVariant: '#D0C6AB',
    textPrimary: '#1F1B10',
    textSecondary: '#4D4632',
    textMuted: '#7F775F',
    primary: '#705D00',
    onPrimary: '#FFFFFF',
    primaryContainer: '#FFD600',
    onPrimaryContainer: '#705D00',
    accent: '#705D00',
    accentHover: '#544600',
    accentSoft: '#FFD60033',
    tertiary: '#00696F',
    tertiaryContainer: '#00F0FC',
    eventBg: '#F6EDDA',
    taskBg: '#FFFFFF',
    ambientShadow: '0 4px 20px rgba(0,0,0,0.08)',
    categoryColors: {
      Contest: '#705D00',
      Study: '#00696F',
      College: '#2563EB',
      Reminder: '#8B5CF6',
      Personal: '#7C3AED',
      Other: '#5F5E5E',
    },
  },
  light: {
    id: 'light',
    name: 'Clean Light',
    emoji: '☀️',
    description: 'Crisp whites and soft slate grays daylight UI',
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceContainer: '#F1F5F9',
    surfaceContainerHigh: '#E2E8F0',
    surfaceContainerHighest: '#CBD5E1',
    surfaceContainerLowest: '#FFFFFF',
    border: '#E2E8F0',
    outlineVariant: '#CBD5E1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    primary: '#2563EB',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DBEAFE',
    onPrimaryContainer: '#1E40AF',
    accent: '#2563EB',
    accentHover: '#1D4ED8',
    accentSoft: '#DBEAFE',
    tertiary: '#0D9488',
    tertiaryContainer: '#CCFBF1',
    eventBg: '#F1F5F9',
    taskBg: '#FFFFFF',
    ambientShadow: '0 4px 20px rgba(0,0,0,0.06)',
    categoryColors: {
      Contest: '#2563EB',
      Study: '#059669',
      College: '#7C3AED',
      Reminder: '#8B5CF6',
      Personal: '#EA580C',
      Other: '#64748B',
    },
  },
  dark: {
    id: 'dark',
    name: 'Deep Dark',
    emoji: '🌙',
    description: 'Comfortable charcoal & warm dark slate for night sessions',
    bg: '#121214',
    surface: '#18181B',
    surfaceContainer: '#222226',
    surfaceContainerHigh: '#27272A',
    surfaceContainerHighest: '#3F3F46',
    surfaceContainerLowest: '#09090B',
    border: '#27272A',
    outlineVariant: '#3F3F46',
    textPrimary: '#F4F4F5',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    primary: '#F59E0B',
    onPrimary: '#000000',
    primaryContainer: '#451A03',
    onPrimaryContainer: '#FDE68A',
    accent: '#F59E0B',
    accentHover: '#FBBF24',
    accentSoft: 'rgba(245, 158, 11, 0.15)',
    tertiary: '#14B8A6',
    tertiaryContainer: '#134E4A',
    eventBg: '#222226',
    taskBg: '#18181B',
    ambientShadow: '0 4px 24px rgba(0,0,0,0.3)',
    categoryColors: {
      Contest: '#F59E0B',
      Study: '#10B981',
      College: '#3B82F6',
      Reminder: '#A855F7',
      Personal: '#EC4899',
      Other: '#9CA3AF',
    },
  },
  glass: {
    id: 'glass',
    name: 'Professional Glass',
    emoji: '◼',
    description: 'Translucent dark glassmorphism with backdrop blur',
    bg: 'rgba(18, 18, 20, 0.85)',
    surface: 'rgba(30, 30, 35, 0.75)',
    surfaceContainer: 'rgba(45, 45, 52, 0.65)',
    surfaceContainerHigh: 'rgba(60, 60, 70, 0.75)',
    surfaceContainerHighest: 'rgba(80, 80, 95, 0.85)',
    surfaceContainerLowest: 'rgba(20, 20, 24, 0.85)',
    border: 'rgba(255, 255, 255, 0.12)',
    outlineVariant: 'rgba(255, 255, 255, 0.18)',
    textPrimary: '#FAFAFA',
    textSecondary: '#D4D4D8',
    textMuted: '#A1A1AA',
    primary: '#F59E0B',
    onPrimary: '#000000',
    primaryContainer: 'rgba(245, 158, 11, 0.25)',
    onPrimaryContainer: '#FEF3C7',
    accent: '#F59E0B',
    accentHover: '#FBBF24',
    accentSoft: 'rgba(245, 158, 11, 0.2)',
    tertiary: '#2DD4BF',
    tertiaryContainer: 'rgba(45, 212, 191, 0.2)',
    eventBg: 'rgba(45, 45, 52, 0.65)',
    taskBg: 'rgba(30, 30, 35, 0.75)',
    glassBlur: 'backdrop-blur-md',
    ambientShadow: '0 8px 32px rgba(0,0,0,0.25)',
    categoryColors: {
      Contest: '#F59E0B',
      Study: '#34D399',
      College: '#60A5FA',
      Reminder: '#C084FC',
      Personal: '#F472B6',
      Other: '#9CA3AF',
    },
  },
  focus: {
    id: 'focus',
    name: 'Focus Forest',
    emoji: '🌿',
    description: 'Calm deep forest green study & concentration atmosphere',
    bg: '#0F1715',
    surface: '#172421',
    surfaceContainer: '#1F2E2B',
    surfaceContainerHigh: '#283C38',
    surfaceContainerHighest: '#36524C',
    surfaceContainerLowest: '#0A110F',
    border: '#29403B',
    outlineVariant: '#3D5C55',
    textPrimary: '#E6F4F1',
    textSecondary: '#9BB8B1',
    textMuted: '#688A82',
    primary: '#10B981',
    onPrimary: '#000000',
    primaryContainer: '#064E3B',
    onPrimaryContainer: '#A7F3D0',
    accent: '#10B981',
    accentHover: '#34D399',
    accentSoft: '#064E3B',
    tertiary: '#38BDF8',
    tertiaryContainer: '#0C4A6E',
    eventBg: '#1F2E2B',
    taskBg: '#172421',
    ambientShadow: '0 4px 24px rgba(0,0,0,0.25)',
    categoryColors: {
      Contest: '#F59E0B',
      Study: '#10B981',
      College: '#3B82F6',
      Reminder: '#8B5CF6',
      Personal: '#EC4899',
      Other: '#6B7280',
    },
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Bloom',
    emoji: '🌌',
    description: 'Deep navy, indigo & soft lavender night palette',
    bg: '#0F172A',
    surface: '#1E293B',
    surfaceContainer: '#243248',
    surfaceContainerHigh: '#334155',
    surfaceContainerHighest: '#475569',
    surfaceContainerLowest: '#090D16',
    border: '#334155',
    outlineVariant: '#475569',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#64748B',
    primary: '#A855F7',
    onPrimary: '#000000',
    primaryContainer: '#3B0764',
    onPrimaryContainer: '#E9D5FF',
    accent: '#A855F7',
    accentHover: '#C084FC',
    accentSoft: '#3B0764',
    tertiary: '#38BDF8',
    tertiaryContainer: '#0C4A6E',
    eventBg: '#243248',
    taskBg: '#1E293B',
    ambientShadow: '0 4px 24px rgba(0,0,0,0.3)',
    categoryColors: {
      Contest: '#F59E0B',
      Study: '#10B981',
      College: '#38BDF8',
      Reminder: '#C084FC',
      Personal: '#F472B6',
      Other: '#94A3B8',
    },
  },
};

export function getTheme(themeId?: string): ThemeTokens {
  if (themeId && themeId in THEMES) {
    return THEMES[themeId as ThemeId];
  }
  return THEMES.daisy;
}
