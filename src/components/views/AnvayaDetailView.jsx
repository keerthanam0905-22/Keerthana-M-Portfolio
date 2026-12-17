import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import './AnvayaDetailView.css';

const SCENES = [
  { id: 'intro', num: '01', label: 'Intro', duration: 4800 },
  { id: 'problem', num: '02', label: 'Problem', duration: 5000 },
  { id: 'pathways', num: '03', label: 'Pathways', duration: 6000 },
  { id: 'tech', num: '04', label: 'Tech', duration: 5200 },
  { id: 'arch', num: '05', label: 'Architecture', duration: 5400 },
  { id: 'engine', num: '06', label: 'Engine', duration: 5200 },
  { id: 'privacy', num: '07', label: 'Offline', duration: 5000 },
  { id: 'progress', num: '08', label: 'Status', duration: 5200 },
  { id: 'closing', num: '09', label: 'Closing', duration: 0 },
];

function GeometryDoodle({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <polygon points="32,8 56,50 8,50" strokeLinejoin="round" />
      <circle cx="32" cy="36" r="10" strokeDasharray="3 3" />
    </svg>
  );
}

export default function AnvayaDetailView({
  project,
  index = 0,
  onBackToReel,
}) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [activePathway, setActivePathway] = useState('both'); // 'both' | 'a' | 'b'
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
      className="anv-cinema-page"
      data-section="projects"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="anv-classroom-texture" aria-hidden="true" />
      <GeometryDoodle className="anv-doodle-geo" />

      <div className="anv-shell">
        <header className="anv-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <div className="anv-meta-pills">
            <span className="anv-pill">Frame {frameCode}</span>
            <span className="anv-pill anv-pill-wip">{project.status}</span>
            <span className="anv-pill anv-pill-gold">{project.category}</span>
          </div>
        </header>

        <main
          className="anv-viewport"
          aria-live="polite"
          aria-label={`Scene ${currentScene.num}: ${currentScene.label}`}
        >
          {/* SCENE 01 — Introduction */}
          {sceneIndex === 0 && (
            <section key="anv-0" className="anv-scene">
              <div className="anv-hero-card">
                <span className="anv-kicker">
                  Scene 01 &middot; Offline-First EdTech
                </span>
                <h2 className="anv-hero-title">{project.title}</h2>
                <p className="anv-hero-tagline">{project.tagline}</p>
                <p className="anv-hero-subtitle">
                  Offline-first, bilingual AI learning designed to connect
                  everyday surroundings with classroom concepts.
                </p>
                <p className="anv-hero-desc">{project.description}</p>

                <div className="anv-hero-footer">
                  <span className="anv-wip-note">
                    Status: Work in Progress &middot; English &amp; Kannada
                  </span>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="anv-repo-btn"
                    >
                      GitHub Repository &rarr;
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* SCENE 02 — The Problem */}
          {sceneIndex === 1 && (
            <section key="anv-1" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 02 &middot; Why It Matters
                </span>
                <h2 className="anv-scene-title">
                  Learning Should Not Depend on Connectivity.
                </h2>
              </div>

              <div className="anv-problem-grid">
                {(project.problems || []).map((problem, idx) => (
                  <div
                    key={problem}
                    className="anv-problem-card"
                    style={{ '--item-delay': `${130 + idx * 120}ms` }}
                  >
                    <span className="anv-item-num">0{idx + 1}</span>
                    <p>{problem}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 03 — Two Pathways, One Learning Experience */}
          {sceneIndex === 2 && (
            <section key="anv-2" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 03 &middot; Core Learning Model
                </span>
                <h2 className="anv-scene-title">
                  Two Pathways, One Learning Experience
                </h2>

                <div className="anv-pathway-tabs" role="group" aria-label="Filter pathway">
                  <button
                    type="button"
                    className={`anv-path-tab ${activePathway === 'both' ? 'anv-path-tab-active' : ''}`}
                    onClick={() => setActivePathway('both')}
                  >
                    Both Pathways
                  </button>
                  <button
                    type="button"
                    className={`anv-path-tab ${activePathway === 'a' ? 'anv-path-tab-active' : ''}`}
                    onClick={() => setActivePathway('a')}
                  >
                    Path A: Surroundings
                  </button>
                  <button
                    type="button"
                    className={`anv-path-tab ${activePathway === 'b' ? 'anv-path-tab-active' : ''}`}
                    onClick={() => setActivePathway('b')}
                  >
                    Path B: Ask ANVAYA
                  </button>
                </div>
              </div>

              <div
                className={`anv-pathways-grid ${
                  activePathway !== 'both' ? 'anv-pathways-single' : ''
                }`}
              >
                {(activePathway === 'both' || activePathway === 'a') && (
                  <div className="anv-pathway-card anv-path-a">
                    <span className="anv-path-badge">
                      Path A &middot; Classes 6–8
                    </span>
                    <h3>Learn From My Surroundings</h3>
                    <ol className="anv-path-steps">
                      {(project.pathASteps || []).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {(activePathway === 'both' || activePathway === 'b') && (
                  <div className="anv-pathway-card anv-path-b">
                    <span className="anv-path-badge anv-path-badge-b">
                      Path B &middot; Classes 6–10
                    </span>
                    <h3>Ask ANVAYA (NCERT RAG)</h3>
                    <ol className="anv-path-steps">
                      {(project.pathBSteps || []).map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SCENE 04 — The Technology Behind ANVAYA */}
          {sceneIndex === 3 && (
            <section key="anv-3" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 04 &middot; Verified Stack
                </span>
                <h2 className="anv-scene-title">
                  The Technology Behind ANVAYA
                </h2>
              </div>

              <div className="anv-tech-grid">
                {(project.techLayers || []).map((group, idx) => (
                  <div
                    key={group.layer}
                    className="anv-tech-card"
                    style={{ '--item-delay': `${110 + idx * 100}ms` }}
                  >
                    <span className="anv-tech-layer">{group.layer}</span>
                    <div className="anv-tech-chips">
                      {group.items.map((item) => (
                        <span key={item} className="anv-tech-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                    <p className="anv-tech-note">{group.note}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 05 — System Architecture */}
          {sceneIndex === 4 && (
            <section key="anv-4" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 05 &middot; Local Classroom Topology
                </span>
                <h2 className="anv-scene-title">System Architecture</h2>
              </div>

              <div className="anv-arch-panel">
                <div className="anv-arch-chain">
                  <div className="anv-arch-box">
                    <strong>Student / Teacher Devices</strong>
                    <span>Classroom Wi-Fi browser access</span>
                  </div>
                  <span className="anv-arch-arrow" aria-hidden="true">
                    &darr;
                  </span>
                  <div className="anv-arch-box">
                    <strong>React + TypeScript Frontend</strong>
                    <span>Vite 6 + PWA · Bilingual UI</span>
                  </div>
                  <span className="anv-arch-arrow" aria-hidden="true">
                    &darr; HTTP /api
                  </span>
                  <div className="anv-arch-box">
                    <strong>FastAPI Backend</strong>
                    <span>Routes, math engines, BKT &amp; RAG</span>
                  </div>
                </div>

                <div className="anv-arch-services">
                  <span className="anv-services-label">
                    Local Laptop Services (No direct student access to Ollama)
                  </span>
                  <div className="anv-services-grid">
                    <div className="anv-service-pill">SQLite Database (WAL)</div>
                    <div className="anv-service-pill">Ollama · Gemma 4 E4B</div>
                    <div className="anv-service-pill">nomic-embed-text</div>
                    <div className="anv-service-pill">Local NCERT Sources</div>
                  </div>
                  <p className="anv-arch-paths-note">
                    Two backend processing paths: (1) Object-based learning
                    &amp; deterministic math generation, and (2) Textbook
                    retrieval &amp; grounded question answering.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 06 — Intelligent Learning Engine */}
          {sceneIndex === 5 && (
            <section key="anv-5" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 06 &middot; Core Intelligence
                </span>
                <h2 className="anv-scene-title">Intelligent Learning Engine</h2>
              </div>

              <div className="anv-engine-grid">
                {(project.engineHighlights || []).map((item, idx) => (
                  <div
                    key={item.title}
                    className="anv-engine-card"
                    style={{ '--item-delay': `${130 + idx * 130}ms` }}
                  >
                    <span className="anv-item-num">0{idx + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 07 — Privacy and Offline-First Design */}
          {sceneIndex === 6 && (
            <section key="anv-6" className="anv-scene">
              <div className="anv-paper-card">
                <span className="anv-kicker anv-kicker-dark">
                  Scene 07 &middot; Classroom Privacy
                </span>
                <h2 className="anv-paper-title">
                  Privacy &amp; Offline-First Design
                </h2>

                <ul className="anv-list">
                  {(project.privacyPoints || []).map((pt, idx) => (
                    <li
                      key={pt}
                      style={{ '--item-delay': `${120 + idx * 100}ms` }}
                    >
                      <StarDoodle className="anv-list-star" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <p className="anv-caveat-box">
                  Offline-first describes the intended local classroom
                  architecture on a teacher&apos;s laptop—not a claim that every
                  optional feature works without setup or that deployment is
                  already completed.
                </p>
              </div>
            </section>
          )}

          {/* SCENE 08 — Development Progress */}
          {sceneIndex === 7 && (
            <section key="anv-7" className="anv-scene">
              <div className="anv-scene-head">
                <span className="anv-kicker">
                  Scene 08 &middot; Honest Status
                </span>
                <h2 className="anv-scene-title">
                  Building a More Accessible Classroom.
                </h2>
              </div>

              <div className="anv-status-columns">
                <div className="anv-status-card anv-status-done">
                  <span className="anv-status-badge">Implemented in Source</span>
                  <ul>
                    {(project.implementedItems || []).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="anv-status-card anv-status-wip">
                  <span className="anv-status-badge anv-badge-terracotta">
                    Limitations / Not Yet Complete
                  </span>
                  <ul>
                    {(project.incompleteItems || []).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 09 — Closing */}
          {sceneIndex === 8 && (
            <section key="anv-8" className="anv-scene">
              <div className="anv-paper-card anv-closing-card">
                <span className="anv-kicker anv-kicker-dark">
                  Scene 09 &middot; Work in Progress
                </span>
                <h2 className="anv-paper-title">
                  The World Is Your Classroom.
                </h2>
                <p className="anv-closing-quote">
                  &ldquo;ANVAYA brings together local AI, contextual
                  mathematics, adaptive learning, and textbook-grounded
                  knowledge retrieval to explore a more accessible learning
                  experience for every classroom.&rdquo;
                </p>

                <div className="anv-closing-actions">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="anv-closing-repo"
                    >
                      GitHub Repository (Anvaya) &rarr;
                    </a>
                  )}
                  <button
                    type="button"
                    className="anv-replay-btn"
                    onClick={handleReplay}
                  >
                    &#8634; Replay Presentation
                  </button>
                  <button
                    type="button"
                    className="anv-return-btn"
                    onClick={onBackToReel}
                  >
                    &larr; Return to Film Reel
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>

        {/* Visitor Playback & 10-Scene Controls */}
        <footer className="anv-controls-bar" aria-label="Presentation controls">
          <div className="anv-playback-btns">
            <button
              type="button"
              className="anv-ctrl-btn"
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
            >
              &larr; Prev
            </button>

            <button
              type="button"
              className="anv-ctrl-btn anv-play-btn"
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
              className="anv-ctrl-btn"
              onClick={handleNext}
              disabled={sceneIndex === SCENES.length - 1}
              aria-label="Next scene"
            >
              Next &rarr;
            </button>
          </div>

          <div className="anv-scene-dots" role="tablist" aria-label="Scenes">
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
                    'anv-scene-pill',
                    isActive ? 'anv-scene-pill-active' : '',
                    isDone ? 'anv-scene-pill-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => goToScene(idx, true)}
                >
                  <span className="anv-pill-num">{scene.num}</span>
                  <span className="anv-pill-label">{scene.label}</span>
                  {isActive && isPlaying && scene.duration > 0 && (
                    <span
                      key={`anv-prog-${sceneIndex}-${isPlaying}`}
                      className="anv-pill-progress"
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
