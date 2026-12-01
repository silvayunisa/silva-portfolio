import { useRef } from 'react';
import Reveal from '../ui/Reveal.jsx';
import Sticker from '../ui/Sticker.jsx';
import RevealText from '../ui/RevealText.jsx';

// One project tile in the bento grid. Everything shown comes from the
// project object in src/data/projects.js — nothing is written here.
//
// - Tiles alternate Something Blue / The Bay; a project with
//   layout: 'full' spans the whole row (text left, screenshot right).
// - Clicking anywhere on the tile (except on one of its real links or a
//   sticker) opens the details popup via `onOpen`.
// - `index` staggers the slide-in so tiles cascade one after another.

const STICKERS = ['butterfly', 'sparkle', 'heart', 'bolt', 'burst', 'star'];

export default function ProjectCard({ project, index, onOpen }) {
  const { category, name, description, meta, metaBold, image, tags, highlights, links, layout } = project;
  const buttonRef = useRef(null);
  const tone = index % 2 === 0 ? 'blue' : 'bay';

  const handleClick = (e) => {
    // The project's own links navigate normally instead of opening the popup.
    if (e.target.closest('a')) return;
    // Focus goes back to the tile's own button when the popup closes.
    onOpen(project, buttonRef.current);
  };

  const classes = ['project-card', 'tile', `tile--${tone}`, layout === 'full' && 'project-card--full']
    .filter(Boolean)
    .join(' ');

  return (
    <Reveal as="article" className={classes} delay={index * 0.08} onClick={handleClick}>
      <Sticker
        icon={STICKERS[index % STICKERS.length]}
        tone={tone === 'blue' ? 'bay' : 'blue'}
        className="project-sticker"
      />

      <div className="project-head">
        <p className="project-category">{category}</p>
        <h3 className="project-name">
          {name}
          {/* Hand-drawn double scribble that draws itself under the title on hover */}
          <svg className="project-scribble" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M3 11 C 48 5, 92 15, 140 9 S 236 5, 297 10" pathLength="1" />
            <path d="M14 19 C 70 13, 130 22, 186 16 S 262 14, 290 17" pathLength="1" />
          </svg>
        </h3>
      </div>

      <div className="project-body">
        <p className="project-desc">
          <RevealText>{description}</RevealText>
        </p>

        {meta && (
          <p className="project-meta stagger-item" style={{ '--i': 2 }}>
            {metaBold ? <strong>{meta}</strong> : meta}
          </p>
        )}

        {highlights && (
          <ul className="project-highlights">
            {highlights.map((item, i) => (
              <li key={item} className="stagger-item" style={{ '--i': i + 3 }}>
                {item}
              </li>
            ))}
          </ul>
        )}

        <ul className="project-tags">
          {tags.map((tag, i) => (
            <li key={tag} className="tag stagger-item" style={{ '--i': i + 4 }}>
              {tag}
            </li>
          ))}
        </ul>

        <div className="project-links">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="project-link" target="_blank" rel="noopener">
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {image && (
        <div className="project-image-wrap">
          <img src={image.src} alt={image.alt} className="project-image" />
        </div>
      )}

      <button ref={buttonRef} type="button" className="project-view-details">
        View Details
      </button>
    </Reveal>
  );
}
