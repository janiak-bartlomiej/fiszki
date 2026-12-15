import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import type { Settings, ThemeMode } from '../types';

const KEY = 'settings';

export const DEFAULT_SETTINGS: Settings = { theme: 'system', reminderEnabled: false, reminderTime: '18:00' };

export async function loadSettings(): Promise<Settings> {
  const { value } = await Preferences.get({ key: KEY });
  if (!value) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(value) };
  } catch {
    return DEFAULT_SETTINGS; // uszkodzony zapis nie może zablokować startu
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await Preferences.set({ key: KEY, value: JSON.stringify(settings) });
}

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
let currentTheme: ThemeMode = 'system';

/** Włącza lub wyłącza ciemną paletę Ionica (klasa na elemencie <html>). */
export function applyTheme(theme: ThemeMode): void {
  currentTheme = theme;
  const dark = theme === 'dark' || (theme === 'system' && systemDark.matches);
  document.documentElement.classList.toggle('ion-palette-dark', dark);
  // Ikony paska statusu muszą być widoczne także wtedy, gdy motyw aplikacji różni się od systemowego.
  if (Capacitor.isNativePlatform())
    void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}

// W trybie „jak w systemie” reagujemy na zmianę motywu w trakcie działania.
systemDark.addEventListener('change', () => applyTheme(currentTheme));
