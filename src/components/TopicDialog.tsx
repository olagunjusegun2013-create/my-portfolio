import { useEffect, useRef } from 'react';
import { EDUCATIONAL_SKILLS } from '../data/portfolioData';
import { Icon } from './Icon';

interface TopicDialogProps {
  topicIndex: number | null;
  onClose: () => void;
  onJumpToSkill: (index: number) => void;
}

export function TopicDialog({ topicIndex, onClose, onJumpToSkill }: TopicDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (topicIndex !== null) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [topicIndex]);

  const card = topicIndex !== null ? EDUCATIONAL_SKILLS[topicIndex] : null;

  return (
    <dialog
      ref={dialogRef}
      className="topic-dialog"
      id="topic-dialog"
      aria-labelledby="td-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="td-card">
        <div className="td-top">
          <span className="td-badge">
            <Icon name={card?.icon ?? '#i-code'} />
            <span id="td-focus">{card?.focusValue ?? 'Topic'}</span>
          </span>
          <button
            type="button"
            className="td-close"
            id="td-close"
            aria-label="Close details"
            onClick={onClose}
          >
            <Icon name="#i-x" />
          </button>
        </div>
        <h3 id="td-title">{card?.title ?? ''}</h3>
        <p id="td-desc">{card?.fullText ?? ''}</p>
        <ul className="dd-tags" id="td-tags">
          {card?.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="td-actions">
          <button
            type="button"
            className="btn"
            id="td-jump"
            onClick={() => {
              if (topicIndex !== null) {
                onJumpToSkill(topicIndex);
              }
            }}
          >
            See in skills section <Icon name="#i-arrow" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
