import { useState, type MouseEvent } from 'react';
import { Icon } from './Icon';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeView: 'landing' | 'projects';
  onNavigateLanding: (targetHash: string) => void;
  onNavigateProjects: () => void;
}

export function Header({
  isDark,
  onToggleTheme,
  activeView,
  onNavigateLanding,
  onNavigateProjects,
}: HeaderProps) {
  const [navOpen, setNavOpen] = useState(false);

  function handleSectionClick(e: MouseEvent<HTMLAnchorElement>, hash: string) {
    setNavOpen(false);
    if (activeView === 'projects') {
      e.preventDefault();
      onNavigateLanding(hash);
    }
  }

  function handleProjectsClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    setNavOpen(false);
    onNavigateProjects();
  }

  return (
    <header className="bar">
      <a className="brand" href="#home" onClick={(e) => handleSectionClick(e, '#home')}>
        Olusegun Samson
      </a>
      <div className="tools">
        <button
          className="theme"
          type="button"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
        >
          <Icon name={isDark ? '#i-sun' : '#i-moon'} />
        </button>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={navOpen}
          aria-controls="nav"
          aria-label={navOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setNavOpen((prev) => !prev)}
        >
          <Icon name={navOpen ? '#i-x' : '#i-menu'} />
        </button>
      </div>
      <nav id="nav" aria-label="Main" className={navOpen ? 'open' : undefined}>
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
    </header>
  );
}
