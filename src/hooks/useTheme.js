import { useCallback, useState } from 'react';
import { flushSync } from 'react-dom';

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

// Switching theme turns the page like a sheet of a book (View Transitions
// API, styles in effects.css): to dark, the light page is pulled over to the
// left, revealing the dark one; back to light, the light page is pulled back
// over the top. Browsers without View Transitions, or visitors who prefer
// reduced motion, get the quick colour crossfade instead.
const canTurnPage = () =>
  typeof document.startViewTransition === 'function' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useTheme() {
  const [isDark, setIsDark] = useState(isDarkNow);

  const toggle = useCallback(() => {
    const nextDark = !isDarkNow();

    if (canTurnPage()) {
      const root = document.documentElement;
      const turn = nextDark ? 'page-turn--forward' : 'page-turn--back';
      root.classList.add('page-turn', turn);
      // flushSync: React must paint the new icon before the "after" snapshot.
      const transition = document.startViewTransition(() =>
        flushSync(() => applyTheme(nextDark, setIsDark))
      );
      transition.finished.finally(() => root.classList.remove('page-turn', turn));
      return;
    }

    fadeColors();
    applyTheme(nextDark, setIsDark);
  }, []);

  return { isDark, toggle };
}

// Flips <html data-theme>, remembers the choice and updates the button.
function applyTheme(nextDark, setIsDark) {
  if (nextDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  try {
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
  } catch (e) {
    /* localStorage unavailable (e.g. private browsing) — still works for this visit */
  }

  setIsDark(nextDark);
}
