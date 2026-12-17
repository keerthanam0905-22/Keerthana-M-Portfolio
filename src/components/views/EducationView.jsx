import { useEffect, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { StarDoodle } from '../ui/ScrapbookDoodles';
import TiltCard from '../ui/TiltCard';
import './EducationView.css';

const UPCOMING_MILESTONE = {
  id: 'next-chapter',
  title: 'The Next Chapter',
  subtitle: 'More to learn, more to achieve.',
  status: 'Coming Soon',
};

const MILESTONE_THEMES = {
  'class-10': 'edu-theme-pink',
  'class-12': 'edu-theme-mustard',
  'be-aids': 'edu-theme-sage',
};

function TimelineMilestone({
  entry,
  index,
  isVisited,
  isCurrent,
  onSelect,
  onHover,
}) {
  const sideClass = index % 2 === 0 ? 'edu-row-left' : 'edu-row-right';
  const themeClass = MILESTONE_THEMES[entry.id] || 'edu-theme-pink';

  return (
    <div
      className={[
        'edu-timeline-row',
        sideClass,
        themeClass,
        'edu-row-visible',
        isVisited ? 'edu-row-visited' : '',
        isCurrent ? 'edu-row-current' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--row-delay': `${index * 130}ms` }}
    >
      <div className="edu-marker-node" aria-hidden="true">
        <StarDoodle className="edu-marker-star" />
      </div>

      <span className="edu-branch-line" aria-hidden="true" />

      <div className="edu-card-slot">
        <TiltCard
          as="button"
          type="button"
          maxDeg={4}
          className={[
            'paper-card',
            'edu-milestone-card',
            isVisited ? 'edu-milestone-visited' : '',
            isCurrent ? 'edu-milestone-current' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onSelect(index)}
          onMouseEnter={() => onHover(index)}
          aria-pressed={isCurrent}
        >
          <PushPin />

          <div className="edu-card-top">
            <span className="edu-year-pill">{entry.period}</span>
            <span className="edu-step-num">0{index + 1}</span>
          </div>

          <h3 className="edu-degree-title">{entry.degree}</h3>

          <p className="edu-institution">{entry.institution}</p>
          {entry.university && (
            <p className="edu-university">{entry.university}</p>
          )}

          <div className="edu-score-banner">
            <span className="edu-score-label">{entry.scoreLabel}</span>
            <strong className="edu-score-value">{entry.scoreValue}</strong>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}

function UpcomingMilestone({ milestone, index, isExtended, isFocused, onHover, onSelect }) {
  return (
    <div
      className={[
        'edu-timeline-row',
        'edu-row-upcoming',
        'edu-theme-lavender',
        'edu-row-visible',
        isExtended ? 'edu-row-future-active' : '',
        isFocused ? 'edu-row-future-focused' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--row-delay': `${index * 130}ms` }}
    >
      {/* Outlined Future Marker */}
      <div className="edu-marker-node edu-marker-upcoming" aria-hidden="true">
        <span className="edu-marker-ring-dot" />
      </div>

      <span className="edu-branch-line edu-branch-upcoming" aria-hidden="true" />

      <div className="edu-card-slot">
        <TiltCard
          as="button"
          type="button"
          maxDeg={3}
          className={[
            'paper-card',
            'edu-milestone-card',
            'edu-milestone-upcoming',
            isFocused ? 'edu-milestone-upcoming-focused' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={onSelect}
          onMouseEnter={onHover}
          aria-pressed={isFocused}
        >
          <PushPin />

          <div className="edu-card-top">
            <span className="edu-year-pill edu-status-pill">
              {milestone.status}
            </span>
            <span className="edu-step-num">0{index + 1}</span>
          </div>

          <h3 className="edu-degree-title edu-upcoming-title">
            {milestone.title}
          </h3>

          <p className="edu-upcoming-subtitle">{milestone.subtitle}</p>

          <div className="edu-waiting-banner" aria-label="Future milestone waiting">
            <span className="edu-waiting-label">Awaiting next step</span>
            <span className="edu-waiting-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}

export default function EducationView({ education, accent, onBack }) {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const lastCompletedIdx = Math.max(0, education.length - 1);

  const [activeIndex, setActiveIndex] = useState(() =>
    prefersReducedMotion ? lastCompletedIdx : -1,
  );
  const [highestVisited, setHighestVisited] = useState(() =>
    prefersReducedMotion ? lastCompletedIdx : -1,
  );
  const [futureReached, setFutureReached] = useState(prefersReducedMotion);
  const [futureFocused, setFutureFocused] = useState(false);
  const [manualMode, setManualMode] = useState(prefersReducedMotion);

  // Slow chronological progression: 10th -> 12th -> Engineering
  useEffect(() => {
    if (manualMode || education.length === 0) return undefined;
    if (activeIndex >= lastCompletedIdx) return undefined;

    const delay = activeIndex < 0 ? 520 : 1850;
    const timer = window.setTimeout(() => {
      const next = activeIndex + 1;
      setActiveIndex(next);
      setHighestVisited((prev) => Math.max(prev, next));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [activeIndex, education.length, lastCompletedIdx, manualMode]);

  // Gently extend timeline toward "The Next Chapter" after reaching Engineering
  useEffect(() => {
    if (futureReached) return undefined;
    if (highestVisited < lastCompletedIdx) return undefined;

    const timer = window.setTimeout(() => {
      setFutureReached(true);
    }, prefersReducedMotion ? 0 : 750);

    return () => window.clearTimeout(timer);
  }, [futureReached, highestVisited, lastCompletedIdx, prefersReducedMotion]);

  const handleSelect = (index) => {
    setManualMode(true);
    setFutureFocused(false);
    setActiveIndex(index);
    setHighestVisited((prev) => Math.max(prev, index));
  };

  const handleHover = (index) => {
    setManualMode(true);
    setFutureFocused(false);
    setActiveIndex(index);
    setHighestVisited((prev) => Math.max(prev, index));
  };

  const handleUpcomingEngage = () => {
    setManualMode(true);
    setFutureReached(true);
    setFutureFocused(true);
    setActiveIndex(-1);
  };

  const totalSteps = Math.max(1, education.length - 1);
  const progressRatio =
    highestVisited <= 0 ? 0 : Math.min(1, highestVisited / totalSteps);

  return (
    <div
      className="cork-surface section-page edu-page"
      data-section="education"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      <div className="section-container edu-container">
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
            {education.length} Academic Milestones
          </span>
        </div>

        {/* Centered Scrapbook Heading */}
        <header className="edu-cinematic-header">
          <span className="edu-hand-kicker">Academic Journey</span>
          <h2 className="edu-cinematic-title">EDUCATION</h2>
          <svg
            className="edu-hand-underline"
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
          <p className="edu-header-subtitle">
            Tracing my academic path from school foundations to my current
            engineering degree—and looking ahead to what comes next.
          </p>
        </header>

        <div className="edu-timeline-stage">
          <div
            className="edu-journey-timeline"
            aria-label="Academic timeline"
            style={{
              '--edu-progress': progressRatio,
              '--edu-future-progress': futureReached ? 1 : 0,
            }}
          >
            {/* Completed Journey Spine (10th -> 12th -> Engineering) */}
            <div className="edu-timeline-spine-track" aria-hidden="true">
              <div className="edu-timeline-spine-fill" />
            </div>

            {/* Future Dashed Spine Extending Toward "The Next Chapter" */}
            <div className="edu-timeline-future-track" aria-hidden="true">
              <div className="edu-timeline-future-fill" />
            </div>

            {education.map((entry, index) => (
              <TimelineMilestone
                key={entry.id}
                entry={entry}
                index={index}
                isVisited={index <= highestVisited}
                isCurrent={index === activeIndex}
                onSelect={handleSelect}
                onHover={handleHover}
              />
            ))}

            <UpcomingMilestone
              milestone={UPCOMING_MILESTONE}
              index={education.length}
              isExtended={futureReached}
              isFocused={futureFocused}
              onHover={handleUpcomingEngage}
              onSelect={handleUpcomingEngage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
