import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  BookMarked,
  BookOpen,
  Box,
  Camera,
  GitCommitHorizontal,
  GitFork,
  Link2,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  Star,
  Table2,
  Users,
} from 'lucide-react';
import {
  INITIAL_PROJECTS,
  type ProfileData,
  type ProjectItem,
  type RepoSummary,
} from '../data/githubData';

interface AboutSectionProps {
  profile: ProfileData;
  projects?: ProjectItem[];
  repos?: RepoSummary[];
  onSelectProject?: (project: ProjectItem) => void;
}

type GitHubTab = 'overview' | 'repositories' | 'projects' | 'packages';

const PORTRAIT_STORAGE_KEY = 'rajsriv_portfolio_portrait_preview';

const LANG_COLORS: Record<string, string> = {
  Python: '#3572A5',
  JavaScript: '#F1E05A',
  TypeScript: '#3178C6',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  CSS: '#563D7C',
  HTML: '#E34C26',
  Shell: '#89E051',
  Java: '#B07219',
  Ruby: '#701516',
  MDX: '#1B1F24',
  Dockerfile: '#384D54',
};

// Classic GitHub Primer light-mode contribution graph greens
const HEAT_COLORS = ['#EBEDF0', '#9BE9A8', '#40C463', '#30A14E', '#216E39'];

// Deterministic decorative matrix for the GitHub contribution graph overview
function buildHeatmapMatrix(): number[][] {
  const weeks = 52;
  const days = 7;
  const grid: number[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: number[] = [];
    for (let d = 0; d < days; d++) {
      const seed = Math.sin(w * 12.9898 + d * 78.233 + 1.37) * 43758.5453;
      const frac = seed - Math.floor(seed);
      // Natural-looking light-to-medium rhythm matching open-source cadence
      if (frac < 0.34) col.push(0);
      else if (frac < 0.6) col.push(1);
      else if (frac < 0.8) col.push(2);
      else if (frac < 0.93) col.push(3);
      else col.push(4);
    }
    grid.push(col);
  }
  return grid;
}

const HEATMAP_WEEKS = buildHeatmapMatrix();
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function AboutSection({
  profile,
  projects = INITIAL_PROJECTS,
  repos = [],
  onSelectProject,
}: AboutSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<GitHubTab>('overview');
  const [repoQuery, setRepoQuery] = useState('');
  const [portraitSrc, setPortraitSrc] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PORTRAIT_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const handlePortraitSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        setPortraitSrc(result);
        try {
          localStorage.setItem(PORTRAIT_STORAGE_KEY, result);
        } catch {
          // Storage quota exceeded — preview still works in memory
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearPortrait = () => {
    setPortraitSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    try {
      localStorage.removeItem(PORTRAIT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const pinnedProjects = useMemo(() => projects.slice(0, 6), [projects]);

  const allRepoItems = useMemo(() => {
    if (repos.length > 0) return repos;
    return projects.map((p) => ({
      name: p.repoName,
      language: p.primaryLanguage,
      stars: p.stars,
      forks: p.forks,
      updatedAt: p.updatedAt,
      url: p.githubUrl,
      description: p.tagline,
    }));
  }, [repos, projects]);

  const filteredRepos = useMemo(() => {
    const q = repoQuery.trim().toLowerCase();
    if (!q) return allRepoItems;
    return allRepoItems.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.language.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
    );
  }, [allRepoItems, repoQuery]);

  const tabs: { id: GitHubTab; label: string; icon: typeof BookOpen; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'repositories', label: 'Repositories', icon: BookMarked, count: profile.publicRepos },
    { id: 'projects', label: 'Projects', icon: Table2 },
    { id: 'packages', label: 'Packages', icon: Box },
  ];

  const resolvedAvatar = portraitSrc || profile.avatarUrl || null;

  return (
    <section
      id="about"
      className="relative bg-white text-[#1F2328] border-t border-[#D0D7DE]"
    >
      {/* Top GitHub Profile Underline Navigation Bar */}
      <div className="bg-[#F6F8FA] border-b border-[#D0D7DE]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-10 pt-3">
          <div className="grid grid-cols-1 md:grid-cols-[272px_minmax(0,1fr)] lg:grid-cols-[296px_minmax(0,1fr)] gap-0 md:gap-8 items-end">
            {/* Spacer matching left sidebar column on desktop */}
            <div className="hidden md:flex items-center gap-2 pb-3 text-[14px] font-semibold text-[#1F2328] truncate">
              <span className="text-[#656D76] font-normal">About ·</span>
              <span>{profile.login}</span>
            </div>

            <nav
              aria-label="Profile sections"
              className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mb-px"
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 px-3 py-2.5 text-[14px] whitespace-nowrap shrink-0 rounded-t-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0969DA] ${
                      active
                        ? 'font-semibold text-[#1F2328]'
                        : 'font-normal text-[#1F2328] hover:bg-[#EAEEF2]/70'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#1F2328]' : 'text-[#656D76]'
                      }`}
                    />
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span className="inline-flex items-center justify-center min-w-[20px] px-1.5 py-[1px] rounded-full bg-[#EFF1F3] text-[12px] font-medium text-[#1F2328] tabular-nums">
                        {tab.count}
                      </span>
                    )}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FD8C73] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Main Two-Column GitHub Profile Layout */}
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-10 py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-[272px_minmax(0,1fr)] lg:grid-cols-[296px_minmax(0,1fr)] gap-8 items-start">
          {/* LEFT SIDEBAR: Avatar, Identity, Bio, Follow, Links */}
          <aside className="flex flex-col">
            {/* Avatar + Name row (horizontal on phone, stacked on md+) */}
            <div className="flex md:flex-col items-center md:items-stretch gap-4 md:gap-0">
              <div className="relative w-[84px] h-[84px] sm:w-[112px] sm:h-[112px] md:w-full md:h-auto md:aspect-square shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden border border-[#D0D7DE] bg-[#F6F8FA] shadow-[0_1px_0_rgba(31,35,40,0.04)] flex items-center justify-center">
                  {resolvedAvatar ? (
                    <img
                      src={resolvedAvatar}
                      alt={`${profile.name} avatar`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display font-semibold text-[#1F2328] text-2xl md:text-6xl select-none">
                      RS
                    </span>
                  )}
                </div>

                {/* Subtle local portrait preview upload trigger */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePortraitSelect}
                  className="sr-only"
                  aria-label="Upload portrait preview"
                />
                <div className="absolute bottom-0 right-0 md:bottom-4 md:right-4 flex items-center gap-1.5">
                  {portraitSrc && (
                    <button
                      type="button"
                      onClick={handleClearPortrait}
                      title="Reset photo preview"
                      className="inline-flex items-center justify-center w-7 h-7 md:w-9 md:h-9 rounded-full bg-white hover:bg-[#F3F4F6] text-[#656D76] hover:text-[#1F2328] border border-[#D0D7DE] shadow-sm transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Preview portrait photo"
                    aria-label={portraitSrc ? 'Replace portrait photo' : 'Upload portrait photo'}
                    className="inline-flex items-center justify-center w-7 h-7 md:w-9 md:h-9 rounded-full bg-white hover:bg-[#F3F4F6] text-[#656D76] hover:text-[#1F2328] border border-[#D0D7DE] shadow-sm transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </button>
                </div>
              </div>

              <div className="md:pt-4 min-w-0">
                <h2 className="text-[22px] md:text-[24px] font-semibold leading-[1.25] tracking-[-0.01em] text-[#1F2328] truncate">
                  {profile.name}
                </h2>
                <p className="text-[18px] md:text-[20px] font-light leading-[1.3] text-[#656D76]">
                  {profile.login}
                </p>
              </div>
            </div>

            {/* Bio */}
            <p className="mt-4 text-[15px] leading-[1.5] text-[#1F2328]">
              {profile.bio}
            </p>

            {/* Classic GitHub Follow Button */}
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 w-full inline-flex items-center justify-center py-[6px] px-3 rounded-[6px] bg-[#F6F8FA] hover:bg-[#F3F4F6] border border-[#D0D7DE] text-[14px] font-medium text-[#1F2328] shadow-[0_1px_0_rgba(31,35,40,0.04)] transition-colors"
            >
              Follow on GitHub
            </a>

            {/* Followers / Following row */}
            <div className="mt-4 flex items-center gap-1.5 text-[14px] text-[#656D76] flex-wrap">
              <Users className="w-4 h-4 shrink-0" />
              <span>
                <strong className="font-semibold text-[#1F2328] tabular-nums">
                  {profile.followers}
                </strong>{' '}
                followers
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-semibold text-[#1F2328] tabular-nums">
                  {profile.following}
                </strong>{' '}
                following
              </span>
            </div>

            {/* Profile Metadata Links */}
            <ul className="mt-4 flex flex-col gap-1.5 text-[14px] text-[#1F2328]">
              <li className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-[#656D76] shrink-0" />
                <span className="truncate">{profile.location}</span>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 text-[#656D76] shrink-0" />
                <a
                  href={`mailto:${profile.email}`}
                  className="hover:text-[#0969DA] hover:underline truncate"
                >
                  {profile.email}
                </a>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <Link2 className="w-4 h-4 text-[#656D76] shrink-0" />
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0969DA] hover:underline truncate"
                >
                  linkedin.com/in/raj-sriv2005
                </a>
              </li>
              <li className="flex items-center gap-2 min-w-0">
                <BookMarked className="w-4 h-4 text-[#656D76] shrink-0" />
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0969DA] hover:underline truncate"
                >
                  github.com/{profile.login}
                </a>
              </li>
            </ul>

            {/* Sidebar Highlights */}
            <div className="mt-5 pt-4 border-t border-[#D8DEE4]">
              <h3 className="text-[14px] font-semibold text-[#1F2328] mb-2">
                Highlights
              </h3>
              <ul className="flex flex-col gap-1.5 text-[13px] text-[#1F2328]">
                <li className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#656D76] shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">
                      {profile.totalStars}
                    </strong>{' '}
                    stars earned
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <GitCommitHorizontal className="w-4 h-4 text-[#656D76] shrink-0" />
                  <span>
                    <strong className="font-semibold tabular-nums">
                      {profile.allTimeContributions.toLocaleString()}
                    </strong>{' '}
                    contributions
                  </span>
                </li>
              </ul>
            </div>
          </aside>

          {/* RIGHT MAIN PANEL */}
          <div className="min-w-0 flex flex-col gap-6">
            {activeTab === 'overview' && (
              <>
                {/* Profile README.md Box */}
                <div className="rounded-[6px] border border-[#D0D7DE] bg-white">
                  <div className="px-6 py-3 flex items-center justify-between border-b border-[#D8DEE4]/60 text-[12px] font-mono text-[#656D76]">
                    <span>
                      {profile.login}
                      <span className="mx-0.5 text-[#8C959F]">/</span>
                      <strong className="font-semibold text-[#1F2328]">README</strong>
                      .md
                    </span>
                  </div>
                  <div className="p-6 text-[#1F2328]">
                    <h3 className="text-[24px] sm:text-[26px] font-semibold leading-[1.25] pb-2 border-b border-[#D8DEE4]">
                      Hi there, I’m {profile.name}
                    </h3>
                    <p className="mt-4 text-[14.5px] leading-[1.65] text-[#1F2328]">
                      <strong>“Raj uses Arch, btw.”</strong> I’m a developer based in{' '}
                      {profile.location} focused on minimalist desktop customization,
                      native Windows shells, and glassmorphic mobile interfaces — built
                      to feel fast, calm, and uncluttered every day.
                    </p>
                    <ul className="mt-4 pl-5 list-disc flex flex-col gap-1.5 text-[14px] leading-[1.6] text-[#1F2328]">
                      <li>
                        <strong>Desktop Systems:</strong> Building native Windows shells and
                        Waybar-inspired bars with Python, PyQt6, acrylic blur, and Win32 APIs.
                      </li>
                      <li>
                        <strong>Interface Craft:</strong> Exploring translucent UI, dynamic
                        album-art theming, and smooth transitions in Kotlin and web apps.
                      </li>
                      <li>
                        <strong>Focused Utilities:</strong> Shipping practical tools like{' '}
                        <a
                          href="https://github.com/rajsriv/OpenNotes"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0969DA] hover:underline"
                        >
                          OpenNotes
                        </a>{' '}
                        and{' '}
                        <a
                          href="https://github.com/rajsriv/cbr-to-pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0969DA] hover:underline"
                        >
                          CBR to PDF
                        </a>
                        .
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Pinned Repositories (2x3 exact GitHub cards) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[16px] font-normal text-[#1F2328]">Pinned</h3>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {pinnedProjects.map((proj) => {
                      const dotColor = LANG_COLORS[proj.primaryLanguage] || '#8C959F';
                      return (
                        <div
                          key={proj.id}
                          className="rounded-[6px] border border-[#D0D7DE] bg-white p-4 flex flex-col justify-between gap-2 min-w-0"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <div className="flex items-center gap-2 min-w-0">
                                <BookMarked className="w-4 h-4 text-[#656D76] shrink-0" />
                                {onSelectProject ? (
                                  <button
                                    type="button"
                                    onClick={() => onSelectProject(proj)}
                                    className="text-[14px] font-semibold text-[#0969DA] hover:underline truncate text-left"
                                  >
                                    {proj.repoName}
                                  </button>
                                ) : (
                                  <a
                                    href={proj.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[14px] font-semibold text-[#0969DA] hover:underline truncate"
                                  >
                                    {proj.repoName}
                                  </a>
                                )}
                              </div>
                              <span className="shrink-0 inline-flex items-center px-[7px] py-[1px] rounded-full border border-[#D0D7DE] text-[11px] font-medium text-[#656D76]">
                                Public
                              </span>
                            </div>
                            <p className="mt-2 text-[12px] leading-[1.5] text-[#656D76] line-clamp-2">
                              {proj.tagline}
                            </p>
                          </div>

                          <div className="mt-2 flex items-center gap-4 text-[12px] text-[#656D76]">
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                                style={{ backgroundColor: dotColor }}
                              />
                              <span>{proj.primaryLanguage}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Star className="w-3.5 h-3.5" />
                              {proj.stars}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <GitFork className="w-3.5 h-3.5" />
                              {proj.forks}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Contribution Graph Card (GitHub Light Mode Heatmap) */}
                <div>
                  <h3 className="text-[16px] font-normal text-[#1F2328] mb-2">
                    {profile.allTimeContributions.toLocaleString()} all-time contributions
                  </h3>
                  <div className="rounded-[6px] border border-[#D0D7DE] bg-white p-4">
                    <div className="overflow-x-auto pb-1">
                      <div className="min-w-[660px]">
                        <div className="grid grid-cols-12 text-[11.5px] text-[#656D76] mb-1.5 pl-1">
                          {MONTH_LABELS.map((month) => (
                            <span key={month}>{month}</span>
                          ))}
                        </div>
                        <div
                          className="grid gap-[3px]"
                          style={{ gridTemplateColumns: `repeat(52, minmax(0, 1fr))` }}
                          role="img"
                          aria-label={`Contribution activity overview showing ${profile.allTimeContributions.toLocaleString()} all-time contributions`}
                        >
                          {HEATMAP_WEEKS.map((week, wIdx) => (
                            <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                              {week.map((level, dIdx) => (
                                <span
                                  key={dIdx}
                                  className="aspect-square rounded-[2px] border border-black/[0.04]"
                                  style={{ backgroundColor: HEAT_COLORS[level] }}
                                />
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-4 text-[11.5px] text-[#656D76] flex-wrap">
                      <span>Activity summary · visual overview</span>
                      <div className="inline-flex items-center gap-1">
                        <span className="mr-1">Less</span>
                        {HEAT_COLORS.map((hex) => (
                          <span
                            key={hex}
                            aria-hidden="true"
                            className="w-[10px] h-[10px] rounded-[2px] border border-black/[0.06]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <span className="ml-1">More</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'repositories' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b border-[#D0D7DE]">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#656D76] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={repoQuery}
                      onChange={(e) => setRepoQuery(e.target.value)}
                      placeholder="Find a repository..."
                      className="w-full pl-9 pr-3 py-[5px] rounded-[6px] border border-[#D0D7DE] bg-white text-[14px] text-[#1F2328] placeholder:text-[#656D76] focus:outline-none focus:ring-2 focus:ring-[#0969DA]/30 focus:border-[#0969DA]"
                    />
                  </div>
                  <a
                    href={`${profile.githubUrl}?tab=repositories`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-3 py-[5px] rounded-[6px] bg-[#1F883D] hover:bg-[#1A7F37] text-white text-[13px] font-medium whitespace-nowrap transition-colors"
                  >
                    View all on GitHub
                  </a>
                </div>

                <ul className="divide-y divide-[#D8DEE4]">
                  {filteredRepos.map((repo) => {
                    const dotColor = LANG_COLORS[repo.language] || '#8C959F';
                    return (
                      <li key={repo.name} className="py-5 flex flex-col gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <a
                            href={repo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[18px] font-semibold text-[#0969DA] hover:underline"
                          >
                            {repo.name}
                          </a>
                          <span className="inline-flex items-center px-[7px] py-[1px] rounded-full border border-[#D0D7DE] text-[11px] font-medium text-[#656D76]">
                            Public
                          </span>
                        </div>
                        {repo.description && (
                          <p className="text-[13.5px] text-[#656D76] max-w-[65ch]">
                            {repo.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-[12px] text-[#656D76] flex-wrap mt-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                              style={{ backgroundColor: dotColor }}
                            />
                            <span>{repo.language}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="w-3.5 h-3.5" />
                            {repo.stars}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <GitFork className="w-3.5 h-3.5" />
                            {repo.forks}
                          </span>
                          {repo.updatedAt && <span>Updated {repo.updatedAt}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="rounded-[6px] border border-[#D0D7DE] bg-white p-8 text-center">
                <Table2 className="w-6 h-6 text-[#656D76] mx-auto mb-3" />
                <h3 className="text-[18px] font-semibold text-[#1F2328]">
                  Active open-source builds
                </h3>
                <p className="mt-2 text-[14px] text-[#656D76] max-w-[46ch] mx-auto">
                  Explore pinned builds directly from the Overview tab or open any
                  repository on GitHub for releases and roadmaps.
                </p>
                <div className="mt-5 flex justify-center gap-2 flex-wrap">
                  {pinnedProjects.slice(0, 3).map((p) => (
                    <a
                      key={p.id}
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#F6F8FA] hover:bg-[#F3F4F6] border border-[#D0D7DE] text-[13px] font-medium text-[#1F2328]"
                    >
                      <BookMarked className="w-3.5 h-3.5 text-[#656D76]" />
                      <span>{p.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'packages' && (
              <div className="rounded-[6px] border border-[#D0D7DE] bg-white p-8 text-center">
                <Box className="w-6 h-6 text-[#656D76] mx-auto mb-3" />
                <h3 className="text-[18px] font-semibold text-[#1F2328]">
                  Distributed via WinGet
                </h3>
                <p className="mt-2 text-[14px] text-[#656D76] max-w-[46ch] mx-auto">
                  Install WINbar directly on Windows using Windows Package Manager:
                </p>
                <code className="mt-4 inline-block px-4 py-2 rounded-[6px] bg-[#F6F8FA] border border-[#D0D7DE] font-mono text-[13px] text-[#1F2328]">
                  winget install --id rajsriv.WINbar
                </code>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
