import { useCallback, useEffect, useRef, useState } from 'react';
import { profile } from '../../data/profile.js';
import Sticker from '../ui/Sticker.jsx';

// Opening screen: a tiny "tap the 3 stickers" game. Every sticker tapped
// lights up the next number (1 - 2 - 3); after the third, the two curtain
// halves slide apart and the portfolio appears. "Skip" (or Esc) opens it
// straight away.
//
// It shows once per browser tab session (sessionStorage), so reloading or
// coming back from a project link does not make the visitor play again.
// <html class="is-intro"> is set before the first paint by index.html; it
// locks scrolling and holds the hero's entrance animation until the
// curtains open (intro.css / about.css).

export const INTRO_KEY = 'intro-seen';
const LEAVE_MS = 1100;

const SPOTS = [
  { icon: 'heart', tone: 'bay', x: '18%', y: '22%', r: '-10deg' },
  { icon: 'bolt', tone: 'blue', x: '80%', y: '26%', r: '8deg' },
  { icon: 'butterfly', tone: 'bay', x: '62%', y: '80%', r: '-4deg' },
];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Intro({ onDone }) {
  const [hits, setHits] = useState([]); // sticker indexes, in the order tapped
  const [leaving, setLeaving] = useState(false);
  const leavingRef = useRef(false);
  const timers = useRef([]);
  const firstStickerRef = useRef(null);

  const finish = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch (e) {
      /* storage unavailable — the intro will simply show again next time */
    }
    // Unlock the page right away so the hero animates in while the curtains part.
    document.documentElement.classList.remove('is-intro');
    timers.current.push(setTimeout(onDone, reducedMotion() ? 0 : LEAVE_MS));
  }, [onDone]);

  useEffect(() => {
    firstStickerRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    document.addEventListener('keydown', onKey);
    const pending = timers.current;
    return () => {
      document.removeEventListener('keydown', onKey);
      pending.forEach(clearTimeout);
    };
  }, [finish]);

  const tap = (index) => {
    if (leavingRef.current || hits.includes(index)) return;
    const next = [...hits, index];
    setHits(next);
    if (next.length === SPOTS.length) timers.current.push(setTimeout(finish, 650));
  };

  const done = hits.length === SPOTS.length;

  return (
    <div
      className={`intro${leaving ? ' is-leaving' : ''}${done ? ' is-done' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
    >
      <div className="intro-curtain intro-curtain--left" aria-hidden="true" />
      <div className="intro-curtain intro-curtain--right" aria-hidden="true" />

      <div className="intro-stage">
        <p className="intro-kicker">{profile.logo}</p>
        <h2 className="intro-title" id="intro-title">
          {done ? 'Here we go!' : 'Tap the 3 stickers'}
        </h2>

        <ol className="intro-count" aria-label={`${hits.length} of ${SPOTS.length} stickers found`}>
          {SPOTS.map((spot, n) => (
            <li key={n} className={hits.length > n ? `is-on is-${SPOTS[hits[n]].tone}` : ''}>
              {n + 1}
            </li>
          ))}
        </ol>

        <p className="intro-hint">to open the portfolio</p>
      </div>

      {SPOTS.map((spot, i) => (
        <Sticker
          key={spot.icon}
          as="button"
          ref={i === 0 ? firstStickerRef : undefined}
          icon={spot.icon}
          tone={spot.tone}
          label={`Sticker ${i + 1}`}
          className={`intro-sticker${hits.includes(i) ? ' is-hit' : ''}`}
          style={{ '--x': spot.x, '--y': spot.y, '--r': spot.r, '--d': `${i * 0.35}s` }}
          disabled={hits.includes(i)}
          onClick={() => tap(i)}
        />
      ))}

      <button type="button" className="intro-skip" onClick={finish}>
        Skip <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
