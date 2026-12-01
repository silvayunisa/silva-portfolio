import { useEffect, useRef, useState } from 'react';

// Custom cursor — desktop only.
// - A small dot sits exactly under the real pointer; a ring trails it softly.
// - Over anything clickable (links, buttons, stickers, the profile photo,
//   skill chips) the ring grows and fills; over a project card it becomes a
//   round "View" badge.
// - Colours come from --cursor (#513229 by day, #FCE6B7 at night).
// - Touch screens / coarse pointers / narrow windows: the component renders
//   nothing at all, and cursor.css hides it as a second safety net.
// - The system pointer is only hidden after the first mouse move, so a
//   visitor is never left without a pointer.

const DESKTOP_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 900px)';
const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, summary, label, .sticker, .skill-tag';
const VIEW = '.project-card';
const EASE = 0.2;

function useDesktopPointer() {
  const [ok, setOk] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(DESKTOP_QUERY).matches && !window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    const fine = window.matchMedia(DESKTOP_QUERY);
    const coarse = window.matchMedia('(pointer: coarse)');
    const update = () => setOk(fine.matches && !coarse.matches);
    fine.addEventListener('change', update);
    coarse.addEventListener('change', update);
    return () => {
      fine.removeEventListener('change', update);
      coarse.removeEventListener('change', update);
    };
  }, []);

  return ok;
}

export default function CustomCursor() {
  const enabled = useDesktopPointer();
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!enabled || !dot || !ring) return undefined;

    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = { x: -100, y: -100 };
    const trail = { x: -100, y: -100 };
    let started = false;
    let frame = 0;

    const setState = (el) => {
      const view = el?.closest(VIEW);
      const link = el?.closest(INTERACTIVE);
      // Inside a card, its own links/buttons get the normal hover ring.
      const onView = !!view && (!link || link === view || !view.contains(link));
      ring.classList.toggle('is-view', onView);
      ring.classList.toggle('is-hover', !onView && !!link);
      dot.classList.toggle('is-hover', !!link || onView);
    };

    const tick = () => {
      trail.x += (target.x - trail.x) * (reduce ? 1 : EASE);
      trail.y += (target.y - trail.y) * (reduce ? 1 : EASE);
      dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      ring.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0)`;
      const settled = Math.abs(target.x - trail.x) < 0.1 && Math.abs(target.y - trail.y) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!started) {
        started = true;
        trail.x = target.x;
        trail.y = target.y;
        root.classList.add('has-custom-cursor');
      }
      dot.classList.add('is-on');
      ring.classList.add('is-on');
      setState(e.target instanceof Element ? e.target : null);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse') ring.classList.add('is-down');
    };
    const onUp = () => ring.classList.remove('is-down');
    const onLeave = () => {
      dot.classList.remove('is-on');
      ring.classList.remove('is-on');
    };

    // Popups and the intro change what sits under a still mouse; look again after clicks/keys.
    let recheckTimers = [];
    const recheck = () => {
      if (started) setState(document.elementFromPoint(target.x, target.y));
    };
    const recheckSoon = () => {
      recheckTimers.forEach(clearTimeout);
      recheckTimers = [setTimeout(recheck, 80), setTimeout(recheck, 500), setTimeout(recheck, 1200)];
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('click', recheckSoon, { passive: true });
    window.addEventListener('keyup', recheckSoon, { passive: true });
    root.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('click', recheckSoon);
      window.removeEventListener('keyup', recheckSoon);
      root.removeEventListener('pointerleave', onLeave);
      recheckTimers.forEach(clearTimeout);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove('has-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span className="cursor-label">View</span>
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
