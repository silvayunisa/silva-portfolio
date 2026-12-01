import { skillGroups } from '../../data/skills.js';
import Reveal from '../ui/Reveal.jsx';
import SplitTitle from '../ui/SplitTitle.jsx';
import Sticker from '../ui/Sticker.jsx';

const GROUP_LOOK = [
  { tone: 'bay', chip: 'blue', icon: 'burst' },
  { tone: 'blue', chip: 'bay', icon: 'bolt' },
];

// Add or remove items in src/data/skills.js — no change needed here.
// Each group is a bento tile; the tiles alternate The Bay / Something Blue
// and their chips take the other colour.
export default function Skills() {
  return (
    <section id="skills" className="skills">
      <div className="section-inner">
        <div className="section-head">
          <Sticker icon="sparkle" tone="blue" className="section-sticker" />
          <SplitTitle>{'Skills & Tools'}</SplitTitle>
        </div>

        <div className="skills-groups">
          {skillGroups.map((group, g) => {
            const look = GROUP_LOOK[g % GROUP_LOOK.length];
            return (
              <Reveal
                key={group.title}
                className={`skills-group tile tile--${look.tone} chips--${look.chip}`}
                delay={g * 0.1}
              >
                <div className="skills-group-head">
                  <Sticker icon={look.icon} tone={look.chip} className="skills-sticker" />
                  <h3 className="skills-group-title">{group.title}</h3>
                </div>
                <ul className="skills-list">
                  {group.items.map((item, i) => (
                    <li key={item.label} className="stagger-item" style={{ '--i': i + 1 }}>
                      <a href={item.href} className="skill-tag" target="_blank" rel="noopener">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
