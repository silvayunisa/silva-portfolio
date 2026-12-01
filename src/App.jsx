import { useCallback, useState } from 'react';
import SkipLink from './components/layout/SkipLink.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Intro from './components/layout/Intro.jsx';
import About from './components/sections/About.jsx';
import Projects from './components/sections/Projects.jsx';
import Skills from './components/sections/Skills.jsx';
import Contact from './components/sections/Contact.jsx';
import ScrollProgress from './components/ui/ScrollProgress.jsx';
import BackToTop from './components/ui/BackToTop.jsx';
import CursorFollower from './components/ui/CursorFollower.jsx';
import StitchLine from './components/ui/StitchLine.jsx';
import SlideNav from './components/ui/SlideNav.jsx';
import { useMagnetic } from './hooks/useMagnetic.js';

export default function App() {
  // Buttons, social icons and skill chips lean toward the mouse when it gets close.
  useMagnetic('.btn, .social-icon, .skill-tag, .theme-toggle');

  // index.html adds "is-intro" to <html> before the first paint when the
  // opening screen has not been played in this tab yet.
  const [showIntro, setShowIntro] = useState(() =>
    document.documentElement.classList.contains('is-intro')
  );
  const closeIntro = useCallback(() => setShowIntro(false), []);

  return (
    <>
      {showIntro && <Intro onDone={closeIntro} />}

      {/* While the intro is up, the page behind it can't be reached with Tab. */}
      <div className="site" inert={showIntro || undefined}>
        <SkipLink />
        <ScrollProgress />
        <Navbar />

        <main id="main">
          <About />
          <Projects />
          <StitchLine seed={1} />
          <Skills />
        </main>

        <StitchLine seed={4} />
        <Contact />

        <SlideNav />
        <BackToTop />
      </div>

      <CursorFollower />
    </>
  );
}
