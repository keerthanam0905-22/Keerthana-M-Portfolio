import Nameplate from './Nameplate';
import StickyNote from './StickyNote';
import ThreadLayer from './ThreadLayer';

export default function CorkBoard({
  name,
  role,
  sections,
  onSelectSection,
  onReplayIntro,
}) {
  return (
    <main
      className="cork-surface cork-board scene-board-enter"
      aria-label="Interactive portfolio noticeboard"
    >
      <div className="board-canvas">
        <ThreadLayer />
        <Nameplate name={name} role={role} />

        <section className="notes-grid" aria-label="Portfolio sections">
          {sections.map((section) => (
            <StickyNote
              key={section.id}
              section={section}
              onSelect={onSelectSection}
            />
          ))}
        </section>
      </div>

      <footer className="board-footer">
        <button
          type="button"
          className="board-secondary-btn"
          onClick={onReplayIntro}
        >
          Replay Study Desk Intro
        </button>
      </footer>
    </main>
  );
}
