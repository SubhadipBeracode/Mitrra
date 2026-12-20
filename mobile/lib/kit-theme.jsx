import { KitProvider } from './kit';
import { useThemeStore } from '../store/useThemeStore';
import { darkColors, lightColors } from '../theme/colors';

// ExpoKit theme synced with Mitrra's own light/dark toggle + palette,
// so kit components always match the rest of the app.
function toKitColors(c) {
  return {
    background: c.background,
    foreground: c.text,
    card: c.surface,
    cardForeground: c.text,
    popover: c.surfaceElevated,
    muted: c.surfaceElevated,
    mutedForeground: c.textMuted,
    border: c.border,
    input: c.border,
    primary: c.primary,
    primaryForeground: c.onPrimary,
    secondary: c.secondary,
    secondaryForeground: c.onSecondary,
    accent: c.primary,
    accentForeground: c.onPrimary,
    success: c.success,
    warning: c.warning,
    danger: c.danger,
    dangerForeground: c.onDanger,
    ring: c.primary,
    overlay: 'rgba(0,0,0,0.5)'
  };
}

export function AppTheme({ children }) {
  const mode = useThemeStore((s) => s.mode);
  return (
    <KitProvider
      scheme={mode}
      accent="#4da9db"
      radius={16}
      colors={{
        light: toKitColors(lightColors),
        dark: toKitColors(darkColors)
      }}
    >
      {children}
    </KitProvider>);

}
