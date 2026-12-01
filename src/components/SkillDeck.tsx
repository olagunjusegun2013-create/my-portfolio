import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { SkillCard } from '../types';
import { Icon } from './Icon';

interface SkillDeckProps {
  title: string;
  cards: SkillCard[];
  hasGap?: boolean;
  reducedMotion: boolean;
  externalSelect?: { index: number; nonce: number } | null;
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function SkillDeck({
  title,
  cards,
  hasGap = false,
  reducedMotion,
  externalSelect = null,
}: SkillDeckProps) {
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const deckRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wrapRefs = useRef<(HTMLDivElement | null)[]>([]);

  const n = cards.length;
  const activeCard = cards[active];

  useEffect(() => {
    if (!externalSelect) return;
    const idx = ((externalSelect.index % n) + n) % n;
    setExpanded(false);
    setActive(idx);
    setDetailOpen(true);
    setFlipped(true);
  }, [externalSelect, n]);

  useEffect(() => {
    wrapRefs.current.forEach((w, idx) => {
      if (!w || idx !== active) {
        if (w) {
          w.classList.remove('live-tilt');
          w.style.setProperty('--rx', '0deg');
          w.style.setProperty('--ry', '0deg');
        }
      }
    });
  }, [active, expanded]);

  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [detailOpen, expanded, active]);

  function go(nextIndex: number, forceFlip?: boolean) {
    const idx = ((nextIndex % n) + n) % n;
    const shouldFlip = typeof forceFlip === 'boolean' ? forceFlip : detailOpen;
    setActive(idx);
    if (shouldFlip) setDetailOpen(true);
    setFlipped(shouldFlip);
  }

  function handleCardClick(index: number) {
    if (index === active) {
      setFlipped((prev) => !prev);
      setDetailOpen(true);
    } else {
      go(index, true);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + 1);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion || e.pointerType === 'touch' || expanded) return;
    const s = slotRefs.current[active];
    const w = wrapRefs.current[active];
    if (!s || !w) return;
    const r = s.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width - 0.5, -1, 1);
    const y = clamp((e.clientY - r.top) / r.height - 0.5, -1, 1);
    w.classList.add('live-tilt');
    w.style.setProperty('--ry', `${(x * 14).toFixed(1)}deg`);
    w.style.setProperty('--rx', `${(-y * 10).toFixed(1)}deg`);
  }

  function handlePointerLeave() {
    wrapRefs.current.forEach((w) => {
      if (!w) return;
      w.classList.remove('live-tilt');
      w.style.setProperty('--rx', '0deg');
      w.style.setProperty('--ry', '0deg');
    });
  }

  const liveAnnouncement = `${activeCard.title}, ${active + 1} of ${n}${flipped ? ', details shown' : ''}`;

  return (
    <>
      <div className={hasGap ? 'deck-head gap' : 'deck-head'}>
        <h3 className="deck-h">{title}</h3>
        <button
          className="deck-mode"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? 'Card deck view' : 'Show all details'}
        </button>
      </div>

      <div
        ref={deckRef}
        className={`deck${expanded ? ' is-expanded' : ''}`}
        data-deck=""
        role="group"
        aria-roledescription="carousel"
        aria-label={title}
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <button
          className="nav prev"
          type="button"
          aria-label="Previous card"
          onClick={() => go(active - 1)}
        >
          <Icon name="#i-left" />
        </button>

        {cards.map((card, i) => {
          const d = ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
          const absD = Math.abs(d);
          const isCurrent = i === active;
          const isFlipped = isCurrent && flipped;

          return (
            <div
              key={card.id}
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
              className={`slot ${card.accent}${isCurrent ? ' active' : ''}${isFlipped ? ' flipped' : ''}`}
              style={{ '--d': d, '--abs': absD } as CSSProperties}
            >
              <div
                className="wrap3d"
                ref={(el) => {
                  wrapRefs.current[i] = el;
                }}
              >
                <div className="face front">
                  <Icon name={card.icon} className="ic top" />
                  <div className="mid">
                    <h4>{card.title}</h4>
                    <p className="sub">Click to show details</p>
                  </div>
                  <dl className="meta">
                    <div>
                      <dt>{card.focusLabel}</dt>
                      <dd>{card.focusValue}</dd>
                    </div>
                    <div>
                      <dt>{card.secondLabel}</dt>
                      <dd>{card.secondValue}</dd>
                    </div>
                  </dl>
                </div>

                <div className="face back">
                  <Icon name={card.icon} className="ic top" />
                  <div className="mid">
                    <h4>{card.title}</h4>
                    <p>{card.backSummary}</p>
                    {typeof card.level === 'number' && (
                      <div
                        className="meter"
                        role="img"
                        aria-label="Skill level, early stage"
                        style={{ '--lv': card.level } as CSSProperties}
                      >
                        <i />
                      </div>
                    )}
                  </div>
                  <dl className="meta">
                    <div>
                      <dt>{card.focusLabel}</dt>
                      <dd>{card.focusValue}</dd>
                    </div>
                    <div>
                      <dt>Card</dt>
                      <dd>
                        {i + 1} / {n}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="detail-full">
                  <p className="dd-text">{card.fullText}</p>
                  {card.progressLabel && typeof card.level === 'number' && (
                    <div className="dd-meter">
                      <span>{card.progressLabel}</span>
                      <div
                        className="meter"
                        role="img"
                        aria-label="Skill level, early stage"
                        style={{ '--lv': card.level } as CSSProperties}
                      >
                        <i />
                      </div>
                    </div>
                  )}
                  <ul className="dd-tags">
                    {card.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                className="hit"
                type="button"
                tabIndex={isCurrent ? 0 : -1}
                aria-pressed={isFlipped}
                aria-label={`${card.title}: show details`}
                onClick={() => handleCardClick(i)}
              />
            </div>
          );
        })}

        <button
          className="nav next"
          type="button"
          aria-label="Next card"
          onClick={() => go(active + 1)}
        >
          <Icon name="#i-right" />
        </button>
        <p className="live" aria-live="polite">
          {liveAnnouncement}
        </p>
      </div>

      <div className="deck-detail" hidden={!detailOpen || expanded} aria-live="polite">
        {detailOpen && !expanded && (
          <>
            <div className="dd-head">
              <div className="dd-meta">
                <span className="dd-badge">
                  <Icon name={activeCard.icon} />
                  {activeCard.focusLabel}: {activeCard.focusValue}
                </span>
                <span className="dd-badge">
                  {activeCard.secondLabel}: {activeCard.secondValue}
                </span>
              </div>
              <button
                type="button"
                className="dd-close"
                aria-label="Close card details"
                onClick={() => {
                  setDetailOpen(false);
                  setFlipped(false);
                }}
              >
                <Icon name="#i-x" />
              </button>
            </div>
            <h4>{activeCard.title}</h4>
            <p className="dd-text">{activeCard.fullText}</p>
            {activeCard.progressLabel && typeof activeCard.level === 'number' && (
              <div className="dd-meter">
                <span>{activeCard.progressLabel}</span>
                <div
                  className="meter"
                  role="img"
                  aria-label="Skill level, early stage"
                  style={{ '--lv': activeCard.level } as CSSProperties}
                >
                  <i />
                </div>
              </div>
            )}
            <ul className="dd-tags">
              {activeCard.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="dd-foot">
              <span className="dd-meta">
                Card {active + 1} of {n}
              </span>
              <div className="dd-nav">
                <button type="button" className="dd-btn" onClick={() => go(active - 1, true)}>
                  Previous
                </button>
                <button type="button" className="dd-btn" onClick={() => go(active + 1, true)}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
