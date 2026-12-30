import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, Check, Copy, GitFork, Star, X } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/githubData';
import { ScrollReveal } from './ScrollReveal';

interface FloatingProjectsGalleryProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'Desktop', 'Mobile & Web', 'Utilities'];

function CbrPdfCustomArt() {
  return (
    <div className="relative w-full h-full bg-[#F1F3F7] flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(65% 65% at 50% 45%, rgba(37,99,235,0.1) 0%, rgba(109,74,255,0.06) 42%, rgba(241,243,247,0) 78%)',
        }}
      />
      <svg
        viewBox="0 0 360 270"
        className="relative w-full h-full p-8"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cbrSheetFront" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="rgba(37,99,235,0.08)" />
          </linearGradient>
          <linearGradient id="cbrArrow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="pdfSheetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E9EEF6" />
          </linearGradient>
        </defs>
        {/* Left stacked comic archive sheets */}
        <g transform="translate(52, 62)">
          <rect
            x="0"
            y="14"
            width="84"
            height="118"
            rx="10"
            fill="#E2E8F0"
            stroke="rgba(15,23,42,0.14)"
            transform="rotate(-8 42 73)"
          />
          <rect
            x="10"
            y="6"
            width="84"
            height="118"
            rx="10"
            fill="url(#cbrSheetFront)"
            stroke="rgba(15,23,42,0.2)"
          />
          <rect x="24" y="24" width="56" height="36" rx="4" fill="rgba(15,23,42,0.07)" />
          <rect x="24" y="68" width="25" height="36" rx="4" fill="rgba(37,99,235,0.18)" />
          <rect x="55" y="68" width="25" height="36" rx="4" fill="rgba(109,74,255,0.18)" />
          <text
            x="52"
            y="144"
            textAnchor="middle"
            fill="#475569"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            CBR / CBZ
          </text>
        </g>

        {/* Conversion flow curve */}
        <g>
          <path
            d="M158 134 C178 134, 182 134, 202 134"
            fill="none"
            stroke="url(#cbrArrow)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d="M196 128 L204 134 L196 140"
            fill="none"
            stroke="#0F172A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Right crisp unified PDF page */}
        <g transform="translate(216, 62)">
          <rect
            x="0"
            y="6"
            width="84"
            height="118"
            rx="10"
            fill="url(#pdfSheetGrad)"
            stroke="rgba(15,23,42,0.24)"
          />
          <rect
            x="10"
            y="18"
            width="64"
            height="94"
            rx="5"
            fill="rgba(255,255,255,0.7)"
            stroke="rgba(15,23,42,0.1)"
          />
          <line x1="22" y1="36" x2="62" y2="36" stroke="rgba(15,23,42,0.55)" strokeWidth="1.5" />
          <line x1="22" y1="50" x2="54" y2="50" stroke="rgba(15,23,42,0.28)" strokeWidth="1.2" />
          <line x1="22" y1="64" x2="60" y2="64" stroke="rgba(37,99,235,0.55)" strokeWidth="1.2" />
          <line x1="22" y1="78" x2="48" y2="78" stroke="rgba(15,23,42,0.22)" strokeWidth="1.2" />
          <text
            x="42"
            y="144"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            PDF
          </text>
        </g>
      </svg>
    </div>
  );
}

interface FloatingCardProps {
  project: ProjectItem;
  index: number;
  onClick: () => void;
}

function FloatingProjectCard({ project, index, onClick }: FloatingCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 8.5).toFixed(2)),
      ry: Number((nx * 10).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const floatClass =
    project.floatVariant === 'a'
      ? 'animate-float-a'
      : project.floatVariant === 'b'
      ? 'animate-float-b'
      : 'animate-float-c';

  // Gentle vertical stagger on desktop creates floating gallery depth
  const staggerClass =
    index % 3 === 1 ? 'lg:mt-10' : index % 3 === 2 ? 'lg:mt-20' : '';

  return (
    <ScrollReveal delayMs={(index % 3) * 80} className={staggerClass}>
      <div className={`${floatClass} pause-on-hover perspective-stage`}>
        <button
          ref={cardRef}
          type="button"
          onClick={onClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="group relative w-full text-left rounded-[22px] overflow-hidden silver-card p-3 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7BA8FF]"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
            transition:
              tilt.rx === 0 && tilt.ry === 0
                ? 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease, box-shadow 260ms ease'
                : 'transform 140ms ease-out, border-color 220ms ease, box-shadow 260ms ease',
          }}
        >
          {/* Specular silver sheen sweep on hover */}
          <div className="sheen-layer" aria-hidden="true" />

          {/* Media Surface */}
          <div className="relative aspect-[4/3] w-full rounded-[14px] overflow-hidden bg-[#F1F3F7] border border-slate-900/[0.08]">
            {project.customArt === 'cbr-pdf' || imgFailed || !project.image ? (
              <CbrPdfCustomArt />
            ) : (
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent opacity-60"
            />
          </div>

          {/* Unboxed Clean Card Content */}
          <div className="px-2.5 pt-5 pb-2.5 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 text-[12px] text-[#5B6478]">
              <span className="truncate">
                {project.category}
                <span aria-hidden="true" className="mx-1.5 text-slate-900/25">
                  ·
                </span>
                {project.primaryLanguage}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[#4A5264] tabular-nums shrink-0">
                <Star className="w-3 h-3 text-[#2563EB]" />
                {project.stars}
              </span>
            </div>

            <div className="mt-2.5 flex items-start justify-between gap-3">
              <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#0E1117] group-hover:text-[#2563EB] transition-colors">
                {project.title}
              </h3>
              <ArrowUpRight className="w-4 h-4 mt-1 text-[#646E82] group-hover:text-[#2563EB] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
            </div>

            <p className="mt-2 text-[14px] leading-[1.6] text-[#4A5264]">
              {project.tagline}
            </p>
          </div>
        </button>
      </div>
    </ScrollReveal>
  );
}

export function FloatingProjectsGallery({
  projects,
  onSelectProject,
}: FloatingProjectsGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  const filtered =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <section
      id="projects"
      className="relative py-28 md:py-36 border-t border-slate-900/[0.08] overflow-hidden bg-[#F7F8FA]"
    >
      {/* Subtle overhead Gemini glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] blur-3xl opacity-45"
        style={{
          background:
            'radial-gradient(ellipse at center top, rgba(37,99,235,0.12) 0%, rgba(109,74,255,0.08) 38%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-6 md:px-10">
        {/* Header + Filter Controls */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14 md:mb-16">
          <div>
            <p className="text-[13px] text-[#5B6478] tracking-[0.02em] mb-4">
              Selected Works
            </p>
            <h2
              className="font-display font-semibold tracking-[-0.03em] leading-[1.08] text-[#0E1117]"
              style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)', textWrap: 'balance' }}
            >
              <span className="text-silver-gradient">Floating project gallery</span>
            </h2>
            <p className="mt-4 text-[15px] text-[#4A5264] max-w-[50ch] leading-relaxed">
              Open-source builds from GitHub — hover to tilt in space, or select any piece to inspect architecture and repository details.
            </p>
          </div>

          {/* Functional Segmented Filter Buttons */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/[0.045] border border-slate-900/[0.08] self-start md:self-auto"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563EB] ${
                    active
                      ? 'bg-[#0E1117] text-white shadow-sm'
                      : 'text-[#4A5264] hover:text-[#0E1117]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Staggered Floating 3D Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
          {filtered.map((project, index) => (
            <FloatingProjectCard
              key={project.id}
              project={project}
              index={index}
              onClick={() => onSelectProject(project)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [project?.id]);

  if (!project) return null;

  const handleCopyInstall = async () => {
    if (!project.installCommand) return;
    try {
      await navigator.clipboard.writeText(project.installCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in headless environment
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close project modal"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-md cursor-default"
      />

      {/* Modal Panel */}
      <div className="relative w-full max-w-[880px] max-h-[90vh] overflow-y-auto rounded-[24px] bg-white border border-slate-900/[0.12] shadow-[0_32px_90px_-20px_rgba(15,23,42,0.32)]">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-slate-900/[0.14] text-[#1E2430] hover:text-[#0E1117] shadow-sm backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Visual */}
        <div className="relative aspect-[16/9] w-full bg-[#F1F3F7] overflow-hidden border-b border-slate-900/[0.08]">
          {project.customArt === 'cbr-pdf' || !project.image ? (
            <CbrPdfCustomArt />
          ) : (
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-60"
          />
        </div>

        {/* Body */}
        <div className="p-6 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-[#5B6478]">
              {project.category}
              <span aria-hidden="true" className="mx-2 text-slate-900/25">
                ·
              </span>
              {project.primaryLanguage}
              <span aria-hidden="true" className="mx-2 text-slate-900/25">
                ·
              </span>
              <span className="font-mono text-[12px] tabular-nums">
                Updated {project.updatedAt}
              </span>
            </p>

            <div className="flex items-center gap-5 font-mono text-[12.5px] text-[#4A5264] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-[#2563EB]" />
                {project.stars} stars
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GitFork className="w-3.5 h-3.5 text-[#6D4AFF]" />
                {project.forks} forks
              </span>
            </div>
          </div>

          <h3
            id="project-modal-title"
            className="mt-3 font-display text-2xl md:text-[32px] font-semibold tracking-[-0.025em] text-[#0E1117]"
          >
            {project.title}
          </h3>

          <p className="mt-4 text-[15.5px] leading-[1.75] text-[#3F4759] max-w-[66ch]">
            {project.description}
          </p>

          {/* Unboxed Tech Stack */}
          <div className="mt-7 pt-6 border-t border-slate-900/[0.08]">
            <p className="text-[12.5px] text-[#646E82] mb-2">Technologies</p>
            <p className="text-[14.5px] text-[#1E2430]">
              {project.techStack.join('  ·  ')}
            </p>
          </div>

          {/* Highlights */}
          <div className="mt-7 pt-6 border-t border-slate-900/[0.08]">
            <p className="text-[12.5px] text-[#646E82] mb-3">Key highlights</p>
            <ul className="space-y-2.5 text-[14.5px] text-[#3F4759] leading-relaxed">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-baseline gap-3">
                  <span aria-hidden="true" className="text-[#2563EB] text-xs">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Optional WinGet install snippet */}
          {project.installCommand && (
            <div className="mt-7 rounded-xl bg-[#F1F3F7] border border-slate-900/[0.1] px-4 py-3 flex items-center justify-between gap-3">
              <code className="font-mono text-[13px] text-[#0E1117] truncate">
                {project.installCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyInstall}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-[#1E2430] hover:text-[#0E1117] bg-white hover:bg-slate-50 border border-slate-900/[0.1] transition-colors shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[14px] font-medium text-white bg-[#0E1117] hover:bg-[#1E2430] transition-all"
            >
              <span>View on GitHub</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            {project.homepage && (
              <a
                href={project.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[14px] text-[#4A5264] hover:text-[#0E1117] transition-colors"
              >
                <span>Live site</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
