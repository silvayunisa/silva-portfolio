import { useEffect, useMemo, useRef } from 'react';

// Stitched divider between two sections: a running stitch that sews itself
// from left to right as the divider scrolls through the screen, with a
// needle (and its thread) at the tip of the seam.
// - Ahead of the needle, faint needle holes show where the seam will go.
// - Scrolling back up un-sews it again, so it always follows the scroll.
// - The seam is a gentle wave; the needle turns to follow its direction.
// Decorative only (aria-hidden). Reduced motion: the seam is simply shown
// complete, without the needle. Styles: effects.css (.stitch).
//
//   <StitchLine wave={6} seed={2} />

const W = 1000; // viewBox width; the seam stretches to the content width
const H = 40;

// A soft wave across the strip (deterministic, so it never jumps around).
function seamPath(wave, seed) {
  const steps = 8;
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const x = (W / steps) * i;
    const y = H / 2 + Math.sin(i * 1.3 + seed) * wave;
    return [x, y];
  });
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1} ${y1.toFixed(1)}`;
  }
  return d;
}

export default function StitchLine({ wave = 6, seed = 1 }) {
  const rootRef = useRef(null);
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const needleRef = useRef(null);
  const d = useMemo(() => seamPath(wave, seed), [wave, seed]);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    const needle = needleRef.current;
    if (!root || !svg || !path || !needle) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.style.setProperty('--sewn', '1');
      root.classList.add('is-static');
      return undefined;
    }

    const total = path.getTotalLength();
    let frame = 0;

    // Path length at which the seam reaches a given x (the wave is gentle,
    // so a short binary search is exact enough).
    const lengthAtX = (x) => {
      let lo = 0;
      let hi = total;
      for (let i = 0; i < 18; i += 1) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).x < x) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };

    const update = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the divider enters at the bottom, 1 once it is ~40% up the screen
      const raw = (vh * 0.95 - box.top) / (vh * 0.55);
      const p = Math.min(Math.max(raw, 0), 1);
      root.style.setProperty('--sewn', p.toFixed(4));
      root.classList.toggle('is-done', p >= 1);
      root.classList.toggle('is-idle', p <= 0);

      // Needle: sits on the seam at the sewing point, pointing along it.
      const svgBox = svg.getBoundingClientRect();
      const sx = svgBox.width / W;
      const sy = svgBox.height / H;
      const len = lengthAtX(p * W);
      const a = path.getPointAtLength(Math.max(len - 4, 0));
      const b = path.getPointAtLength(Math.min(len + 4, total));
      const angle = Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx);
      const pt = path.getPointAtLength(len);
      needle.style.transform = `translate(${(pt.x * sx).toFixed(1)}px, ${(pt.y * sy).toFixed(1)}px) rotate(${angle.toFixed(3)}rad)`;
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [d]);

  return (
    <div
      className="stitch"
      ref={rootRef}
      aria-hidden="true"
      style={{ '--knot-y': `${(((H / 2 + Math.sin(seed) * wave) / H) * 100).toFixed(1)}%` }}
    >
      <svg className="stitch-svg" ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {/* where the seam will go: faint needle holes */}
        <path className="stitch-holes" d={d} />
        {/* the sewn part, revealed from the left */}
        <path className="stitch-thread" d={d} ref={pathRef} />
      </svg>

      {/* Needle with a loop of thread trailing from its eye. Drawn pointing
          right; its origin (0,0) is the needle's tip. */}
      <span className="stitch-needle" ref={needleRef}>
        <svg viewBox="-64 -14 70 28" width="91" height="36.4">
          <path className="stitch-needle-thread" d="M-55 0 C -62 -10, -40 -12, -46 -2 S -60 9, -64 4" />
          <path
            className="stitch-needle-body"
            d="M0 0 L-50 -2.4 Q-58 -2.6 -58 0 Q-58 2.6 -50 2.4 Z"
          />
          <ellipse className="stitch-needle-eye" cx="-52" cy="0" rx="3.6" ry="1.1" />
        </svg>
      </span>
    </div>
  );
}
