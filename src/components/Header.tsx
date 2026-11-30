'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const OUT_QUART: [number, number, number, number] = [0.25, 1, 0.5, 1];

const MOBILE_MENU_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Clients', href: '#clients' },
  { label: 'Contact', href: '#contact' },
];

const LOGO_ROTATION_TERMS = [
  'Media',
  'Branding',
  'Creative',
  'Performance',
  'SEO',
  'AI',
  '',
  'Social',
  'PR',
];

function Think360AnimatedLogo({
  reducedMotion,
  size = 'desktop',
}: {
  reducedMotion: boolean;
  size?: 'mobile' | 'desktop';
}) {
  const [termIndex, setTermIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setTermIndex((prev) => (prev + 1) % LOGO_ROTATION_TERMS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const currentTerm = reducedMotion ? 'Media' : LOGO_ROTATION_TERMS[termIndex];
  const isMobile = size === 'mobile';
  const wordmarkTextClass = isMobile
    ? 'text-[21px] leading-none'
    : 'text-[26px] lg:text-[30px] leading-none';
  const suffixTextClass = isMobile
    ? 'text-[13px] leading-none'
    : 'text-[15px] lg:text-[16px] leading-none';

  return (
    <span className="inline-flex items-baseline select-none whitespace-nowrap">
      {/* Static, rock-solid brand wordmark — never collapses on hover or scroll */}
      <span
        className={`font-sans font-black tracking-[-0.045em] text-white ${wordmarkTextClass}`}
      >
        Think360
      </span>

      {/* Crisp anchor dot exactly like Schbang's logo */}
      <span
        aria-hidden="true"
        className="mx-1 inline-block font-sans font-black text-white text-[18px] sm:text-[22px] leading-none"
      >
        .
      </span>

      {/* Masked vertical ticker slot cycling through capabilities + clean empty pause */}
      <span
        className={`relative inline-flex min-w-[78px] sm:min-w-[106px] items-center overflow-hidden py-0.5 font-sans font-bold tracking-[-0.015em] text-[#CCFF00] ${suffixTextClass}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={currentTerm || 'pause'}
            initial={reducedMotion ? false : { y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: currentTerm ? 1 : 0 }}
            exit={reducedMotion ? undefined : { y: '-100%', opacity: 0 }}
            transition={{ duration: 0.34, ease: SMOOTH_EASE }}
            className="inline-block will-change-transform"
          >
            {currentTerm || '\u00A0'}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export function Header() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollYRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const isPastTop = currentY > 64;
      setScrolled(isPastTop);

      // Schbang smart headroom behavior:
      // visible at top, slides up smoothly when scrolling down, glides back in when scrolling up.
      if (currentY <= 64) {
        setHidden(false);
      } else if (currentY > lastScrollYRef.current + 6) {
        setHidden(true);
        setMenuOpen(false);
      } else if (currentY < lastScrollYRef.current - 6) {
        setHidden(false);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <motion.header
      aria-hidden={hidden}
      initial={false}
      animate={{
        y: hidden ? -105 : 0,
        opacity: hidden ? 0 : 1,
      }}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.65,
        ease: OUT_QUART,
      }}
      className={`fixed top-0 inset-x-0 z-[60] w-full text-white transition-colors duration-300 will-change-transform ${
        scrolled
          ? 'bg-black/85 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/90 via-black/55 to-transparent border-b border-transparent'
      } ${hidden ? 'pointer-events-none select-none' : 'pointer-events-auto'}`}
    >
      {/* Mobile Header (< 640px): Logo Left | Socials + Circular Menu Right */}
      <div className="sm:hidden mx-auto w-full px-4 h-[70px] flex items-center justify-between gap-2">
        <a
          href="#home"
          aria-label="Think360 Media Home"
          tabIndex={hidden ? -1 : 0}
          className="inline-flex min-h-[44px] items-center py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] rounded-md"
        >
          <Think360AnimatedLogo
            reducedMotion={Boolean(prefersReducedMotion)}
            size="mobile"
          />
        </a>

        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            aria-label="Instagram"
            tabIndex={hidden ? -1 : 0}
            className="inline-flex size-8 items-center justify-center text-white hover:text-[#CCFF00] transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[17px]" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
          <a
            href="#contact"
            aria-label="Facebook"
            tabIndex={hidden ? -1 : 0}
            className="inline-flex size-8 items-center justify-center text-white hover:text-[#CCFF00] transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-[17px]" aria-hidden="true">
              <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
            </svg>
          </a>
          <a
            href="#contact"
            aria-label="LinkedIn"
            tabIndex={hidden ? -1 : 0}
            className="inline-flex size-8 items-center justify-center text-white hover:text-[#CCFF00] transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-[16px]" aria-hidden="true">
              <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V23h-4V8zm7.5 0h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V23h-4v-7.8c0-1.86-.03-4.25-2.59-4.25-2.59 0-2.99 2.02-2.99 4.12V23h-4V8z" />
            </svg>
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            tabIndex={hidden ? -1 : 0}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="ml-0.5 inline-flex size-10 items-center justify-center rounded-full border border-white/80 text-white transition-colors duration-300 hover:border-[#CCFF00] hover:text-[#CCFF00]"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {menuOpen && !hidden && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="sm:hidden overflow-hidden border-t border-white/10 bg-black/95 backdrop-blur-xl"
          >
            <nav className="px-6 py-5 flex flex-col gap-1">
              {MOBILE_MENU_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[46px] items-center justify-between border-b border-white/10 last:border-b-0 font-sans text-base font-bold text-white hover:text-[#CCFF00] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#CCFF00]">&rarr;</span>
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tablet & Desktop Header (>= 640px): Schbang 2-Zone Layout — Animated Brand Logo Left | Socials + Contact Pill Right */}
      <div className="hidden sm:flex mx-auto w-full max-w-[1440px] px-6 sm:px-8 lg:px-12 h-[72px] lg:h-[76px] items-center justify-between gap-6">
        {/* Left Zone: Animated Think360 .Media Logo (Schbang morph + vertical ticker roll) */}
        <a
          href="#home"
          aria-label="Think360 Media Home"
          tabIndex={hidden ? -1 : 0}
          className="inline-flex min-h-[44px] items-center rounded-md py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00]"
        >
          <Think360AnimatedLogo
            reducedMotion={Boolean(prefersReducedMotion)}
            size="desktop"
          />
        </a>

        {/* Right Zone: Exact Existing Social Icons + Crisp Pill CONTACT CTA */}
        <div className="flex items-center gap-5 lg:gap-7">
          <div className="flex items-center gap-4 lg:gap-5">
            <a
              href="#contact"
              aria-label="Instagram"
              tabIndex={hidden ? -1 : 0}
              className="inline-flex size-9 items-center justify-center rounded-full text-white/90 hover:text-[#CCFF00] transition-colors duration-300"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a
              href="#contact"
              aria-label="Facebook"
              tabIndex={hidden ? -1 : 0}
              className="inline-flex size-9 items-center justify-center rounded-full text-white/90 hover:text-[#CCFF00] transition-colors duration-300"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px]" aria-hidden="true">
                <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
              </svg>
            </a>
            <a
              href="#contact"
              aria-label="LinkedIn"
              tabIndex={hidden ? -1 : 0}
              className="inline-flex size-9 items-center justify-center rounded-full text-white/90 hover:text-[#CCFF00] transition-colors duration-300"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-[17px]" aria-hidden="true">
                <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V23h-4V8zm7.5 0h3.8v2.05h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V23h-4v-7.8c0-1.86-.03-4.25-2.59-4.25-2.59 0-2.99 2.02-2.99 4.12V23h-4V8z" />
              </svg>
            </a>
          </div>

          <a
            href="#contact"
            tabIndex={hidden ? -1 : 0}
            className="inline-flex min-h-[44px] min-w-[144px] items-center justify-center rounded-full bg-white px-7 py-2.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-black transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#CCFF00] hover:text-black hover:shadow-[0_0_24px_rgba(204,255,0,0.45)] hover:scale-[1.03] active:scale-[0.98]"
          >
            CONTACT
          </a>
        </div>
      </div>
    </motion.header>
  );
}
