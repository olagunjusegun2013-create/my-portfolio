import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { INITIAL_PROJECTS } from '../data/portfolioData';
import type { AccentKey, Project } from '../types';
import { Icon } from './Icon';

interface ProjectsViewProps {
  hidden: boolean;
  onBackToPortfolio: () => void;
}

const PROJ_KEY = 'portfolio_projects_v1';
const CATEGORIES = ['All', 'Web Development', 'Technology', 'Education', 'Business', 'Other'] as const;
const ACCENTS: { key: AccentKey; label: string }[] = [
  { key: 'c1', label: 'Ocean blue' },
  { key: 'c2', label: 'Charcoal' },
  { key: 'c3', label: 'Forest green' },
  { key: 'c4', label: 'Slate gray' },
  { key: 'c5', label: 'Deep navy' },
];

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

function safeCoverSrc(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (
    /^\/src\/assets\/images\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|gif)$/i.test(trimmed) &&
    !trimmed.includes('..')
  ) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return safeHref(trimmed);
}

function loadInitialProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJ_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Project[];
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_PROJECTS;
}

export function ProjectsView({ hidden, onBackToPortfolio }: ProjectsViewProps) {
  const [projects, setProjects] = useState<Project[]>(loadInitialProjects);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<'newest' | 'oldest' | 'az'>('newest');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Form modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pfTitle, setPfTitle] = useState('');
  const [pfCategory, setPfCategory] = useState('Web Development');
  const [pfDate, setPfDate] = useState('');
  const [pfSummary, setPfSummary] = useState('');
  const [pfTools, setPfTools] = useState('');
  const [pfNotes, setPfNotes] = useState('');
  const [pfLive, setPfLive] = useState('');
  const [pfRepo, setPfRepo] = useState('');
  const [pfCoverInput, setPfCoverInput] = useState('');
  const [uploadedCoverData, setUploadedCoverData] = useState('');
  const [selectedAccent, setSelectedAccent] = useState<AccentKey>('c1');
  const [pfError, setPfError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // View modal state
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pfDialogRef = useRef<HTMLDialogElement>(null);
  const pvDialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PROJ_KEY, JSON.stringify(projects));
    } catch {
      // ignore storage quota issues
    }
    window.dispatchEvent(new Event('resize'));
  }, [projects]);

  useEffect(() => {
    const dialog = pfDialogRef.current;
    if (!dialog) return;
    if (formOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [formOpen]);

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

  function openFormDialog(proj: Project | null) {
    setPfError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (proj) {
      setEditingId(proj.id);
      setPfTitle(proj.title || '');
      setPfCategory(proj.category || 'Web Development');
      setPfDate(proj.completedAt || '');
      setPfSummary(proj.summary || '');
      setPfTools(Array.isArray(proj.tools) ? proj.tools.join(', ') : '');
      setPfNotes(proj.notes || '');
      setPfLive(proj.liveUrl || '');
      setPfRepo(proj.repoUrl || '');
      const isUploaded = Boolean(proj.coverImage && proj.coverImage.startsWith('data:image/'));
      setUploadedCoverData(isUploaded ? proj.coverImage : '');
      setPfCoverInput(isUploaded ? '' : proj.coverImage || '');
      setSelectedAccent(proj.accent || 'c1');
    } else {
      setEditingId(null);
      setPfTitle('');
      setPfCategory('Web Development');
      setPfDate(new Date().toISOString().slice(0, 7));
      setPfSummary('');
      setPfTools('');
      setPfNotes('');
      setPfLive('');
      setPfRepo('');
      setUploadedCoverData('');
      setPfCoverInput('');
      setSelectedAccent('c1');
    }
    setFormOpen(true);
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxW = 960;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setUploadedCoverData(canvas.toDataURL('image/jpeg', 0.82));
        setPfCoverInput('');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = pfTitle.trim();
    const summary = pfSummary.trim();
    if (!title || !summary) {
      setPfError('Please provide both a project title and a short description of what you built.');
      return;
    }

    setIsSaving(true);
    setPfError('');

    const coverImage = uploadedCoverData || safeCoverSrc(pfCoverInput);
    const payload = {
      title,
      category: pfCategory || 'Web Development',
      completedAt: pfDate || new Date().toISOString().slice(0, 7),
      summary,
      tools: pfTools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      notes: pfNotes.trim(),
      liveUrl: safeHref(pfLive),
      repoUrl: safeHref(pfRepo),
      coverImage,
      accent: selectedAccent,
    };

    if (editingId) {
      setProjects((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...payload, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
      setBrokenImages((prev) => {
        const next = { ...prev };
        delete next[editingId];
        return next;
      });
    } else {
      const newProject: Project = {
        id: `proj-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        ...payload,
      };
      setProjects((prev) => [newProject, ...prev]);
    }

    setIsSaving(false);
    setFormOpen(false);
  }

  function handleDeleteProject() {
    if (!viewingId) return;
    const target = viewingId;
    setProjects((prev) => prev.filter((p) => p.id !== target));
    setConfirmDelete(false);
    setViewingId(null);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'olusegun-samson-projects.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const coverPreviewSrc = uploadedCoverData || safeCoverSrc(pfCoverInput);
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
                A dedicated space to keep, showcase, and revisit completed builds.{' '}
                <span aria-hidden="true">&middot;</span>{' '}
                <span className="proj-count" id="proj-count">
                  {totalCount === 1 ? '1 project' : `${totalCount} projects`}
                </span>
              </p>
            </div>
            <div className="proj-head-actions">
              <button
                className="deck-mode"
                type="button"
                id="proj-export-btn"
                disabled={totalCount === 0}
                onClick={handleExportJson}
              >
                Export JSON
              </button>
              <button
                className="btn"
                type="button"
                id="proj-add-btn"
                onClick={() => openFormDialog(null)}
              >
                <Icon name="#i-plus" />
                Add project
              </button>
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
                      onClick={() => {
                        setConfirmDelete(false);
                        setViewingId(p.id);
                      }}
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
                      <button
                        type="button"
                        className="proj-icon-btn"
                        aria-label={`Edit ${p.title}`}
                        onClick={() => openFormDialog(p)}
                      >
                        <Icon name="#i-edit" />
                      </button>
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
            <h3 id="proj-empty-title">
              {totalCount === 0 ? 'No finished projects yet' : 'No matching projects'}
            </h3>
            <p id="proj-empty-desc">
              {totalCount === 0
                ? 'Save your completed websites, tools, and creative builds here to keep everything organized in one place.'
                : 'Try choosing another category or clearing your search filter.'}
            </p>
            <div className="proj-empty-actions">
              <button
                className="btn"
                type="button"
                id="proj-empty-add"
                onClick={() => openFormDialog(null)}
              >
                <Icon name="#i-plus" />
                Add finished project
              </button>
              <button
                className="deck-mode"
                type="button"
                id="proj-empty-reset"
                hidden={totalCount === 0}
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
        ref={pfDialogRef}
        className="topic-dialog proj-dialog"
        id="proj-form-dialog"
        aria-labelledby="pf-heading"
        onClose={() => setFormOpen(false)}
        onClick={(e) => {
          if (e.target === pfDialogRef.current) setFormOpen(false);
        }}
      >
        <form className="td-card proj-form" id="proj-form" noValidate onSubmit={handleFormSubmit}>
          <div className="td-top">
            <span className="td-badge">
              <Icon name="#i-folder" />
              <span id="pf-mode-label">{editingId ? 'Edit project' : 'New entry'}</span>
            </span>
            <button
              type="button"
              className="td-close"
              id="pf-close"
              aria-label="Close project form"
              onClick={() => setFormOpen(false)}
            >
              <Icon name="#i-x" />
            </button>
          </div>
          <h3 id="pf-heading">{editingId ? 'Update finished project' : 'Add finished project'}</h3>

          <div className="pf-grid">
            <label className="pf-field pf-span2" htmlFor="pf-title">
              <span>Project title *</span>
              <input
                id="pf-title"
                name="title"
                maxLength={120}
                placeholder="e.g. Responsive Landing Page"
                required
                value={pfTitle}
                onChange={(e) => setPfTitle(e.target.value)}
              />
            </label>

            <label className="pf-field" htmlFor="pf-category">
              <span>Category</span>
              <select
                id="pf-category"
                name="category"
                value={pfCategory}
                onChange={(e) => setPfCategory(e.target.value)}
              >
                <option value="Web Development">Web Development</option>
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
                <option value="Business">Business</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="pf-field" htmlFor="pf-date">
              <span>Completed date</span>
              <input
                id="pf-date"
                name="completedAt"
                type="month"
                value={pfDate}
                onChange={(e) => setPfDate(e.target.value)}
              />
            </label>

            <label className="pf-field pf-span2" htmlFor="pf-summary">
              <span>What you built *</span>
              <textarea
                id="pf-summary"
                name="summary"
                rows={3}
                maxLength={1000}
                placeholder="Describe the project, its goal, and what makes it complete..."
                required
                value={pfSummary}
                onChange={(e) => setPfSummary(e.target.value)}
              />
            </label>

            <label className="pf-field pf-span2" htmlFor="pf-tools">
              <span>Tools &amp; technologies (comma-separated)</span>
              <input
                id="pf-tools"
                name="tools"
                maxLength={300}
                placeholder="e.g. HTML5, CSS3, JavaScript"
                value={pfTools}
                onChange={(e) => setPfTools(e.target.value)}
              />
            </label>

            <label className="pf-field pf-span2" htmlFor="pf-notes">
              <span>Key notes or lessons learned (optional)</span>
              <textarea
                id="pf-notes"
                name="notes"
                rows={2}
                maxLength={2000}
                placeholder="Any takeaways or highlights you want to remember..."
                value={pfNotes}
                onChange={(e) => setPfNotes(e.target.value)}
              />
            </label>

            <label className="pf-field" htmlFor="pf-live">
              <span>Live URL (optional)</span>
              <input
                id="pf-live"
                name="liveUrl"
                type="url"
                maxLength={500}
                placeholder="https://example.com"
                value={pfLive}
                onChange={(e) => setPfLive(e.target.value)}
              />
            </label>

            <label className="pf-field" htmlFor="pf-repo">
              <span>Source / Repo URL (optional)</span>
              <input
                id="pf-repo"
                name="repoUrl"
                type="url"
                maxLength={500}
                placeholder="https://github.com/..."
                value={pfRepo}
                onChange={(e) => setPfRepo(e.target.value)}
              />
            </label>

            <div className="pf-field pf-span2">
              <span>Cover image (optional URL or upload)</span>
              <div className="pf-cover-row">
                <input
                  id="pf-cover"
                  name="coverImage"
                  type="text"
                  placeholder="https://... or upload an image"
                  value={pfCoverInput}
                  onChange={(e) => {
                    setUploadedCoverData('');
                    setPfCoverInput(e.target.value);
                  }}
                />
                <label className="dd-btn pf-upload-btn" htmlFor="pf-file">
                  Upload image
                </label>
                <input
                  ref={fileInputRef}
                  id="pf-file"
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  className="dd-btn"
                  id="pf-clear-cover"
                  hidden={!coverPreviewSrc}
                  onClick={() => {
                    setUploadedCoverData('');
                    setPfCoverInput('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                >
                  Clear
                </button>
              </div>
              <div className="pf-cover-preview" id="pf-cover-preview" hidden={!coverPreviewSrc}>
                {coverPreviewSrc && (
                  <img
                    id="pf-cover-img"
                    src={coverPreviewSrc}
                    alt="Selected project cover preview"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            </div>

            <div className="pf-field pf-span2">
              <span>Card style</span>
              <div className="pf-accents" id="pf-accents" role="radiogroup" aria-label="Card color theme">
                {ACCENTS.map((acc) => {
                  const selected = selectedAccent === acc.key;
                  return (
                    <button
                      key={acc.key}
                      type="button"
                      className={`pf-swatch ${acc.key}${selected ? ' is-selected' : ''}`}
                      aria-label={acc.label}
                      aria-checked={selected}
                      onClick={() => setSelectedAccent(acc.key)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <p className="pf-error" id="pf-error" role="alert" hidden={!pfError}>
            {pfError}
          </p>

          <div className="td-actions pf-actions">
            <button type="button" className="dd-btn" id="pf-cancel" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn" id="pf-save" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save project'}
            </button>
          </div>
        </form>
      </dialog>

      <dialog
        ref={pvDialogRef}
        className="topic-dialog proj-view-dialog"
        id="proj-view-dialog"
        aria-labelledby="pv-title"
        onClose={() => {
          setConfirmDelete(false);
          setViewingId(null);
        }}
        onClick={(e) => {
          if (e.target === pvDialogRef.current) {
            setConfirmDelete(false);
            setViewingId(null);
          }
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
              onClick={() => {
                setConfirmDelete(false);
                setViewingId(null);
              }}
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
          <div className="pv-footer">
            <div className="pv-manage" id="pv-manage" hidden={confirmDelete}>
              <button
                type="button"
                className="dd-btn"
                id="pv-edit"
                onClick={() => {
                  const current = viewingProject;
                  setViewingId(null);
                  setConfirmDelete(false);
                  if (current) openFormDialog(current);
                }}
              >
                <Icon name="#i-edit" />
                Edit
              </button>
              <button
                type="button"
                className="dd-btn pv-del-btn"
                id="pv-del"
                onClick={() => setConfirmDelete(true)}
              >
                <Icon name="#i-trash" />
                Delete
              </button>
            </div>
            <div className="pv-confirm" id="pv-confirm" hidden={!confirmDelete}>
              <span>Remove this project?</span>
              <button
                type="button"
                className="dd-btn pv-del-confirm"
                id="pv-del-yes"
                onClick={handleDeleteProject}
              >
                Yes, remove
              </button>
              <button
                type="button"
                className="dd-btn"
                id="pv-del-no"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
