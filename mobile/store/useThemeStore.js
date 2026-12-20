import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export const useThemeStore = create((set) => ({
  mode: 'dark', // default theme
  toggleTheme: () =>
    set((state) => {
      const next = state.mode === 'dark' ? 'light' : 'dark';
      // Persist so the choice survives app restarts (it used to reset to dark).
      SecureStore.setItemAsync('themeMode', next).catch(() => {});
      return { mode: next };
    }),
  hydrateTheme: async () => {
    try {
      const saved = await SecureStore.getItemAsync('themeMode');
      if (saved === 'light' || saved === 'dark') set({ mode: saved });
    } catch {
      // Keep default dark.
    }
  },
}));
