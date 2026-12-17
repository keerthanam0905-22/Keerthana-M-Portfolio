import { useCallback, useEffect, useRef, useState } from 'react';
import AnimatedHeading from '../ui/AnimatedHeading';
import {
  CurvedArrowDoodle,
  PaperClipDoodle,
  StarDoodle,
} from '../ui/ScrapbookDoodles';
import './AboutView.css';

function isReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const MARKER_PHRASES = [
  'Artificial Intelligence & Data Science',
  'learns best by building',
  'machine learning',
  'clean frontend engineering',
  'first principles',
  'real-world problems',
  'meaningful insights',
  'easy and enjoyable',
  'human-centered products',
];

function renderSequentialHighlights(text, highlightActive) {
  if (!text) return text;
  let seqIndex = 0;
  let parts = [text];

  MARKER_PHRASES.forEach((phrase) => {
    parts = parts.flatMap((part) => {
      if (typeof part !== 'string') return [part];
      const regex = new RegExp(`(${phrase})`, 'gi');
      return part.split(regex).map((segment, segIdx) => {
        if (segment.toLowerCase() === phrase.toLowerCase()) {
          const order = seqIndex++;
          return (
            <mark
              key={`${phrase}-${order}-${segIdx}`}
              className={`book-marker-highlight ${
                highlightActive ? 'book-marker-active' : ''
              }`}
              style={{ '--hl-delay': `${order * 950}ms` }}
            >
              {segment}
            </mark>
          );
        }
        return segment;
      });
    });
  });

  return parts;
}

function CoverCorner({ className = '' }) {
  return (
    <svg
      className={`about-cover-corner ${className}`.trim()}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 52V14C4 8.477 8.477 4 14 4H52" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 46V18C10 13.582 13.582 10 18 10H46" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="15" cy="15" r="2.2" fill="currentColor" />
    </svg>
  );
}

function PageCorner({ className = '' }) {
  return (
    <svg
      className={`about-page-corner ${className}`.trim()}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 33V11C3 6.582 6.582 3 11 3H33" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

function FieldIllustration({ id }) {
  if (id === 'ml') {
    return (
      <svg className="about-field-svg" viewBox="0 0 56 34" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="10" cy="10" r="3" />
        <circle cx="10" cy="24" r="3" />
        <circle cx="28" cy="17" r="3.5" />
        <circle cx="46" cy="10" r="3" />
        <circle cx="46" cy="24" r="3" />
        <path d="M13 11.5L24.5 16M13 22.5L24.5 18M31.5 16L43 11.5M31.5 18L43 22.5" opacity="0.7" />
      </svg>
    );
  }
  if (id === 'ds') {
    return (
      <svg className="about-field-svg" viewBox="0 0 56 34" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M6 28H50" opacity="0.5" />
        <rect x="11" y="17" width="5" height="11" rx="1" />
        <rect x="21" y="11" width="5" height="17" rx="1" />
        <rect x="31" y="14" width="5" height="14" rx="1" />
        <path d="M12 12L23 6L33 9L45 4" strokeDasharray="2 2" />
      </svg>
    );
  }
  return (
    <svg className="about-field-svg" viewBox="0 0 56 34" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="8" y="5" width="40" height="24" rx="2.5" />
      <path d="M8 11H48" opacity="0.55" />
      <circle cx="12.5" cy="8" r="0.9" fill="currentColor" />
      <circle cx="16" cy="8" r="0.9" fill="currentColor" />
      <path d="M21 17L17.5 20L21 23M35 17L38.5 20L35 23M30 15.5L26 24.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AboutView({ profile, accent }) {
  const { about, role } = profile;
  const [coverPhase, setCoverPhase] = useState(() =>
    isReducedMotion() ? 'open' : 'closed',
  ); // 'closed' | 'inviting' | 'opening' | 'open'
  const [closedTilt, setClosedTilt] = useState({ rx: 0, ry: 0 });
  const [spreadIndex, setSpreadIndex] = useState(0); // 0..3 (8 individual pages)
  const [isAutoTurning, setIsAutoTurning] = useState(() => !isReducedMotion());
  const [isBookHovered, setIsBookHovered] = useState(false);
  const [highlightReady, setHighlightReady] = useState(() => isReducedMotion());
  const [turnState, setTurnState] = useState({
    active: false,
    direction: 'forward',
  });
  const [cornerDrag, setCornerDrag] = useState({
    active: false,
    direction: 'forward',
    progress: 0,
  });

  const bookRef = useRef(null);
  const timersRef = useRef([]);
  const inviteTimerRef = useRef(null);
  const swipeStartX = useRef(null);
  const dragOriginRef = useRef(null);
  const totalSpreads = 5;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (inviteTimerRef.current) {
      window.clearTimeout(inviteTimerRef.current);
      inviteTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Trigger sequential highlighting ONLY after the page has settled completely
  useEffect(() => {
    if (isReducedMotion()) return undefined;
    if (coverPhase !== 'open' || turnState.active) {
      return undefined;
    }

    const settleTimer = window.setTimeout(() => {
      setHighlightReady(true);
    }, 340);

    return () => window.clearTimeout(settleTimer);
  }, [coverPhase, spreadIndex, turnState.active]);

  const startOpeningCover = useCallback(() => {
    if (coverPhase === 'opening' || coverPhase === 'open') return;
    if (isReducedMotion()) {
      setCoverPhase('open');
      setHighlightReady(true);
      return;
    }

    clearTimers();
    setClosedTilt({ rx: 0, ry: 0 });
    setHighlightReady(false);
    setCoverPhase('opening');
    const readyTimer = window.setTimeout(() => {
      setCoverPhase('open');
    }, 1100);
    timersRef.current.push(readyTimer);
  }, [clearTimers, coverPhase]);

  const handleClosedPointerEnter = (event) => {
    if (event.pointerType === 'touch' || coverPhase !== 'closed') return;
    if (isReducedMotion()) {
      setCoverPhase('open');
      return;
    }

    setCoverPhase('inviting');
    inviteTimerRef.current = window.setTimeout(() => {
      inviteTimerRef.current = null;
      startOpeningCover();
    }, 380);
  };

  const handleClosedPointerMove = (event) => {
    if (
      event.pointerType === 'touch' ||
      (coverPhase !== 'closed' && coverPhase !== 'inviting') ||
      isReducedMotion()
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setClosedTilt({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 12).toFixed(2)),
    });
  };

  const handleBookPointerLeave = (event) => {
    if (event.pointerType === 'touch') return;
    setIsBookHovered(false);
    setClosedTilt({ rx: 0, ry: 0 });

    if (coverPhase === 'inviting') {
      if (inviteTimerRef.current) {
        window.clearTimeout(inviteTimerRef.current);
        inviteTimerRef.current = null;
      }
      setCoverPhase('closed');
    }
  };

  const turnToSpread = useCallback(
    (targetSpread, direction, isManual = false) => {
      if (isManual) {
        setIsAutoTurning(false);
      }
      if (turnState.active || targetSpread === spreadIndex) return;
      if (targetSpread < 0 || targetSpread >= totalSpreads) return;

      if (isReducedMotion()) {
        setSpreadIndex(targetSpread);
        setHighlightReady(true);
        return;
      }

      setHighlightReady(false);
      setTurnState({ active: true, direction });

      const swapTimer = window.setTimeout(() => {
        setSpreadIndex(targetSpread);
      }, 340);

      const endTimer = window.setTimeout(() => {
        setTurnState({ active: false, direction });
      }, 780);

      timersRef.current.push(swapTimer, endTimer);
    },
    [spreadIndex, turnState.active],
  );

  // Slow automatic page turning (pauses whenever hovering or dragging)
  useEffect(() => {
    if (
      coverPhase !== 'open' ||
      !isAutoTurning ||
      isBookHovered ||
      cornerDrag.active ||
      isReducedMotion()
    ) {
      return undefined;
    }

    if (spreadIndex >= totalSpreads - 1) {
      return undefined;
    }

    const autoTimer = window.setTimeout(() => {
      turnToSpread(spreadIndex + 1, 'forward', false);
    }, 7000);

    return () => window.clearTimeout(autoTimer);
  }, [
    coverPhase,
    isAutoTurning,
    isBookHovered,
    cornerDrag.active,
    spreadIndex,
    turnToSpread,
  ]);

  // Direct Page-Corner Grab & Drag Handling
  const handleCornerPointerDown = (direction, event) => {
    event.stopPropagation();
    if (turnState.active) return;

    setIsAutoTurning(false);
    const bookWidth = bookRef.current?.clientWidth || 700;
    dragOriginRef.current = {
      startX: event.clientX,
      direction,
      bookWidth,
      moved: false,
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
    setCornerDrag({ active: true, direction, progress: 0.06 });
  };

  const handleCornerPointerMove = (event) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    event.stopPropagation();

    const dx =
      origin.direction === 'forward'
        ? origin.startX - event.clientX
        : event.clientX - origin.startX;

    if (Math.abs(event.clientX - origin.startX) > 6) {
      origin.moved = true;
    }

    const span = Math.max(160, origin.bookWidth * 0.42);
    const progress = Math.min(1, Math.max(0.04, dx / span));
    setCornerDrag({
      active: true,
      direction: origin.direction,
      progress,
    });
  };

  const handleCornerPointerUp = (event) => {
    const origin = dragOriginRef.current;
    if (!origin) return;
    event.stopPropagation();

    const shouldTurn = !origin.moved || cornerDrag.progress >= 0.22;
    const dir = origin.direction;
    dragOriginRef.current = null;
    setCornerDrag({ active: false, direction: dir, progress: 0 });

    if (shouldTurn) {
      if (dir === 'forward' && spreadIndex < totalSpreads - 1) {
        turnToSpread(spreadIndex + 1, 'forward', true);
      } else if (dir === 'backward' && spreadIndex > 0) {
        turnToSpread(spreadIndex - 1, 'backward', true);
      }
    }
  };

  const handlePointerDown = (event) => {
    swipeStartX.current = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (swipeStartX.current === null || dragOriginRef.current) return;
    const dx = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 48 && coverPhase === 'open') {
      if (dx < 0 && spreadIndex < totalSpreads - 1) {
        turnToSpread(spreadIndex + 1, 'forward', true);
      } else if (dx > 0 && spreadIndex > 0) {
        turnToSpread(spreadIndex - 1, 'backward', true);
      }
    }
  };

  const handleResumeAuto = () => {
    if (spreadIndex >= totalSpreads - 1) {
      turnToSpread(0, 'backward', false);
    }
    setIsAutoTurning(true);
  };

  const renderFieldPage = (area) => (
    <div className="about-field-page">
      <div className="about-field-visual-row">
        <FieldIllustration id={area.id} />
        <span className="hand-annotation">{area.label}</span>
      </div>

      <p className="about-book-prose">
        {renderSequentialHighlights(area.detail, highlightReady)}
      </p>

      {area.interests?.length > 0 && (
        <div className="about-interests-grid" aria-label={`${area.label} interests`}>
          {area.interests.map((item, idx) => (
            <div key={item} className="about-interest-point">
              <span className="about-interest-num">0{idx + 1}</span>
              <span className="about-interest-text">{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const mlArea = about.focusAreas[0];
  const dsArea = about.focusAreas[1];
  const swArea = about.focusAreas[2];

  const pages = [
    // Page 01: Who I Am
    {
      num: '01',
      kicker: 'Chapter I',
      title: 'Who I Am',
      body: (
        <>
          <div className="about-page-badge-row">
            {role && <span className="meta-pill">{role}</span>}
          </div>
          {about.headline && (
            <p className="about-book-lead">{about.headline}</p>
          )}
          <p className="about-book-prose about-dropcap">
            {renderSequentialHighlights(about.paragraphs[0], highlightReady)}
          </p>
        </>
      ),
      doodle: <PaperClipDoodle className="about-page-clip" />,
    },
    // Page 02: How I Build
    {
      num: '02',
      kicker: 'Chapter II',
      title: 'How I Build',
      body: (
        <>
          <p className="about-book-prose">
            {renderSequentialHighlights(about.paragraphs[1], highlightReady)}
          </p>
          <div className="about-margin-note">
            <span className="hand-annotation">
              Prototyping, refining and creating meaningful experiences.
            </span>
          </div>
        </>
      ),
      doodle: <StarDoodle className="about-page-star" />,
    },
    // Page 03: How I Learn
    {
      num: '03',
      kicker: 'Chapter III',
      title: 'How I Learn',
      body: (
        <>
          <p className="about-book-prose">
            {renderSequentialHighlights(about.learningApproach, highlightReady)}
          </p>
          <div className="about-margin-note">
            <span className="hand-annotation">
              First principles &amp; real edge cases
            </span>
          </div>
        </>
      ),
      doodle: <StarDoodle className="about-page-star" />,
    },
    // Page 04: Machine Learning (Intro & Philosophy)
    {
      num: '04',
      kicker: 'Chapter IV · Machine Learning',
      title: mlArea?.title || 'Turning patterns into intelligence.',
      body: (
        <div className="about-field-page about-field-spacious">
          <div className="about-field-visual-row">
            <FieldIllustration id="ml" />
            <span className="hand-annotation">{mlArea?.label}</span>
          </div>
          <p className="about-book-prose">
            {renderSequentialHighlights(mlArea?.detail, highlightReady)}
          </p>
        </div>
      ),
      doodle: <PaperClipDoodle className="about-page-clip" />,
    },
    // Page 05: Machine Learning (Focus Areas)
    {
      num: '05',
      kicker: 'Chapter IV · ML Focus Areas',
      title: 'Areas I Explore in ML',
      body: (
        <div className="about-field-page about-field-spacious">
          {mlArea?.interests?.length > 0 && (
            <div className="about-interests-grid about-interests-spacious" aria-label="Machine Learning interests">
              {mlArea.interests.map((item, idx) => (
                <div key={item} className="about-interest-point about-interest-card-lg">
                  <span className="about-interest-num">0{idx + 1}</span>
                  <span className="about-interest-text">{item}</span>
                </div>
              ))}
            </div>
          )}
          <div className="about-margin-note">
            <span className="hand-annotation">
              Experimenting with architectures &amp; interpretable predictions
            </span>
          </div>
        </div>
      ),
      doodle: <StarDoodle className="about-page-star" />,
    },
    // Page 06: Data Science (Dedicated Page)
    {
      num: '06',
      kicker: 'Chapter V · Data Science',
      title: dsArea?.title || 'Finding stories hidden in data.',
      body: dsArea ? renderFieldPage(dsArea) : null,
      doodle: <StarDoodle className="about-page-star" />,
    },
    // Page 07: Software Development (Dedicated Page)
    {
      num: '07',
      kicker: 'Chapter VI · Software Development',
      title: swArea?.title || 'Turning ideas into experiences.',
      body: swArea ? renderFieldPage(swArea) : null,
      doodle: <PaperClipDoodle className="about-page-clip" />,
    },
    // Page 08: Technical Aspirations
    {
      num: '08',
      kicker: 'Chapter VII',
      title: "Where I'm Headed",
      body: (
        <>
          <p className="about-book-prose">
            {renderSequentialHighlights(about.aspirations, highlightReady)}
          </p>
          <div className="about-margin-note">
            <span className="hand-annotation">
              Bridging intelligent models with thoughtful design
            </span>
          </div>
        </>
      ),
      doodle: <StarDoodle className="about-page-star" />,
    },
    // Page 09: Exploring Further
    {
      num: '09',
      kicker: 'Around the Desk',
      title: 'Continue Exploring',
      body: (
        <div className="about-closing-page">
          <p className="about-book-prose">
            Beyond these pages, my study desk holds my project film reel,
            categorized tech stack cards, achievement Polaroids, academic
            timeline, and certifications.
          </p>
          <div className="about-margin-note">
            <span className="hand-annotation">
              Every sticky note opens another chapter ~
            </span>
          </div>
        </div>
      ),
      doodle: <PaperClipDoodle className="about-page-clip" />,
    },
    // Page 10: Dedicated Final Thank You Page
    {
      num: '10',
      kicker: 'Final Page',
      title: 'Thank You!',
      body: (
        <div className="about-thankyou-page">
          <div className="about-thankyou-divider" aria-hidden="true">
            <span />
            <StarDoodle className="about-thankyou-star" />
            <span />
          </div>
          <p className="about-thankyou-message">
            Thank you for taking a little time to explore my journey. I hope
            our paths cross soon!
          </p>
          <div className="about-signoff-row">
            <CurvedArrowDoodle className="about-book-arrow" />
            <span className="hand-signature">&mdash; {profile.name}</span>
          </div>
        </div>
      ),
      doodle: <StarDoodle className="about-page-star" />,
    },
  ];

  const leftPage = pages[spreadIndex * 2];
  const rightPage = pages[spreadIndex * 2 + 1];
  const isBookOpen = coverPhase === 'open' || coverPhase === 'opening';
  const isClosedLike = coverPhase === 'closed' || coverPhase === 'inviting';
  const canGoPrev = spreadIndex > 0;
  const canGoNext = spreadIndex < totalSpreads - 1;

  return (
    <div
      className="cork-surface about-book-stage"
      data-section="about"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      <div className="about-book-container">
        <div
          ref={bookRef}
          className={[
            'about-hardcover-book',
            isClosedLike ? 'about-book-closed' : '',
            coverPhase === 'inviting' ? 'about-book-inviting' : '',
            coverPhase === 'opening' ? 'about-book-opening' : '',
            coverPhase === 'open' ? 'about-book-open' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{
            '--tilt-rx': `${closedTilt.rx}deg`,
            '--tilt-ry': `${closedTilt.ry}deg`,
          }}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') {
              setIsBookHovered(true);
            }
            handleClosedPointerEnter(event);
          }}
          onPointerMove={handleClosedPointerMove}
          onPointerLeave={handleBookPointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <div className="about-book-edge about-edge-left" aria-hidden="true" />
          <div className="about-book-edge about-edge-right" aria-hidden="true" />
          <div className="about-book-edge about-edge-bottom" aria-hidden="true" />
          <div className="about-book-spine" aria-hidden="true" />

          {isBookOpen && (
            <div className="about-book-spread">
              <section
                className="about-book-page about-page-left"
                aria-label={leftPage.title}
              >
                <PageCorner className="about-corner-tl" />
                {!canGoPrev && <PageCorner className="about-corner-bl" />}
                {leftPage.doodle}
                <div className="about-page-content">
                  <span className="hand-annotation">{leftPage.kicker}</span>
                  <AnimatedHeading title={leftPage.title} />
                  {leftPage.body}
                </div>
                <footer className="about-page-footer">
                  <span className="hand-annotation">A Little About Me</span>
                  <span className="about-page-num">
                    &mdash; {leftPage.num} &mdash;
                  </span>
                </footer>

                {canGoPrev && coverPhase === 'open' && (
                  <button
                    type="button"
                    className="about-corner-peel about-corner-peel-left"
                    onPointerDown={(e) => handleCornerPointerDown('backward', e)}
                    onPointerMove={handleCornerPointerMove}
                    onPointerUp={handleCornerPointerUp}
                    onPointerCancel={handleCornerPointerUp}
                    aria-label="Drag or click corner to return to previous page"
                  >
                    <span className="about-corner-whisper">Prev page</span>
                  </button>
                )}
              </section>

              <section
                className="about-book-page about-page-right"
                aria-label={rightPage.title}
              >
                <PageCorner className="about-corner-tr" />
                {!canGoNext && <PageCorner className="about-corner-br" />}
                {rightPage.doodle}
                <div className="about-page-content">
                  <span className="hand-annotation">{rightPage.kicker}</span>
                  <AnimatedHeading title={rightPage.title} />
                  {rightPage.body}
                </div>
                <footer className="about-page-footer">
                  <span className="hand-annotation">{profile.name}</span>
                  <span className="about-page-num">
                    &mdash; {rightPage.num} &mdash;
                  </span>
                </footer>

                {canGoNext && coverPhase === 'open' && (
                  <button
                    type="button"
                    className="about-corner-peel about-corner-peel-right"
                    onPointerDown={(e) => handleCornerPointerDown('forward', e)}
                    onPointerMove={handleCornerPointerMove}
                    onPointerUp={handleCornerPointerUp}
                    onPointerCancel={handleCornerPointerUp}
                    aria-label="Drag or click corner to turn to next page"
                  >
                    <span className="about-corner-whisper">Turn page</span>
                  </button>
                )}
              </section>

              {cornerDrag.active && (
                <div
                  className={`about-live-drag-leaf about-live-drag-${cornerDrag.direction}`}
                  style={{
                    transform:
                      cornerDrag.direction === 'forward'
                        ? `perspective(1800px) rotateY(${(-cornerDrag.progress * 165).toFixed(1)}deg) skewY(${(-cornerDrag.progress * 2.5).toFixed(2)}deg)`
                        : `perspective(1800px) rotateY(${(cornerDrag.progress * 165).toFixed(1)}deg) skewY(${(cornerDrag.progress * 2.5).toFixed(2)}deg)`,
                  }}
                  aria-hidden="true"
                />
              )}

              {turnState.active && (
                <div
                  className={`about-turning-leaf about-turn-${turnState.direction}`}
                  aria-hidden="true"
                />
              )}
            </div>
          )}

          {coverPhase !== 'open' && (
            <button
              type="button"
              className={[
                'about-front-cover',
                coverPhase === 'inviting' ? 'about-front-cover-inviting' : '',
                coverPhase === 'opening' ? 'about-front-cover-opening' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={startOpeningCover}
              aria-label="Open A Little About Me book"
            >
              <span className="about-cover-spine-band" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className="about-cover-stitching" aria-hidden="true" />
              <CoverCorner className="about-cover-corner-tl" />
              <CoverCorner className="about-cover-corner-tr" />
              <CoverCorner className="about-cover-corner-bl" />
              <CoverCorner className="about-cover-corner-br" />

              <span className="about-cover-inlay">
                <span className="hand-annotation about-cover-kicker">
                  Personal Journal
                </span>
                <span className="about-cover-title">A Little About Me</span>
                <span className="about-cover-rule" />
                <span className="about-cover-author">{profile.name}</span>
                <span className="about-cover-hint">
                  {coverPhase === 'inviting'
                    ? 'Opening...'
                    : 'Hover or tap to open'}
                </span>
              </span>
            </button>
          )}
        </div>

        {coverPhase === 'open' && (
          <div className="about-book-status-row">
            <span className="about-corner-guide">
              Drag or click the curled page corners to turn pages
            </span>
            <button
              type="button"
              className="about-auto-btn"
              onClick={() =>
                isAutoTurning ? setIsAutoTurning(false) : handleResumeAuto()
              }
            >
              {isAutoTurning && canGoNext
                ? isBookHovered
                  ? 'Auto-Turn Paused (Hover)'
                  : 'Pause Auto-Turn'
                : 'Resume Auto-Turn'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
