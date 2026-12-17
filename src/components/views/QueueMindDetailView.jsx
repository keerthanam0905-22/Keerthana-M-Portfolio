import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import './QueueMindDetailView.css';

const SCENES = [
  { id: 'intro', num: '01', label: 'Intro', duration: 4800 },
  { id: 'problem', num: '02', label: 'Problem', duration: 5000 },
  { id: 'triage', num: '03', label: 'Triage', duration: 5600 },
  { id: 'intelligence', num: '04', label: 'AI Core', duration: 5800 },
  { id: 'roles', num: '05', label: 'Roles', duration: 5400 },
  { id: 'arch', num: '06', label: 'Architecture', duration: 5400 },
  { id: 'stack', num: '07', label: 'Stack', duration: 5000 },
  { id: 'highlights', num: '08', label: 'Highlights', duration: 5200 },
  { id: 'status', num: '09', label: 'Status', duration: 5200 },
  { id: 'closing', num: '10', label: 'Closing', duration: 0 },
];

export default function QueueMindDetailView({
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
      className="qm-cinema-page"
      data-section="projects"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="qm-grid-overlay" aria-hidden="true" />

      <div className="qm-shell">
        <header className="qm-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBackToReel}
          >
            <span aria-hidden="true">&larr;</span>
            BACK TO FILM REEL
          </MagneticButton>

          <div className="qm-meta-pills">
            <span className="qm-pill">Frame {frameCode}</span>
            <span className="qm-pill qm-pill-wip">{project.status}</span>
            <span className="qm-pill qm-pill-cyan">
              AI &middot; ITSM &middot; Multi-Tenant
            </span>
          </div>
        </header>

        <main
          className="qm-viewport"
          aria-live="polite"
          aria-label={`Scene ${currentScene.num}: ${currentScene.label}`}
        >
          {/* SCENE 01 — Project Introduction */}
          {sceneIndex === 0 && (
            <section key="qm-0" className="qm-scene">
              <div className="qm-hero-card">
                <span className="qm-kicker">
                  Scene 01 &middot; Intelligent Helpdesk
                </span>
                <h2 className="qm-hero-title">QUEUEMIND AI</h2>
                <p className="qm-hero-tagline">{project.tagline}</p>
                <p className="qm-hero-desc">{project.description}</p>

                {project.image && (
                  <div className="qm-hero-shot-wrap">
                    <img
                      src={project.image}
                      alt={project.imageAlt || project.title}
                      className="qm-hero-shot-img"
                    />
                  </div>
                )}

                <div className="qm-hero-footer">
                  <span className="qm-status-note">
                    {project.category} &middot; {project.status}
                  </span>
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="qm-repo-btn"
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
            <section key="qm-1" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 02 &middot; Support Friction
                </span>
                <h2 className="qm-scene-title">
                  Challenges in Traditional Helpdesk Operations
                </h2>
              </div>

              <div className="qm-problem-grid">
                {(project.problems || []).map((problem, idx) => (
                  <div
                    key={problem}
                    className="qm-problem-card"
                    style={{ '--item-delay': `${120 + idx * 110}ms` }}
                  >
                    <span className="qm-item-num">0{idx + 1}</span>
                    <p>{problem}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 03 — Intelligent Ticket Triage */}
          {sceneIndex === 2 && (
            <section key="qm-2" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 03 &middot; Connected Pipeline
                </span>
                <h2 className="qm-scene-title">Intelligent Ticket Triage</h2>
              </div>

              <div className="qm-triage-grid" aria-label="Triage pipeline">
                {(project.triageStages || []).map((stage, idx) => (
                  <div
                    key={stage}
                    className="qm-triage-node"
                    style={{ '--item-delay': `${120 + idx * 140}ms` }}
                  >
                    <span className="qm-triage-step">0{idx + 1}</span>
                    <span className="qm-triage-label">{stage}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 04 — AI Intelligence */}
          {sceneIndex === 3 && (
            <section key="qm-3" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 04 &middot; Core Intelligence
                </span>
                <h2 className="qm-scene-title">Four Pillars of AI Triage</h2>
              </div>

              <div className="qm-intel-grid">
                {(project.intelligencePillars || []).map((pillar, idx) => (
                  <div
                    key={pillar.num}
                    className="qm-intel-card"
                    style={{ '--item-delay': `${120 + idx * 130}ms` }}
                  >
                    <div className="qm-intel-head">
                      <span className="qm-item-num">{pillar.num}</span>
                      <h3>{pillar.title}</h3>
                    </div>
                    <ul>
                      {pillar.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 05 — Application and Role Workflows */}
          {sceneIndex === 4 && (
            <section key="qm-4" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 05 &middot; Role-Based Workflows
                </span>
                <h2 className="qm-scene-title">
                  Six Role Dashboards (In Progress)
                </h2>
                <p className="qm-scene-sub">
                  Dashboard components exist in source; finished screenshots are
                  not yet available.
                </p>
              </div>

              <div className="qm-roles-grid">
                {(project.roles || []).map((item, idx) => (
                  <div
                    key={item.role}
                    className="qm-role-card"
                    style={{ '--item-delay': `${110 + idx * 100}ms` }}
                  >
                    <span className="qm-item-num">0{idx + 1}</span>
                    <h3>{item.role}</h3>
                    <p>{item.summary}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 06 — System Architecture */}
          {sceneIndex === 5 && (
            <section key="qm-5" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 06 &middot; Layered Topology
                </span>
                <h2 className="qm-scene-title">System Architecture</h2>
              </div>

              <div className="qm-arch-panel">
                <div className="qm-arch-stack">
                  {(project.architectureLayers || []).map((layer, idx) => (
                    <div
                      key={layer}
                      className="qm-arch-node"
                      style={{ '--item-delay': `${110 + idx * 120}ms` }}
                    >
                      <span className="qm-arch-idx">0{idx + 1}</span>
                      <span>{layer}</span>
                    </div>
                  ))}
                </div>

                <div className="qm-arch-notes">
                  <div className="qm-arch-note-box">
                    <strong>MySQL</strong>
                    <span>Stores relational multi-tenant application data</span>
                  </div>
                  <div className="qm-arch-note-box">
                    <strong>Qdrant</strong>
                    <span>
                      Powers organisation-scoped semantic vector retrieval
                    </span>
                  </div>
                  <div className="qm-arch-note-box">
                    <strong>Ollama (Optional)</strong>
                    <span>
                      Local LLM summarisation when reachable; degrades cleanly
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SCENE 07 — Technology Stack */}
          {sceneIndex === 6 && (
            <section key="qm-6" className="qm-scene">
              <div className="qm-scene-head">
                <span className="qm-kicker">
                  Scene 07 &middot; Verified Stack
                </span>
                <h2 className="qm-scene-title">
                  Technologies Behind QueueMind AI
                </h2>
              </div>

              <div className="qm-stack-grid">
                {(project.techLayers || []).map((group, idx) => (
                  <div
                    key={group.layer}
                    className="qm-stack-card"
                    style={{ '--item-delay': `${110 + idx * 100}ms` }}
                  >
                    <span className="qm-stack-layer">{group.layer}</span>
                    <div className="qm-stack-chips">
                      {group.items.map((item) => (
                        <span key={item} className="qm-stack-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SCENE 08 — Engineering Highlights */}
          {sceneIndex === 7 && (
            <section key="qm-7" className="qm-scene">
              <div className="qm-paper-card">
                <span className="qm-kicker qm-kicker-dark">
                  Scene 08 &middot; Engineering Decisions
                </span>
                <h2 className="qm-paper-title">Engineering Highlights</h2>

                <ul className="qm-list">
                  {(project.engineeringHighlights || []).map((item, idx) => (
                    <li
                      key={item}
                      style={{ '--item-delay': `${120 + idx * 110}ms` }}
                    >
                      <StarDoodle className="qm-list-star" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* SCENE 09 — Development Status */}
          {sceneIndex === 8 && (
            <section key="qm-8" className="qm-scene">
              <div className="qm-paper-card">
                <span className="qm-kicker qm-kicker-dark">
                  Scene 09 &middot; Honest Roadmap
                </span>
                <h2 className="qm-paper-title">
                  Development Status: In Progress
                </h2>
                <p className="qm-status-lead">
                  Core backend triage, priority scoring, duplicate detection,
                  clustering, and RBAC models are implemented in source; the
                  following items remain in progress:
                </p>

                <ul className="qm-list">
                  {(project.futureImprovements || []).map((item, idx) => (
                    <li
                      key={item}
                      style={{ '--item-delay': `${120 + idx * 100}ms` }}
                    >
                      <StarDoodle className="qm-list-star" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* SCENE 10 — Closing */}
          {sceneIndex === 9 && (
            <section key="qm-9" className="qm-scene">
              <div className="qm-paper-card qm-closing-card">
                <span className="qm-kicker qm-kicker-dark">
                  Scene 10 &middot; In Progress
                </span>
                <h2 className="qm-paper-title">QUEUEMIND AI</h2>
                <p className="qm-closing-quote">
                  &ldquo;Turning support requests into actionable
                  intelligence.&rdquo;
                </p>

                <div className="qm-closing-actions">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="qm-closing-repo"
                    >
                      GitHub Repository &rarr;
                    </a>
                  )}
                  <button
                    type="button"
                    className="qm-replay-btn"
                    onClick={handleReplay}
                  >
                    &#8634; Replay Presentation
                  </button>
                  <button
                    type="button"
                    className="qm-return-btn"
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
        <footer className="qm-controls-bar" aria-label="Presentation controls">
          <div className="qm-playback-btns">
            <button
              type="button"
              className="qm-ctrl-btn"
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
            >
              &larr; Prev
            </button>

            <button
              type="button"
              className="qm-ctrl-btn qm-play-btn"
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
              className="qm-ctrl-btn"
              onClick={handleNext}
              disabled={sceneIndex === SCENES.length - 1}
              aria-label="Next scene"
            >
              Next &rarr;
            </button>
          </div>

          <div className="qm-scene-dots" role="tablist" aria-label="Scenes">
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
                    'qm-scene-pill',
                    isActive ? 'qm-scene-pill-active' : '',
                    isDone ? 'qm-scene-pill-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => goToScene(idx, true)}
                >
                  <span className="qm-pill-num">{scene.num}</span>
                  <span className="qm-pill-label">{scene.label}</span>
                  {isActive && isPlaying && scene.duration > 0 && (
                    <span
                      key={`qm-prog-${sceneIndex}-${isPlaying}`}
                      className="qm-pill-progress"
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
