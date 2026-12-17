import { useCallback, useState } from 'react';
import { achievements } from './data/achievements';
import { certifications } from './data/certifications';
import { education } from './data/education';
import { profile } from './data/profile';
import { projects } from './data/projects';
import { boardSections } from './data/sections';
import { techStack } from './data/techStack';
import InteractiveDeskBoard from './components/board/InteractiveDeskBoard';
import AboutView from './components/views/AboutView';
import AchievementsView from './components/views/AchievementsView';
import CertificationsView from './components/views/CertificationsView';
import ConnectView from './components/views/ConnectView';
import EducationView from './components/views/EducationView';
import ProjectsView from './components/views/ProjectsView';
import TechStackView from './components/views/TechStackView';

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState(null);
  const [returningSection, setReturningSection] = useState(null);
  const [initialProjectId, setInitialProjectId] = useState(null);

  const handleSelectSection = (section) => {
    setReturningSection(null);
    setInitialProjectId(null);
    setActiveSectionId(section.id);
  };

  const handleBackToBoard = () => {
    const current =
      boardSections.find((s) => s.id === activeSectionId) || null;
    setReturningSection(current);
    setInitialProjectId(null);
    setActiveSectionId(null);
  };

  const handleOpenProject = useCallback((projectId) => {
    setReturningSection(null);
    setInitialProjectId(projectId);
    setActiveSectionId('projects');
  }, []);

  const handleReturnComplete = useCallback(() => {
    setReturningSection(null);
  }, []);

  const activeSection = boardSections.find((s) => s.id === activeSectionId);
  const accent = activeSection?.accent;

  const sectionViews = {
    about: (
      <AboutView
        profile={profile}
        accent={accent}
        onBack={handleBackToBoard}
      />
    ),
    projects: (
      <ProjectsView
        projects={projects}
        accent={accent}
        initialProjectId={initialProjectId}
        onClearInitialProject={() => setInitialProjectId(null)}
        onBack={handleBackToBoard}
      />
    ),
    'tech-stack': (
      <TechStackView
        techStack={techStack}
        projects={projects}
        accent={accent}
        onOpenProject={handleOpenProject}
        onBack={handleBackToBoard}
      />
    ),
    achievements: (
      <AchievementsView
        achievements={achievements}
        accent={accent}
        onBack={handleBackToBoard}
      />
    ),
    education: (
      <EducationView
        education={education}
        accent={accent}
        onBack={handleBackToBoard}
      />
    ),
    certifications: (
      <CertificationsView
        certifications={certifications}
        accent={accent}
        onBack={handleBackToBoard}
      />
    ),
    connect: (
      <ConnectView
        profile={profile}
        accent={accent}
        onBack={handleBackToBoard}
      />
    ),
  };

  return (
    <div className="portfolio-shell portfolio-shell-viewport">
      {!activeSectionId ? (
        <InteractiveDeskBoard
          sections={boardSections}
          returningSection={returningSection}
          onReturnComplete={handleReturnComplete}
          onSelectSection={handleSelectSection}
        />
      ) : (
        <div className="scene-frame">
          <nav
            className="scene-top-nav"
            aria-label="Section navigation"
          >
            <button
              type="button"
              className="scene-nav-desk-btn"
              onClick={handleBackToBoard}
            >
              &larr; Study Desk
            </button>

            <div className="scene-nav-pills">
              {boardSections.map((section) => {
                const isActive = section.id === activeSectionId;
                return (
                  <button
                    key={section.id}
                    type="button"
                    className={`scene-nav-pill ${
                      isActive ? 'scene-nav-pill-active' : ''
                    }`}
                    onClick={() => {
                      setInitialProjectId(null);
                      setActiveSectionId(section.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {section.title}
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="scene-stage">{sectionViews[activeSectionId]}</div>
        </div>
      )}
    </div>
  );
}
