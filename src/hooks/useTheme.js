import { useCallback, useState } from 'react';

// Light/dark mode.
//
// The <html data-theme="dark"> attribute is the single source of truth
// (the CSS reads it). The small script in index.html sets it before the
// page paints, so there's no flash; this hook just reads it and lets a
// button flip it, remembering the choice in localStorage ('light'/'dark').

const isDarkNow = () => document.documentElement.getAttribute('data-theme') === 'dark';

// While the theme flips, <html> carries "theme-fade" so all colors ease to their
// new values together (effects.css). It is removed again right after.
const FADE_MS = 500;
let fadeTimer = 0;
const fadeColors = () => {
  const root = document.documentElement;
  root.classList.add('theme-fade');
  clearTimeout(fadeTimer);
  fadeTimer = setTimeout(() => root.classList.remove('theme-fade'), FADE_MS);
};

// The browser-tab icon follows the theme too: a Bay sticker with a brown
// "S" by day, a brown one with a Bay "S" at night (public/favicon*.svg).
// index.html sets the right one before the first paint.
const setFavicon = (dark) => {
  const link = document.getElementById('favicon-svg');
  if (link) link.setAttribute('href', dark ? '/favicon-dark.svg' : '/favicon.svg');
};

export function useTheme() {
  const [isDark, setIsDark] = useState(isDarkNow);

  const toggle = useCallback(() => {
    const nextDark = !isDarkNow();
    fadeColors();
    applyTheme(nextDark, setIsDark);
  }, []);

  return { isDark, toggle };
}

// Flips <html data-theme>, swaps the tab icon, remembers the choice and
// updates the button.
function applyTheme(nextDark, setIsDark) {
  if (nextDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  setFavicon(nextDark);

  try {
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  } catch (e) {
    /* localStorage unavailable (e.g. private browsing) — still works for this visit */
  }

  setIsDark(nextDark);
}
