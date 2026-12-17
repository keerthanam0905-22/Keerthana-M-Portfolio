import PushPin from '../ui/PushPin';
import TiltCard from '../ui/TiltCard';

const PROJECT_ACCENTS = [
  '#f29e89',
  '#7fb3b0',
  '#f0b663',
  '#b8c89e',
  '#cd9cc4',
  '#9ab7d3',
];

export default function ProjectCard({ project, index = 0, onSelect }) {
  const cardAccent = PROJECT_ACCENTS[index % PROJECT_ACCENTS.length];
  const numberLabel = String(index + 1).padStart(2, '0');

  return (
    <TiltCard
      as="button"
      type="button"
      maxDeg={6}
      className="paper-card paper-card-clickable project-folder-card"
      style={{ '--project-accent': cardAccent }}
      onClick={() => onSelect(project)}
      aria-label={`View details for ${project.title}`}
    >
      <PushPin />
      <div className="project-card-top">
        {project.category && (
          <span className="meta-pill">{project.category}</span>
        )}
        <span className="hand-index">{numberLabel}</span>
      </div>

      <h3 className="project-card-title">{project.title}</h3>
      {project.tagline && <p>{project.tagline}</p>}

      {project.highlights?.[0] && (
        <p className="project-hover-preview">{project.highlights[0]}</p>
      )}

      {project.tech.length > 0 && (
        <ul className="tag-list">
          {project.tech.map((item) => (
            <li key={item} className="tag-chip">
              {item}
            </li>
          ))}
        </ul>
      )}

      <span className="project-card-cta">Open Case Study &rarr;</span>
    </TiltCard>
  );
}
