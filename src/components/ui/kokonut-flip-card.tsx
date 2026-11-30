'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, RotateCw, X } from 'lucide-react';

const MORPH_SPRING = { type: 'spring' as const, stiffness: 220, damping: 28, mass: 0.9 };
const FLIP_SPRING = { type: 'spring' as const, stiffness: 180, damping: 24, mass: 0.85 };

export interface KokonutFlipWork {
  id: string;
  code: string;
  client: string;
  tag: string;
  title: string;
  image: string;
  imagePosition?: string;
  gallery?: string[];
  summary: string;
  impact: string;
}

interface KokonutFlipCardProps {
  work: KokonutFlipWork;
  layoutScopeId: string;
  onClose: () => void;
  cardRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Kokonut UI `card-flip` + `liquid-glass-card` inspired sleek narrow portrait card.
 * - Trim portrait width (`max-w-[356px]`) — crisp, minimal, zero clutter.
 * - Front face: full-bleed real campaign creative + optional multi-creative switcher + flip cue.
 * - Back face (click Details or flick horizontally): concise brief & outcome + Start Project CTA.
 */
export function KokonutFlipCard({
  work,
  layoutScopeId,
  onClose,
  cardRef,
}: KokonutFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const photos = work.gallery && work.gallery.length > 0 ? work.gallery : [work.image];
  const currentPhoto = photos[activePhotoIndex] ?? work.image;
  const hasMultiplePhotos = photos.length > 1;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 48 || Math.abs(info.velocity.x) > 320) {
      setIsFlipped((prev) => !prev);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      layoutId={`card-${work.id}-${layoutScopeId}`}
      transition={MORPH_SPRING}
      drag={prefersReducedMotion ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.14}
      onDragEnd={handleDragEnd}
      style={{ perspective: 1400 }}
      className="pointer-events-auto relative h-[452px] sm:h-[480px] w-full max-w-[340px] sm:max-w-[364px] select-none"
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={prefersReducedMotion ? { duration: 0.15 } : FLIP_SPRING}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        {/* FRONT FACE: Kokonut Liquid Glass Editorial Portrait */}
        <div
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/22 bg-[#0A0A0C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_36px_96px_rgba(0,0,0,0.92)] ${
            isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {/* Full-Bleed Campaign Creative */}
          <motion.div
            layoutId={`image-${work.id}-${layoutScopeId}`}
            transition={MORPH_SPRING}
            className="absolute inset-0 h-full w-full"
          >
            <img
              src={currentPhoto}
              alt={work.client}
              className={`h-full w-full object-cover ${work.imagePosition ?? 'object-center'}`}
            />
          </motion.div>

          {/* Subtle Liquid Glass Top Specular Sheen + Clean Readability Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.02)_32%,transparent_55%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/25"
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-white/95 backdrop-blur-md">
              <span>{work.code}</span>
              <span className="text-white/40">/</span>
              <span>{work.tag}</span>
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close card"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/22 bg-black/60 text-white backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-black"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Crisp Minimal Bottom Caption + Actions */}
          <div className="relative z-10 p-5 space-y-3.5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <motion.h3
                  id={`expanded-title-${work.id}`}
                  layoutId={`title-${work.id}-${layoutScopeId}`}
                  transition={MORPH_SPRING}
                  className="font-sans text-2xl font-extrabold tracking-tight text-white leading-tight"
                >
                  {work.client}
                </motion.h3>
                <motion.p
                  layoutId={`subtitle-${work.id}-${layoutScopeId}`}
                  transition={MORPH_SPRING}
                  className="mt-1 font-sans text-[13px] text-neutral-200"
                >
                  {work.title}
                </motion.p>
              </div>

              {hasMultiplePhotos && (
                <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-black/60 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                    }
                    aria-label="Previous campaign creative"
                    className="inline-flex size-6 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-1 font-sans text-[10px] font-semibold text-white/90">
                    {activePhotoIndex + 1}/{photos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIndex((prev) => (prev + 1) % photos.length)}
                    aria-label="Next campaign creative"
                    className="inline-flex size-6 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3.5">
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/22 bg-black/45 px-3.5 py-2 font-sans text-xs font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:border-white/60 hover:bg-white/15"
              >
                <RotateCw className="size-3.5" aria-hidden="true" />
                <span>Details</span>
              </button>

              <motion.a
                layoutId={`cta-${work.id}-${layoutScopeId}`}
                transition={MORPH_SPRING}
                href="#contact"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 py-2 font-sans text-xs font-bold text-black transition-colors duration-200 hover:bg-[#CCFF00]"
              >
                <span>Start Project</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </motion.a>
            </div>
          </div>
        </div>

        {/* BACK FACE: Crisp Minimal Kokonut Flip Brief */}
        <div
          style={{
            transform: 'rotateY(180deg)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/20 bg-[#0A0A0C]/95 p-5 sm:p-6 text-white backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_36px_96px_rgba(0,0,0,0.92)] ${
            isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
              {work.code} &middot; {work.tag}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close card"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/18 bg-white/5 text-white transition-colors duration-200 hover:border-white hover:bg-white hover:text-black"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-5 my-auto">
            <div>
              <h3 className="font-sans text-2xl font-extrabold tracking-tight text-white leading-tight">
                {work.client}
              </h3>
              <p className="mt-1 font-sans text-xs text-neutral-400">{work.title}</p>
            </div>

            <p className="font-sans text-[13.5px] leading-relaxed text-neutral-200">
              {work.summary}
            </p>

            <div className="border-t border-white/12 pt-4">
              <div className="flex items-center gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                <span className="size-1.5 rounded-full bg-[#CCFF00]" aria-hidden="true" />
                <span>Outcome</span>
              </div>
              <p className="mt-1.5 font-sans text-sm font-semibold text-white leading-snug">
                {work.impact}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-4">
            <button
              type="button"
              onClick={() => setIsFlipped(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/18 px-3.5 py-2 font-sans text-xs font-semibold text-neutral-300 transition-colors duration-200 hover:border-white hover:text-white"
            >
              <RotateCw className="size-3.5" aria-hidden="true" />
              <span>Visual</span>
            </button>

            <a
              href="#contact"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 py-2 font-sans text-xs font-bold text-black transition-colors duration-200 hover:bg-[#CCFF00]"
            >
              <span>Start Project</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
