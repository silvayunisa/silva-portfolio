import { useEffect } from 'react';

// Cards that lean toward the mouse in 3D, with a soft light that follows
// the pointer across them (desktop / mouse only, not with reduced motion).
//
//   useCardTilt('.project-card, .skills-group');   // once, in App
//
// It writes only:
//   rotate      the CSS `rotate` property (separate from transform/translate,
//               so it stacks on top of the reveal and hover-lift animations)
//   --px / --py where the light sits (percent of the card)
//   .is-tilting while the mouse is over the card (fades the light in)
// The look is in effects.css (.tilt-card).

const MAX = 5; // degrees

export function useCardTilt(selector) {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return undefined;

    let current = null;
    let last = null;
    let frame = 0;

    const reset = (card) => {
      if (!card) return;
      card.style.rotate = '';
      card.classList.remove('is-tilting');
    };

    const apply = () => {
      frame = 0;
      if (!current || !last) return;
      const box = current.getBoundingClientRect();
      const px = Math.min(Math.max((last.x - box.left) / box.width, 0), 1);
      const py = Math.min(Math.max((last.y - box.top) / box.height, 0), 1);
      // Big cards lean less, so a wide panel never swings too far.
      const max = MAX * Math.min(1, 420 / Math.max(box.width, 1));
      const rx = -(py - 0.5) * 2 * max; // around the x axis
      const ry = (px - 0.5) * 2 * max; // around the y axis
      const angle = Math.hypot(rx, ry);
      current.style.rotate = angle < 0.05 ? '' : `${(rx / angle).toFixed(3)} ${(ry / angle).toFixed(3)} 0 ${angle.toFixed(2)}deg`;
      current.style.setProperty('--px', `${(px * 100).toFixed(1)}%`);
      current.style.setProperty('--py', `${(py * 100).toFixed(1)}%`);
      current.classList.add('is-tilting');
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const card = e.target instanceof Element ? e.target.closest(selector) : null;
      if (card !== current) {
        reset(current);
        current = card;
      }
      last = { x: e.clientX, y: e.clientY };
      if (current && !frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      reset(current);
      current = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      reset(current);
    };
  }, [selector]);
}
