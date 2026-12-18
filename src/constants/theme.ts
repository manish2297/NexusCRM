/**
 * Premium design system colors and layout constants for the CRM app.
 */

// @ts-ignore
import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F172A',
    background: '#F8FAFC',
    backgroundElement: 'rgba(255, 255, 255, 0.75)',
    backgroundSelected: '#E2E8F0',
    textSecondary: '#64748B',
    border: 'rgba(15, 23, 42, 0.08)',
    primary: '#4FACFE',
    secondary: '#8B5CF6',
    accent: '#00F2FE',
    cardBg: 'rgba(255, 255, 255, 0.7)',
    
    // Status colors
    statusNew: '#3B82F6',       // Blue
    statusContacted: '#F59E0B', // Amber
    statusProposal: '#8B5CF6',  // Violet
    statusWon: '#10B981',       // Emerald
    statusLost: '#EF4444',      // Red
  },
  dark: {
    text: '#F8FAFC',
    background: '#0B0D10', // Deep Matte Obsidian
    backgroundElement: '#14181F', // Warm Charcoal Card
    backgroundSelected: '#1E242E',
    textSecondary: '#9CA3AF', // Warm Slate Gray
    border: '#232934', // Crisp Matte Border
    primary: '#F59E0B', // Brushed Gold
    secondary: '#D97706', // Deep Amber Gold
    accent: '#FBBF24', // Bright Gold Highlight
    cardBg: '#14181F',
    
    // Status colors
    statusNew: '#38BDF8',
    statusContacted: '#F59E0B',
    statusProposal: '#A78BFA',
    statusWon: '#10B981',
    statusLost: '#EF4444',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 32,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
