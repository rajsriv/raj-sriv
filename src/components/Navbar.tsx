import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  scrollProgress: number;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Activity', href: '#activity' },
];

export function Navbar({ scrollProgress }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
      const hero = document.getElementById('top');
      if (hero) {
        setPastHero(hero.getBoundingClientRect().bottom <= 84);
      } else {
        setPastHero(window.scrollY > window.innerHeight * 0.72);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const showBrand = pastHero || mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#F7F8FA]/84 backdrop-blur-xl border-b border-slate-900/[0.08]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* Ultra-subtle scroll progress hairline */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] pointer-events-none overflow-hidden">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#0F172A]/25 via-[#2563EB]/75 to-[#6D4AFF]/65 transition-transform duration-150"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div className="mx-auto max-w-[1200px] px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (hidden while inside Hero so name isn't duplicated) */}
        <a
          href="#top"
          aria-hidden={!showBrand}
          tabIndex={showBrand ? 0 : -1}
          className={`font-display text-base md:text-[17px] font-medium tracking-[-0.02em] text-[#0E1117] hover:text-black transition-all duration-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563EB]/70 rounded ${
            showBrand
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-1 pointer-events-none'
          }`}
        >
          Raj Srivastava
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13.5px] font-normal text-[#4A5264]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#0E1117] transition-colors whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:text-[#0E1117]"
            >
              {link.label}
              <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-gradient-to-r from-transparent via-[#0E1117]/55 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-[13px] font-medium text-white bg-[#0E1117] hover:bg-[#1E2430] rounded-lg shadow-[0_8px_20px_-10px_rgba(15,23,42,0.5)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            Connect
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1E2430] hover:text-black hover:bg-slate-900/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563EB]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-900/[0.08] bg-[#F7F8FA]/95 backdrop-blur-2xl">
          <nav className="px-6 py-5 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-[15px] text-[#374151] hover:text-[#0E1117] border-b border-slate-900/[0.06] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-[#0E1117] hover:bg-[#1E2430] rounded-lg"
            >
              Connect
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
