import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import './ManufacturingDetailView.css';

const SCENES = [
  { id: 'showcase', num: '01', label: 'Showcase', duration: 4800 },
  { id: 'walkthrough', num: '02', label: 'Interfaces', duration: 5400 },
  { id: 'stack', num: '03', label: 'Tech Stack', duration: 4800 },
  { id: 'rag', num: '04', label: 'RAG Pipeline', duration: 5800 },
  { id: 'highlights', num: '05', label: 'Engineering', duration: 5200 },
  { id: 'closing', num: '06', label: 'Closing', duration: 0 },
];

export default function ManufacturingDetailView({
  project,
  index = 0,
  onBackToReel,
}) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const touchStartXRef = useRef(null);

  const frameCode = `${String(index + 1).padStart(2, '0')}A`;
  const currentScene = SCENES[sceneIndex];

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

  const interfaces = project.interfaces || [];
  const techStackDetailed = project.techStackDetailed || [];
  const ingestionSteps = project.ingestionSteps || [];
  const qaSteps = project.qaSteps || [];
  const highlights = project.highlights || [];

  return (
    <div
      className="mfg-cinema-page"
      data-section="projects"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mfg-blueprint-grid" aria-hidden="true" />

      <div className="mfg-shell">
        <header className="mfg-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <div className="mfg-meta-pills">
            <span className="mfg-pill">Frame {frameCode}</span>
            {project.repoName && (
              <span className="mfg-pill">Repo: {project.repoName}</span>
            )}
            <span className="mfg-pill mfg-pill-cyan">{project.category}</span>
          </div>
        </header>

        <main
          className="mfg-viewport"
          aria-live="polite"
          aria-label={`Scene ${currentScene.num}: ${currentScene.label}`}
        >
          {/* SCENE 01 — Project Showcase */}
          {sceneIndex === 0 && (
            <section key="mfg-0" className="mfg-scene">
              <div className="mfg-scene-head">
                <span className="mfg-kicker">
                  Scene 01 &middot; Industrial Showcase
                </span>
                <h2 className="mfg-title">{project.title}</h2>
                <p className="mfg-tagline">{project.tagline}</p>
              </div>

              <div className="mfg-showcase-panel">
                <p className="mfg-intro-copy">{project.description}</p>

                {project.image && (
                  <div className="mfg-hero-shot-wrap">
                    <img
                      src={project.image}
                      alt={project.imageAlt || project.title}
                      className="mfg-hero-shot-img"
                    />
                  </div>
                )}

                {project.repoUrl && (
                  <div className="mfg-hero-cta">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mfg-github-btn"
                    >
                      GitHub Repository &rarr;
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCENE 02 — Application Walkthrough */}
          {sceneIndex === 1 && (
            <section key="mfg-1" className="mfg-scene">
              <div className="mfg-scene-head">
                <span className="mfg-kicker">
                  Scene 02 &middot; Role-Based Interfaces
                </span>
                <h2 className="mfg-scene-heading">Application Walkthrough</h2>
              </div>

              <div className="mfg-walkthrough-grid">
                {interfaces.map((iface, idx) => (
                  <div
                    key={iface.title}
                    className="mfg-iface-card"
                    style={{ '--item-delay': `${140 + idx * 140}ms` }}
                  >
                    <div className="mfg-iface-chrome" aria-hidden="true">
                      <span className="mfg-iface-dots">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className="mfg-iface-num">0{idx + 1}</span>
                    </div>

                    {iface.image && (
                      <div className="mfg-iface-media">
                        <img
                          src={iface.image}
                          alt={iface.title}
                          className="mfg-iface-img"
                        />
                      </div>
                    )}

                    <h3 className="mfg-iface-title">{iface.title}</h3>
                    <p className="mfg-iface-purpose">{iface.purpose}</p>
                    <span className="mfg-iface-file">{iface.file}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 03 — Technology Stack */}
          {sceneIndex === 2 && (
            <section key="mfg-2" className="mfg-scene">
              <div className="mfg-scene-head">
                <span className="mfg-kicker">
                  Scene 03 &middot; Verified Stack
                </span>
                <h2 className="mfg-scene-heading">
                  Technologies Behind {project.title}
                </h2>
              </div>

              <div className="mfg-stack-grid">
                {techStackDetailed.map((item, idx) => (
                  <div
                    key={item.name}
                    className="mfg-stack-card"
                    style={{ '--item-delay': `${120 + idx * 110}ms` }}
                  >
                    <span className="mfg-stack-num">0{idx + 1}</span>
                    <h3 className="mfg-stack-name">{item.name}</h3>
                    <p className="mfg-stack-role">{item.role}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 04 — The RAG Pipeline */}
          {sceneIndex === 3 && (
            <section key="mfg-3" className="mfg-scene">
              <div className="mfg-scene-head">
                <span className="mfg-kicker">
                  Scene 04 &middot; Structure-Aware Retrieval
                </span>
                <h2 className="mfg-scene-heading">The RAG Pipeline</h2>
              </div>

              <div className="mfg-rag-columns">
                <div className="mfg-rag-track">
                  <span className="mfg-track-badge">
                    Workflow A &middot; Document Ingestion
                  </span>
                  <ol className="mfg-step-list">
                    {ingestionSteps.map((step, idx) => (
                      <li
                        key={step}
                        className="mfg-step-item"
                        style={{ '--item-delay': `${140 + idx * 120}ms` }}
                      >
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mfg-rag-track mfg-rag-track-qa">
                  <span className="mfg-track-badge">
                    Workflow B &middot; Machine-Isolated Q&amp;A
                  </span>
                  <ol className="mfg-step-list">
                    {qaSteps.map((step, idx) => (
                      <li
                        key={step}
                        className="mfg-step-item"
                        style={{ '--item-delay': `${360 + idx * 140}ms` }}
                      >
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 05 — Engineering Highlights */}
          {sceneIndex === 4 && (
            <section key="mfg-4" className="mfg-scene">
              <div className="mfg-paper-panel">
                <span className="mfg-kicker mfg-kicker-dark">
                  Scene 05 &middot; Engineering Highlights
                </span>
                <h2 className="mfg-paper-title">{project.title}</h2>

                <ul className="mfg-highlights-list">
                  {highlights.map((item, idx) => (
                    <li
                      key={item}
                      className="mfg-highlight-item"
                      style={{ '--item-delay': `${140 + idx * 130}ms` }}
                    >
                      <StarDoodle className="mfg-hl-star" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {project.qualificationNote && (
                  <p className="mfg-qualification-note">
                    {project.qualificationNote}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* SCENE 06 — Project Closing */}
          {sceneIndex === 5 && (
            <section key="mfg-5" className="mfg-scene">
              <div className="mfg-paper-panel mfg-closing-panel">
                <span className="mfg-kicker mfg-kicker-dark">
                  Scene 06 &middot; Project Closing
                </span>
                <h2 className="mfg-paper-title">{project.title}</h2>
                <p className="mfg-closing-summary">
                  Structure-aware manual chunking, machine-isolated Qdrant
                  retrieval, and evidence-grounded local Gemma 2B generation.
                </p>

                <div className="mfg-closing-tags">
                  {(project.tech || []).map((t) => (
                    <span key={t} className="mfg-closing-tag">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mfg-closing-actions">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mfg-closing-link"
                    >
                      GitHub Repository &rarr;
                    </a>
                  )}
                  <button
                    type="button"
                    className="mfg-replay-btn"
                    onClick={handleReplay}
                  >
                    &#8634; Replay Presentation
                  </button>
                  <button
                    type="button"
                    className="mfg-return-btn"
                    onClick={onBackToReel}
                  >
                    &larr; Return to Film Reel
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Visitor Playback & 6-Scene Controls */}
        <footer className="mfg-controls-bar" aria-label="Presentation controls">
          <div className="mfg-playback-btns">
            <button
              type="button"
              className="mfg-ctrl-btn"
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
            >
              &larr; Prev
            </button>

            <button
              type="button"
              className="mfg-ctrl-btn mfg-play-btn"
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
              className="mfg-ctrl-btn"
              onClick={handleNext}
              disabled={sceneIndex === SCENES.length - 1}
              aria-label="Next scene"
            >
              Next &rarr;
            </button>
          </div>

          <div className="mfg-scene-dots" role="tablist" aria-label="Scenes">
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
                    'mfg-scene-pill',
                    isActive ? 'mfg-scene-pill-active' : '',
                    isDone ? 'mfg-scene-pill-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => goToScene(idx, true)}
                >
                  <span className="mfg-pill-num">{scene.num}</span>
                  <span className="mfg-pill-label">{scene.label}</span>
                  {isActive && isPlaying && scene.duration > 0 && (
                    <span
                      key={`mfg-prog-${sceneIndex}-${isPlaying}`}
                      className="mfg-pill-progress"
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
