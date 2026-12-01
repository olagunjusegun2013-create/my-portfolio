import type { MouseEvent } from 'react';

interface FooterProps {
  activeView: 'landing' | 'projects';
  onNavigateLanding: (targetHash: string) => void;
  onNavigateProjects: () => void;
}

export function Footer({ activeView, onNavigateLanding, onNavigateProjects }: FooterProps) {
  function handleSectionClick(e: MouseEvent<HTMLAnchorElement>, hash: string) {
    if (activeView === 'projects') {
      e.preventDefault();
      onNavigateLanding(hash);
    }
  }

  function handleProjectsClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    onNavigateProjects();
  }

  return (
    <footer className="foot">
      <div className="wrap foot-top">
        <div>
          <small>&copy; 2026 Olusegun Samson. All rights reserved.</small>
          <br />
          <a href="mailto:olagunjusegun2013@gmail.com">olagunjusegun2013@gmail.com</a>
        </div>
        <nav aria-label="Footer">
          <a href="#home" onClick={(e) => handleSectionClick(e, '#home')}>
            Home
          </a>
          <a href="#skills" onClick={(e) => handleSectionClick(e, '#skills')}>
            Skills
          </a>
          <a
            href="#projects"
            className={activeView === 'projects' ? 'is-current' : undefined}
            aria-current={activeView === 'projects' ? 'page' : undefined}
            onClick={handleProjectsClick}
          >
            Projects
          </a>
          <a href="#contact" onClick={(e) => handleSectionClick(e, '#contact')}>
            Contact
          </a>
        </nav>
        <p>Passionate about technology, education and growth.</p>
      </div>
      <div className="mark">
        <span>Olusegun Samson</span>
      </div>
    </footer>
  );
}
