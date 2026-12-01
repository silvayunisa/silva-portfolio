import { profile } from '../../data/profile.js';
import Reveal from '../ui/Reveal.jsx';
import SplitTitle from '../ui/SplitTitle.jsx';
import Sticker from '../ui/Sticker.jsx';

// Contact is the page footer (id="contact", which the navbar links to).
export default function Contact() {
  return (
    <footer id="contact" className="contact">
      <div className="section-inner">
        <div className="contact-frame tile tile--blue">
          <div className="section-head">
            <Sticker icon="heart" tone="bay" className="section-sticker" />
            <SplitTitle>Contact</SplitTitle>
          </div>

          <Reveal className="contact-list">
            {profile.links.map((link, i) => (
              <a
                key={link.id}
                href={link.href}
                className="contact-row stagger-item"
                style={{ '--i': i + 1 }}
                {...(link.external ? { target: '_blank', rel: 'noopener' } : {})}
              >
                <span className="contact-label">{link.label}</span>
                <span className="contact-value">{link.value}</span>
                <span className="contact-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </Reveal>
        </div>

        {/* Year updates itself, so it never goes stale every January */}
        <p className="footer-note">© {new Date().getFullYear()} Silva Yunisa</p>
      </div>
    </footer>
  );
}
