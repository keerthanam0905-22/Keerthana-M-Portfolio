import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import AnvayaDetailView from './AnvayaDetailView';
import CivicPulseDetailView from './CivicPulseDetailView';
import ManufacturingDetailView from './ManufacturingDetailView';
import QueueMindDetailView from './QueueMindDetailView';
import './ProjectDetailView.css';

const SCENES = [
  { id: 'dashboard', num: '01', label: 'Showcase', duration: 4800 },
  { id: 'tech', num: '02', label: 'Tech Stack', duration: 4600 },
  { id: 'story', num: '03', label: 'Architecture', duration: 5600 },
  { id: 'finale', num: '04', label: 'Highlights', duration: 0 },
];

function TechChipIcon({ name }) {
  const lower = name.toLowerCase();
  if (
    lower.includes('python') ||
    lower.includes('gemma') ||
    lower.includes('ollama') ||
    lower.includes('ml') ||
    lower.includes('ai') ||
    lower.includes('rag') ||
    lower.includes('nlp') ||
    lower.includes('scikit')
  ) {
    return (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="10" cy="10" r="6.5" />
        <path d="M10 3.5v13M3.5 10h13" strokeLinecap="round" />
      </svg>
    );
  }
  if (
    lower.includes('react') ||
    lower.includes('html') ||
    lower.includes('css') ||
    lower.includes('javascript') ||
    lower.includes('jinja') ||
    lower.includes('flask')
  ) {
    return (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path
          d="M6.5 6.5L3 10l3.5 3.5M13.5 6.5L17 10l-3.5 3.5M11.2 4.5l-2.4 11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="4" y="4" width="12" height="12" rx="2.5" />
      <path d="M7.5 10h5M10 7.5v5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Splits a description cleanly and applies a subtle animated highlight
 * to the first clause without altering any wording.
 */
function CinematicDescription({ text }) {
  if (!text) return null;
  const commaIdx = text.indexOf(',');
  const splitAt =
    commaIdx > 18 && commaIdx < 78 ? commaIdx : Math.min(text.length, 48);
  const firstPart = text.slice(0, splitAt);
  const restPart = text.slice(splitAt);

  return (
    <p className="cinema-editorial-body">
      <span className="cinema-phrase-highlight">{firstPart}</span>
      {restPart}
    </p>
  );
}

export default function ProjectDetailView({
  project,
  index = 0,
  onBackToReel,
}) {
  if (project.id === 'manufacturing-assistant') {
    return (
      <ManufacturingDetailView
        project={project}
        index={index}
        onBackToReel={onBackToReel}
      />
    );
  }

  if (project.id === 'anvaya') {
    return (
      <AnvayaDetailView
        project={project}
        index={index}
        onBackToReel={onBackToReel}
      />
    );
  }

  if (project.id === 'queuemind-ai') {
    return (
      <QueueMindDetailView
        project={project}
        index={index}
        onBackToReel={onBackToReel}
      />
    );
  }

  if (project.id === 'civicpulse') {
    return (
      <CivicPulseDetailView
        project={project}
        index={index}
        onBackToReel={onBackToReel}
      />
    );
  }

  if (project.id === 'skin-lesion-cnn') {
    return (
      <UpcomingProjectView
        project={project}
        index={index}
        onBackToReel={onBackToReel}
      />
    );
  }

  return (
    <StandardProjectDetailView
      project={project}
      index={index}
      onBackToReel={onBackToReel}
    />
  );
}

function UpcomingProjectView({ project, index = 0, onBackToReel }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onBackToReel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToReel]);

  const frameCode = `${String(index + 1).padStart(2, '0')}A`;

  return (
    <div
      className="cork-surface section-page upcoming-detail-page"
      data-section="projects"
    >
      <div className="section-container upcoming-detail-container">
        <div className="section-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <span className="section-badge">Frame {frameCode}</span>
        </div>

        <div className="upcoming-card-stage">
          <article className="paper-card upcoming-project-card">
            <PushPin />

            <div className="upcoming-card-top">
              <span className="upcoming-status-badge">UPCOMING PROJECT</span>
              <StarDoodle className="upcoming-star" />
            </div>

            <h2 className="upcoming-project-title">{project.title}</h2>

            <section className="upcoming-section">
              <h3 className="upcoming-section-heading">Problem Statement</h3>
              <p className="upcoming-problem-text">{project.problem}</p>
            </section>

            <section className="upcoming-section">
              <h3 className="upcoming-section-heading">What We Plan to Do</h3>
              <ul className="upcoming-plan-list">
                {(project.plannedApproach || []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}

function StandardProjectDetailView({ project, index = 0, onBackToReel }) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const touchStartXRef = useRef(null);

  const frameCode = `${String(index + 1).padStart(2, '0')}A`;
  const currentScene = SCENES[sceneIndex];
  const isMindEase = project.id === 'mindease';
  const isSmartBreath = project.id === 'smartbreath';
  const themeClass = isMindEase
    ? 'cinema-theme-emerald'
    : isSmartBreath
      ? 'cinema-theme-air'
      : '';

  const goToScene = useCallback((nextIdx, pauseAuto = true) => {
    const clamped = Math.max(0, Math.min(SCENES.length - 1, nextIdx));
    setSceneIndex(clamped);
    if (pauseAuto) setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    if (sceneIndex < SCENES.length - 1) {
      goToScene(sceneIndex + 1, true);
    }
  }, [sceneIndex, goToScene]);

  const handlePrev = useCallback(() => {
    if (sceneIndex > 0) {
      goToScene(sceneIndex - 1, true);
    }
  }, [sceneIndex, goToScene]);

  const handleReplay = () => {
    setSceneIndex(0);
    setIsPlaying(!prefersReducedMotion);
  };

  useEffect(() => {
    if (!isPlaying) return undefined;
    const duration = SCENES[sceneIndex]?.duration;
    if (!duration) return undefined;

    const timer = window.setTimeout(() => {
      setSceneIndex((prev) => Math.min(SCENES.length - 1, prev + 1));
    }, duration);

    return () => window.clearTimeout(timer);
  }, [isPlaying, sceneIndex]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onBackToReel();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (event.key === ' ') {
        event.preventDefault();
        if (sceneIndex === SCENES.length - 1 && !isPlaying) {
          handleReplay();
        } else {
          setIsPlaying((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) handleNext();
    else handlePrev();
  };

  const hasLinks = Boolean(project.repoUrl || project.liveUrl || project.docsUrl);

  return (
    <div
      className={`cinema-stage-page ${themeClass}`}
      data-section="projects"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="cinema-ambient-vignette" aria-hidden="true" />

      <div className="cinema-shell">
        {/* Top Bar */}
        <header className="cinema-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn cinema-back-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <div className="cinema-meta-pills">
            <span className="cinema-frame-pill">Frame {frameCode}</span>
            {project.repoName && (
              <span className="cinema-frame-pill">
                Repo: {project.repoName}
              </span>
            )}
            {project.category && (
              <span className="cinema-cat-pill">{project.category}</span>
            )}
          </div>
        </header>

        {/* Main Directed Scene Canvas */}
        <main
          className="cinema-viewport"
          aria-live="polite"
          aria-label={`Scene ${currentScene.num}: ${currentScene.label}`}
        >
          {/* SCENE 1 — Dashboard Opening */}
          {sceneIndex === 0 && (
            <section key="scene-0" className="cinema-scene cinema-scene-dashboard">
              <div className="cinema-scene-title-block">
                <span className="cinema-scene-kicker">
                  Scene 01 &middot; Application Showcase
                </span>
                <h2 className="cinema-project-title">{project.title}</h2>
                {project.tagline && (
                  <p className="cinema-project-tagline">{project.tagline}</p>
                )}
              </div>

              {project.screenshotSlots?.length > 0 ? (
                <div className="cinema-slots-grid">
                  {project.screenshotSlots.map((slot, slotIdx) => (
                    <div
                      key={slot.title}
                      className="cinema-slot-card"
                      style={{ '--slot-delay': `${180 + slotIdx * 160}ms` }}
                    >
                      <div className="cinema-slot-chrome" aria-hidden="true">
                        <span className="cinema-slot-dots">
                          <span />
                          <span />
                          <span />
                        </span>
                        <span className="cinema-slot-num">
                          0{slotIdx + 1}
                        </span>
                      </div>

                      {slot.image && (
                        <div className="cinema-slot-media">
                          <img
                            src={slot.image}
                            alt={slot.title}
                            className="cinema-slot-img"
                          />
                        </div>
                      )}

                      <h3 className="cinema-slot-title">{slot.title}</h3>
                      <p className="cinema-slot-template">{slot.template}</p>
                    </div>
                  ))}
                </div>
              ) : project.image ? (
                <div className="cinema-dashboard-frame">
                  <img
                    src={project.image}
                    alt={project.imageAlt || `${project.title} dashboard screenshot`}
                    className="cinema-dashboard-img"
                  />
                </div>
              ) : null}
            </section>
          )}

          {/* SCENE 2 — Technology Reveal */}
          {sceneIndex === 1 && (
            <section key="scene-1" className="cinema-scene cinema-scene-tech">
              <div className="cinema-scene-title-block">
                <span className="cinema-scene-kicker">
                  Scene 02 &middot; Verified Stack
                </span>
                <h2 className="cinema-scene-heading">
                  Technologies Behind {project.title}
                </h2>
              </div>

              {project.techCategories?.length > 0 ? (
                <div className="cinema-tech-layers">
                  {project.techCategories.map((group, groupIdx) => (
                    <div
                      key={group.layer}
                      className="cinema-tech-layer-card"
                      style={{ '--tech-delay': `${140 + groupIdx * 150}ms` }}
                    >
                      <span className="cinema-layer-label">{group.layer}</span>
                      <div className="cinema-layer-chips">
                        {group.items.map((techName) => (
                          <span key={techName} className="cinema-layer-chip">
                            <TechChipIcon name={techName} />
                            <span>{techName}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="cinema-tech-grid" aria-label="Technologies used">
                  {(project.tech || []).map((techName, idx) => (
                    <li
                      key={techName}
                      className="cinema-tech-card"
                      style={{ '--tech-delay': `${180 + idx * 200}ms` }}
                    >
                      <span className="cinema-tech-icon">
                        <TechChipIcon name={techName} />
                      </span>
                      <span className="cinema-tech-name">{techName}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* SCENE 3 — Project Description & Architecture */}
          {sceneIndex === 2 && (
            <section key="scene-2" className="cinema-scene cinema-scene-story">
              <div className="cinema-editorial-card">
                <span className="cinema-scene-kicker cinema-kicker-dark">
                  Scene 03 &middot; Overview &amp; Architecture
                </span>
                <h2 className="cinema-editorial-title">{project.title}</h2>
                {project.tagline && (
                  <p className="cinema-editorial-lead">{project.tagline}</p>
                )}

                {project.problem && project.solution ? (
                  <div className="cinema-problem-solution">
                    <div className="cinema-ps-block">
                      <span className="cinema-ps-label">Problem</span>
                      <p>{project.problem}</p>
                    </div>
                    <div className="cinema-ps-block">
                      <span className="cinema-ps-label">Solution</span>
                      <p>{project.solution}</p>
                    </div>
                  </div>
                ) : (
                  <CinematicDescription text={project.description} />
                )}

                {project.architecture?.length > 0 && (
                  <div className="cinema-arch-flow" aria-label="System architecture">
                    {project.architecture.map((node, nodeIdx) => (
                      <div
                        key={node}
                        className="cinema-arch-node"
                        style={{ '--arch-delay': `${240 + nodeIdx * 150}ms` }}
                      >
                        <span className="cinema-arch-step">0{nodeIdx + 1}</span>
                        <span className="cinema-arch-text">{node}</span>
                      </div>
                    ))}
                    {project.standaloneNote && (
                      <div
                        className="cinema-arch-node cinema-arch-standalone"
                        style={{ '--arch-delay': '840ms' }}
                      >
                        <span className="cinema-arch-step">API</span>
                        <span className="cinema-arch-text">
                          {project.standaloneNote}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCENE 4 — Final Presentation */}
          {sceneIndex === 3 && (
            <section key="scene-3" className="cinema-scene cinema-scene-finale">
              <div className="cinema-finale-card">
                <div className="cinema-finale-head">
                  <span className="cinema-scene-kicker cinema-kicker-dark">
                    Scene 04 &middot; Engineering Highlights
                  </span>
                  <h2 className="cinema-editorial-title">{project.title}</h2>
                </div>

                {project.highlights?.length > 0 && (
                  <ul className="cinema-highlights-list">
                    {project.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="cinema-highlight-item"
                        style={{ '--hl-delay': `${160 + idx * 150}ms` }}
                      >
                        <StarDoodle className="cinema-hl-star" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {project.limitationsNote && (
                  <p className="cinema-limitations-note">
                    {project.limitationsNote}
                  </p>
                )}

                <div className="cinema-finale-actions">
                  {hasLinks ? (
                    <div className="cinema-links-row">
                      {project.repoUrl && (
                        <a
                          className="cinema-link-btn cinema-link-primary"
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          GitHub Repository ({project.repoName || 'Code'}) &rarr;
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          className="cinema-link-btn"
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Live Demo &rarr;
                        </a>
                      )}
                      {project.docsUrl && (
                        <a
                          className="cinema-link-btn"
                          href={project.docsUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Documentation &rarr;
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="cinema-no-links-note">
                      Repository &amp; demo links can be added in{' '}
                      <code>src/data/projects.js</code>.
                    </p>
                  )}

                  <div className="cinema-closing-controls">
                    <button
                      type="button"
                      className="cinema-replay-btn"
                      onClick={handleReplay}
                    >
                      &#8634; Replay Presentation
                    </button>
                    <button
                      type="button"
                      className="cinema-return-reel-btn"
                      onClick={onBackToReel}
                    >
                      &larr; Return to Film Reel
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Visitor Playback & Scene Controls */}
        <footer className="cinema-controls-bar" aria-label="Presentation controls">
          <div className="cinema-playback-btns">
            <button
              type="button"
              className="cinema-ctrl-btn"
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
            >
              &larr; Prev
            </button>

            <button
              type="button"
              className="cinema-ctrl-btn cinema-play-btn"
              onClick={() => {
                if (sceneIndex === SCENES.length - 1 && !isPlaying) {
                  handleReplay();
                } else {
                  setIsPlaying((prev) => !prev);
                }
              }}
              aria-label={isPlaying ? 'Pause presentation' : 'Play presentation'}
            >
              {isPlaying
                ? 'Pause'
                : sceneIndex === SCENES.length - 1
                  ? 'Replay'
                  : 'Resume'}
            </button>

            <button
              type="button"
              className="cinema-ctrl-btn"
              onClick={handleNext}
              disabled={sceneIndex === SCENES.length - 1}
              aria-label="Next scene"
            >
              Next &rarr;
            </button>
          </div>

          <div className="cinema-scene-dots" role="tablist" aria-label="Scenes">
            {SCENES.map((scene, idx) => {
              const isActive = idx === sceneIndex;
              const isDone = idx < sceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={[
                    'cinema-scene-pill',
                    isActive ? 'cinema-scene-pill-active' : '',
                    isDone ? 'cinema-scene-pill-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => goToScene(idx, true)}
                >
                  <span className="cinema-pill-num">{scene.num}</span>
                  <span className="cinema-pill-label">{scene.label}</span>
                  {isActive && isPlaying && scene.duration > 0 && (
                    <span
                      key={`prog-${sceneIndex}-${isPlaying}`}
                      className="cinema-pill-progress"
                      style={{ '--scene-dur': `${scene.duration}ms` }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </footer>
      </div>
    </div>
  );
}
