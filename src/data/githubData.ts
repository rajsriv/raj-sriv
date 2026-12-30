export interface ProfileData {
  login: string;
  name: string;
  bio: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  allTimeContributions: number;
  linesChanged: number;
  repoViewsTwoWeeks: number;
  reposContributed: number;
  avatarUrl?: string;
}

export type ProjectCategory = 'All' | 'Desktop' | 'Mobile & Web' | 'Utilities';

export interface ProjectItem {
  id: string;
  repoName: string;
  title: string;
  tagline: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  primaryLanguage: string;
  techStack: string[];
  githubUrl: string;
  homepage?: string;
  image?: string;
  customArt?: 'cbr-pdf';
  stars: number;
  forks: number;
  updatedAt: string;
  highlights: string[];
  installCommand?: string;
  floatVariant: 'a' | 'b' | 'c';
  featured?: boolean;
}

export type SkillCategory = 'All' | 'Languages' | 'Frameworks' | 'Data & Cloud' | 'Systems';

export interface SkillNode {
  id: string;
  label: string;
  category: Exclude<SkillCategory, 'All'>;
  x: number; // Percentage 0..100 inside graph canvas
  y: number;
  size: 'lg' | 'md' | 'sm';
  summary: string;
  focus: string;
  projectIds: string[];
  connections: string[];
}

export interface TechStackGroup {
  title: string;
  items: string[];
}

export interface RepoSummary {
  name: string;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
  url: string;
  description: string;
}

export interface LanguageSlice {
  name: string;
  percentage: number;
  color: string;
}

export const INITIAL_PROFILE: ProfileData = {
  login: 'rajsriv',
  name: 'Raj Srivastava',
  bio: 'Raj uses Arch, btw. Building fluid desktop shells, glassmorphic mobile interfaces, and quiet productivity software.',
  location: 'India',
  githubUrl: 'https://github.com/rajsriv',
  linkedinUrl: 'https://www.linkedin.com/in/raj-sriv2005',
  email: 'raj2005sriv@gmail.com',
  publicRepos: 60,
  followers: 18,
  following: 12,
  totalStars: 264,
  totalForks: 14,
  allTimeContributions: 844,
  linesChanged: 2699750,
  repoViewsTwoWeeks: 988,
  reposContributed: 60,
};

/** Exact Most Used Languages breakdown from GitHub statistics */
export const MOST_USED_LANGUAGES: LanguageSlice[] = [
  { name: 'Python', percentage: 35.0, color: '#7BA8FF' },
  { name: 'JavaScript', percentage: 19.06, color: '#E2E8F5' },
  { name: 'TypeScript', percentage: 17.34, color: '#4E82E6' },
  { name: 'Dart', percentage: 9.8, color: '#6AC4DC' },
  { name: 'CSS', percentage: 6.55, color: '#8A78D6' },
  { name: 'Kotlin', percentage: 6.27, color: '#B49CFF' },
  { name: 'HTML', percentage: 5.47, color: '#D99BC0' },
  { name: 'Shell', percentage: 0.29, color: '#9EC5AB' },
  { name: 'Java', percentage: 0.07, color: '#B6A88A' },
  { name: 'Ruby', percentage: 0.05, color: '#B27C88' },
  { name: 'MDX', percentage: 0.03, color: '#9AA6BE' },
  { name: 'Dockerfile', percentage: 0.03, color: '#64748B' },
];

/** Complete technology stack organized into calm editorial categories */
export const TECH_STACK_GROUPS: TechStackGroup[] = [
  {
    title: 'Languages',
    items: ['Python', 'C++', 'C', 'Rust', 'JavaScript', 'TypeScript', 'Dart', 'Kotlin', 'Bash', 'HTML5', 'CSS3'],
  },
  {
    title: 'Frameworks & UI',
    items: ['Qt / PyQt6', 'React', 'Next.js', 'Tailwind CSS', 'Django', 'FastAPI', 'Flask', 'Node.js'],
  },
  {
    title: 'AI, Data & Libraries',
    items: ['TensorFlow', 'scikit-learn', 'Pandas', 'NumPy'],
  },
  {
    title: 'Cloud & Databases',
    items: ['AWS', 'Google Cloud', 'Docker', 'PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis'],
  },
  {
    title: 'Systems & Tooling',
    items: ['Linux', 'Arch Linux', 'Wayland', 'Win32 APIs', 'Git', 'GitHub', 'Postman', 'VS Code'],
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'dynamic-island-for-windows',
    repoName: 'dynamic-island-for-windows',
    title: 'Dynamic Island for Windows',
    tagline: 'A sleek, fluid, customizable interactive island for the Windows desktop.',
    description:
      'Brings tactile, physics-inspired desktop notifications and control panels to Windows. Engineered with Python and PyQt6, it morphs smoothly between an understated pill and expandable hubs for live media playback, weather, calendar previews, and lightweight system monitoring.',
    category: 'Desktop',
    primaryLanguage: 'Python',
    techStack: ['Python', 'PyQt6', 'Win32 API', 'Fluid Motion'],
    githubUrl: 'https://github.com/rajsriv/dynamic-island-for-windows',
    image: '/src/assets/images/proj_dynamic_island_1798009051762.jpg',
    stars: 34,
    forks: 5,
    updatedAt: '2026-10',
    highlights: [
      'Morphing expandable panels for media, weather, calendar, and system gauges',
      'Low-overhead PyQt6 rendering tuned for smooth desktop transitions',
      'Configurable triggers, layout dimensions, and accent theming',
    ],
    floatVariant: 'a',
    featured: true,
  },
  {
    id: 'winbar',
    repoName: 'WINbar',
    title: 'WINbar',
    tagline: 'A Waybar-inspired acrylic status bar integrated natively with Windows.',
    description:
      'Inspired by the restraint and composability of Linux Waybar, WINbar replaces rigid desktop chrome with a slender, customizable acrylic status bar. Built on PyQt6 and native Windows APIs for virtual desktop tracking, media telemetry, and modular widgets—distributed directly via WinGet.',
    category: 'Desktop',
    primaryLanguage: 'Python',
    techStack: ['Python', 'PyQt6', 'Acrylic Blur', 'WinGet'],
    githubUrl: 'https://github.com/rajsriv/WINbar',
    image: '/src/assets/images/proj_winbar_1798009052479.jpg',
    stars: 21,
    forks: 3,
    updatedAt: '2026-11',
    highlights: [
      'Native Win32 virtual desktop integration with acrylic translucency',
      'Modular interactive widget strip modeled after Wayland status bars',
      'Packaged and installable via Windows Package Manager (WinGet)',
    ],
    installCommand: 'winget install --id rajsriv.WINbar',
    floatVariant: 'b',
    featured: true,
  },
  {
    id: 'muzik-player',
    repoName: 'muzik-Player',
    title: 'Muzik Player',
    tagline: 'A glassmorphic audio experience driven by dynamic album-art palettes.',
    description:
      'An expressive UI/UX exploration built in Kotlin that treats local audio playback with calm visual craft. Features a custom theming engine, fluid player transitions, frosted layering, and accent palettes extracted dynamically from each track’s album artwork.',
    category: 'Mobile & Web',
    primaryLanguage: 'Kotlin',
    techStack: ['Kotlin', 'Android UI', 'Glassmorphism', 'Dynamic Color'],
    githubUrl: 'https://github.com/rajsriv/muzik-Player',
    image: '/src/assets/images/proj_muzik_player_1798009052892.jpg',
    stars: 8,
    forks: 1,
    updatedAt: '2026-09',
    highlights: [
      'Real-time album-art color extraction shaping interface accents',
      'Custom theming engine with translucent glass surface hierarchy',
      'Tactile transition choreography across library and now-playing states',
    ],
    floatVariant: 'c',
    featured: true,
  },
  {
    id: 'opennotes',
    repoName: 'OpenNotes',
    title: 'OpenNotes',
    tagline: 'A cross-platform workspace for notes, Kanban flows, tasks, and habits.',
    description:
      'Designed to bring calm structure to college notes, engineering projects, and daily routines. Combines structured note authoring with Kanban boards, prioritized task lists, and habit tracking inside a clean, distraction-free cross-platform interface.',
    category: 'Mobile & Web',
    primaryLanguage: 'JavaScript',
    techStack: ['JavaScript', 'Kanban UI', 'Cross-Platform', 'Productivity'],
    githubUrl: 'https://github.com/rajsriv/OpenNotes',
    image: '/src/assets/images/proj_opennotes_1798009050803.jpg',
    stars: 5,
    forks: 1,
    updatedAt: '2026-08',
    highlights: [
      'Unified workspace blending college notes, project boards, and daily habits',
      'Lightweight Kanban workflow for tracking tasks across milestones',
      'Minimalist dark-ready hierarchy focused on fast capture and readability',
    ],
    floatVariant: 'b',
  },
  {
    id: 'wayland-island',
    repoName: 'wayland-Island',
    title: 'Wayland Island',
    tagline: 'Minimal desktop island experiments rooted in Arch & Wayland workflows.',
    description:
      'Explores bringing quiet, floating status interactions directly to Linux Wayland sessions. Shaped by everyday Arch Linux customization, focusing on keyboard-friendly workflows, transparent surfaces, and minimal resource footprint.',
    category: 'Desktop',
    primaryLanguage: 'Python',
    techStack: ['Python', 'Wayland', 'Arch Linux', 'Desktop Shell'],
    githubUrl: 'https://github.com/rajsriv/wayland-Island',
    image: '/src/assets/images/proj_wayland_island_1798009053328.jpg',
    stars: 3,
    forks: 0,
    updatedAt: '2026-07',
    highlights: [
      'Inspired by tiling compositor aesthetics and Arch Linux minimalism',
      'Lightweight floating surface architecture for clean Wayland desktops',
      'Translucent edge styling crafted to sit calmly over any wallpaper',
    ],
    floatVariant: 'a',
  },
  {
    id: 'cbr-to-pdf',
    repoName: 'cbr-to-pdf',
    title: 'CBR to PDF',
    tagline: 'A fast web utility converting comic archives into optimized PDFs.',
    description:
      'A focused browser-based converter turning CBR and CBZ comic book archives into crisp, portable PDF documents. Supports drag-and-drop batch processing, adjustable output quality scaling, and custom page background styling without bloated setup.',
    category: 'Utilities',
    primaryLanguage: 'JavaScript',
    techStack: ['JavaScript', 'Web Utility', 'PDF Generation', 'Batch Processing'],
    githubUrl: 'https://github.com/rajsriv/cbr-to-pdf',
    customArt: 'cbr-pdf',
    stars: 1,
    forks: 0,
    updatedAt: '2026-06',
    highlights: [
      'Drag-and-drop batch conversion supporting both CBR and CBZ archives',
      'Adjustable compression quality and page background controls',
      'Clean single-purpose utility running smoothly in the browser',
    ],
    floatVariant: 'c',
  },
];

export const INITIAL_REPOS: RepoSummary[] = INITIAL_PROJECTS.map((p) => ({
  name: p.repoName,
  language: p.primaryLanguage,
  stars: p.stars,
  forks: p.forks,
  updatedAt: p.updatedAt,
  url: p.githubUrl,
  description: p.tagline,
}));

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'python',
    label: 'Python',
    category: 'Languages',
    x: 24,
    y: 30,
    size: 'lg',
    summary: '35.00% of my GitHub codebase — powering desktop shells, APIs, automation, and machine learning pipelines.',
    focus: 'Desktop, backend & ML',
    projectIds: ['dynamic-island-for-windows', 'winbar', 'wayland-island'],
    connections: ['pyqt6', 'ml-data', 'backend-py', 'win32', 'arch'],
  },
  {
    id: 'pyqt6',
    label: 'Qt / PyQt6',
    category: 'Frameworks',
    x: 42,
    y: 19,
    size: 'lg',
    summary: 'Used for custom translucent surfaces, physics-inspired panel transitions, and modular desktop widgets.',
    focus: 'Desktop UI rendering',
    projectIds: ['dynamic-island-for-windows', 'winbar'],
    connections: ['python', 'win32', 'cpp', 'arch'],
  },
  {
    id: 'cpp',
    label: 'C / C++',
    category: 'Languages',
    x: 61,
    y: 15,
    size: 'md',
    summary: 'Low-level systems foundations and performance-oriented programming close to the OS.',
    focus: 'Systems & performance',
    projectIds: ['winbar'],
    connections: ['rust', 'pyqt6', 'win32'],
  },
  {
    id: 'rust',
    label: 'Rust',
    category: 'Languages',
    x: 80,
    y: 24,
    size: 'md',
    summary: 'Exploring memory-safe systems tooling, CLI utilities, and fast cross-platform backends.',
    focus: 'Safe systems engineering',
    projectIds: [],
    connections: ['cpp', 'arch', 'docker-cloud'],
  },
  {
    id: 'win32',
    label: 'Win32 APIs',
    category: 'Systems',
    x: 46,
    y: 38,
    size: 'sm',
    summary: 'Direct OS hooks for virtual desktops, acrylic blur, media sessions, and WinGet distribution.',
    focus: 'Native integration',
    projectIds: ['dynamic-island-for-windows', 'winbar'],
    connections: ['python', 'pyqt6', 'cpp', 'arch'],
  },
  {
    id: 'ml-data',
    label: 'TensorFlow & Data',
    category: 'Data & Cloud',
    x: 13,
    y: 49,
    size: 'md',
    summary: 'Applied ML and scientific computing using TensorFlow, scikit-learn, Pandas, and NumPy.',
    focus: 'Machine learning & analytics',
    projectIds: [],
    connections: ['python', 'backend-py', 'databases'],
  },
  {
    id: 'backend-py',
    label: 'FastAPI / Django',
    category: 'Frameworks',
    x: 26,
    y: 62,
    size: 'md',
    summary: 'Building clean REST APIs and server-side services with FastAPI, Django, Flask, and Node.js.',
    focus: 'Backend architecture',
    projectIds: ['opennotes'],
    connections: ['python', 'ml-data', 'databases', 'js-ts'],
  },
  {
    id: 'arch',
    label: 'Arch Linux',
    category: 'Systems',
    x: 14,
    y: 20,
    size: 'sm',
    summary: 'Daily environment shaping my appreciation for Wayland, Bash scripting, lean configs, and deliberate restraint.',
    focus: 'Linux & shell workflows',
    projectIds: ['wayland-island'],
    connections: ['python', 'pyqt6', 'rust', 'win32', 'docker-cloud'],
  },
  {
    id: 'js-ts',
    label: 'JS / TypeScript',
    category: 'Languages',
    x: 52,
    y: 66,
    size: 'lg',
    summary: '36.40% combined share across my repos — crafting responsive web apps, utilities, and full-stack interfaces.',
    focus: 'Web & cross-platform apps',
    projectIds: ['opennotes', 'cbr-to-pdf'],
    connections: ['react-next', 'backend-py', 'databases', 'kotlin-dart'],
  },
  {
    id: 'react-next',
    label: 'React & Next.js',
    category: 'Frameworks',
    x: 68,
    y: 80,
    size: 'lg',
    summary: 'Modern frontend engineering paired with Tailwind CSS, HTML5, CSS3, and smooth motion.',
    focus: 'Web interface craft',
    projectIds: ['opennotes', 'cbr-to-pdf'],
    connections: ['js-ts', 'kotlin-dart', 'docker-cloud'],
  },
  {
    id: 'kotlin-dart',
    label: 'Kotlin & Dart',
    category: 'Languages',
    x: 84,
    y: 60,
    size: 'md',
    summary: '16.07% combined share powering glassmorphic Android apps and cross-platform mobile interfaces.',
    focus: 'Mobile application craft',
    projectIds: ['muzik-player'],
    connections: ['js-ts', 'react-next', 'docker-cloud'],
  },
  {
    id: 'databases',
    label: 'SQL & NoSQL',
    category: 'Data & Cloud',
    x: 38,
    y: 82,
    size: 'md',
    summary: 'Experience modeling and caching data across PostgreSQL, MySQL, MongoDB, SQLite, and Redis.',
    focus: 'Storage & caching',
    projectIds: ['opennotes'],
    connections: ['backend-py', 'js-ts', 'ml-data', 'docker-cloud'],
  },
  {
    id: 'docker-cloud',
    label: 'Docker & Cloud',
    category: 'Data & Cloud',
    x: 72,
    y: 44,
    size: 'md',
    summary: 'Containerizing and deploying services with Docker, AWS, Google Cloud, Git, and Postman.',
    focus: 'DevOps & deployment',
    projectIds: ['winbar', 'opennotes'],
    connections: ['rust', 'react-next', 'kotlin-dart', 'databases', 'arch'],
  },
];

interface GitHubUserResponse {
  name?: string;
  bio?: string;
  location?: string;
  public_repos?: number;
  followers?: number;
  following?: number;
  avatar_url?: string;
  html_url?: string;
}

interface GitHubRepoResponse {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  html_url: string;
  homepage?: string | null;
  fork: boolean;
}

export async function fetchLiveGitHubData(): Promise<{
  profile?: Partial<ProfileData>;
  projectsUpdate?: Record<string, Partial<ProjectItem>>;
  repos?: RepoSummary[];
}> {
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/rajsriv', { headers: { Accept: 'application/vnd.github+json' } }),
      fetch('https://api.github.com/users/rajsriv/repos?per_page=30&sort=updated', {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return {};
    }

    const user: GitHubUserResponse = await userRes.json();
    const rawRepos: GitHubRepoResponse[] = await reposRes.json();
    const nonForkRepos = Array.isArray(rawRepos) ? rawRepos.filter((r) => !r.fork) : [];

    const apiStars = nonForkRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    const projectsUpdate: Record<string, Partial<ProjectItem>> = {};
    for (const r of nonForkRepos) {
      const key = r.name.toLowerCase();
      projectsUpdate[key] = {
        stars: r.stargazers_count,
        forks: r.forks_count,
        updatedAt: r.updated_at ? r.updated_at.slice(0, 7) : undefined,
        githubUrl: r.html_url,
        homepage: r.homepage || undefined,
      };
    }

    const repos: RepoSummary[] = nonForkRepos.map((r) => ({
      name: r.name,
      language: r.language || 'Other',
      stars: r.stargazers_count,
      forks: r.forks_count,
      updatedAt: r.updated_at ? r.updated_at.slice(0, 7) : '',
      url: r.html_url,
      description: r.description || '',
    }));

    return {
      profile: {
        name: user.name || 'Raj Srivastava',
        bio: user.bio || INITIAL_PROFILE.bio,
        location: user.location || 'India',
        publicRepos: Math.max(user.public_repos || 0, INITIAL_PROFILE.publicRepos),
        followers: typeof user.followers === 'number' ? user.followers : INITIAL_PROFILE.followers,
        following: typeof user.following === 'number' ? user.following : INITIAL_PROFILE.following,
        totalStars: Math.max(apiStars, INITIAL_PROFILE.totalStars),
        avatarUrl: user.avatar_url,
      },
      projectsUpdate,
      repos: repos.length > 0 ? repos : undefined,
    };
  } catch {
    // Graceful silent fallback to verified snapshot
    return {};
  }
}
