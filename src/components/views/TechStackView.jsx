import { useCallback, useEffect, useMemo, useState } from 'react';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { PaperClipDoodle, StarDoodle } from '../ui/ScrapbookDoodles';
import TiltCard from '../ui/TiltCard';
import './TechStackView.css';

const PILE_LAYOUTS = [
  [
    { x: '-36%', y: '-8%', rot: '-4.5deg', fromX: '-120%', fromY: '-60%', fromRot: '-22deg', z: 1 },
    { x: '-18%', y: '10%', rot: '2.8deg', fromX: '-40%', fromY: '-110%', fromRot: '16deg', z: 2 },
    { x: '0%', y: '-10%', rot: '-2deg', fromX: '0%', fromY: '-120%', fromRot: '18deg', z: 3 },
    { x: '18%', y: '12%', rot: '3.6deg', fromX: '50%', fromY: '100%', fromRot: '-16deg', z: 4 },
    { x: '36%', y: '-6%', rot: '-3.4deg', fromX: '125%', fromY: '-70%', fromRot: '22deg', z: 5 },
  ],
  [
    { x: '36%', y: '8%', rot: '3.8deg', fromX: '110%', fromY: '-80%', fromRot: '20deg', z: 2 },
    { x: '-36%', y: '10%', rot: '-4deg', fromX: '-110%', fromY: '-75%', fromRot: '-22deg', z: 3 },
    { x: '0%', y: '12%', rot: '2.2deg', fromX: '0%', fromY: '110%', fromRot: '14deg', z: 5 },
    { x: '18%', y: '-10%', rot: '-4.2deg', fromX: '90%', fromY: '85%', fromRot: '-16deg', z: 4 },
    { x: '-18%', y: '-12%', rot: '2.5deg', fromX: '-35%', fromY: '-115%', fromRot: '16deg', z: 1 },
  ],
  [
    { x: '-18%', y: '12%', rot: '-3deg', fromX: '-90%', fromY: '95%', fromRot: '-19deg', z: 4 },
    { x: '36%', y: '-8%', rot: '4.4deg', fromX: '115%', fromY: '80%', fromRot: '22deg', z: 5 },
    { x: '-36%', y: '-10%', rot: '3deg', fromX: '-115%', fromY: '-85%', fromRot: '18deg', z: 1 },
    { x: '0%', y: '-8%', rot: '-3.5deg', fromX: '5%', fromY: '-120%', fromRot: '-20deg', z: 3 },
    { x: '18%', y: '10%', rot: '2.6deg', fromX: '120%', fromY: '-70%', fromRot: '16deg', z: 2 },
  ],
];

/**
 * Exact mapping from techStack item names to project IDs in src/data/projects.js.
 * Only technologies genuinely listed in each project's tech stack are mapped.
 */
const TECH_TO_PROJECT_IDS = {
  Python: [
    'mindease',
    'smartbreath',
    'civicpulse',
    'manufacturing-assistant',
    'queuemind-ai',
    'anvaya',
  ],
  'JavaScript (ES6+)': ['mindease', 'manufacturing-assistant'],
  SQL: [
    'mindease',
    'civicpulse',
    'manufacturing-assistant',
    'queuemind-ai',
    'anvaya',
  ],
  HTML5: ['mindease', 'manufacturing-assistant'],
  CSS3: ['mindease', 'manufacturing-assistant', 'anvaya'],
  'Scikit-learn': ['smartbreath', 'queuemind-ai'],
  Pandas: ['mindease', 'smartbreath'],
  NumPy: ['smartbreath', 'queuemind-ai'],
  'Natural Language Processing': [
    'mindease',
    'civicpulse',
    'manufacturing-assistant',
    'queuemind-ai',
    'anvaya',
  ],
  'Prompt & RAG Workflows': [
    'mindease',
    'smartbreath',
    'manufacturing-assistant',
    'queuemind-ai',
    'anvaya',
  ],
  React: ['civicpulse', 'queuemind-ai', 'anvaya'],
  Vite: ['civicpulse', 'queuemind-ai', 'anvaya'],
  'FastAPI / Flask': [
    'mindease',
    'smartbreath',
    'civicpulse',
    'queuemind-ai',
    'anvaya',
  ],
  MySQL: ['mindease', 'manufacturing-assistant', 'queuemind-ai'],
  PostgreSQL: ['civicpulse'],
  SQLite: ['civicpulse', 'anvaya'],
};

export default function TechStackView({
  techStack,
  projects = [],
  accent,
  onOpenProject,
  onBack,
}) {
  const [activeCardId, setActiveCardId] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [shuffleKey, setShuffleKey] = useState(0);
  const [selectedTech, setSelectedTech] = useState(null);

  const unreadCards = techStack.filter((g) => !completedIds.includes(g.id));
  const completedCards = completedIds
    .map((id) => techStack.find((g) => g.id === id))
    .filter(Boolean);

  const activeGroup = techStack.find((g) => g.id === activeCardId) || null;
  const activeIndex = techStack.findIndex((g) => g.id === activeCardId);
  const allCompleted = unreadCards.length === 0 && techStack.length > 0;

  const projectsById = useMemo(() => {
    const map = new Map();
    projects.forEach((project) => map.set(project.id, project));
    return map;
  }, [projects]);

  const matchingProjects = useMemo(() => {
    if (!selectedTech) return [];
    const ids = TECH_TO_PROJECT_IDS[selectedTech] || [];
    return ids.map((id) => projectsById.get(id)).filter(Boolean);
  }, [selectedTech, projectsById]);

  const markCompletedAndClose = useCallback(() => {
    if (!activeCardId) return;
    setSelectedTech(null);
    setCompletedIds((prev) =>
      prev.includes(activeCardId) ? prev : [...prev, activeCardId],
    );
    setActiveCardId(null);
  }, [activeCardId]);

  const handleNextCard = () => {
    if (!activeCardId) return;
    setSelectedTech(null);
    const nextCompleted = completedIds.includes(activeCardId)
      ? completedIds
      : [...completedIds, activeCardId];
    const nextUnread = techStack.find((g) => !nextCompleted.includes(g.id));
    setCompletedIds(nextCompleted);
    setActiveCardId(nextUnread ? nextUnread.id : null);
  };

  useEffect(() => {
    if (!activeCardId && !selectedTech) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (selectedTech) {
          setSelectedTech(null);
        } else {
          markCompletedAndClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCardId, selectedTech, markCompletedAndClose]);

  const handleShuffle = () => {
    setSelectedTech(null);
    setActiveCardId(null);
    setLayoutIndex((prev) => (prev + 1) % PILE_LAYOUTS.length);
    setShuffleKey((prev) => prev + 1);
  };

  const handleResetPile = () => {
    setSelectedTech(null);
    setActiveCardId(null);
    setCompletedIds([]);
    setShuffleKey((prev) => prev + 1);
  };

  const handleTagClick = (techName) => {
    setSelectedTech((prev) => (prev === techName ? null : techName));
  };

  const currentLayout = PILE_LAYOUTS[layoutIndex];
  const hasNextUnread = unreadCards.some((g) => g.id !== activeCardId);

  return (
    <div
      className="cork-surface section-page tech-stack-page"
      data-section="tech-stack"
      style={accent ? { '--section-accent': accent } : undefined}
    >
      <div className="section-container tech-stack-container">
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
            {completedCards.length} / {techStack.length} Explored
          </span>
        </div>

        {/* Centered Editorial Heading */}
        <header className="tech-cinematic-header">
          <span className="tech-hand-kicker">
            Tools &amp; Technologies I Build With
          </span>
          <h2 className="tech-cinematic-title">
            <span className="tech-title-highlight">TECH STACK</span>
          </h2>
          <svg
            className="tech-hand-underline"
            viewBox="0 0 280 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 12C72 4 196 3 274 11"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
          <p className="tech-header-subtitle">
            Open any category card below, then click a technology tag to see
            the projects built with it.
          </p>
        </header>

        <div className="tech-pile-toolbar">
          <div className="tech-pile-actions">
            {!allCompleted ? (
              <MagneticButton
                type="button"
                className="tech-shuffle-btn"
                onClick={handleShuffle}
              >
                Shuffle Card Pile
              </MagneticButton>
            ) : (
              <MagneticButton
                type="button"
                className="tech-shuffle-btn"
                onClick={handleResetPile}
              >
                Return Cards to Pile
              </MagneticButton>
            )}
          </div>

          <span className="tech-pile-hint">
            {allCompleted
              ? 'Click any explored card below to revisit it'
              : `${unreadCards.length} card${unreadCards.length === 1 ? '' : 's'} remaining in pile`}
          </span>
        </div>

        {/* Active Shuffled Pile OR Completion Banner */}
        {!allCompleted ? (
          <div
            className={`tech-pile-stage ${
              activeGroup ? 'tech-pile-stage-dimmed' : ''
            }`}
            aria-label="Active technology category cards"
          >
            {unreadCards.map((group) => {
              const originalIndex = techStack.findIndex(
                (g) => g.id === group.id,
              );
              const slot = currentLayout[originalIndex % currentLayout.length];
              const isSelected = activeCardId === group.id;

              return (
                <button
                  key={`${group.id}-${shuffleKey}`}
                  type="button"
                  className={[
                    'tech-pile-card',
                    isSelected ? 'tech-pile-card-lifted' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    '--pile-x': slot.x,
                    '--pile-y': slot.y,
                    '--pile-rot': slot.rot,
                    '--from-x': slot.fromX,
                    '--from-y': slot.fromY,
                    '--from-rot': slot.fromRot,
                    '--pile-z': slot.z,
                    '--toss-delay': `${originalIndex * 110}ms`,
                  }}
                  onClick={() => {
                    setSelectedTech(null);
                    setActiveCardId(group.id);
                  }}
                  aria-label={`Open ${group.category} card`}
                >
                  <PushPin />
                  <div className="tech-pile-card-head">
                    <span className="hand-index">0{originalIndex + 1}</span>
                    <StarDoodle className="tech-card-doodle" />
                  </div>
                  <h3 className="tech-pile-card-title">{group.category}</h3>
                  <p className="tech-pile-card-preview">
                    {group.items.slice(0, 3).join(' · ')}
                    {group.items.length > 3 ? ` +${group.items.length - 3}` : ''}
                  </p>
                  <span className="tech-pile-open-cue">Tap to read &rarr;</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="tech-complete-banner" role="status">
            <StarDoodle className="tech-complete-star" />
            <p className="tech-complete-message">
              You&apos;ve explored my toolkit!
            </p>
            <span className="tech-complete-sub">
              All {techStack.length} categories are collected below—click any
              card to reopen it.
            </span>
          </div>
        )}

        {/* Completed / Explored Cards Collection */}
        {completedCards.length > 0 && (
          <section
            className="tech-completed-tray"
            aria-label="Explored technology categories"
          >
            <div className="tech-completed-header">
              <span className="hand-annotation">Explored Cards</span>
              <span className="tech-completed-count">
                {completedCards.length} of {techStack.length}
              </span>
            </div>

            <div className="tech-completed-grid">
              {completedCards.map((group) => {
                const originalIndex = techStack.findIndex(
                  (g) => g.id === group.id,
                );

                return (
                  <button
                    key={group.id}
                    type="button"
                    className="tech-completed-card"
                    onClick={() => {
                      setSelectedTech(null);
                      setActiveCardId(group.id);
                    }}
                    aria-label={`Reopen ${group.category}`}
                  >
                    <PushPin />
                    <div className="tech-pile-card-head">
                      <span className="hand-index">0{originalIndex + 1}</span>
                      <span className="tech-explored-pill">Explored</span>
                    </div>
                    <h3 className="tech-completed-title">{group.category}</h3>
                    <p className="tech-completed-items">
                      {group.items.join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Expanded Center Card Modal */}
        {activeGroup && (
          <div
            className="tech-expanded-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={activeGroup.category}
            onClick={markCompletedAndClose}
          >
            <TiltCard
              maxDeg={4}
              className="paper-card tech-expanded-card"
              onClick={(event) => event.stopPropagation()}
            >
              <PushPin />
              <PaperClipDoodle className="tech-expanded-clip" />

              <div className="tech-expanded-top">
                <span className="hand-index">0{activeIndex + 1}</span>
                <div className="tech-expanded-actions">
                  <button
                    type="button"
                    className="tech-return-pile-btn"
                    onClick={markCompletedAndClose}
                  >
                    Done &check;
                  </button>
                  {hasNextUnread && (
                    <button
                      type="button"
                      className="tech-next-card-btn"
                      onClick={handleNextCard}
                    >
                      Next Card &rarr;
                    </button>
                  )}
                </div>
              </div>

              <h3 className="tech-expanded-title">{activeGroup.category}</h3>
              {activeGroup.description && (
                <p className="tech-expanded-desc">{activeGroup.description}</p>
              )}

              <p className="tech-chip-instruction">
                Click any technology tag to view associated projects:
              </p>

              <ul className="tag-list tech-expanded-chips">
                {activeGroup.items.map((item) => {
                  const isTagSelected = selectedTech === item;
                  const count = (TECH_TO_PROJECT_IDS[item] || []).length;

                  return (
                    <li key={item}>
                      <button
                        type="button"
                        className={[
                          'tag-chip',
                          'tech-tag-btn',
                          isTagSelected ? 'tech-tag-btn-selected' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        aria-pressed={isTagSelected}
                        onClick={() => handleTagClick(item)}
                      >
                        <span>{item}</span>
                        {count > 0 && (
                          <span
                            className="tech-tag-count"
                            aria-label={`${count} project${count === 1 ? '' : 's'}`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </TiltCard>
          </div>
        )}

        {/* Compact Technology-to-Projects Scrapbook Popup */}
        {selectedTech && (
          <div
            className="tech-project-popup-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Projects using ${selectedTech}`}
            onClick={() => setSelectedTech(null)}
          >
            <div
              className="paper-card tech-project-popup"
              onClick={(event) => event.stopPropagation()}
            >
              <PushPin />
              <div className="tech-popup-header">
                <div>
                  <span className="tech-popup-kicker">Technology Usage</span>
                  <h4 className="tech-popup-title">{selectedTech}</h4>
                </div>

                <button
                  type="button"
                  className="tech-popup-close-btn"
                  onClick={() => setSelectedTech(null)}
                  aria-label="Close technology projects popup"
                >
                  &times;
                </button>
              </div>

              {matchingProjects.length > 0 ? (
                <ul className="tech-popup-project-list">
                  {matchingProjects.map((project) => (
                    <li key={project.id} className="tech-popup-project-item">
                      <button
                        type="button"
                        className="tech-popup-project-btn"
                        onClick={() => onOpenProject?.(project.id)}
                      >
                        <div className="tech-popup-project-top">
                          <span className="tech-popup-project-name">
                            {project.title}
                          </span>
                          <span className="tech-popup-project-arrow">
                            Open &rarr;
                          </span>
                        </div>
                        <p className="tech-popup-project-desc">
                          {project.tagline}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="tech-popup-empty">
                  <p>No project currently listed.</p>
                </div>
              )}

              <div className="tech-popup-footer">
                <button
                  type="button"
                  className="tech-popup-done-btn"
                  onClick={() => setSelectedTech(null)}
                >
                  Back to {activeGroup ? activeGroup.category : 'Tech Stack'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
