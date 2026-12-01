import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectsView } from './components/ProjectsView';
import { SkillDeck } from './components/SkillDeck';
import { SvgSprite } from './components/SvgSprite';
import { TopicDialog } from './components/TopicDialog';
import { EDUCATIONAL_SKILLS, TECHNICAL_SKILLS } from './data/portfolioData';
import type { ThemePreference } from './types';

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function getInitialView(): 'landing' | 'projects' {
  if (typeof window === 'undefined') return 'landing';
  if (window.location.hash === '#projects' || window.location.pathname === '/projects') {
    return 'projects';
  }
  return 'landing';
}

function getInitialTheme(): ThemePreference {
  try {
    const t = localStorage.getItem('theme');
    if (t === 'dark' || t === 'light') return t;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function App() {
  const [activeView, setActiveView] = useState<'landing' | 'projects'>(getInitialView);
  const [themePref, setThemePref] = useState<ThemePreference>(getInitialTheme);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );
  const [topicIndex, setTopicIndex] = useState<number | null>(null);
  const [eduSelect, setEduSelect] = useState<{ index: number; nonce: number } | null>(null);
  const pendingHashRef = useRef<string | null>(null);

  const isDark = themePref ? themePref === 'dark' : systemDark;

  useEffect(() => {
    document.documentElement.classList.add('js');
    if (themePref) {
      document.documentElement.dataset.theme = themePref;
    }
  }, [themePref]);

  useEffect(() => {
    const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onDarkChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqDark.addEventListener('change', onDarkChange);
    mqMotion.addEventListener('change', onMotionChange);
    return () => {
      mqDark.removeEventListener('change', onDarkChange);
      mqMotion.removeEventListener('change', onMotionChange);
    };
  }, []);

  const syncScrollVisuals = useCallback(() => {
    const doc = document.documentElement;
    const scrollBar = document.getElementById('scroll-progress-bar');
    if (scrollBar) {
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp((window.scrollY || doc.scrollTop || 0) / max, 0, 1) : 0;
      scrollBar.style.setProperty('--scroll-p', p.toFixed(4));
    }

    if (reducedMotion) return;

    const mainEl = document.querySelector('main');
    const foot = document.querySelector('.foot') as HTMLElement | null;
    const mark = document.querySelector('.mark') as HTMLElement | null;
    if (mainEl && foot && mark && foot.offsetHeight > 0) {
      const p = clamp(1 - (mainEl.getBoundingClientRect().bottom - window.innerHeight) / foot.offsetHeight, 0, 1);
      mark.style.setProperty('--rise', `${((1 - p) * 12).toFixed(1)}%`);
    }

    const vh = window.innerHeight;
    if (vh > 0) {
      document.querySelectorAll<HTMLElement>('.sheet').forEach((s) => {
        if (s.hidden) return;
        const top = s.getBoundingClientRect().top;
        s.style.setProperty('--rp', clamp((vh - top) / (vh * 0.6), 0, 1).toFixed(3));
        let prev = s.previousElementSibling as HTMLElement | null;
        while (prev && prev.hidden) prev = prev.previousElementSibling as HTMLElement | null;
        if (prev) {
          prev.style.setProperty('--dim', (1 - 0.35 * clamp((vh - top) / vh, 0, 1)).toFixed(3));
        }
      });
    }
  }, [reducedMotion]);

  useEffect(() => {
    let raf = 0;
    const schedule = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          syncScrollVisuals();
        });
      }
    };

    syncScrollVisuals();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [syncScrollVisuals, activeView]);

  useEffect(() => {
    if (activeView === 'landing' && pendingHashRef.current) {
      const hash = pendingHashRef.current;
      pendingHashRef.current = null;
      requestAnimationFrame(() => {
        const targetEl = document.querySelector(hash);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'auto' });
        }
        syncScrollVisuals();
      });
    } else if (activeView === 'projects') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      syncScrollVisuals();
    }
  }, [activeView, syncScrollVisuals]);

  useEffect(() => {
    const syncFromUrl = () => {
      if (window.location.hash === '#projects' || window.location.pathname === '/projects') {
        setActiveView('projects');
      } else {
        setActiveView('landing');
        if (window.location.hash) {
          pendingHashRef.current = window.location.hash;
        }
      }
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  function handleToggleTheme() {
    const next: ThemePreference = isDark ? 'light' : 'dark';
    setThemePref(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // ignore storage errors
    }
  }

  function handleNavigateProjects() {
    setActiveView('projects');
    if (window.location.hash !== '#projects') {
      try {
        history.pushState(null, '', '#projects');
      } catch {
        window.location.hash = 'projects';
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleNavigateLanding(targetHash: string) {
    const nextHash = targetHash || '#home';
    if (activeView === 'projects') {
      pendingHashRef.current = nextHash;
      setActiveView('landing');
    } else {
      const targetEl = document.querySelector(nextHash);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
    try {
      history.pushState(null, '', nextHash);
    } catch {
      window.location.hash = nextHash;
    }
  }

  function handleJumpToSkill(index: number) {
    setTopicIndex(null);
    setEduSelect({ index, nonce: Date.now() });
    const skillsEl = document.getElementById('skills');
    if (skillsEl) {
      skillsEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  const isProjects = activeView === 'projects';

  return (
    <>
      <SvgSprite />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="scroll-progress" aria-hidden="true">
        <i id="scroll-progress-bar" />
      </div>

      <Header
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        activeView={activeView}
        onNavigateLanding={handleNavigateLanding}
        onNavigateProjects={handleNavigateProjects}
      />

      <main id="main">
        <HeroSection hidden={isProjects} reducedMotion={reducedMotion} />

        <section className="sec sheet" id="skills" hidden={isProjects}>
          <div className="wrap">
            <h2>My skills and interests</h2>
            <SkillDeck
              title="Educational and knowledge-sharing skills"
              cards={EDUCATIONAL_SKILLS}
              reducedMotion={reducedMotion}
              externalSelect={eduSelect}
            />
            <SkillDeck
              title="Technical skills"
              cards={TECHNICAL_SKILLS}
              hasGap
              reducedMotion={reducedMotion}
            />
          </div>
        </section>

        <ContactSection
          hidden={isProjects}
          reducedMotion={reducedMotion}
          onOpenTopic={(index) => setTopicIndex(index)}
        />

        <ProjectsView
          hidden={!isProjects}
          onBackToPortfolio={() => handleNavigateLanding('#home')}
        />
      </main>

      <TopicDialog
        topicIndex={topicIndex}
        onClose={() => setTopicIndex(null)}
        onJumpToSkill={handleJumpToSkill}
      />

      <Footer
        activeView={activeView}
        onNavigateLanding={handleNavigateLanding}
        onNavigateProjects={handleNavigateProjects}
      />
    </>
  );
}

export default App;
