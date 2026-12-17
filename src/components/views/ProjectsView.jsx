import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import ProjectDetailView from './ProjectDetailView';
import './ProjectsView.css';

function normalizeAngle(deg) {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

export default function ProjectsView({
  projects,
  accent,
  initialProjectId = null,
  onClearInitialProject,
  onBack,
}) {
  const total = projects.length;
  const stepDeg = total > 0 ? 360 / total : 60;

  const [rotationDeg, setRotationDeg] = useState(0);
  const [hoveredFrameIndex, setHoveredFrameIndex] = useState(null);
  const [selectedDetailIndex, setSelectedDetailIndex] = useState(() => {
    if (!initialProjectId) return null;
    const idx = projects.findIndex((p) => p.id === initialProjectId);
    return idx >= 0 ? idx : null;
  });

  const currentAngleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const rafIdRef = useRef(null);
  const lastPointerXRef = useRef(null);
  const touchDragRef = useRef({ active: false, startX: 0, moved: false });

  const startSettleLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      currentAngleRef.current = targetAngleRef.current;
      setRotationDeg(targetAngleRef.current);
      return;
    }

    const tick = () => {
      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) < 0.05) {
        currentAngleRef.current = targetAngleRef.current;
        setRotationDeg(targetAngleRef.current);
        rafIdRef.current = null;
        return;
      }

      currentAngleRef.current += diff * 0.16;
      setRotationDeg(currentAngleRef.current);
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // Mouse movement directly drives clockwise/anticlockwise reel rotation,
  // pausing cleanly whenever the cursor is over a project frame so it's easy to click.
  const handleStagePointerMove = (event) => {
    if (event.pointerType === 'touch') {
      if (!touchDragRef.current.active) return;
      const dx = event.clientX - lastPointerXRef.current;
      lastPointerXRef.current = event.clientX;
      if (Math.abs(event.clientX - touchDragRef.current.startX) > 8) {
        touchDragRef.current.moved = true;
      }
      targetAngleRef.current += dx * 0.34;
      startSettleLoop();
      return;
    }

    if (hoveredFrameIndex !== null) {
      lastPointerXRef.current = event.clientX;
      return;
    }

    if (lastPointerXRef.current === null) {
      lastPointerXRef.current = event.clientX;
      return;
    }

    const dx = event.clientX - lastPointerXRef.current;
    lastPointerXRef.current = event.clientX;
    if (dx === 0) return;

    // Rightward mouse movement (dx > 0) rotates clockwise; leftward rotates anticlockwise
    targetAngleRef.current += dx * 0.26;
    startSettleLoop();
  };

  const handleFramePointerEnter = (index, event) => {
    if (event.pointerType === 'touch') return;
    setHoveredFrameIndex(index);
    targetAngleRef.current = currentAngleRef.current;
    lastPointerXRef.current = event.clientX;
  };

  const handleFramePointerLeave = (event) => {
    if (event.pointerType === 'touch') return;
    setHoveredFrameIndex(null);
    lastPointerXRef.current = event.clientX;
  };

  const handleStagePointerDown = (event) => {
    lastPointerXRef.current = event.clientX;
    if (event.pointerType === 'touch') {
      touchDragRef.current = {
        active: true,
        startX: event.clientX,
        moved: false,
      };
    }
  };

  const handleStagePointerUp = () => {
    touchDragRef.current.active = false;
    lastPointerXRef.current = null;
  };

  const handleStagePointerLeave = () => {
    touchDragRef.current.active = false;
    lastPointerXRef.current = null;
    setHoveredFrameIndex(null);
  };

  const rotateBySteps = (deltaSteps) => {
    targetAngleRef.current += deltaSteps * stepDeg;
    startSettleLoop();
  };

  const rotateToIndex = (index) => {
    const desired = -index * stepDeg;
    const currentNorm = normalizeAngle(targetAngleRef.current);
    const targetNorm = normalizeAngle(desired);
    const shortestDelta = normalizeAngle(targetNorm - currentNorm);
    targetAngleRef.current += shortestDelta;
    startSettleLoop();
  };

  // Compute nearest front-facing index for active dot highlight
  const nearestIndex =
    total > 0
      ? ((Math.round(-rotationDeg / stepDeg) % total) + total) % total
      : 0;

  if (selectedDetailIndex !== null && projects[selectedDetailIndex]) {
    return (
      <ProjectDetailView
        project={projects[selectedDetailIndex]}
        index={selectedDetailIndex}
        onBackToReel={() => {
          onClearInitialProject?.();
          setSelectedDetailIndex(null);
        }}
        onBackToBoard={onBack}
      />
    );
  }

  return (
    <div
      className="cork-surface projects-reel-page"
      data-section="projects"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      <div className="projects-reel-topbar">
        <MagneticButton
          type="button"
          className="back-to-board-btn"
          onClick={onBack}
        >
          <span aria-hidden="true">&uarr;</span>
          BACK TO BOARD
        </MagneticButton>

        <span className="section-badge" data-testid="project-count">
          {total} Film Frames
        </span>
      </div>

      <div className="projects-reel-center">
        <header className="projects-cinematic-header">
          <span className="projects-hand-kicker">Engineering Film Reel</span>
          <h2 className="projects-cinematic-title">MY PROJECTS</h2>
          <svg
            className="projects-hand-underline"
            viewBox="0 0 260 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 12C68 4 176 3 256 10"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </header>

        {/* Continuous 3D Circular Reel Driven Directly by Cursor Movement */}
        <div
          className="reel-3d-stage"
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onPointerLeave={handleStagePointerLeave}
          role="region"
          aria-label="3D curved project film reel"
        >
          <div className="reel-3d-arc">
            {projects.map((project, index) => {
              const relDeg = normalizeAngle(index * stepDeg + rotationDeg);
              const absDeg = Math.abs(relDeg);
              const isRear = absDeg > 78;
              const isCenter = absDeg < stepDeg * 0.45;
              const isOuter = absDeg > 42 && absDeg <= 78;
              const angleRad = (relDeg * Math.PI) / 180;
              const sinA = Math.sin(angleRad);
              const cosA = Math.cos(angleRad);
              const scale = Math.max(0.74, 1 - (absDeg / 85) * 0.24);
              const opacity = isRear
                ? 0
                : absDeg > 60
                  ? Math.max(0.25, 1 - (absDeg - 60) / 22)
                  : 1;
              const frameCode = `${String(index + 1).padStart(2, '0')}A`;

              const isHovered = hoveredFrameIndex === index;

              return (
                <button
                  key={project.id}
                  type="button"
                  className={[
                    'reel-frame-segment',
                    isCenter ? 'reel-frame-center' : 'reel-frame-side',
                    isHovered ? 'reel-frame-hovered' : '',
                    isOuter ? 'reel-frame-outer' : '',
                    isRear ? 'reel-frame-hidden' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    '--sin-a': sinA.toFixed(4),
                    '--cos-curve': (1 - cosA).toFixed(4),
                    '--rot-y': `${(-relDeg * 0.72).toFixed(2)}deg`,
                    '--frame-scale': (
                      scale * (isHovered ? 1.04 : 1)
                    ).toFixed(3),
                    '--frame-opacity': isRear ? 0 : isHovered ? 1 : opacity.toFixed(3),
                    zIndex: isHovered
                      ? 25
                      : Math.max(1, Math.round(20 - absDeg / 5)),
                  }}
                  tabIndex={isRear ? -1 : 0}
                  aria-hidden={isRear}
                  aria-label={`Open ${project.title} project details`}
                  onPointerEnter={(event) =>
                    handleFramePointerEnter(index, event)
                  }
                  onPointerLeave={handleFramePointerLeave}
                  onClick={() => {
                    if (touchDragRef.current.moved) {
                      touchDragRef.current.moved = false;
                      return;
                    }
                    setHoveredFrameIndex(null);
                    setSelectedDetailIndex(index);
                  }}
                >
                  <span
                    className="reel-sprocket-strip reel-sprocket-top"
                    aria-hidden="true"
                  />

                  <span className="reel-frame-inner">
                    <span className="reel-frame-header">
                      <span className="film-frame-code">
                        &#9654; {frameCode}
                      </span>
                      {project.category && (
                        <span className="film-frame-cat">
                          {project.category}
                        </span>
                      )}
                    </span>

                    <span className="film-frame-visual">
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={
                            project.imageAlt || `${project.title} dashboard`
                          }
                          className="film-frame-img"
                        />
                      ) : (
                        <span className="film-frame-slot">
                          <span className="film-frame-slot-title">
                            Dashboard Screenshot
                          </span>
                          <span className="film-frame-exposure">
                            Frame {frameCode}
                          </span>
                        </span>
                      )}
                    </span>

                    <span className="reel-frame-caption">
                      <strong className="film-frame-title">
                        {project.title}
                      </strong>
                      {project.tagline && (
                        <span className="film-frame-desc">
                          {project.tagline}
                        </span>
                      )}
                      <span className="film-frame-cta">
                        Open Case Study &rarr;
                      </span>
                    </span>
                  </span>

                  <span
                    className="reel-sprocket-strip reel-sprocket-bottom"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Reel Rotation & Frame Selector Controls */}
        <div className="reel-controls-footer">
          <MagneticButton
            type="button"
            className="film-advance-btn"
            onClick={() => rotateBySteps(1)}
            aria-label="Rotate film reel left"
          >
            &larr; Prev Frame
          </MagneticButton>

          <div
            className="reel-frame-dots"
            role="tablist"
            aria-label="Select project frame"
          >
            {projects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={idx === nearestIndex}
                className={`reel-dot-btn ${
                  idx === nearestIndex ? 'reel-dot-active' : ''
                }`}
                onClick={() => rotateToIndex(idx)}
                title={project.title}
                aria-label={`Select ${project.title}`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div>

          <MagneticButton
            type="button"
            className="film-advance-btn"
            onClick={() => rotateBySteps(-1)}
            aria-label="Rotate film reel right"
          >
            Next Frame &rarr;
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}
