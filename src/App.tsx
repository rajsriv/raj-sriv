import { useEffect, useState } from 'react';
import {
  fetchLiveGitHubData,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_REPOS,
  type ProfileData,
  type ProjectItem,
  type RepoSummary,
} from './data/githubData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectDetailModal } from './components/FloatingProjectsGallery';
import { SkillGraph } from './components/SkillGraph';
import { ActivityFooter } from './components/ActivityFooter';
import { useScrollProgress } from './components/ScrollReveal';

const MARQUEE_PHRASE =
  'desktop systems  ·  glassmorphic ui  ·  python & pyqt6  ·  kotlin  ·  arch minimalism  ·  open source  ·  ';

export default function App() {
  const scrollProgress = useScrollProgress();
  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [repos, setRepos] = useState<RepoSummary[]>(INITIAL_REPOS);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    let active = true;
    fetchLiveGitHubData().then((live) => {
      if (!active) return;
      if (live.profile) {
        setProfile((prev) => ({ ...prev, ...live.profile }));
      }
      if (live.projectsUpdate) {
        const updates = live.projectsUpdate;
        setProjects((prev) =>
          prev.map((proj) => {
            const patch = updates[proj.repoName.toLowerCase()];
            return patch ? { ...proj, ...patch } : proj;
          })
        );
      }
      if (live.repos && live.repos.length > 0) {
        setRepos(live.repos);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0E1117] selection:bg-[#2563EB]/18 selection:text-[#0E1117]">
      <Navbar scrollProgress={scrollProgress} />

      <main>
        <HeroSection profile={profile} scrollProgress={scrollProgress} />

        {/* Quiet typographic editorial ribbon divider */}
        <div
          aria-hidden="true"
          className="relative border-t border-slate-900/[0.08] py-5 overflow-hidden select-none bg-[#F7F8FA]"
        >
          <div className="flex w-max animate-marquee-subtle text-[13px] tracking-[0.06em] text-[#5B6478]/85">
            <span className="whitespace-nowrap">{MARQUEE_PHRASE.repeat(3)}</span>
            <span className="whitespace-nowrap">{MARQUEE_PHRASE.repeat(3)}</span>
          </div>
        </div>

        <AboutSection
          profile={profile}
          projects={projects}
          repos={repos}
          onSelectProject={setSelectedProject}
        />
        <SkillGraph
          projects={projects}
          onSelectProject={setSelectedProject}
        />
        <ActivityFooter profile={profile} repos={repos} />
      </main>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
