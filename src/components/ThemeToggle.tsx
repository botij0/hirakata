import { useState, useSyncExternalStore } from 'react';
import { Icon } from './Icons';

type Theme = 'light' | 'dark';

const darkPreference = '(prefers-color-scheme: dark)';
const themeStorageKey = 'kana-arcade-theme';
let darkMediaQuery: MediaQueryList | undefined;

function getDarkMediaQuery(): MediaQueryList {
  return (darkMediaQuery ??= window.matchMedia(darkPreference));
}

function subscribeToSystemTheme(onChange: () => void) {
  const media = getDarkMediaQuery();
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function systemPrefersDark() {
  return getDarkMediaQuery().matches;
}

function readTheme(): Theme | null {
  const { theme } = document.documentElement.dataset;
  return theme === 'light' || theme === 'dark' ? theme : null;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(readTheme);
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, systemPrefersDark);
  const dark = theme === null ? systemDark : theme === 'dark';

  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(themeStorageKey, next);
    } catch { /* The theme can still change if storage is unavailable. */ }
  }

  return (
    <button type="button" className="theme-toggle" aria-label="Dark mode" aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggle}>
      <span className="theme-icon theme-icon-sun"><Icon name="sun" size={18} /></span>
      <span className="theme-icon theme-icon-moon"><Icon name="moon" size={18} /></span>
    </button>
  );
}
