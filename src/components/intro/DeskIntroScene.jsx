import studyDeskImage from '../../assets/study-desk-updated.png';
import { useSceneTransition } from '../../hooks/useSceneTransition';
import './DeskIntroScene.css';

export default function DeskIntroScene({ onEnterBoard }) {
  const { isTransitioning, startTransition } = useSceneTransition(800);

  const handleEnter = () => {
    startTransition(onEnterBoard);
  };

  return (
    <section className="desk-intro-scene" aria-label="Study desk opening scene">
      <div
        className={`desk-intro-viewport ${
          isTransitioning ? 'scene-camera-zoom-out' : 'scene-camera-ambient'
        }`}
      >
        <img
          src={studyDeskImage}
          alt="Student study desk with a burgundy cork noticeboard above the laptop"
          className="desk-intro-image"
        />
      </div>

      <div className="desk-intro-vignette" aria-hidden="true" />

      <button
        type="button"
        className="desk-intro-trigger"
        onClick={handleEnter}
        disabled={isTransitioning}
      >
        Enter Noticeboard
      </button>
    </section>
  );
}
