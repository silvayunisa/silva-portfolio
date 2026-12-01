import { useEffect, useRef, useState } from 'react';

// Pixel cursor (restored from the earlier version of the site): a pixel-art
// arrow that replaces the system pointer, turning into a pixel hand over
// anything clickable and shrinking a little while the mouse button is held.
// - It sits exactly under the real pointer (no lag), so aiming stays precise.
// - Colours come from --cursor (fill) and --cursor-edge (1-pixel outline):
//   Mother Earth with a cream edge by day, The Bay with a brown edge at night.
// - The system pointer is only hidden after the first mouse move, so a
//   visitor is never left without a pointer.
// - Desktop only: on touch screens / coarse pointers / windows narrower than
//   900px the component renders nothing (cursor.css hides it as a backup).
// Styles: cursor.css (.pixel-cursor).

const DESKTOP_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 900px)';
const PX = 2; // one art pixel = 2 CSS pixels
const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, summary, .sticker, .skill-tag, .project-card';

// X = outline, O = fill, . = transparent
const ARROW = [
  'X...........',
  'XX..........',
  'XOX.........',
  'XOOX........',
  'XOOOX.......',
  'XOOOOX......',
  'XOOOOOX.....',
  'XOOOOOOX....',
  'XOOOOOOOX...',
  'XOOOOOOOOX..',
  'XOOOOOOOOOX.',
  'XOOOOOOXXXXX',
  'XOOXOOX.....',
  'XOX.XOOX....',
  'XX..XOOX....',
  'X....XOOX...',
  '.....XOOX...',
  '......XX....',
];

const HAND = [
  '....XX......',
  '...XOOX.....',
  '...XOOX.....',
  '...XOOX.....',
  '...XOOXXX...',
  '...XOOXOOXX.',
  '.XXXOOXOOXOX',
  'XOOXOOOOOOOX',
  'XOOOOOOOOOOX',
  '.XOOOOOOOOOX',
  '.XOOOOOOOOOX',
  '..XOOOOOOOX.',
  '..XOOOOOOOX.',
  '...XOOOOOX..',
  '...XOOOOOX..',
  '...XXXXXXX..',
];

// Turns a text grid into an SVG made of 1x1 art pixels (merged into runs per row).
function Sprite({ rows, className, hotspot = { x: 0, y: 0 } }) {
  const width = rows[0].length;
  const rects = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < width) {
      const char = row[x];
      if (char === '.') {
        x += 1;
        continue;
      }
      let end = x;
      while (end < width && row[end] === char) end += 1;
      rects.push(
        <rect
          key={`${y}-${x}`}
          x={x}
          y={y}
          width={end - x}
          height="1"
          className={char === 'X' ? 'px-edge' : 'px-fill'}
        />
      );
      x = end;
    }
  });

  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * PX}
      height={rows.length * PX}
      shapeRendering="crispEdges"
      style={{ left: -hotspot.x * PX, top: -hotspot.y * PX }}
      aria-hidden="true"
    >
      {rects}
    </svg>
  );
}

function useDesktopPointer() {
  const [ok, setOk] = useState(
    () => window.matchMedia(DESKTOP_QUERY).matches && !window.matchMedia('(pointer: coarse)').matches
  );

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

export default function CursorFollower() {
  const enabled = useDesktopPointer();
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!enabled || !cursor) return undefined;

    const root = document.documentElement;
    let x = 0;
    let y = 0;
    let frame = 0;
    let mouseStarted = false;

    const draw = () => {
      frame = 0;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const aim = (el) => {
      cursor.classList.toggle('is-link', !!el?.closest(INTERACTIVE));
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return; // touch / pen keep their own feedback
      x = e.clientX;
      y = e.clientY;
      aim(e.target instanceof Element ? e.target : null);
      if (!mouseStarted) {
        // First move: from now on this cursor stands in for the system pointer.
        mouseStarted = true;
        root.classList.add('has-pixel-cursor');
      }
      cursor.classList.add('is-on');
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse') cursor.classList.add('is-down');
    };
    const onUp = () => cursor.classList.remove('is-down');
    const onLeave = (e) => {
      if (e.pointerType === 'mouse') cursor.classList.remove('is-on');
    };
    const onEnter = (e) => {
      if (e.pointerType === 'mouse' && mouseStarted) cursor.classList.add('is-on');
    };

    // Popups and the intro change what is under a mouse that has not moved,
    // and no pointer event says so. Look again shortly after a click or key.
    let recheckTimers = [];
    const recheck = () => {
      if (mouseStarted) aim(document.elementFromPoint(x, y));
    };
    const recheckSoon = () => {
      recheckTimers.forEach(clearTimeout);
      recheckTimers = [setTimeout(recheck, 80), setTimeout(recheck, 450), setTimeout(recheck, 1200)];
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('click', recheckSoon, { passive: true });
    window.addEventListener('keyup', recheckSoon, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerenter', onEnter);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', recheckSoon);
      window.removeEventListener('keyup', recheckSoon);
      recheckTimers.forEach(clearTimeout);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerenter', onEnter);
      root.classList.remove('has-pixel-cursor');
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={cursorRef} className="pixel-cursor" aria-hidden="true">
      <Sprite rows={ARROW} className="pixel-cursor__arrow" />
      <Sprite rows={HAND} className="pixel-cursor__hand" hotspot={{ x: 5, y: 0 }} />
    </div>
  );
}
