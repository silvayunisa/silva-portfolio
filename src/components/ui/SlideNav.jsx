import { useEffect, useState } from 'react';
import { navLinks } from '../../data/nav.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';

// Desktop "slide" navigator, bottom-left: shows which section you are on
// ("02 / 04 · Projects") and has ↑ / ↓ buttons to jump to the previous or
// next section. The number flips each time the section changes.
// Hidden on small screens (effects.css).

const ids = navLinks.map((link) => link.id);

export default function SlideNav() {
  const activeId = useActiveSection(ids) || ids[0];
  const index = Math.max(ids.indexOf(activeId), 0);

  // At the very bottom the footer may be too short to reach the middle of
  // the screen, so count it as the current slide there.
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const check = () =>
      setAtEnd(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const current = atEnd ? ids.length - 1 : index;
  const pad = (n) => String(n).padStart(2, '0');

  const go = (step) => {
    const next = ids[current + step];
    if (!next) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(next)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <nav className="slide-nav" aria-label="Section navigator">
      <button type="button" className="slide-nav-btn" aria-label="Previous section" onClick={() => go(-1)} disabled={current === 0}>
        ↑
      </button>
      <p className="slide-nav-count" aria-live="polite">
        <span className="slide-nav-num" key={current}>
          {pad(current + 1)}
        </span>
        <span className="slide-nav-total"> / {pad(ids.length)}</span>
        <span className="slide-nav-label" key={`l${current}`}>
          {navLinks[current].label}
        </span>
      </p>
      <button
        type="button"
        className="slide-nav-btn"
        aria-label="Next section"
        onClick={() => go(1)}
        disabled={current === ids.length - 1}
      >
        ↓
      </button>
    </nav>
  );
}
