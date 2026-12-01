import { useEffect, useMemo, useRef, useState } from 'react';

// Torn-paper divider between two sections: two strips of torn paper, one
// behind the other.
// - It "tears open" from left to right as it scrolls into view (each layer
//   is revealed with a clip-path driven by the scroll position).
// - Small parallax: the two layers drift up/down at different speeds.
// - Mouse over it: the torn teeth near the pointer lift up a little, like
//   paper being picked up there, and settle back when the mouse leaves.
// The torn edges are SVG paths generated from a fixed seed, so every visit
// shows the same tear. Decorative only (aria-hidden).
// Reduced motion: shown fully open and still. Styles: effects.css (.tear).
//
//   <PaperTear back="blue" front="bay" seed={3} tilt="-1deg" />

const W = 1000; // viewBox width; the strips stretch to the page width
const BACK_H = 60;
const FRONT_H = 56;

// Small deterministic random generator (mulberry32).
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A jagged line across the strip: alternating up/down teeth of random size.
function tornEdge(seed, count, base, amp) {
  const r = random(seed);
  return Array.from({ length: count + 1 }, (_, i) => {
    const jitter = i > 0 && i < count ? (r() - 0.5) * (W / count) * 0.7 : 0;
    return {
      x: (i / count) * W + jitter,
      y: base + (i % 2 ? 1 : -1) * amp * (0.3 + r() * 0.7),
    };
  });
}

// Path for one strip; teeth near `mx` are raised by up to `lift` units.
function stripPath({ top, bottom }, mx, lift) {
  const raise = (x) => (lift ? lift * Math.exp(-((x - mx) ** 2) / (2 * 70 * 70)) : 0);
  const pts = top.map((p) => `${p.x.toFixed(1)},${(p.y - raise(p.x)).toFixed(1)}`);
  const back = [...bottom]
    .reverse()
    .map((p) => `${p.x.toFixed(1)},${(p.y - raise(p.x) * 0.55).toFixed(1)}`);
  return `M${pts.join(' L')} L${back.join(' L')} Z`;
}

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const smooth = (t) => t * t * (3 - 2 * t);

export default function PaperTear({ back = 'blue', front = 'bay', seed = 1, tilt = '0deg' }) {
  const rootRef = useRef(null);
  const backPath = useRef(null);
  const frontPath = useRef(null);
  const frontSvg = useRef(null);

  // The strip is stretched to the page width, so narrow screens get fewer
  // teeth (otherwise they would be squeezed into sharp spikes).
  const [density, setDensity] = useState(() => (window.innerWidth < 700 ? 0.4 : window.innerWidth < 1100 ? 0.7 : 1));
  useEffect(() => {
    const onResize = () =>
      setDensity(window.innerWidth < 700 ? 0.4 : window.innerWidth < 1100 ? 0.7 : 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const strips = useMemo(() => {
    const n = (count) => Math.max(12, Math.round(count * density));
    return {
      back: { top: tornEdge(seed, n(64), 11, 8), bottom: tornEdge(seed + 1, n(58), BACK_H - 10, 6) },
      front: { top: tornEdge(seed + 2, n(76), 12, 9), bottom: tornEdge(seed + 3, n(66), FRONT_H - 11, 6) },
    };
  }, [seed, density]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    // ---- scroll: tear open + parallax ----
    let scrollFrame = 0;
    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const box = root.getBoundingClientRect();
        const vh = window.innerHeight;
        if (box.bottom < -200 || box.top > vh + 200) return;
        const progress = clamp((vh - box.top) / (vh * 0.45), 0, 1);
        root.style.setProperty('--p-back', smooth(clamp(progress * 1.15, 0, 1)).toFixed(3));
        root.style.setProperty('--p-front', smooth(clamp((progress - 0.12) / 0.88, 0, 1)).toFixed(3));
        const offset = box.top + box.height / 2 - vh / 2;
        root.style.setProperty('--py-back', `${clamp(offset * -0.05, -22, 22).toFixed(1)}px`);
        root.style.setProperty('--py-front', `${clamp(offset * 0.04, -18, 18).toFixed(1)}px`);
      });
    };

    // ---- mouse: lift the teeth near the pointer ----
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const state = { mx: W / 2, target: 0, lift: 0, x: W / 2 };
    let liftFrame = 0;
    const draw = () => {
      state.lift += (state.target - state.lift) * 0.16;
      state.x += (state.mx - state.x) * 0.3;
      backPath.current?.setAttribute('d', stripPath(strips.back, state.x, state.lift * 6));
      frontPath.current?.setAttribute('d', stripPath(strips.front, state.x, state.lift * 11));
      const busy = Math.abs(state.target - state.lift) > 0.004 || Math.abs(state.mx - state.x) > 0.5;
      liftFrame = busy ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => {
      if (!liftFrame) liftFrame = requestAnimationFrame(draw);
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || !frontSvg.current) return;
      const box = frontSvg.current.getBoundingClientRect();
      state.mx = ((e.clientX - box.left) / box.width) * W;
      state.target = 1;
      kick();
    };
    const onLeave = () => {
      state.target = 0;
      kick();
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (fine) {
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerleave', onLeave);
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      if (liftFrame) cancelAnimationFrame(liftFrame);
    };
  }, [strips]);

  return (
    <div className="tear" style={{ '--tilt': tilt }} ref={rootRef} aria-hidden="true">
      <svg className="tear-layer tear-layer--back" viewBox={`0 0 ${W} ${BACK_H}`} preserveAspectRatio="none">
        <path ref={backPath} className={`tear-fill--${back}`} d={stripPath(strips.back, 0, 0)} />
      </svg>
      <svg
        ref={frontSvg}
        className="tear-layer tear-layer--front"
        viewBox={`0 0 ${W} ${FRONT_H}`}
        preserveAspectRatio="none"
      >
        <path ref={frontPath} className={`tear-fill--${front}`} d={stripPath(strips.front, 0, 0)} />
      </svg>
    </div>
  );
}
