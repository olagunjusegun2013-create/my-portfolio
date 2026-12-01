import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { TOPIC_BUTTONS } from '../data/portfolioData';
import { Icon } from './Icon';

interface ContactSectionProps {
  hidden: boolean;
  reducedMotion: boolean;
  onOpenTopic: (topicIndex: number) => void;
}

const DEFAULT_NOTE =
  'Please note: this contact form is a demonstration. It will not send messages until connected to a backend or an online form service.';

export function ContactSection({ hidden, reducedMotion, onOpenTopic }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState(DEFAULT_NOTE);

  const artRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const art = artRef.current;
    if (!art || reducedMotion) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = art.getBoundingClientRect();
      art.style.setProperty('--ax', `${(e.clientX - r.left).toFixed(0)}px`);
      art.style.setProperty('--ay', `${(e.clientY - r.top).toFixed(0)}px`);
      art.classList.add('glow');
    };

    const onLeave = () => {
      art.classList.remove('glow');
    };

    art.addEventListener('pointermove', onMove);
    art.addEventListener('pointerleave', onLeave);
    return () => {
      art.removeEventListener('pointermove', onMove);
      art.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;
    setNote(
      form.checkValidity()
        ? 'Thanks. This demo form has no backend yet, so nothing was sent.'
        : 'Please fill in your name, a valid email and a message.',
    );
  }

  return (
    <section className="panel sheet" id="contact" hidden={hidden}>
      <div className="wrap">
        <div className="split">
          <div className="c-left rv" style={{ '--k': 0 } as CSSProperties}>
            <div className="c-profile">
              <img
                className="c-avatar"
                src="/assets/aistudio/file_00000000b0f081f4a62acb88d3fd13e7_c7d5a7de.png"
                alt="Portrait of Olusegun Samson"
                referrerPolicy="no-referrer"
              />
              <div className="c-profile-meta">
                <strong className="c-profile-name">Olusegun Samson</strong>
                <span className="c-profile-role">Technology Enthusiast &middot; Lifelong Learner</span>
              </div>
            </div>
            <h2>Let&apos;s talk</h2>
            <p className="c-lead">You can contact me through the details below.</p>
            <ul className="details">
              <li>
                <Icon name="#i-phone" />
                <a href="tel:+2348035248655">+2348035248655</a>
              </li>
              <li>
                <Icon name="#i-mail" />
                <a href="mailto:olagunjusegun2013@gmail.com">olagunjusegun2013@gmail.com</a>
              </li>
            </ul>
            <a className="btn" href="mailto:olagunjusegun2013@gmail.com">
              Send an email <Icon name="#i-arrow" />
            </a>
          </div>

          <div className="c-art rv" ref={artRef} style={{ '--k': 1 } as CSSProperties}>
            <form className="form" id="form" ref={formRef} noValidate onSubmit={handleSubmit}>
              <label className="fcard rv" style={{ '--k': 2 } as CSSProperties} htmlFor="n">
                <span className="fi">
                  <Icon name="#i-user" />
                </span>
                <span className="fb">
                  <span className="fl">Your name</span>
                  <input
                    id="n"
                    name="name"
                    autoComplete="name"
                    placeholder="Type your name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </span>
              </label>

              <label className="fcard rv" style={{ '--k': 3 } as CSSProperties} htmlFor="e">
                <span className="fi">
                  <Icon name="#i-mail" />
                </span>
                <span className="fb">
                  <span className="fl">Your email</span>
                  <input
                    id="e"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </span>
              </label>

              <label className="fcard rv" style={{ '--k': 4 } as CSSProperties} htmlFor="m">
                <span className="fi">
                  <Icon name="#i-chat" />
                </span>
                <span className="fb">
                  <span className="fl">Your message</span>
                  <textarea
                    id="m"
                    name="message"
                    rows={3}
                    placeholder="How can I help?"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </span>
              </label>

              <button className="btn rv" style={{ '--k': 5 } as CSSProperties} type="submit">
                <Icon name="#i-send" />
                Send message
              </button>
              <p className="note rv" style={{ '--k': 5 } as CSSProperties} role="status" id="note">
                {note}
              </p>
            </form>
          </div>
        </div>

        <div className="trust rv" style={{ '--k': 5 } as CSSProperties}>
          <p>Topics I share knowledge on</p>
          <ul>
            {TOPIC_BUTTONS.map((topic) => (
              <li key={topic.index}>
                <button
                  type="button"
                  className="trust-btn"
                  onClick={() => onOpenTopic(topic.index)}
                >
                  <Icon name={topic.icon} />
                  {topic.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sky" aria-hidden="true">
        <i className="cloud" />
      </div>
    </section>
  );
}
