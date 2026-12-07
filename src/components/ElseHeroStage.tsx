'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useOutsideClick } from '@/hooks/use-outside-click';
import { Hero } from './Hero';
import { VelvetSilkMist } from './ui/velvet-silk-mist';
import { KokonutFlipCard, type KokonutFlipWork } from './ui/kokonut-flip-card';

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MORPH_SPRING = { type: 'spring' as const, stiffness: 210, damping: 28, mass: 0.9 };

interface ShowcaseWork extends KokonutFlipWork {
  fromXRatio: number;
  fromYRatio: number;
  fromRot: number;
  bundleX: number;
  bundleY: number;
  bundleRot: number;
}

const DECK_CARDS: ShowcaseWork[] = [
  {
    id: 'heartlink',
    code: '01',
    client: 'Heartlink',
    tag: 'Branding & Editorial',
    title: 'A Rare Kind of Connection',
    image: '/IMG_3557.JPG.jpeg',
    imagePosition: 'object-center',
    summary:
      'Bespoke matchmaking and family consulting campaign blending warm editorial print storytelling with modern digital brand positioning.',
    impact: 'Trust-first brand recall & meaningful family enquiries',
    fromXRatio: -0.86,
    fromYRatio: -0.74,
    fromRot: -30,
    bundleX: -14,
    bundleY: 9,
    bundleRot: -8.2,
  },
  {
    id: 'belluret',
    code: '02',
    client: 'Bellurét',
    tag: 'Beauty Launch & D2C',
    title: "It's Live. And It's Yours First.",
    image: '/IMG_3441.JPG.jpeg',
    imagePosition: 'object-center',
    summary:
      'Luxury ribbon-wrapped product launch creative and Bellurét Cercle early-access prebook campaign across skincare and scalp care.',
    impact: 'High-intent launch prebooks & cohesive luxury shelf presence',
    fromXRatio: 0.86,
    fromYRatio: -0.68,
    fromRot: 28,
    bundleX: 14,
    bundleY: -7,
    bundleRot: 6.4,
  },
  {
    id: 'country-hills',
    code: '03',
    client: 'Country Hills Resort',
    tag: 'Hospitality & Social',
    title: 'Pet-Friendly Villa Getaways',
    image: '/IMG_3560.PNG',
    imagePosition: 'object-center',
    summary:
      'Warm lifestyle hospitality creatives highlighting family stays and pet-friendly villas designed to convert weekend getaway planners.',
    impact: 'Stronger social reach & direct villa booking enquiries',
    fromXRatio: -0.82,
    fromYRatio: 0.78,
    fromRot: 24,
    bundleX: -8,
    bundleY: -9,
    bundleRot: -4.2,
  },
  {
    id: 'kidway',
    code: '04',
    client: 'Kidway Global',
    tag: 'EdTech & Lead Gen',
    title: 'Think. Learn. Lead.',
    image: '/IMG_3556.JPG.jpeg',
    imagePosition: 'object-top',
    summary:
      'High-clarity admission creatives spotlighting 1-to-1 online classes and dedicated learning support for children with special needs.',
    impact: '1,000+ satisfied parents reached worldwide',
    fromXRatio: 0.84,
    fromYRatio: 0.76,
    fromRot: -26,
    bundleX: 10,
    bundleY: 9,
    bundleRot: 4.6,
  },
  {
    id: 'bhn-careplus',
    code: '05',
    client: 'BHN CarePlus+',
    tag: 'Healthcare & Trust',
    title: 'Professional Care. Personal Attention.',
    image: '/IMG_3558.JPG.jpeg',
    imagePosition: 'object-top',
    gallery: ['/IMG_3558.JPG.jpeg', '/IMG_3555.JPG.jpeg'],
    summary:
      'Compassionate healthcare creatives across Assisted Living, CarePlus+ Dementia Care, and Home Healthcare in Mumbai and Pune.',
    impact: 'Direct family enquiries built on clinical trust & empathy',
    fromXRatio: -0.15,
    fromYRatio: -0.88,
    fromRot: 18,
    bundleX: -4,
    bundleY: 4,
    bundleRot: -2.1,
  },
  {
    id: 'ajinkya-tours',
    code: '06',
    client: 'Ajinkya Tours',
    tag: 'Travel & Performance',
    title: 'Plan Your Spiritual Getaway',
    image: '/IMG_3554.JPG.jpeg',
    imagePosition: 'object-top',
    summary:
      'Structured 8-day pilgrimage & sightseeing tour creatives highlighting destinations, full inclusions, and instant enquiry response.',
    impact: 'Consistent seasonal tour enquiries & group bookings',
    fromXRatio: 0.2,
    fromYRatio: 0.88,
    fromRot: -19,
    bundleX: 5,
    bundleY: -4,
    bundleRot: 2.8,
  },
  {
    id: 'study-break-cafe',
    code: '07',
    client: 'QSR & Café Campaigns',
    tag: 'Food & Social Media',
    title: 'Broke but Hungry? We Got You.',
    image: '/Paneer%20Burger%20and%20Treats%20Poster%20(1).png',
    imagePosition: 'object-center',
    gallery: [
      '/Paneer%20Burger%20and%20Treats%20Poster%20(1).png',
      '/Friends,%20Food,%20and%20Study%20Breaks%20(1).png',
    ],
    summary:
      'Bold menu posters and student-focused Study Break Combo creatives crafted for cravings, local buzz, and repeat café footfall.',
    impact: 'Scroll-stopping QSR engagement & combo-offer conversion',
    fromXRatio: 0.04,
    fromYRatio: -0.86,
    fromRot: 14,
    bundleX: 0,
    bundleY: 0,
    bundleRot: 0,
  },
];

const TOTAL_SPIN_RAD = Math.PI * 3.0; // 1.5 smooth circular Chakri revolutions driven directly by scroll

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function ElseHeroStage() {
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mistLayerRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const blurVeilRef = useRef<HTMLDivElement>(null);
  const cardsLayerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const expandedCardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeWork, setActiveWork] = useState<ShowcaseWork | null>(null);
  const canOpenCardsRef = useRef(false);

  const animRef = useRef({
    scrollTarget: 0,
    scrollSmooth: 0,
    stageWidth: 1280,
    stageHeight: 760,
  });

  useOutsideClick(expandedCardRef, () => {
    if (activeWork) setActiveWork(null);
  });

  // Lock body scroll and bind Escape cleanly while a card is expanded
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveWork(null);
      }
    };

    if (activeWork) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeWork]);

  // 100% Scroll-Driven Hero Blur-Vanish -> Velvet Silk Mist -> Scattered Bundle -> Circular Chakri -> Rest
  useEffect(() => {
    const stageEl = stageRef.current;
    const trackEl = trackRef.current;
    if (!stageEl || !trackEl) return;

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      animRef.current.stageWidth = Math.max(320, rect.width);
      animRef.current.stageHeight = Math.max(480, rect.height);
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(stageEl);

    const readScrollProgress = () => {
      const rect = trackEl.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const totalScrollable = Math.max(vh * 1.8, rect.height - vh);
      const traveled = -rect.top;
      const p = Math.max(0, Math.min(1, traveled / totalScrollable));
      animRef.current.scrollTarget = p;

      if (p < 0.72) {
        setActiveWork((prev) => (prev ? null : prev));
      }
    };

    readScrollProgress();
    window.addEventListener('scroll', readScrollProgress, { passive: true });

    let rafId = 0;
    let lastTs = performance.now();

    // Generous non-overlapping elliptical radii tuned cleanly for 7 showcase cards
    const computeRadii = (w: number, h: number) => {
      if (w >= 1280) {
        return { rx: Math.min(w * 0.415, 560), ry: Math.min(h * 0.315, 255) };
      }
      if (w >= 1024) {
        return { rx: Math.min(w * 0.4, 455), ry: Math.min(h * 0.305, 234) };
      }
      if (w >= 640) {
        return { rx: Math.min(w * 0.36, 275), ry: Math.min(h * 0.28, 205) };
      }
      return { rx: Math.min(w * 0.34, 130), ry: Math.min(h * 0.27, 188) };
    };

    const applyStageLayers = (p: number) => {
      const heroEl = heroLayerRef.current;
      const veilEl = blurVeilRef.current;
      const mistEl = mistLayerRef.current;
      if (!heroEl || !veilEl || !mistEl) return;

      // 0% -> 5%: 100% crisp Hero
      // 5% -> 36%: Hero smoothly dissolves as Velvet Silk Mist fades in gracefully
      // 88% -> 100%: Velvet Silk Mist tapers smoothly into pure black before About enters
      const fadeP = Math.max(0, Math.min(1, (p - 0.05) / 0.31));
      const smoothFade = easeInOutQuart(fadeP);
      const heroOpacity = Math.max(0, 1 - smoothFade);
      const heroScale = 1 - smoothFade * 0.075;
      const veilOpacity = Math.sin(fadeP * Math.PI) * 0.85;
      const mistFadeIn = Math.max(0, Math.min(1, (p - 0.04) / 0.28));
      const mistFadeOut = 1 - Math.max(0, Math.min(1, (p - 0.90) / 0.10));
      const mistOpacity = mistFadeIn * mistFadeOut;

      heroEl.style.opacity = heroOpacity.toFixed(4);
      heroEl.style.transform = `translate3d(0, 0, 0) scale(${heroScale.toFixed(4)})`;
      heroEl.style.pointerEvents = p < 0.14 ? 'auto' : 'none';
      heroEl.style.visibility = heroOpacity <= 0.004 ? 'hidden' : 'visible';

      veilEl.style.opacity = veilOpacity.toFixed(4);
      veilEl.style.visibility = veilOpacity <= 0.004 ? 'hidden' : 'visible';

      mistEl.style.opacity = mistOpacity.toFixed(4);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = animRef.current;
      const { stageWidth: w, stageHeight: h } = st;
      const { rx: targetRx, ry: targetRy } = computeRadii(w, h);

      if (prefersReducedMotion) {
        const p = st.scrollTarget;
        const showRing = p >= 0.45;
        applyStageLayers(showRing ? 1 : 0);
        canOpenCardsRef.current = showRing;
        if (cardsLayerRef.current) {
          cardsLayerRef.current.style.pointerEvents = showRing ? 'auto' : 'none';
        }
        DECK_CARDS.forEach((_, i) => {
          const slot = slotRefs.current[i];
          if (!slot) return;
          if (!showRing) {
            slot.style.opacity = '0';
            return;
          }
          const angle = -Math.PI / 2 + (i / DECK_CARDS.length) * Math.PI * 2 + TOTAL_SPIN_RAD;
          slot.style.transform = `translate3d(${(Math.cos(angle) * targetRx).toFixed(2)}px, ${(Math.sin(angle) * targetRy).toFixed(2)}px, 0) rotate(0deg) scale(1)`;
          slot.style.opacity = '1';
        });
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Crisp responsive smoothing paired with global Lenis smooth inertia
      st.scrollSmooth += (st.scrollTarget - st.scrollSmooth) * (1 - Math.exp(-13 * dt));
      if (Math.abs(st.scrollTarget - st.scrollSmooth) < 0.0004) {
        st.scrollSmooth = st.scrollTarget;
      }

      const p = st.scrollSmooth;
      applyStageLayers(p);

      // Phase 0 (0.00 -> 0.05): Pure Hero, zero cards
      // Phase 1 (0.05 -> 0.42): Cards arrive from 5 scattered directions and lock into center bundle
      // Phase 2 (0.42 -> 0.48): Tactile beat holding the assembled center bundle
      // Phase 3 (0.48 -> 0.88): Continued scroll directly drives the Circular Chakri spin-open (zero click!)
      // Phase 4 (0.88 -> 1.00): Cards sit upright at rest in radial ring (hover enlarge + click Kokonut flip card)
      const isOpenEnoughToInspect = p >= 0.78;
      canOpenCardsRef.current = isOpenEnoughToInspect;
      if (cardsLayerRef.current) {
        cardsLayerRef.current.style.pointerEvents = isOpenEnoughToInspect ? 'auto' : 'none';
      }

      if (p < 0.05) {
        DECK_CARDS.forEach((_, i) => {
          const slot = slotRefs.current[i];
          if (slot) slot.style.opacity = '0';
        });
      } else if (p < 0.48) {
        const gatherP = Math.max(0, Math.min(1, (p - 0.05) / 0.37));
        DECK_CARDS.forEach((c, i) => {
          const slot = slotRefs.current[i];
          if (!slot) return;
          const stagger = i * 0.05;
          const localP = Math.max(0, Math.min(1, (gatherP - stagger) / (1 - stagger * 0.7)));
          const e = easeOutQuart(localP);

          const startX = c.fromXRatio * w;
          const startY = c.fromYRatio * h;
          const x = startX + (c.bundleX - startX) * e;
          const y = startY + (c.bundleY - startY) * e;
          const rot = c.fromRot + (c.bundleRot - c.fromRot) * e;
          const scale = 0.84 + 0.16 * e;
          const opacity = localP <= 0.01 ? 0 : Math.min(1, localP * 2.2);

          slot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          slot.style.opacity = opacity.toFixed(3);
        });
      } else {
        const chakriRaw = Math.max(0, Math.min(1, (p - 0.48) / 0.40));
        const radiusT = easeOutQuart(Math.min(1, chakriRaw * 1.15));
        const spinT = easeOutQuart(chakriRaw);
        const spinVelocity = Math.pow(1 - chakriRaw, 2.6);

        const rx = targetRx * radiusT;
        const ry = targetRy * radiusT;

        DECK_CARDS.forEach((c, i) => {
          const slot = slotRefs.current[i];
          if (!slot) return;
          const baseAngle = -Math.PI / 2 + (i / DECK_CARDS.length) * Math.PI * 2;
          const angle = baseAngle + spinT * TOTAL_SPIN_RAD;

          const x = c.bundleX * (1 - radiusT) + Math.cos(angle) * rx;
          const y = c.bundleY * (1 - radiusT) + Math.sin(angle) * ry;

          const tangentDeg = ((angle * 180) / Math.PI + 90) * 0.22 * spinVelocity;
          const rot = c.bundleRot * (1 - radiusT) + tangentDeg;
          const scale = 0.94 + 0.06 * radiusT;

          slot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          slot.style.opacity = '1';
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', readScrollProgress);
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={trackRef} className="relative h-[320svh] sm:h-[360vh] w-full bg-black">
      {/* Anchor target for "Selected Work" / "Work" links (lands directly on the open resting Chakri ring) */}
      <span
        id="work"
        aria-hidden="true"
        className="pointer-events-none absolute top-[72%] left-0 h-px w-px"
      />

      <div
        ref={stageRef}
        aria-label="Hero and Selected Work Showcase"
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-black"
      >
        {/* Layer 0.5: Interactive Scribble-Reactive Velvet Silk Mist (lives behind Hero transition & entire Chakri stage) */}
        <div
          ref={mistLayerRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-[5] h-full w-full will-change-[opacity]"
        >
          <VelvetSilkMist />
        </div>

        {/* Layer 1: Live Hero (100% sharp at 0%, blurs & dissolves cleanly as you scroll) */}
        <div
          ref={heroLayerRef}
          className="absolute inset-0 z-10 h-full w-full will-change-[transform,opacity]"
        >
          <Hero />
        </div>

        {/* Layer 1.5: Fixed-radius GPU Frosted Blur Veil (animates opacity ONLY for zero-stutter Apple dissolve) */}
        <div
          ref={blurVeilRef}
          aria-hidden="true"
          style={{ opacity: 0, visibility: 'hidden' }}
          className="pointer-events-none absolute inset-0 z-[15] bg-black/35 backdrop-blur-xl will-change-[opacity]"
        />

        {/* Layer 2: Enlarged Floating Apple Liquid Glass Cards (100% Scroll-Driven Bundle -> Chakri, Zero External Text) */}
        <div ref={cardsLayerRef} className="absolute inset-0 z-20 pointer-events-none">
          <h2 className="sr-only">Selected Work</h2>

          {DECK_CARDS.map((work, index) => {
            const isExpanded = activeWork?.id === work.id;
            return (
              <div
                key={work.id}
                ref={(el) => {
                  slotRefs.current[index] = el;
                }}
                onMouseEnter={() => {
                  const slot = slotRefs.current[index];
                  if (slot) slot.style.zIndex = '60';
                }}
                onMouseLeave={() => {
                  const slot = slotRefs.current[index];
                  if (slot) slot.style.zIndex = String(10 + index);
                }}
                style={{
                  zIndex: 10 + index,
                  opacity: 0,
                }}
                className="absolute left-1/2 top-1/2 -ml-[58px] -mt-[76px] h-[152px] w-[116px] sm:-ml-[74px] sm:-mt-[96px] sm:h-[192px] sm:w-[148px] lg:-ml-[88px] lg:-mt-[113px] lg:h-[226px] lg:w-[176px] xl:-ml-[98px] xl:-mt-[125px] xl:h-[250px] xl:w-[196px] will-change-transform"
              >
                {!isExpanded && (
                  <div className="h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.12] hover:-translate-y-1.5 will-change-transform">
                    <motion.button
                      layoutId={`card-${work.id}-${id}`}
                      transition={MORPH_SPRING}
                      type="button"
                      onClick={() => {
                        if (canOpenCardsRef.current) {
                          setActiveWork(work);
                        }
                      }}
                      aria-label={`Open ${work.client}`}
                      className="group relative block h-full w-full overflow-hidden rounded-[20px] sm:rounded-[24px] border border-white/28 bg-gradient-to-br from-white/[0.15] via-white/[0.06] to-black/55 text-left backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.42),inset_0_-1px_0_rgba(255,255,255,0.1),0_24px_56px_rgba(0,0,0,0.74)] transition-[border-color,box-shadow] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/75 hover:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.68),0_34px_80px_rgba(0,0,0,0.92)] focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <motion.div
                        layoutId={`image-${work.id}-${id}`}
                        transition={MORPH_SPRING}
                        className="absolute inset-0 h-full w-full"
                      >
                        <img
                          src={work.image}
                          alt={work.client}
                          className={`h-full w-full object-cover ${work.imagePosition ?? 'object-center'} opacity-92 transition-opacity duration-300 group-hover:opacity-100`}
                        />
                      </motion.div>

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(130deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.04)_36%,transparent_60%)]"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/22 to-transparent"
                      />

                      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3.5 sm:p-4">
                        <span className="font-sans text-[10px] sm:text-xs font-semibold tracking-[0.16em] text-white/85">
                          {work.code}
                        </span>
                        <motion.span
                          layoutId={`cta-${work.id}-${id}`}
                          transition={MORPH_SPRING}
                          className="inline-flex size-7 sm:size-8 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-sm transition-colors duration-300 group-hover:border-[#CCFF00] group-hover:bg-[#CCFF00] group-hover:text-black"
                        >
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </motion.span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4">
                        <p className="font-sans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-200/85 line-clamp-1">
                          {work.tag}
                        </p>
                        <motion.h3
                          layoutId={`title-${work.id}-${id}`}
                          transition={MORPH_SPRING}
                          className="mt-0.5 sm:mt-1 font-sans text-xs sm:text-base lg:text-[18px] font-extrabold tracking-tight text-white leading-tight line-clamp-2"
                        >
                          {work.client}
                        </motion.h3>
                        <motion.p
                          layoutId={`subtitle-${work.id}-${id}`}
                          transition={MORPH_SPRING}
                          className="hidden sm:block mt-0.5 font-sans text-[11px] text-neutral-200/85 line-clamp-1"
                        >
                          {work.title}
                        </motion.p>
                      </div>
                    </motion.button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Kokonut UI Flip + Liquid Glass Compact Expanded Portrait Card */}
      <AnimatePresence>
        {activeWork && (
          <motion.div
            key="expand-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            className="fixed inset-0 z-[100] bg-black/72 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeWork && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`expanded-title-${activeWork.id}`}
            className="fixed inset-0 z-[101] grid place-items-center p-4 pointer-events-none"
          >
            <KokonutFlipCard
              work={activeWork}
              layoutScopeId={id}
              onClose={() => setActiveWork(null)}
              cardRef={expandedCardRef}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
