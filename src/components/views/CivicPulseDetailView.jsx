import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import './CivicPulseDetailView.css';

const SCENES = [
  { id: 'intro', num: '01', label: 'Identity', duration: 4800 },
  { id: 'problem', num: '02', label: 'Problem', duration: 5000 },
  { id: 'screens', num: '03', label: 'Screens', duration: 5400 },
  { id: 'stack', num: '04', label: 'Tech Stack', duration: 5200 },
  { id: 'arch', num: '05', label: 'Architecture', duration: 5600 },
  { id: 'highlights', num: '06', label: 'Engineering', duration: 6000 },
  { id: 'workflow', num: '07', label: 'Workflow', duration: 5600 },
  { id: 'closing', num: '08', label: 'Closing', duration: 0 },
];

function MapPinIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

export default function CivicPulseDetailView({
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

  return (
    <div
      className="cp-cinema-page"
      data-section="projects"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="cp-map-grid" aria-hidden="true" />
      <MapPinIcon className="cp-bg-pin cp-bg-pin-1" />
      <MapPinIcon className="cp-bg-pin cp-bg-pin-2" />

      <div className="cp-shell">
        <header className="cp-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <div className="cp-meta-pills">
            <span className="cp-pill">Frame {frameCode}</span>
            <span className="cp-pill cp-pill-sage">GIS-Enabled</span>
            <span className="cp-pill cp-pill-gold">{project.category}</span>
          </div>
        </header>

        <main
          className="cp-viewport"
          aria-live="polite"
          aria-label={`Scene ${currentScene.num}: ${currentScene.label}`}
        >
          {/* SCENE 01 — Project Introduction & Identity */}
          {sceneIndex === 0 && (
            <section key="cp-0" className="cp-scene">
              <div className="paper-card cp-hero-card">
                <PushPin />
                <span className="cp-kicker">
                  Scene 01 &middot; Municipal Governance
                </span>
                <h2 className="cp-hero-title">CIVICPULSE</h2>
                <p className="cp-hero-subtitle">
                  Intelligent Civic Complaint Management &amp; Geospatial
                  Governance Platform
                </p>
                <p className="cp-hero-desc">{project.description}</p>

                <div className="cp-hero-footer">
                  <span className="cp-status-note">
                    Full-Stack MVP &middot; Algorithmic Geospatial Triage (No
                    AI/ML)
                  </span>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cp-repo-btn"
                    >
                      GitHub Repository &rarr;
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SCENE 02 — Problem and Solution */}
          {sceneIndex === 1 && (
            <section key="cp-1" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 02 &middot; Civic Accountability
                </span>
                <h2 className="cp-scene-title">The Problem &amp; Solution</h2>
              </div>

              <div className="cp-ps-grid">
                <div className="paper-card cp-ps-card cp-ps-problem">
                  <PushPin />
                  <span className="cp-ps-badge">The Problem</span>
                  <h3>Fragmented Municipal Reporting</h3>
                  <p>{project.problem}</p>
                </div>

                <div className="paper-card cp-ps-card cp-ps-solution">
                  <PushPin />
                  <span className="cp-ps-badge cp-badge-sage">The Solution</span>
                  <h3>Unified Geospatial Lifecycle</h3>
                  <p>{project.solution}</p>
                  <p className="cp-accuracy-note">
                    Technical note: Duplicate detection uses Haversine distance
                    (150m default), Jaccard similarity, and 3-gram overlap—not
                    an AI or ML model.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 03 — Genuine Application Screenshots */}
          {sceneIndex === 2 && (
            <section key="cp-2" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 03 &middot; Application Showcase
                </span>
                <h2 className="cp-scene-title">
                  CivicPulse Dashboard Gallery
                </h2>
              </div>

              <div className="cp-slots-grid">
                {(project.screenshotSlots || []).map((slot, idx) => (
                  <div
                    key={slot.title}
                    className="cp-slot-card"
                    style={{ '--item-delay': `${100 + idx * 80}ms` }}
                  >
                    <div className="cp-slot-top">
                      <span className="cp-slot-num">0{idx + 1}</span>
                      <span className="cp-slot-file">{slot.file}</span>
                    </div>

                    {slot.image && (
                      <img
                        src={slot.image}
                        alt={slot.title}
                        className="cp-slot-img"
                      />
                    )}

                    <h3>{slot.title}</h3>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 04 — Technology Stack */}
          {sceneIndex === 3 && (
            <section key="cp-3" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 04 &middot; Verified Stack
                </span>
                <h2 className="cp-scene-title">
                  Technologies Powering CivicPulse
                </h2>
              </div>

              <div className="cp-stack-grid">
                {(project.techLayers || []).map((group, idx) => (
                  <div
                    key={group.layer}
                    className="cp-stack-card"
                    style={{ '--item-delay': `${110 + idx * 100}ms` }}
                  >
                    <span className="cp-stack-layer">{group.layer}</span>
                    <div className="cp-stack-chips">
                      {group.items.map((item) => (
                        <span key={item} className="cp-stack-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 05 — System Architecture */}
          {sceneIndex === 4 && (
            <section key="cp-4" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 05 &middot; Client-Server Topology
                </span>
                <h2 className="cp-scene-title">System Architecture</h2>
              </div>

              <div className="cp-arch-grid">
                <div className="cp-arch-main">
                  <span className="cp-arch-badge">Core Request Flow</span>
                  <div className="cp-arch-flow">
                    <span>Citizen / Admin / Staff</span>
                    <span>&darr;</span>
                    <span>React 19 + TypeScript (Axios REST + JWT)</span>
                    <span>&darr;</span>
                    <span>FastAPI Backend (Auth, Complaints, Users, Analytics)</span>
                    <span>&darr;</span>
                    <span>SQLAlchemy ORM &rarr; SQLite (default) / PostgreSQL*</span>
                  </div>
                  <p className="cp-arch-footnote">
                    *PostgreSQL connection supported in config; SQLite PRAGMA
                    migrations require verification.
                  </p>
                </div>

                <div className="cp-arch-branches">
                  <div className="cp-branch-box">
                    <span className="cp-arch-badge cp-badge-sage">
                      Media Processing Branch
                    </span>
                    <p>
                      Complaint Upload &rarr; File Validation &rarr; Image WebP /
                      Video Poster &rarr; LocalStorageService or S3-Compatible
                      Storage (R2 compatible) &rarr; DB Metadata
                    </p>
                  </div>

                  <div className="cp-branch-box">
                    <span className="cp-arch-badge cp-badge-navy">
                      Geospatial Integration
                    </span>
                    <p>
                      Leaflet + OpenStreetMap Tiles + Browser Geolocation API
                      for interactive complaint pinning &amp; status-coded maps.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 06 — Six Engineering Highlights */}
          {sceneIndex === 5 && (
            <section key="cp-5" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 06 &middot; Engineering Differentiators
                </span>
                <h2 className="cp-scene-title">Six Engineering Highlights</h2>
              </div>

              <div className="cp-highlights-grid">
                {(project.engineeringHighlights || []).map((item, idx) => (
                  <div
                    key={item.title}
                    className={`cp-hl-card ${idx < 3 ? 'cp-hl-featured' : ''}`}
                    style={{ '--item-delay': `${100 + idx * 90}ms` }}
                  >
                    <span className="cp-item-num">0{idx + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                    <span className="cp-hl-source">{item.source}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 07 — Complete Complaint Workflow */}
          {sceneIndex === 6 && (
            <section key="cp-6" className="cp-scene">
              <div className="cp-scene-head">
                <span className="cp-kicker">
                  Scene 07 &middot; End-to-End Lifecycle
                </span>
                <h2 className="cp-scene-title">Complete Complaint Workflow</h2>
              </div>

              <div className="cp-workflow-grid">
                {(project.workflowSteps || []).map((step, idx) => (
                  <div
                    key={step}
                    className="cp-wf-step"
                    style={{ '--item-delay': `${100 + idx * 100}ms` }}
                  >
                    <span className="cp-wf-num">0{idx + 1}</span>
                    <span className="cp-wf-label">{step}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 08 — GitHub and Closing Scene */}
          {sceneIndex === 7 && (
            <section key="cp-7" className="cp-scene">
              <div className="paper-card cp-closing-card">
                <PushPin />
                <span className="cp-kicker">
                  Scene 08 &middot; Transparent Governance
                </span>
                <h2 className="cp-closing-title">CIVICPULSE</h2>
                <p className="cp-closing-quote">
                  <StarDoodle className="cp-closing-star" />
                  <span>
                    &ldquo;{project.tagline}&rdquo;
                  </span>
                </p>
                <p className="cp-closing-note">
                  Full-stack civic governance MVP with Haversine + textual
                  duplicate detection, human-reviewed master issues, and
                  department SLA monitoring.
                </p>

                <div className="cp-closing-actions">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cp-closing-repo"
                    >
                      GitHub Repository &rarr;
                    </a>
                  )}
                  <button
                    type="button"
                    className="cp-replay-btn"
                    onClick={handleReplay}
                  >
                    &#8634; Replay Presentation
                  </button>
                  <button
                    type="button"
                    className="cp-return-btn"
                    onClick={onBackToReel}
                  >
                    &larr; Return to Film Reel
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Visitor Playback & 8-Scene Controls */}
        <footer className="cp-controls-bar" aria-label="Presentation controls">
          <div className="cp-playback-btns">
            <button
              type="button"
              className="cp-ctrl-btn"
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
            >
              &larr; Prev
            </button>

            <button
              type="button"
              className="cp-ctrl-btn cp-play-btn"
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
              className="cp-ctrl-btn"
              onClick={handleNext}
              disabled={sceneIndex === SCENES.length - 1}
              aria-label="Next scene"
            >
              Next &rarr;
            </button>
          </div>

          <div className="cp-scene-dots" role="tablist" aria-label="Scenes">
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
                    'cp-scene-pill',
                    isActive ? 'cp-scene-pill-active' : '',
                    isDone ? 'cp-scene-pill-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => goToScene(idx, true)}
                >
                  <span className="cp-pill-num">{scene.num}</span>
                  <span className="cp-pill-label">{scene.label}</span>
                  {isActive && isPlaying && scene.duration > 0 && (
                    <span
                      key={`cp-prog-${sceneIndex}-${isPlaying}`}
                      className="cp-pill-progress"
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
