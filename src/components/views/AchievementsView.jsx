import { useCallback, useEffect, useRef, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { PaperClipDoodle, StarDoodle } from '../ui/ScrapbookDoodles';
import TiltCard from '../ui/TiltCard';
import './AchievementsView.css';

function CameraPlaceholderIcon() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="4" y="9" width="28" height="20" rx="3" />
      <circle cx="18" cy="19" r="5.5" />
      <path d="M12 9l2-3h8l2 3" strokeLinejoin="round" />
    </svg>
  );
}

const POLAROID_PRESETS = [
  {
    rot: '-2.2deg',
    offsetY: '0px',
    fromX: '-95px',
    fromY: '-60px',
    fromRot: '-14deg',
    delay: '140ms',
    fastener: 'pin',
    theme: 'polaroid-theme-burgundy',
    note: '1st Place!',
  },
  {
    rot: '1.8deg',
    offsetY: '8px',
    fromX: '15px',
    fromY: '-90px',
    fromRot: '10deg',
    delay: '240ms',
    fastener: 'tape-lavender',
    theme: 'polaroid-theme-lavender',
    note: 'QueueMind AI',
  },
  {
    rot: '-1.3deg',
    offsetY: '-4px',
    fromX: '100px',
    fromY: '-55px',
    fromRot: '13deg',
    delay: '340ms',
    fastener: 'clip',
    theme: 'polaroid-theme-mustard',
    note: 'Scholar',
  },
  {
    rot: '2.1deg',
    offsetY: '6px',
    fromX: '-90px',
    fromY: '75px',
    fromRot: '11deg',
    delay: '440ms',
    fastener: 'tape-sage',
    theme: 'polaroid-theme-sage',
    note: 'Python',
  },
  {
    rot: '-1.7deg',
    offsetY: '-6px',
    fromX: '-10px',
    fromY: '95px',
    fromRot: '-12deg',
    delay: '540ms',
    fastener: 'pin',
    theme: 'polaroid-theme-pink',
    note: 'Top 6',
  },
  {
    rot: '1.5deg',
    offsetY: '8px',
    fromX: '95px',
    fromY: '70px',
    fromRot: '-10deg',
    delay: '640ms',
    fastener: 'tape-mustard',
    theme: 'polaroid-theme-cream',
    note: 'MindEase',
  },
];

export default function AchievementsView({ achievements, accent, onBack }) {
  const [selectedId, setSelectedId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [hoverTilt, setHoverTilt] = useState({ id: null, rx: 0, ry: 0 });
  const closeTimerRef = useRef(null);

  const selectedItem = achievements.find((a) => a.id === selectedId) || null;
  const selectedIndex = achievements.findIndex((a) => a.id === selectedId);

  const handleClose = useCallback(() => {
    if (!selectedId || isClosing) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setSelectedId(null);
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setIsClosing(false);
      setSelectedId(null);
    }, 260);
  }, [isClosing, selectedId]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose, selectedId]);

  const handleCardPointerMove = (id, event) => {
    if (event.pointerType === 'touch') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setHoverTilt({
      id,
      rx: Number(((0.5 - y) * 9).toFixed(2)),
      ry: Number(((x - 0.5) * 9).toFixed(2)),
    });
  };

  const handleCardPointerLeave = () => {
    setHoverTilt({ id: null, rx: 0, ry: 0 });
  };

  return (
    <div
      className="cork-surface section-page achievements-page"
      data-section="achievements"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      {/* Subtle Wall Scrapbook Accents */}
      <div className="achievements-wall-doodles" aria-hidden="true">
        <StarDoodle className="ach-wall-star ach-wall-star-1" />
        <StarDoodle className="ach-wall-star ach-wall-star-2" />
        <span className="ach-wall-sticker ach-sticker-sage" />
        <span className="ach-wall-sticker ach-sticker-pink" />
      </div>

      <div className="section-container achievements-container">
        <div className="section-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBack}
          >
            <span aria-hidden="true">&uarr;</span>
            BACK TO BOARD
          </MagneticButton>

          <span className="section-badge">
            {achievements.length} Milestones
          </span>
        </div>

        {/* Centered Scrapbook Heading with Decorative Elements */}
        <header className="achievements-cinematic-header">
          <StarDoodle className="achievements-header-star achievements-header-star-left" />
          <StarDoodle className="achievements-header-star achievements-header-star-right" />
          <span className="achievements-hand-kicker">
            Milestones &amp; Memories
          </span>
          <h2 className="achievements-cinematic-title">ACHIEVEMENTS</h2>
          <svg
            className="achievements-hand-underline"
            viewBox="0 0 280 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 12C74 4 198 3 274 11"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
          <p className="achievements-header-subtitle">
            &ldquo;Little milestones. Big steps forward.&rdquo;
          </p>
        </header>

        <div
          className={`polaroid-wall ${
            selectedItem ? 'polaroid-wall-dimmed' : ''
          }`}
          aria-label="Polaroid achievements wall"
        >
          {achievements.map((item, index) => {
            const preset = POLAROID_PRESETS[index % POLAROID_PRESETS.length];
            const entryNum = String(index + 1).padStart(2, '0');
            const isTilted = hoverTilt.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`polaroid-card ${preset.theme} ${
                  isTilted ? 'polaroid-card-hovered' : ''
                }`}
                style={{
                  '--polaroid-rot': preset.rot,
                  '--polaroid-offset-y': preset.offsetY,
                  '--from-x': preset.fromX,
                  '--from-y': preset.fromY,
                  '--from-rot': preset.fromRot,
                  '--polaroid-delay': preset.delay,
                  '--tilt-rx': isTilted ? `${hoverTilt.rx}deg` : '0deg',
                  '--tilt-ry': isTilted ? `${hoverTilt.ry}deg` : '0deg',
                }}
                onPointerMove={(event) => handleCardPointerMove(item.id, event)}
                onPointerLeave={handleCardPointerLeave}
                onClick={() => setSelectedId(item.id)}
                aria-label={`Inspect ${item.title}`}
              >
                {preset.fastener === 'pin' && <PushPin />}
                {preset.fastener === 'clip' && (
                  <PaperClipDoodle className="polaroid-paper-clip" />
                )}
                {preset.fastener.startsWith('tape-') && (
                  <span
                    className={`polaroid-washi-tape polaroid-${preset.fastener}`}
                    aria-hidden="true"
                  />
                )}

                <div className="polaroid-photo-window">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.imageAlt || item.title}
                      className="polaroid-photo-img"
                    />
                  ) : (
                    <div className="polaroid-photo-placeholder">
                      <CameraPlaceholderIcon />
                      <span className="polaroid-slot-label">
                        Photo Slot &middot; {entryNum}
                      </span>
                    </div>
                  )}
                  <span className="polaroid-hand-note" aria-hidden="true">
                    {preset.note}
                  </span>
                </div>

                <div className="polaroid-caption-area">
                  <h3 className="polaroid-title">{item.title}</h3>
                  <div className="polaroid-meta-row">
                    <span className="polaroid-org">{item.organization}</span>
                    {item.year && (
                      <span className="polaroid-year">{item.year}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Enlarged Polaroid Detail Overlay */}
        {selectedItem && (
          <div
            className={`polaroid-modal-backdrop ${
              isClosing ? 'polaroid-backdrop-closing' : ''
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
            onClick={handleClose}
          >
            <TiltCard
              maxDeg={3}
              className={`polaroid-enlarged-card ${
                isClosing ? 'polaroid-enlarged-closing' : ''
              }`}
              onClick={(event) => event.stopPropagation()}
            >
              <PushPin />
              <div className="polaroid-enlarged-topbar">
                <span className="hand-index">
                  Milestone {String(selectedIndex + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="polaroid-close-btn"
                  onClick={handleClose}
                >
                  Close &times;
                </button>
              </div>

              <div className="polaroid-enlarged-photo-wrap">
                {selectedItem.image ? (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.imageAlt || selectedItem.title}
                    className="polaroid-enlarged-img"
                  />
                ) : (
                  <div className="polaroid-photo-placeholder polaroid-placeholder-large">
                    <CameraPlaceholderIcon />
                    <span className="polaroid-slot-label">
                      Photograph Ready
                    </span>
                    <p>
                      Add your image path to <code>image</code> for{' '}
                      <strong>{selectedItem.title}</strong> in{' '}
                      <code>src/data/achievements.js</code>.
                    </p>
                  </div>
                )}
              </div>

              <div className="polaroid-enlarged-details">
                <div className="polaroid-enlarged-meta">
                  <span>{selectedItem.organization}</span>
                  {selectedItem.year && (
                    <span className="meta-pill">{selectedItem.year}</span>
                  )}
                </div>
                <h3 className="polaroid-enlarged-title">
                  {selectedItem.title}
                </h3>
                <p className="polaroid-enlarged-desc">
                  {selectedItem.description}
                </p>
              </div>
            </TiltCard>
          </div>
        )}
      </div>
    </div>
  );
}
