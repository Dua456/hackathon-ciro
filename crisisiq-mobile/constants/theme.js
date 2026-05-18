// CrisisIQ Emergency Operations Command Mobile Theme
import { MD3DarkTheme } from 'react-native-paper';

export const COLORS = {
  background: "#0a0a0a",
  surface: "#121212",
  card: "#1a1a1a",
  border: "#262626",
  text: "#ffffff",
  textMuted: "#8e8e93",
  
  critical: "#ff3333", // Pulsing Alarm red
  high: "#ff8800",     // Warnings orange
  medium: "#ffcc00",   // Notification amber
  low: "#00cc44",      // Normal safety green
  resolved: "#00cc44", 
  
  primary: "#ff3333",
  accent: "#ff8800",
  normal: "#00cc44"
};

export const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: COLORS.primary,
    accent: COLORS.accent,
    background: COLORS.background,
    surface: COLORS.surface,
    error: COLORS.critical,
    text: COLORS.text
  }
};
