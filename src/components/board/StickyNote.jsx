import PushPin from '../ui/PushPin';

export default function StickyNote({ section, onSelect }) {
  return (
    <button
      type="button"
      className="sticky-note"
      onClick={() => onSelect(section)}
      aria-label={`Open ${section.title}`}
    >
      <PushPin />
      <span className="sticky-note-title">{section.title}</span>
      <span className="sticky-note-hint">Click to open</span>
    </button>
  );
}
