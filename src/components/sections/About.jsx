import { Fragment, useEffect, useRef, useState } from 'react';
import { profile } from '../../data/profile.js';
import { useTilt } from '../../hooks/useTilt.js';
import { socialIcons } from '../ui/Icons.jsx';
import Sticker from '../ui/Sticker.jsx';

// About doubles as the landing section and fills exactly one screen:
// - left: one soft Something Blue panel holding the name, bio, buttons and
//   socials (no inner boxes);
// - right: the round photo with its layered silhouettes, sitting straight
//   on the page background (no tile).
// A caption strip (the two hero notes) runs along the top. The parts rise
// in once the intro curtain opens (CSS animation, held by
// <html class="is-intro">). Layout: about.css / responsive.css.
export default function About() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  useTilt(sectionRef, stageRef); // the photo leans toward the mouse (desktop only)

  // Tap (or click) a letter of the name: a wave of hops runs outward from it.
  const nameRef = useRef(null);
  const waveTimer = useRef(0);
  useEffect(() => () => clearTimeout(waveTimer.current), []);

  const startWave = (e) => {
    const heading = nameRef.current;
    const letter = e.target instanceof Element ? e.target.closest('.hero-letter') : null;
    if (!heading || !letter) return;
    const origin = Number(letter.dataset.k);

    heading.classList.remove('is-wave'); // restart if it was still running
    heading.querySelectorAll('.hero-letter').forEach((el) => {
      el.style.animationDelay = `${Math.abs(Number(el.dataset.k) - origin) * 45}ms`;
    });
    void heading.offsetWidth; // let the browser notice the class was removed
    heading.classList.add('is-wave');
    clearTimeout(waveTimer.current);
    waveTimer.current = setTimeout(() => heading.classList.remove('is-wave'), 1600);
  };

  // Click / tap / Enter on the photo: it flips over like a card and shows
  // the two hero notes on its back.
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped((f) => !f);
  const onPhotoKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip();
    }
  };

  let letterIndex = 0; // numbers the letters across the whole name, for the wave

  return (
    <section id="about" className="about about--landing" ref={sectionRef}>
      <div className="section-inner">
        {/* Caption strip along the top */}
        <div className="hero-notes">
          {profile.heroNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>

        <div className="about-grid">
          {/* Pinned on the top edge of the blue box */}
          <Sticker icon="sparkle" tone="bay" className="hero-sticker hero-sticker--name" />

          <div className="hero-panel hero-tile" style={{ '--d': '0s' }}>
            {/* Letters are split only for the hover effect; the heading keeps
                one plain label for screen readers. */}
            <h1 className="hero-name" aria-label={profile.name} ref={nameRef} onPointerDown={startWave}>
              {profile.name.split(' ').map((word, i) => (
                <Fragment key={word}>
                  <span className="hero-word" aria-hidden="true" style={{ '--i': i }}>
                    {[...word].map((letter, j) => (
                      <span key={j} className="hero-letter" data-k={letterIndex++}>
                        {letter}
                      </span>
                    ))}
                  </span>{' '}
                </Fragment>
              ))}
            </h1>

            <div className="about-bio">
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="hero-cta">
              <div className="about-actions">
                {profile.actions.map((action) => (
                  <a
                    key={action.label}
                    href={action.href}
                    className={action.variant === 'outline' ? 'btn btn-outline' : 'btn'}
                  >
                    {action.label}
                  </a>
                ))}
              </div>

              <div className="about-socials">
                {profile.links.map((link) => {
                  const Icon = socialIcons[link.id];
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      className="social-icon"
                      aria-label={link.ariaLabel}
                      {...(link.external ? { target: '_blank', rel: 'noopener' } : {})}
                    >
                      <Icon />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hero-photo hero-tile" style={{ '--d': '0.15s' }}>
            <div className="about-photo-wrap">
              <div className="photo-stage" ref={stageRef}>
                {/* Layered organic silhouettes behind the round photo */}
                <span className="photo-blob photo-blob--bay" aria-hidden="true" />
                <span className="photo-blob photo-blob--blue" aria-hidden="true" />
                <span className="photo-orbit" aria-hidden="true" />

                <div
                  className={flipped ? 'about-photo-card is-flipped' : 'about-photo-card'}
                  role="button"
                  tabIndex={0}
                  aria-pressed={flipped}
                  aria-label={`${profile.photo.alt} — flip photo`}
                  onClick={flip}
                  onKeyDown={onPhotoKey}
                >
                  <div className="photo-flip">
                    <div className="photo-face photo-face--front">
                      <img src={profile.photo.src} alt="" className="about-image" />
                    </div>
                    <div className="photo-face photo-face--back" aria-hidden={!flipped}>
                      <p className="photo-back-name">{profile.logo}</p>
                      {profile.heroNotes.map((note) => (
                        <p key={note} className="photo-back-note">
                          {note}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <span className="photo-flip-hint" aria-hidden="true">
                  ↻
                </span>

                <Sticker icon="heart" tone="bay" className="photo-sticker photo-sticker--a" />
                <Sticker icon="bolt" tone="blue" className="photo-sticker photo-sticker--b" />
                <Sticker icon="flower" tone="bay" className="photo-sticker photo-sticker--c" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
