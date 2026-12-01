import { useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects.js';
import ProjectCard from '../projects/ProjectCard.jsx';
import ProjectModal from '../projects/ProjectModal.jsx';
import SplitTitle from '../ui/SplitTitle.jsx';
import Sticker from '../ui/Sticker.jsx';

// To add a project, add an entry in src/data/projects.js — no change needed here.
export default function Projects() {
  // The project shown in the popup. It is kept after the popup closes so the
  // fade-out still has content to show; `isOpen` decides whether it's visible.
  const [selected, setSelected] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null); // the button to give focus back to on close

  const openProject = (project, trigger) => {
    triggerRef.current = trigger;
    setSelected(project);
    setIsOpen(true);
  };

  const closeProject = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  // As you scroll, ONE project card at a time gets the "active" look
  // (lifted, corner curled, title scribbled — data-centered, see
  // effects.css), on phones and desktop alike:
  // - the card crossing the middle line of the screen is the active one;
  // - when several cards sit side by side in that row (desktop grid), the
  //   highlight walks from left to right as you scroll through the row.
  useEffect(() => {
    const cards = [...document.querySelectorAll('#projects .project-card')];
    if (!cards.length) return undefined;
    let frame = 0;
    let active = null;

    const pick = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      const row = cards
        .map((card) => ({ card, box: card.getBoundingClientRect() }))
        .filter(({ box }) => box.top <= mid && box.bottom >= mid)
        .sort((a, b) => a.box.left - b.box.left);

      let next = null;
      if (row.length === 1) {
        next = row[0].card;
      } else if (row.length > 1) {
        const top = Math.min(...row.map(({ box }) => box.top));
        const bottom = Math.max(...row.map(({ box }) => box.bottom));
        const progress = (mid - top) / Math.max(bottom - top, 1);
        next = row[Math.min(row.length - 1, Math.floor(progress * row.length))].card;
      }

      if (next !== active) {
        active?.removeAttribute('data-centered');
        next?.setAttribute('data-centered', '');
        active = next;
      }
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };

    pick();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      if (frame) cancelAnimationFrame(frame);
      cards.forEach((card) => card.removeAttribute('data-centered'));
    };
  }, []);

  return (
    <section id="projects" className="projects">
      <div className="section-inner">
        <div className="section-head">
          <Sticker icon="butterfly" tone="bay" className="section-sticker" />
          <SplitTitle>Projects</SplitTitle>
        </div>

        <div className="projects-grid">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} onOpen={openProject} />
          ))}
        </div>
      </div>

      <ProjectModal project={selected} isOpen={isOpen} onClose={closeProject} />
    </section>
  );
}
