import { useCallback, useEffect, useRef, useState } from 'react';
import studyDeskImage from '../../assets/study-desk-updated.png';
import './InteractiveDeskBoard.css';

const FAIRY_LIGHTS = [
  { id: 'fl-1', left: '22%', top: '3.5%', delay: '0s', duration: '4.2s' },
  { id: 'fl-2', left: '34%', top: '3.0%', delay: '1.1s', duration: '5.1s' },
  { id: 'fl-3', left: '46%', top: '3.2%', delay: '0.5s', duration: '4.6s' },
  { id: 'fl-4', left: '58%', top: '3.0%', delay: '1.8s', duration: '5.4s' },
  { id: 'fl-5', left: '71%', top: '3.2%', delay: '0.9s', duration: '4.4s' },
  { id: 'fl-6', left: '83%', top: '3.8%', delay: '2.2s', duration: '4.9s' },
  { id: 'fl-7', left: '19.5%', top: '24%', delay: '1.4s', duration: '5.2s' },
  { id: 'fl-8', left: '19.8%', top: '44%', delay: '0.3s', duration: '4.7s' },
  { id: 'fl-9', left: '87.5%', top: '22%', delay: '1.9s', duration: '5.0s' },
  { id: 'fl-10', left: '87.2%', top: '45%', delay: '0.8s', duration: '4.3s' },
];

const DUST_MOTES = [
  { id: 'dm-1', left: '76%', top: '62%', delay: '0s', duration: '13s', size: '4.5px', depth: 'near' },
  { id: 'dm-2', left: '81%', top: '55%', delay: '2.4s', duration: '15s', size: '3px', depth: 'far' },
  { id: 'dm-3', left: '85%', top: '67%', delay: '4.1s', duration: '12s', size: '4px', depth: 'mid' },
  { id: 'dm-4', left: '42%', top: '24%', delay: '1.2s', duration: '16s', size: '3px', depth: 'far' },
  { id: 'dm-5', left: '54%', top: '18%', delay: '3.5s', duration: '14s', size: '4px', depth: 'mid' },
  { id: 'dm-6', left: '66%', top: '29%', delay: '5.2s', duration: '17s', size: '3.5px', depth: 'mid' },
  { id: 'dm-7', left: '28%', top: '42%', delay: '2.8s', duration: '15s', size: '4.5px', depth: 'near' },
];

function getHotspotCenter(hotspot) {
  const x = parseFloat(hotspot.left) + parseFloat(hotspot.width) / 2;
  const y = parseFloat(hotspot.top) + parseFloat(hotspot.height) / 2;
  return { x: `${x}%`, y: `${y}%` };
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function playSoftInteractionTone(audioCtxRef, type = 'tap') {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'open' ? 520 : 410, now);
    osc.frequency.exponentialRampToValueAtTime(
      type === 'open' ? 660 : 460,
      now + 0.08,
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      type === 'open' ? 0.035 : 0.018,
      now + 0.015,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

export default function InteractiveDeskBoard({
  sections,
  returningSection = null,
  onReturnComplete,
  onSelectSection,
}) {
  const [selectedSection, setSelectedSection] = useState(null);
  const [stagePhase, setStagePhase] = useState('idle'); // 'idle' | 'lifting' | 'expanding'
  const [paperRect, setPaperRect] = useState(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40, active: false });
  const [hoveredTilt, setHoveredTilt] = useState({ id: null, rx: 0, ry: 0 });
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );
  const timersRef = useRef([]);
  const audioCtxRef = useRef(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    if (!returningSection) return undefined;

    if (prefersReducedMotion()) {
      onReturnComplete?.();
      return undefined;
    }

    const id = window.setTimeout(() => {
      onReturnComplete?.();
    }, 520);

    return () => window.clearTimeout(id);
  }, [onReturnComplete, returningSection]);

  const handlePointerMove = (event) => {
    if (stagePhase !== 'idle' || prefersReducedMotion()) return;
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    const normX = xPct / 100 - 0.5;
    const normY = yPct / 100 - 0.5;

    setParallax({
      x: Number((normX * -10).toFixed(2)),
      y: Number((normY * -8).toFixed(2)),
    });
    setSpotlight({
      x: Number(xPct.toFixed(1)),
      y: Number(yPct.toFixed(1)),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
    setSpotlight((prev) => ({ ...prev, active: false }));
    setHoveredTilt({ id: null, rx: 0, ry: 0 });
  };

  const handleHotspotEnter = () => {
    if (soundEnabled && stagePhase === 'idle') {
      playSoftInteractionTone(audioCtxRef, 'tap');
    }
  };

  const handleHotspotMove = (sectionId, event) => {
    if (
      stagePhase !== 'idle' ||
      prefersReducedMotion() ||
      event.pointerType === 'touch'
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setHoveredTilt({
      id: sectionId,
      rx: Number(((0.5 - y) * 10).toFixed(2)),
      ry: Number(((x - 0.5) * 10).toFixed(2)),
    });
  };

  const handleHotspotLeave = () => {
    setHoveredTilt({ id: null, rx: 0, ry: 0 });
  };

  const handleHotspotClick = (section, event) => {
    if (stagePhase !== 'idle') return;

    if (soundEnabled) {
      playSoftInteractionTone(audioCtxRef, 'open');
    }

    if (prefersReducedMotion()) {
      onSelectSection(section);
      return;
    }

    clearTimers();
    const buttonRect = event.currentTarget.getBoundingClientRect();
    setParallax({ x: 0, y: 0 });
    setSpotlight((prev) => ({ ...prev, active: false }));
    setHoveredTilt({ id: null, rx: 0, ry: 0 });
    setSelectedSection(section);
    setPaperRect({
      left: buttonRect.left,
      top: buttonRect.top,
      width: buttonRect.width,
      height: buttonRect.height,
    });
    setStagePhase('lifting');

    const expandTimer = window.setTimeout(() => {
      setStagePhase('expanding');
    }, 220);

    const completeTimer = window.setTimeout(() => {
      setStagePhase('idle');
      setSelectedSection(null);
      setPaperRect(null);
      onSelectSection(section);
    }, 700);

    timersRef.current = [expandTimer, completeTimer];
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playSoftInteractionTone(audioCtxRef, 'tap');
    }
  };

  const activeFocusSection = selectedSection || returningSection;
  const zoomCenter = activeFocusSection
    ? getHotspotCenter(activeFocusSection.hotspot)
    : { x: '50%', y: '32%' };

  const stageClass =
    stagePhase === 'lifting'
      ? 'desk-stage-lifting'
      : stagePhase === 'expanding'
        ? 'desk-stage-expanding'
        : returningSection
          ? 'desk-stage-returning'
          : 'desk-stage-entering';

  const isBusy = stagePhase !== 'idle';
  const highlightedNoteId = selectedSection?.id || hoveredTilt.id;

  return (
    <div
      className={`desk-homepage ${isPageHidden ? 'desk-paused' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        className="desk-sound-toggle"
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        title="Toggle subtle interaction sound"
      >
        {soundEnabled ? 'Sound: On' : 'Sound: Off'}
      </button>

      <div
        className={`desk-stage ${stageClass}`}
        style={{
          '--zoom-x': zoomCenter.x,
          '--zoom-y': zoomCenter.y,
          '--px': `${parallax.x}px`,
          '--py': `${parallax.y}px`,
          '--spot-x': `${spotlight.x}%`,
          '--spot-y': `${spotlight.y}%`,
        }}
      >
        <div
          className={`desk-opening-camera ${
            !returningSection ? 'desk-opening-camera-active' : ''
          }`}
        >
          <div className="desk-ambient-layer">
            <img
              src={studyDeskImage}
              alt="Student study desk with a burgundy cork noticeboard titled KEERTHANA M and seven clickable sticky notes"
              className="desk-stage-image"
            />

            {!returningSection && (
              <>
                <div className="desk-opening-dof-veil" aria-hidden="true" />
                <div className="desk-laptop-screen-glow" aria-hidden="true" />
                <div className="desk-keyboard-reflection" aria-hidden="true" />
                <div className="desk-nameplate-sweep" aria-hidden="true" />
              </>
            )}

          <div className="desk-lamp-glow" aria-hidden="true" />
          <div className="desk-table-reflection" aria-hidden="true" />
          <div className="desk-plant-breeze" aria-hidden="true" />

          <div className="desk-dust-motes" aria-hidden="true">
            {DUST_MOTES.map((mote) => (
              <span
                key={mote.id}
                className={`dust-mote dust-mote-${mote.depth}`}
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: mote.size,
                  height: mote.size,
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                }}
              />
            ))}
          </div>

          <div className="desk-fairy-twinkles" aria-hidden="true">
            {FAIRY_LIGHTS.map((light) => (
              <span
                key={light.id}
                className="fairy-twinkle-dot"
                style={{
                  left: light.left,
                  top: light.top,
                  animationDelay: light.delay,
                  animationDuration: light.duration,
                }}
              />
            ))}
          </div>

          <div
            className={`desk-cursor-spotlight ${
              spotlight.active && !isBusy ? 'desk-cursor-spotlight-active' : ''
            }`}
            aria-hidden="true"
          />
        </div>

        <svg
          className={`desk-thread-glow ${
            highlightedNoteId ? 'desk-thread-glow-active' : ''
          }`}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 36.2 23 Q 42 29 48.9 22.5 T 61.2 22.5 T 73.1 23"
            fill="none"
            stroke="rgba(255, 214, 130, 0.52)"
            strokeWidth="0.22"
            strokeDasharray="0.8 0.6"
          />
          <path
            d="M 39.9 40.5 Q 47 46 53.6 41 T 67 40.5"
            fill="none"
            stroke="rgba(255, 214, 130, 0.48)"
            strokeWidth="0.22"
            strokeDasharray="0.8 0.6"
          />
        </svg>

        <div className="desk-focus-veil" aria-hidden="true" />

        {returningSection && (
          <div className="desk-paper-return" aria-hidden="true" />
        )}

        {sections.map((section) => {
          const isSelected = selectedSection?.id === section.id;
          const isDimmed = isBusy && !isSelected;
          const isHovered = hoveredTilt.id === section.id;

          return (
            <button
              key={section.id}
              type="button"
              className={[
                'desk-hotspot',
                isHovered ? 'desk-hotspot-tilted' : '',
                isSelected ? 'desk-hotspot-selected' : '',
                isDimmed ? 'desk-hotspot-dimmed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={`Open ${section.title}`}
              disabled={isBusy}
              onPointerEnter={handleHotspotEnter}
              onPointerMove={(event) => handleHotspotMove(section.id, event)}
              onPointerLeave={handleHotspotLeave}
              onClick={(event) => handleHotspotClick(section, event)}
              style={{
                left: section.hotspot.left,
                top: section.hotspot.top,
                width: section.hotspot.width,
                height: section.hotspot.height,
                '--note-rotate': section.hotspot.rotate,
                '--note-accent': section.accent,
                '--note-rx': isHovered ? `${hoveredTilt.rx}deg` : '0deg',
                '--note-ry': isHovered ? `${hoveredTilt.ry}deg` : '0deg',
              }}
            >
              {isSelected && (
                <span className="desk-note-ripple" aria-hidden="true" />
              )}
            </button>
          );
        })}
        </div>

        <div
          className={`desk-handwritten-hint ${
            isBusy ? 'desk-handwritten-hint-hidden' : ''
          }`}
          aria-hidden="true"
        >
          <span>Explore my workspace</span>
          <svg viewBox="0 0 48 28" fill="none">
            <path
              d="M4 22C16 18 28 12 39 5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="3 3"
            />
            <path
              d="M32 4L41 4.5L38 12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <nav
        className="desk-mobile-quicknav"
        aria-label="Quick section navigation"
      >
        <p className="desk-mobile-hint">
          Tap a sticky note above or choose a section below:
        </p>
        <div className="desk-mobile-pills">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className="desk-mobile-pill"
              disabled={isBusy}
              style={{ '--pill-accent': section.accent }}
              onClick={(event) => handleHotspotClick(section, event)}
            >
              <span className="desk-mobile-pill-dot" aria-hidden="true" />
              <span>{section.title}</span>
            </button>
          ))}
        </div>
      </nav>

      {paperRect && selectedSection && (
        <div
          className={`desk-paper-sheet ${
            stagePhase === 'expanding' ? 'desk-paper-sheet-open' : ''
          }`}
          aria-hidden="true"
          style={{
            left: `${paperRect.left}px`,
            top: `${paperRect.top}px`,
            width: `${paperRect.width}px`,
            height: `${paperRect.height}px`,
            '--sheet-tint': selectedSection.paperTint,
          }}
        />
      )}
    </div>
  );
}
