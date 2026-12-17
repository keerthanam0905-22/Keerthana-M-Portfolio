import AnimatedHeading from '../ui/AnimatedHeading';
import MagneticButton from '../ui/MagneticButton';
import PushPin from '../ui/PushPin';
import { StarDoodle } from '../ui/ScrapbookDoodles';

export default function SectionShell({
  sectionId,
  title,
  handNote,
  subtitle,
  badge,
  accent,
  onBack,
  children,
}) {
  return (
    <div
      className="cork-surface section-page"
      data-section={sectionId}
      style={accent ? { '--section-accent': accent } : undefined}
    >
      <div className="section-container">
        <div className="section-topbar">
          <MagneticButton
            type="button"
            className="back-to-board-btn"
            onClick={onBack}
          >
            <span aria-hidden="true">&uarr;</span>
            BACK TO BOARD
          </MagneticButton>

          {badge && <span className="section-badge">{badge}</span>}
        </div>

        <header className="section-header-card">
          <PushPin />
          <StarDoodle className="header-doodle-star" />
          <AnimatedHeading title={title} handNote={handNote} />
          {subtitle && <p className="section-lead">{subtitle}</p>}
        </header>

        {children}
      </div>
    </div>
  );
}
