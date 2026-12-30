import { ArrowUpRight } from 'lucide-react';
import type { ProfileData } from '../data/githubData';

interface HeroSectionProps {
  profile: ProfileData;
  scrollProgress: number;
}

/** Crisp vertical barcode accent matching the floating editorial ticket cards */
function MiniBarcode() {
  const bars = [2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1];
  let y = 0;
  return (
    <svg
      viewBox="0 0 12 42"
      className="w-[10px] h-[34px] shrink-0 text-[#0E0E0E]"
      aria-hidden="true"
    >
      {bars.map((h, i) => {
        const rect = (
          <rect
            key={i}
            x="0"
            y={y}
            width={i % 3 === 0 ? 12 : 9.5}
            height={h * 0.9}
            fill="currentColor"
          />
        );
        y += h * 1.45;
        return rect;
      })}
    </svg>
  );
}

export function HeroSection({ profile, scrollProgress }: HeroSectionProps) {
  const scrollShift = Math.min(1, scrollProgress * 3.5);

  return (
    <section
      id="top"
      className="relative min-h-[calc(100svh-61px)] flex flex-col justify-end overflow-hidden bg-[#FAFAFA] text-[#0E0E0E] pt-16"
    >
      {/* Layer 1: Centered Silhouette Portrait (transparent PNG cutout) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center items-end overflow-hidden h-[88%] sm:h-[92%]">
        <div
          className="relative h-full w-auto max-w-none flex items-end justify-center"
          style={{
            transform: `translate3d(0, ${(scrollShift * 14).toFixed(1)}px, 0)`,
          }}
        >
          <img
            src="/assets/aistudio/Picsart_26-12-30_19-11-16-217_c738d406.png"
            alt={`${profile.name} portrait silhouette`}
            draggable={false}
            className="h-[108%] sm:h-[112%] w-auto max-w-none object-cover object-bottom select-none"
          />
        </div>
      </div>

      {/* Layer 4: Subtle bottom edge porcelain fade for crisp legibility on corner anchors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[28vh] z-20"
        style={{
          background:
            'linear-gradient(to top, rgba(250,250,250,0.92) 0%, rgba(250,250,250,0.52) 48%, rgba(250,250,250,0) 100%)',
        }}
      />

      {/* Layer 5: Floating Streetwear Callout Ticket Cards pinned to portrait */}
      <div className="pointer-events-none absolute inset-0 z-30 hidden sm:flex items-center justify-center">
        <div className="relative w-full max-w-[1160px] h-full">
          {/* Upper-left barcode ticket card pinned near portrait head */}
          <a
            href="#about"
            className="pointer-events-auto absolute top-[26%] md:top-[25%] left-[12%] md:left-[26%] lg:left-[32%] flex items-center gap-2"
          >
            <div className="flex items-stretch gap-2 p-1.5 bg-white border border-[#0E0E0E]/15 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.34)]">
              <div className="w-[46px] h-[34px] overflow-hidden bg-[#141414] shrink-0">
                <img
                  src="/assets/aistudio/mypic_ff23c454.jpg"
                  alt=""
                  className="w-full h-full object-cover object-center grayscale contrast-125"
                />
              </div>
              <div className="flex flex-col justify-between pr-1 min-w-[78px]">
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-[#0E0E0E] leading-none">
                  {profile.login} / arch
                </span>
                <span className="font-mono text-[8px] text-[#555B66] leading-tight tabular-nums">
                  {profile.totalStars}★ · {profile.reposContributed} REPOS
                </span>
              </div>
              <MiniBarcode />
            </div>
            {/* Target pin circle */}
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-white border-[2px] border-[#0E0E0E] shadow-sm flex items-center justify-center shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-[#0E0E0E]" />
            </span>
          </a>

          {/* Lower-right barcode ticket card pinned near portrait shoulder */}
          <a
            href="#activity"
            className="pointer-events-auto absolute top-[43%] md:top-[41%] right-[8%] md:right-[18%] lg:right-[24%] flex items-center gap-2"
          >
            {/* Target pin circle */}
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-white border-[2px] border-[#0E0E0E] shadow-sm flex items-center justify-center shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-[#0E0E0E]" />
            </span>
            <div className="flex items-stretch gap-2 p-1.5 bg-white border border-[#0E0E0E]/15 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.34)]">
              <div className="w-[44px] h-[34px] bg-[#0E0E0E] text-white flex flex-col items-center justify-center font-mono text-[8px] leading-tight shrink-0">
                <span>2.7M</span>
                <span className="text-white/60">LOC</span>
              </div>
              <div className="flex flex-col justify-between pr-1 min-w-[82px]">
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-[#0E0E0E] leading-none">
                  Open Source
                </span>
                <span className="font-mono text-[8px] text-[#555B66] leading-tight tabular-nums">
                  {profile.allTimeContributions.toLocaleString()} CONTRIBS
                </span>
              </div>
              <MiniBarcode />
            </div>
          </a>
        </div>
      </div>

      {/* Layer 6: Oversized left-aligned title sitting directly above Bottom Corner Poster Anchors */}
      <div className="relative z-30 mx-auto w-full max-w-[1360px] px-5 sm:px-8 md:px-10 pb-6 sm:pb-8 flex flex-col">
        <div className="pointer-events-none select-none mb-3 sm:mb-4">
          <h1 className="font-display text-[#0B0B0B] text-left flex flex-col items-start gap-1 sm:gap-2">
            <span
              className="font-semibold tracking-[-0.055em] leading-[0.94]"
              style={{ fontSize: 'clamp(3.2rem, 13.2vw, 12.2rem)' }}
            >
              raj/
            </span>
            <span
              className="font-extrabold uppercase tracking-[-0.06em] leading-[0.88] whitespace-nowrap"
              style={{ fontSize: 'clamp(2.85rem, 12.8vw, 11.8rem)' }}
            >
              SRIVASTAVA
            </span>
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          {/* Bottom-left editorial micro-manifesto */}
          <div className="max-w-[34ch]">
            <p className="font-display font-medium uppercase tracking-[-0.01em] text-[12px] sm:text-[13.5px] leading-[1.32] text-[#0E0E0E]">
              More than code. Minimal desktop shells, glassmorphic interfaces &amp; fluid open-source tools.
            </p>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#5B6478]">
              {profile.location} · @{profile.login} · {profile.totalStars}★ · {profile.reposContributed} repos
            </p>
          </div>

        {/* Bottom-right condensed stamp + sharp dual-block CTA matching inspiration */}
        <div className="flex items-end gap-3 self-start sm:self-end shrink-0">
          <span
            aria-hidden="true"
            className="text-[40px] sm:text-[52px] leading-[0.82] tracking-[-0.02em] text-[#0E0E0E] select-none tabular-nums"
            style={{ fontFamily: '"Anton", Impact, sans-serif' }}
          >
            20.26
          </span>

          <a
            href="#skills"
            className="inline-flex items-stretch gap-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0E0E]/60"
          >
            <span className="inline-flex items-center justify-center px-6 sm:px-8 h-[48px] sm:h-[54px] bg-[#0B0B0B] text-white text-[12.5px] sm:text-[13.5px] font-medium tracking-[0.01em] whitespace-nowrap">
              Explore Skills
            </span>
            <span className="inline-flex items-center justify-center w-[48px] sm:w-[54px] h-[48px] sm:h-[54px] bg-[#0B0B0B] text-white">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </div>
        </div>
      </div>
    </section>
  );
}
