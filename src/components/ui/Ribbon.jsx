import { useEffect, useRef } from 'react';
import { StickerIcon } from './Sticker.jsx';

// A tilted strip of "washi tape" running across the page between sections,
// with words scrolling along it. It drifts on its own and speeds up with
// the page scroll (and turns around when you scroll back up).
// Purely decorative: the words repeat text that is already on the page,
// so the whole strip is hidden from screen readers.
//
//   <Ribbon items={['Figma', 'Python']} tone="bay" tilt="-1.5deg" />
//
// Reduced motion: the strip simply stands still. Styles: effects.css (.ribbon).

const ICONS = ['sparkle', 'heart', 'bolt', 'flower', 'star', 'butterfly'];

export default function Ribbon({ items, tone = 'bay', tilt = '0deg', speed = 0.6, reverse = false }) {
  const ribbonRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const ribbon = ribbonRef.current;
    const track = trackRef.current;
    if (!ribbon || !track) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let x = 0;
    let boost = 0;
    let direction = reverse ? -1 : 1;
    let lastY = window.scrollY;
    let frame = 0;
    let visible = false;

    const tick = () => {
      const group = track.firstElementChild;
      const width = group ? group.offsetWidth : 0;
      x -= direction * (speed + boost);
      boost *= 0.92; // the scroll push fades out
      if (width) {
        if (x <= -width) x += width;
        if (x > 0) x -= width;
      }
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (delta !== 0) direction = (delta > 0 ? 1 : -1) * (reverse ? -1 : 1);
      boost = Math.min(boost + Math.abs(delta) * 0.12, 14);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    observer.observe(ribbon);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [speed, reverse]);

  // Two identical groups side by side, so the loop never shows a gap.
  const group = (key) => (
    <div className="ribbon-group" key={key}>
      {[...items, ...items].map((item, i) => (
        <span className="ribbon-item" key={i}>
          {item}
          <StickerIcon name={ICONS[i % ICONS.length]} />
        </span>
      ))}
    </div>
  );

  return (
    <div className={`ribbon ribbon--${tone}`} style={{ '--tilt': tilt }} ref={ribbonRef} aria-hidden="true">
      <div className="ribbon-track" ref={trackRef}>
        {group('a')}
        {group('b')}
      </div>
    </div>
  );
}
