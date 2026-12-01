import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/portfolioData';
import { Icon } from './Icon';

interface HeroSectionProps {
  hidden: boolean;
  reducedMotion: boolean;
}

export function HeroSection({ hidden, reducedMotion }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || hidden) return;

    let timer: number | undefined;

    const startCycle = () => {
      if (timer) window.clearInterval(timer);
      timer = undefined;
      if (document.hidden || reducedMotion || hidden) return;
      timer = window.setInterval(() => {
        setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      }, 4600);
    };

    startCycle();
    document.addEventListener('visibilitychange', startCycle);
    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', startCycle);
    };
  }, [reducedMotion, hidden]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reducedMotion) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      hero.style.setProperty('--mx', cx.toFixed(3));
      hero.style.setProperty('--my', cy.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  return (
    <div className="story" id="home" hidden={hidden}>
      <div className="stage">
        <section className="hero-layer" ref={heroRef} aria-label="Introduction">
          <div className="hero-bg" aria-hidden="true">
            <div className="hw-slides">
              {HERO_SLIDES.map((slide, i) => (
                <img
                  key={slide.src}
                  className={`hw-slide${i === activeSlide ? ' is-active' : ''}`}
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>
            <div className="hero-scrim" />
          </div>
          <div className="wrap hero-in">
            <div className="hero-copy">
              <p className="kicker">
                Technology Enthusiast <span aria-hidden="true">&middot;</span> Lifelong Learner
              </p>
              <h1>
                Hello, I&apos;m <span className="hero-name">Olusegun Samson</span>
              </h1>
              <p className="lead">
                Passionate about technology, education, personal development, business and faith—sharing knowledge and
                building web skills that help people grow.
              </p>
              <div className="hero-actions">
                <a className="btn hero-btn-primary" href="#contact">
                  Contact me <Icon name="#i-arrow" />
                </a>
                <a className="btn hero-btn-secondary" href="#skills">
                  Explore skills
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
