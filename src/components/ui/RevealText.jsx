import { Fragment } from 'react';

// Splits a paragraph into words so they can float in one after another
// when their parent <Reveal> scrolls into view (effects.css: .rt-word).
// The text itself is unchanged: the words stay real text separated by real
// spaces, so copying, wrapping and screen readers behave as normal.
//
//   <RevealText>{project.description}</RevealText>
export default function RevealText({ children, step = 0.018 }) {
  const words = String(children).split(' ');
  return words.map((word, i) => (
    <Fragment key={i}>
      <span className="rt-word" style={{ '--w': `${(i * step).toFixed(3)}s` }}>
        {word}
      </span>
      {i < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
}
