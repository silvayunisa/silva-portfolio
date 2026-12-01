import { useRef } from 'react';

// Small scrapbook stickers: a framed square with a minimal icon inside.
//
//   <Sticker icon="bolt" tone="bay" className="my-spot" />
//
// - tone  "blue" (#D8EBF9) or "bay" (#FCE6B7) — the same in light and dark
//         mode, always with a #513229 icon and frame.
// - They bob gently on their own, wiggle on hover, and spin + pop when
//   clicked or tapped (the click never reaches a parent card).
// - Decorative by default (aria-hidden). Pass as="button" + label to make a
//   real, focusable button (used by the intro screen).
// Styles: stickers.css.

const starPoints = (count, outer, inner) =>
  Array.from({ length: count * 2 }, (_, i) => {
    const angle = (Math.PI * i) / count - Math.PI / 2;
    const r = i % 2 ? inner : outer;
    return `${(12 + r * Math.cos(angle)).toFixed(2)},${(12 + r * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');

const BURST = starPoints(8, 10.5, 5);
const STAR = starPoints(5, 10.5, 4.4);

const ICONS = {
  sparkle: <path d="M12 2c.8 5.6 4.4 9.2 10 10-5.6.8-9.2 4.4-10 10-.8-5.6-4.4-9.2-10-10 5.6-.8 9.2-4.4 10-10Z" />,
  bolt: <path d="M13.6 2 4.4 13.4h6.2L9.4 22l9.2-11.5h-6.2L13.6 2Z" />,
  heart: (
    <path d="M12 20.6s-8.2-4.9-8.2-10.9A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.2 2.6c0 6-8.2 10.9-8.2 10.9Z" />
  ),
  burst: <polygon points={BURST} />,
  star: <polygon points={STAR} />,
  flower: (
    <>
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={12 + 5.2 * Math.cos(((deg - 90) * Math.PI) / 180)}
          cy={12 + 5.2 * Math.sin(((deg - 90) * Math.PI) / 180)}
          r="4"
        />
      ))}
      <circle cx="12" cy="12" r="2.6" className="sticker-hole" />
    </>
  ),
  butterfly: (
    <>
      <path d="M12 11C10 6 6.5 3.5 4 4.5 2 5.5 2.8 9.5 6 11c1.6.8 4 .6 6 0Z" />
      <path d="M12 11c2-5 5.5-7.5 8-6.5 2 1 1.2 5-2 6.5-1.6.8-4 .6-6 0Z" />
      <path d="M12 12.5c-2.5.1-5.5 1-6.2 3.5-.6 2.4 2 3.6 4 1.8 1.2-1.1 1.9-3.2 2.2-5.3Z" />
      <path d="M12 12.5c2.5.1 5.5 1 6.2 3.5.6 2.4-2 3.6-4 1.8-1.2-1.1-1.9-3.2-2.2-5.3Z" />
      <rect x="11.2" y="8.4" width="1.6" height="10.4" rx="0.8" />
    </>
  ),
};

export function StickerIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" className="sticker-icon" aria-hidden="true" focusable="false">
      {ICONS[name] || ICONS.sparkle}
    </svg>
  );
}

export default function Sticker({
  icon = 'sparkle',
  tone = 'blue',
  as = 'span',
  label,
  className = '',
  onClick,
  ...rest
}) {
  const innerRef = useRef(null);
  const Tag = as;

  const pop = (e) => {
    // A sticker sitting on a project card must not open that card's popup.
    e.stopPropagation();
    const inner = innerRef.current;
    if (inner) {
      inner.classList.remove('is-pop');
      void inner.offsetWidth; // restart the animation if it is still running
      inner.classList.add('is-pop');
    }
    onClick?.(e);
  };

  const a11y = Tag === 'button' ? { type: 'button', 'aria-label': label } : { 'aria-hidden': true };

  return (
    <Tag className={`sticker sticker--${tone} ${className}`.trim()} onClick={pop} {...a11y} {...rest}>
      <span
        className="sticker-inner"
        ref={innerRef}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.classList.remove('is-pop');
        }}
      >
        <StickerIcon name={icon} />
      </span>
    </Tag>
  );
}
