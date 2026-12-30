import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import {
  ArrowUpRight,
  Braces,
  Brain,
  Cloud,
  Code2,
  Container,
  Cpu,
  FileCode2,
  Layers,
  LayoutGrid,
  Palette,
  Smartphone,
  Terminal,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  TECH_STACK_GROUPS,
  type ProjectItem,
  type SkillCategory,
} from '../data/githubData';
import { ScrollReveal } from './ScrollReveal';

interface SkillGraphProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

interface SkillBlockData {
  id: string;
  label: string;
  category: Exclude<SkillCategory, 'All'>;
  sharePct: number;
  focus: string;
  shortDesc: string;
  summary: string;
  ecosystem: string[];
  projectIds: string[];
  bg: string;
  accent: string;
  blobVariant: 0 | 1 | 2;
  masonryHeight: number;
  icon: LucideIcon;
}

const SKILL_BLOCKS: SkillBlockData[] = [
  {
    id: 'python',
    label: 'Python',
    category: 'Languages',
    sharePct: 35.0,
    focus: 'Desktop & backend core',
    shortDesc: 'Primary language powering desktop shells, fast backend APIs, automation, and applied ML notebooks.',
    summary:
      'My primary language powering Dynamic Island for Windows, WINbar, Wayland Island, backend services, automation scripts, and applied ML notebooks.',
    ecosystem: ['Python', 'PyQt6', 'FastAPI', 'Django', 'TensorFlow', 'Pandas'],
    projectIds: ['dynamic-island-for-windows', 'winbar', 'wayland-island'],
    bg: '#169C6B',
    accent: '#0B6342',
    blobVariant: 0,
    masonryHeight: 236,
    icon: Terminal,
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    category: 'Languages',
    sharePct: 19.06,
    focus: 'Interactive web & tools',
    shortDesc: 'Kanban workspaces & snappy client-side browser utilities.',
    summary:
      'Used to ship fluid browser utilities like OpenNotes and client-side converters with snappy event handling and clean state architecture.',
    ecosystem: ['JavaScript', 'React', 'Node.js', 'Postman'],
    projectIds: ['opennotes', 'cbr-to-pdf'],
    bg: '#E88B1C',
    accent: '#A65604',
    blobVariant: 1,
    masonryHeight: 184,
    icon: Code2,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    category: 'Languages',
    sharePct: 17.34,
    focus: 'Typed web architecture',
    shortDesc: 'Typed React, Next.js & scalable Node apps built with clean component contracts and API reliability.',
    summary:
      'My go-to for structured frontend and full-stack web apps, ensuring reliable component contracts, clean API integration, and maintainability.',
    ecosystem: ['TypeScript', 'React', 'Next.js', 'Node.js'],
    projectIds: ['opennotes'],
    bg: '#0B78E3',
    accent: '#064B91',
    blobVariant: 2,
    masonryHeight: 214,
    icon: Braces,
  },
  {
    id: 'dart',
    label: 'Dart',
    category: 'Languages',
    sharePct: 9.8,
    focus: 'Cross-platform UI',
    shortDesc: 'Fluid mobile & multi-platform UIs from one codebase.',
    summary:
      'Building smooth cross-platform mobile and desktop experiences from a shared reactive codebase with crisp animation timing.',
    ecosystem: ['Dart', 'Flutter', 'Cross-Platform', 'Mobile UI'],
    projectIds: [],
    bg: '#0E8DA1',
    accent: '#085A69',
    blobVariant: 1,
    masonryHeight: 168,
    icon: Layers,
  },
  {
    id: 'css',
    label: 'CSS',
    category: 'Languages',
    sharePct: 6.55,
    focus: 'Visual craft & motion',
    shortDesc: 'Responsive layouts, hairline glass surfaces & smooth compositor-only interface motion.',
    summary:
      'Precision spacing, hairline borders, translucent surfaces, and smooth compositor-only animations tailored for calm, responsive interfaces.',
    ecosystem: ['CSS3', 'Tailwind CSS', 'Responsive UI'],
    projectIds: ['opennotes', 'cbr-to-pdf'],
    bg: '#3B63D6',
    accent: '#203C91',
    blobVariant: 0,
    masonryHeight: 192,
    icon: Palette,
  },
  {
    id: 'kotlin',
    label: 'Kotlin',
    category: 'Languages',
    sharePct: 6.27,
    focus: 'Android interface craft',
    shortDesc: 'Glassmorphic Android media apps with dynamic album-art color extraction and silky transitions.',
    summary:
      'Driving Muzik Player with dynamic album-art color extraction, silky gesture transitions, and modern translucent Android UI craft.',
    ecosystem: ['Kotlin', 'Android UI', 'Dynamic Color', 'Glassmorphism'],
    projectIds: ['muzik-player'],
    bg: '#8644D1',
    accent: '#54228F',
    blobVariant: 2,
    masonryHeight: 222,
    icon: Smartphone,
  },
  {
    id: 'html',
    label: 'HTML',
    category: 'Languages',
    sharePct: 5.47,
    focus: 'Semantic web markup',
    shortDesc: 'Accessible structure & MDX documentation.',
    summary:
      'Clean semantic document markup for web tools, interactive utilities, documentation pages, and accessible UI foundations.',
    ecosystem: ['HTML5', 'MDX', 'Accessibility'],
    projectIds: ['cbr-to-pdf', 'opennotes'],
    bg: '#DC3D5E',
    accent: '#8F1932',
    blobVariant: 1,
    masonryHeight: 162,
    icon: FileCode2,
  },
  {
    id: 'frameworks',
    label: 'Qt & Web Frameworks',
    category: 'Frameworks',
    sharePct: 0,
    focus: 'Desktop & API stacks',
    shortDesc: 'PyQt6 acrylic desktop shells paired smoothly with FastAPI, Django, Flask, React & Next.js.',
    summary:
      'Bridging native desktop customization in Qt / PyQt6 with fast web APIs and dashboards using FastAPI, Django, Flask, React, and Next.js.',
    ecosystem: ['Qt / PyQt6', 'FastAPI', 'Django', 'Flask', 'React', 'Next.js'],
    projectIds: ['dynamic-island-for-windows', 'winbar'],
    bg: '#48937E',
    accent: '#235E4E',
    blobVariant: 0,
    masonryHeight: 228,
    icon: LayoutGrid,
  },
  {
    id: 'cloud-db',
    label: 'Cloud & Databases',
    category: 'Data & Cloud',
    sharePct: 0,
    focus: 'Storage & deployment',
    shortDesc: 'AWS, GCP, PostgreSQL, MongoDB, SQLite & Redis data modeling and deployment.',
    summary:
      'Designing pragmatic data models and cloud deployments spanning relational SQL databases, document stores, caching layers, and containers.',
    ecosystem: ['AWS', 'Google Cloud', 'PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis'],
    projectIds: ['opennotes'],
    bg: '#1E70B8',
    accent: '#0E4575',
    blobVariant: 2,
    masonryHeight: 204,
    icon: Cloud,
  },
  {
    id: 'rust-cpp',
    label: 'C / C++ & Rust',
    category: 'Systems',
    sharePct: 0,
    focus: 'Systems engineering',
    shortDesc: 'Low-level performance, Win32 APIs & Wayland windowing integration.',
    summary:
      'Systems-level exploration close to OS windowing managers, memory safety, and native rendering APIs that sharpen desktop tooling.',
    ecosystem: ['C', 'C++', 'Rust', 'Win32 APIs', 'Wayland'],
    projectIds: ['winbar'],
    bg: '#D9642E',
    accent: '#8F3810',
    blobVariant: 1,
    masonryHeight: 186,
    icon: Cpu,
  },
  {
    id: 'ml-data',
    label: 'ML & Data',
    category: 'Data & Cloud',
    sharePct: 0,
    focus: 'Applied ML & analytics',
    shortDesc: 'TensorFlow, scikit-learn, Pandas & NumPy pipelines and model prototyping.',
    summary:
      'Model prototyping, feature pipelines, and numerical computing across classical ML algorithms and neural network experiments.',
    ecosystem: ['TensorFlow', 'scikit-learn', 'Pandas', 'NumPy'],
    projectIds: [],
    bg: '#CC7E16',
    accent: '#8A4F04',
    blobVariant: 0,
    masonryHeight: 196,
    icon: Brain,
  },
  {
    id: 'shell-devops',
    label: 'Shell & Docker',
    category: 'Systems',
    sharePct: 0,
    focus: 'Automation & containers',
    shortDesc: 'Arch Linux scripting, Bash, Docker & Git workflows.',
    summary:
      'Reproducible Linux dev environments, container setups, shell scripting, and Arch Linux customization that keep my daily workflow fast.',
    ecosystem: ['Bash', 'Linux', 'Arch Linux', 'Dockerfile', 'Git'],
    projectIds: ['wayland-island'],
    bg: '#2A7A8C',
    accent: '#154B57',
    blobVariant: 2,
    masonryHeight: 170,
    icon: Container,
  },
];

const LENS_OPTIONS: SkillCategory[] = [
  'All',
  'Languages',
  'Frameworks',
  'Data & Cloud',
  'Systems',
];

const BUBBLE_HEADROOM_DESKTOP = 28;
const BUBBLE_HEADROOM_MOBILE = 22;

/** Subtle organic splatter/liquid corner artwork matching the reference blocks */
function CornerLiquidBlob({ color, variant }: { color: string; variant: 0 | 1 | 2 }) {
  if (variant === 0) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 110"
        className="pointer-events-none absolute bottom-0 left-0 w-[80px] h-[52px] sm:w-[114px] sm:h-[74px] opacity-85 select-none"
      >
        <path
          d="M-4,114 L-4,66 C18,62 32,76 42,60 C50,48 40,34 52,28 C64,22 72,38 66,52 C60,64 70,74 88,68 C100,64 96,86 116,114 Z"
          fill={color}
        />
        <circle cx="24" cy="40" r="10" fill={color} />
        <circle cx="72" cy="36" r="4.5" fill={color} />
        <circle cx="102" cy="54" r="3" fill={color} />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 110"
        className="pointer-events-none absolute bottom-0 left-0 w-[82px] h-[54px] sm:w-[116px] sm:h-[76px] opacity-85 select-none"
      >
        <path
          d="M-4,114 L-4,70 C16,66 36,78 44,58 C49,44 62,48 58,64 C55,78 72,88 92,80 C106,74 114,92 126,114 Z"
          fill={color}
        />
        <circle cx="30" cy="44" r="11" fill={color} />
        <circle cx="80" cy="44" r="6" fill={color} />
        <circle cx="62" cy="24" r="3.2" fill={color} />
        <circle cx="18" cy="22" r="3" fill={color} />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 110"
      className="pointer-events-none absolute bottom-0 left-0 w-[80px] h-[52px] sm:w-[114px] sm:h-[74px] opacity-85 select-none"
    >
      <path
        d="M-4,114 L-4,58 C12,56 26,64 38,52 C48,42 42,26 56,24 C68,22 72,40 62,56 C54,70 76,78 96,74 C108,72 110,92 120,114 Z"
        fill={color}
      />
      <circle cx="22" cy="30" r="8.5" fill={color} />
      <circle cx="86" cy="52" r="5" fill={color} />
      <circle cx="72" cy="26" r="3.5" fill={color} />
    </svg>
  );
}

export function SkillGraph({ projects, onSelectProject }: SkillGraphProps) {
  const boardRef = useRef<HTMLDivElement>(null);

  const [lens, setLens] = useState<SkillCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const visibleSkills = useMemo(
    () =>
      lens === 'All'
        ? SKILL_BLOCKS
        : SKILL_BLOCKS.filter((skill) => skill.category === lens),
    [lens]
  );

  // Track reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Measure board container width responsively
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Collapse if the active skill gets filtered out
  useEffect(() => {
    if (expandedId && !visibleSkills.some((s) => s.id === expandedId)) {
      setExpandedId(null);
    }
  }, [visibleSkills, expandedId]);

  // Click outside any skill block collapses the expanded block
  useEffect(() => {
    if (!expandedId) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-skill-card]')) return;
      setExpandedId(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedId(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [expandedId]);

  // Distribute skills stably into fixed Pinterest-style masonry columns so tiles never jump columns or overlap
  const isPhone = containerWidth < 520;
  const targetCols =
    containerWidth >= 1020
      ? 4
      : containerWidth >= 740
        ? 3
        : 2;
  const effectiveCols = Math.max(1, Math.min(targetCols, visibleSkills.length));
  const heightScale = isPhone ? 0.88 : 1;

  const columns = useMemo(() => {
    const cols: SkillBlockData[][] = Array.from({ length: effectiveCols }, () => []);
    visibleSkills.forEach((skill, idx) => {
      cols[idx % effectiveCols].push(skill);
    });
    return cols;
  }, [visibleSkills, effectiveCols]);

  const expandedColIndex = useMemo(() => {
    if (!expandedId) return -1;
    return columns.findIndex((col) => col.some((s) => s.id === expandedId));
  }, [columns, expandedId]);

  const handleToggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleProjectClick = (e: MouseEvent, project: ProjectItem) => {
    e.stopPropagation();
    onSelectProject(project);
  };

  const colTransition = prefersReduced
    ? 'none'
    : 'flex-grow 480ms cubic-bezier(0.22, 1, 0.36, 1)';

  const cardHeightTransition = prefersReduced
    ? 'none'
    : 'min-height 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease, box-shadow 300ms ease';

  const expandGrowFactor =
    effectiveCols >= 4 ? 2.4 : effectiveCols === 3 ? 2.15 : 2.35;

  return (
    <section
      id="skills"
      className="relative pt-14 pb-16 md:pt-16 md:pb-20 border-t border-slate-900/[0.08] overflow-x-clip bg-[#F7F8FA]"
    >
      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 md:px-10">
        {/* Heading + Filter Controls */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="text-[13px] text-[#5B6478] tracking-[0.02em] mb-4">
              Learned Skills
            </p>
            <h2
              className="font-display font-semibold tracking-[-0.03em] leading-[1.08] text-[#0E1117]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)', textWrap: 'balance' }}
            >
              <span className="text-silver-gradient">Skills & craft</span>
            </h2>
            <p className="mt-4 text-[15px] text-[#4A5264] max-w-[54ch] leading-relaxed">
              Tap any block to expand details in place while neighboring blocks smoothly shrink aside without rearranging.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by domain"
            className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-slate-900/[0.045] border border-slate-900/[0.08] overflow-x-auto max-w-full self-start lg:self-auto"
          >
            {LENS_OPTIONS.map((option) => {
              const active = lens === option;
              return (
                <button
                  key={option}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setLens(option)}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563EB] ${
                    active
                      ? 'bg-[#0E1117] text-white shadow-sm'
                      : 'text-[#4A5264] hover:text-[#0E1117]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Stable Flexbox Pinterest Masonry Board (zero rearrangement, zero overlap) */}
        <ScrollReveal delayMs={60}>
          <div
            ref={boardRef}
            className="flex items-start w-full"
            style={{
              gap: isPhone ? '12px' : '18px',
              paddingTop: isPhone ? `${BUBBLE_HEADROOM_MOBILE}px` : `${BUBBLE_HEADROOM_DESKTOP}px`,
            }}
          >
            {columns.map((colSkills, colIdx) => {
              const isColExpanded = expandedColIndex === colIdx;
              const isOtherColShrunk = expandedColIndex !== -1 && !isColExpanded;
              const flexGrow =
                expandedColIndex === -1
                  ? 1
                  : isColExpanded
                    ? expandGrowFactor
                    : 1;

              return (
                <div
                  key={colIdx}
                  className="flex flex-col min-w-0"
                  style={{
                    flexGrow,
                    flexShrink: 1,
                    flexBasis: '0%',
                    gap: isPhone ? '28px' : '34px',
                    transition: colTransition,
                  }}
                >
                  {colSkills.map((skill) => {
                    const isExpanded = skill.id === expandedId;
                    const hasOtherExpanded = expandedId !== null && !isExpanded;
                    const isShrunkPhoneTile = isPhone && isOtherColShrunk;
                    const Icon = skill.icon;
                    const linkedProjects = skill.projectIds
                      .map((pid) => projects.find((p) => p.id === pid))
                      .filter((p): p is ProjectItem => Boolean(p));

                    const baseHeight = Math.round(skill.masonryHeight * heightScale);
                    const targetMinHeight = isExpanded
                      ? baseHeight
                      : isShrunkPhoneTile
                        ? Math.round(baseHeight * 0.62)
                        : hasOtherExpanded
                          ? Math.round(baseHeight * 0.72)
                          : baseHeight;

                    return (
                      <div
                        key={skill.id}
                        data-skill-card={skill.id}
                        role="button"
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        onClick={() => handleToggle(skill.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleToggle(skill.id);
                          }
                        }}
                        className={`relative w-full group cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E1117] rounded-[20px] sm:rounded-[24px] ${
                          hasOtherExpanded ? 'opacity-[0.92] hover:opacity-100' : 'opacity-100'
                        }`}
                        style={{
                          transition: cardHeightTransition,
                        }}
                      >
                        {/* Floating Speech-Bubble Emblem Badge perched top-left */}
                        <div
                          aria-hidden="true"
                          className={`absolute -top-[18px] left-[14px] sm:-top-[22px] sm:left-[22px] z-20 flex items-center justify-center text-white transition-transform duration-300 ${
                            isShrunkPhoneTile
                              ? 'w-[34px] h-[34px]'
                              : 'w-[38px] h-[38px] sm:w-[48px] sm:h-[48px]'
                          } ${
                            isExpanded
                              ? 'scale-105'
                              : 'group-hover:scale-105 group-hover:-translate-y-0.5'
                          }`}
                        >
                          <svg
                            viewBox="0 0 48 56"
                            className="pointer-events-none absolute inset-x-0 top-0 w-full h-[116.6667%] overflow-visible drop-shadow-[0_6px_12px_rgba(15,23,42,0.24)]"
                            aria-hidden="true"
                          >
                            <path
                              d="M 7.94 41.83 A 24 24 0 1 1 21.49 47.87 C 17.8 50.4 13.8 52.8 10.6 54.4 C 9.1 55.2 7.8 54.2 8.0 52.5 C 8.2 49.4 8.2 45.6 7.94 41.83 Z"
                              fill={skill.accent}
                            />
                          </svg>
                          <Icon
                            className={`relative z-10 ${
                              isShrunkPhoneTile
                                ? 'w-[15px] h-[15px] stroke-[2.2]'
                                : 'w-[17px] h-[17px] sm:w-[21px] sm:h-[21px] stroke-[2.2]'
                            }`}
                          />
                        </div>

                        {/* Clipped Colored Rounded Block Surface */}
                        <div
                          style={{
                            backgroundColor: skill.bg,
                            minHeight: `${targetMinHeight}px`,
                            transition: cardHeightTransition,
                          }}
                          className={`relative w-full rounded-[20px] sm:rounded-[24px] overflow-hidden text-white flex flex-col justify-between ${
                            isExpanded
                              ? 'shadow-[0_28px_56px_-22px_rgba(15,23,42,0.38)]'
                              : 'shadow-[0_14px_28px_-18px_rgba(15,23,42,0.28)] group-hover:shadow-[0_20px_38px_-18px_rgba(15,23,42,0.34)]'
                          }`}
                        >
                          {/* Organic bottom-left splatter accent */}
                          <CornerLiquidBlob color={skill.accent} variant={skill.blobVariant} />

                          {/* Top-right close × icon (interactive when expanded) */}
                          <button
                            type="button"
                            aria-label={isExpanded ? `Collapse ${skill.label}` : `Expand ${skill.label}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggle(skill.id);
                            }}
                            className={`absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center w-8 h-8 rounded-full text-white/85 hover:text-white hover:bg-black/15 transition-all duration-200 ${
                              isExpanded
                                ? 'opacity-100 scale-100'
                                : 'opacity-0 scale-90 pointer-events-none'
                            }`}
                          >
                            <X className="w-[18px] h-[18px] stroke-[2.25]" />
                          </button>

                          {/* Inner content layout */}
                          <div
                            className={`relative z-10 flex flex-col flex-1 justify-between min-w-0 ${
                              isExpanded
                                ? 'pt-9 px-5 pb-6 sm:pt-7 sm:pl-[88px] sm:pr-12 sm:pb-7'
                                : isShrunkPhoneTile
                                  ? 'pt-7 px-3 pb-3.5'
                                  : 'pt-8 px-3.5 pb-4 sm:pt-10 sm:px-5 sm:pb-5'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-baseline justify-between gap-1.5 sm:gap-2 flex-wrap">
                                <h3
                                  className={`font-display font-semibold tracking-[-0.02em] leading-[1.16] text-white break-words min-w-0 transition-[font-size] duration-200 ${
                                    isExpanded
                                      ? 'text-[21px] sm:text-[24px] pr-6 sm:pr-0'
                                      : isShrunkPhoneTile
                                        ? 'text-[13px] line-clamp-2'
                                        : isOtherColShrunk
                                          ? 'text-[15.5px] sm:text-[17.5px]'
                                          : 'text-[15.5px] sm:text-[20px]'
                                  }`}
                                >
                                  {skill.label}
                                </h3>
                                {!isShrunkPhoneTile && skill.sharePct > 0 && (
                                  <span
                                    className={`font-mono text-white/80 tabular-nums shrink-0 ${
                                      isExpanded ? 'text-[11.5px]' : 'text-[10px] sm:text-[11px]'
                                    }`}
                                  >
                                    {isExpanded
                                      ? `${skill.sharePct.toFixed(2)}%`
                                      : `${skill.sharePct.toFixed(1)}%`}
                                  </span>
                                )}
                              </div>

                              {!isShrunkPhoneTile && (
                                <p
                                  className={`mt-1.5 sm:mt-2 leading-[1.42] text-white/90 ${
                                    isExpanded
                                      ? 'text-[13px] sm:text-[13.5px] font-medium'
                                      : isOtherColShrunk
                                        ? 'text-[11.5px] sm:text-[12.5px] line-clamp-2'
                                        : 'text-[12px] sm:text-[13.5px] line-clamp-3'
                                  }`}
                                >
                                  {isExpanded
                                    ? `${skill.category} · ${skill.focus}`
                                    : skill.shortDesc}
                                </p>
                              )}

                              {/* Smooth CSS Grid accordion expansion — zero JS measurement races, zero overlap */}
                              <div
                                className="grid"
                                style={{
                                  gridTemplateRows: isExpanded ? '1fr' : '0fr',
                                  opacity: isExpanded ? 1 : 0,
                                  transition: prefersReduced
                                    ? 'none'
                                    : 'grid-template-rows 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease',
                                }}
                                aria-hidden={!isExpanded}
                              >
                                <div className="min-h-0 overflow-hidden">
                                  <div className="pt-3.5 sm:pt-4">
                                    <p className="text-[13px] sm:text-[14px] leading-[1.65] text-white/92 max-w-[54ch]">
                                      {skill.summary}
                                    </p>

                                    <div className="mt-4 pt-3.5 border-t border-white/20 flex flex-col gap-3">
                                      <div>
                                        <p className="text-[11px] sm:text-[11.5px] text-white/70 mb-1">
                                          Tools & stack
                                        </p>
                                        <p className="text-[12.5px] sm:text-[13px] font-medium text-white leading-relaxed">
                                          {skill.ecosystem.join('  ·  ')}
                                        </p>
                                      </div>

                                      {linkedProjects.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5">
                                          <span className="text-[11px] sm:text-[11.5px] text-white/70">
                                            Featured in:
                                          </span>
                                          {linkedProjects.map((project) => (
                                            <button
                                              key={project.id}
                                              type="button"
                                              onClick={(e) => handleProjectClick(e, project)}
                                              className="inline-flex items-center gap-1 text-[12.5px] sm:text-[13px] font-medium text-white underline underline-offset-4 decoration-white/55 hover:decoration-white transition-colors"
                                            >
                                              <span>{project.title}</span>
                                              <ArrowUpRight className="w-3.5 h-3.5" />
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Subtle preview footer on compact masonry pins */}
                            {!isExpanded && !isShrunkPhoneTile && (
                              <p
                                className={`mt-3 pt-2 sm:mt-4 sm:pt-3 border-t border-white/18 font-medium text-white/82 truncate ${
                                  isOtherColShrunk
                                    ? 'text-[10px] sm:text-[10.5px]'
                                    : 'text-[10.5px] sm:text-[11.5px]'
                                }`}
                              >
                                {skill.ecosystem.slice(0, isOtherColShrunk ? 2 : 3).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Full Tech Stack Index (quiet unboxed editorial layout) */}
        <ScrollReveal delayMs={120} className="mt-14 pt-10 border-t border-slate-900/[0.1]">
          <div className="flex flex-col gap-2 mb-10">
            <h3 className="font-display text-[20px] md:text-[22px] font-medium tracking-[-0.02em] text-[#0E1117]">
              Technologies & tools
            </h3>
            <p className="text-[13.5px] text-[#5B6478]">
              Full stack spanning systems, web, mobile, ML, and cloud tooling.
            </p>
          </div>

          <div className="border-t border-slate-900/[0.08]">
            {TECH_STACK_GROUPS.map((group) => (
              <div
                key={group.title}
                className="py-5 border-b border-slate-900/[0.08] grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
              >
                <p className="md:col-span-3 text-[13px] font-medium text-[#5B6478]">
                  {group.title}
                </p>
                <div className="md:col-span-9 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[14.5px] text-[#1E2430]">
                  {group.items.map((item, idx) => (
                    <span key={item} className="inline-flex items-center gap-2.5">
                      <span className="hover:text-[#2563EB] transition-colors">{item}</span>
                      {idx < group.items.length - 1 && (
                        <span aria-hidden="true" className="text-slate-900/20 text-xs">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
