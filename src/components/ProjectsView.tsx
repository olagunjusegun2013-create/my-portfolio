import { useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_PROJECTS } from '../data/portfolioData';
import type { Project } from '../types';
import { Icon } from './Icon';

interface ProjectsViewProps {
  hidden: boolean;
  onBackToPortfolio: () => void;
}

const CATEGORIES = ['All', 'Web Development', 'Technology', 'Education', 'Business', 'Other'] as const;

function categoryIcon(cat: string): string {
  if (cat === 'Education') return '#i-cap';
  if (cat === 'Business') return '#i-brief';
  if (cat === 'Web Development' || cat === 'Technology') return '#i-code';
  return '#i-folder';
}

function formatMonth(val: string): string {
  if (!val) return 'Completed';
  const parts = String(val).split('-');
  if (parts.length === 2) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = parseInt(parts[1], 10) - 1;
    if (months[m]) return `${months[m]} ${parts[0]}`;
  }
  return val;
}

function safeHref(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
}

export function ProjectsView({ hidden, onBackToPortfolio }: ProjectsViewProps) {
  const projects: Project[] = INITIAL_PROJECTS;
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<'newest' | 'oldest' | 'az'>('newest');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [viewingId, setViewingId] = useState<string | null>(null);

  const pvDialogRef = useRef<HTMLDialogElement>(null);

  const viewingProject = useMemo(
    () => projects.find((p) => p.id === viewingId) ?? null,
    [projects, viewingId],
  );

  useEffect(() => {
    const dialog = pvDialogRef.current;
    if (!dialog) return;
    if (viewingProject) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [viewingProject]);

  const visibleProjects = useMemo(() => {
    const list = projects.filter((p) => {
      if (activeFilter !== 'All' && p.category !== activeFilter) return false;
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      const hay = [p.title, p.category, p.summary, p.notes, ...(p.tools || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });

    list.sort((a, b) => {
      if (sortMode === 'az') return (a.title || '').localeCompare(b.title || '');
      const da = (a.completedAt || a.createdAt || '').toString();
      const db = (b.completedAt || b.createdAt || '').toString();
      return sortMode === 'oldest' ? da.localeCompare(db) : db.localeCompare(da);
    });
    return list;
  }, [projects, activeFilter, searchTerm, sortMode]);

  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [visibleProjects.length, hidden]);

  const totalCount = projects.length;
  const viewLiveHref = viewingProject ? safeHref(viewingProject.liveUrl) : '';
  const viewRepoHref = viewingProject ? safeHref(viewingProject.repoUrl) : '';

  return (
    <>
      <section className="sec proj-page" id="projects" aria-labelledby="projects-heading" hidden={hidden}>
        <div className="wrap">
          <div className="proj-head">
            <div className="proj-title-group">
              <button
                className="dd-btn proj-back-btn"
                type="button"
                id="proj-back-btn"
                onClick={onBackToPortfolio}
              >
                <Icon name="#i-left" />
                Back to portfolio
              </button>
              <h2 id="projects-heading">Finished projects</h2>
              <p className="proj-sub">
                A showcase of completed builds, web applications, and digital products.{' '}
                <span aria-hidden="true">&middot;</span>{' '}
                <span className="proj-count" id="proj-count">
                  {totalCount === 1 ? '1 project' : `${totalCount} projects`}
                </span>
              </p>
            </div>
          </div>

          <div className="proj-toolbar">
            <div className="proj-filters" id="proj-filters" role="group" aria-label="Filter projects by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`proj-filter${activeFilter === cat ? ' is-active' : ''}`}
                  onClick={() => setActiveFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="proj-controls">
              <label className="proj-search-wrap" htmlFor="proj-search">
                <Icon name="#i-search" />
                <input
                  id="proj-search"
                  type="search"
                  placeholder="Search projects..."
                  autoComplete="off"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </label>
              <label className="sr-only" htmlFor="proj-sort">
                Sort projects
              </label>
              <select
                id="proj-sort"
                className="proj-sort"
                aria-label="Sort projects"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as 'newest' | 'oldest' | 'az')}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="az">Title A&ndash;Z</option>
              </select>
            </div>
          </div>

          <div className="proj-grid" id="proj-grid" aria-live="polite" hidden={visibleProjects.length === 0}>
            {visibleProjects.map((p) => {
              const liveHref = safeHref(p.liveUrl);
              const repoHref = safeHref(p.repoUrl);
              const showImg = Boolean(p.coverImage && !brokenImages[p.id]);

              return (
                <article key={p.id} className="proj-card">
                  <div className={`proj-cover ${p.accent || 'c1'}${showImg ? ' has-img' : ''}`}>
                    {showImg ? (
                      <img
                        src={p.coverImage}
                        alt={`${p.title} preview`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [p.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <div className="proj-cover-mark">
                        <Icon name={categoryIcon(p.category)} />
                        <span>{formatMonth(p.completedAt)}</span>
                      </div>
                    )}
                  </div>

                  <div className="proj-body">
                    <p className="proj-meta">
                      {p.category || 'Project'} &middot; {formatMonth(p.completedAt)} &middot; Completed
                    </p>
                    <h3 className="proj-title">{p.title}</h3>
                    <p className="proj-summary">{p.summary}</p>
                    {Array.isArray(p.tools) && p.tools.length > 0 && (
                      <p className="proj-tools-line">{p.tools.join(' · ')}</p>
                    )}
                  </div>

                  <div className="proj-foot">
                    <button
                      type="button"
                      className="dd-btn"
                      onClick={() => setViewingId(p.id)}
                    >
                      View details
                    </button>
                    <div className="proj-foot-links">
                      {liveHref && (
                        <a
                          className="proj-icon-btn"
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open live project for ${p.title}`}
                          title="Open live project"
                        >
                          <Icon name="#i-ext" />
                        </a>
                      )}
                      {repoHref && (
                        <a
                          className="proj-icon-btn"
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View source repository for ${p.title}`}
                          title="View on GitHub"
                        >
                          <Icon name="#i-code" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="proj-empty" id="proj-empty" hidden={visibleProjects.length > 0}>
            <div className="proj-empty-icon">
              <Icon name="#i-folder" />
            </div>
            <h3 id="proj-empty-title">No matching projects</h3>
            <p id="proj-empty-desc">Try choosing another category or clearing your search filter.</p>
            <div className="proj-empty-actions">
              <button
                className="deck-mode"
                type="button"
                id="proj-empty-reset"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchTerm('');
                }}
              >
                Show all projects
              </button>
            </div>
          </div>
        </div>
      </section>

      <dialog
        ref={pvDialogRef}
        className="topic-dialog proj-view-dialog"
        id="proj-view-dialog"
        aria-labelledby="pv-title"
        onClose={() => setViewingId(null)}
        onClick={(e) => {
          if (e.target === pvDialogRef.current) setViewingId(null);
        }}
      >
        <div className="td-card">
          <div className="td-top">
            <span className="td-badge">
              <Icon name="#i-folder" />
              <span id="pv-meta">
                {viewingProject
                  ? `${viewingProject.category || 'Project'} · ${formatMonth(viewingProject.completedAt)}`
                  : ''}
              </span>
            </span>
            <button
              type="button"
              className="td-close"
              id="pv-close"
              aria-label="Close project details"
              onClick={() => setViewingId(null)}
            >
              <Icon name="#i-x" />
            </button>
          </div>
          <div className="pv-cover" id="pv-cover" hidden={!viewingProject?.coverImage}>
            {viewingProject?.coverImage && (
              <img
                id="pv-img"
                src={viewingProject.coverImage}
                alt={`${viewingProject.title} preview`}
                referrerPolicy="no-referrer"
              />
            )}
          </div>
          <h3 id="pv-title">{viewingProject?.title ?? ''}</h3>
          <p id="pv-summary">{viewingProject?.summary ?? ''}</p>
          <div className="pv-notes-wrap" id="pv-notes-wrap" hidden={!viewingProject?.notes}>
            <strong className="pv-label">Notes &amp; takeaways</strong>
            <p id="pv-notes">{viewingProject?.notes ?? ''}</p>
          </div>
          <div
            className="pv-tools"
            id="pv-tools"
            hidden={!viewingProject?.tools || viewingProject.tools.length === 0}
          >
            {viewingProject?.tools?.length ? `Tools used: ${viewingProject.tools.join(' · ')}` : ''}
          </div>
          <div className="pv-links" id="pv-links" hidden={!viewLiveHref && !viewRepoHref}>
            {viewLiveHref && (
              <a className="btn" href={viewLiveHref} target="_blank" rel="noopener noreferrer">
                Open live project <Icon name="#i-ext" />
              </a>
            )}
            {viewRepoHref && (
              <a className="dd-btn" href={viewRepoHref} target="_blank" rel="noopener noreferrer">
                Source code <Icon name="#i-ext" />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
