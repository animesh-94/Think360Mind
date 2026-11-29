'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface MistEddy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  age: number;
  life: number;
  curl: number;
}

export interface VelvetSilkMistProps {
  className?: string;
}

/**
 * Deep ink-black Velvet Silk Mist with subtle human-interactive fluid agitation:
 * - Pure #000000 base and graceful top/bottom feather fades so adjacent sections
 *   merge with zero visible boundary line.
 * - Low-contrast obsidian-charcoal silk folds (never washed-out silver) that
 *   gently stir and swirl when you move or scribble your pointer across them.
 */
export function VelvetSilkMist({ className }: VelvetSilkMistProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = 0.55;
      width = Math.max(1, Math.floor(rect.width * scale));
      height = Math.max(1, Math.floor(rect.height * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Ultra-subtle dark grain (keeps surface velvety matte without silver noise)
    const grainTile = document.createElement('canvas');
    grainTile.width = 96;
    grainTile.height = 96;
    const gctx = grainTile.getContext('2d');
    if (gctx) {
      const img = gctx.createImageData(96, 96);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 4;
      }
      gctx.putImageData(img, 0, 0);
    }
    const grainPattern = ctx.createPattern(grainTile, 'repeat');

    const eddies: MistEddy[] = [];
    const MAX_EDDIES = 42;

    let lastPtrX: number | null = null;
    let lastPtrY: number | null = null;
    let agitationEnergy = 0;
    let driftPushX = 0;
    let driftPushY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        lastPtrX = null;
        lastPtrY = null;
        return;
      }

      const x = ((e.clientX - rect.left) / rect.width) * width;
      const y = ((e.clientY - rect.top) / rect.height) * height;

      if (lastPtrX !== null && lastPtrY !== null) {
        const dx = x - lastPtrX;
        const dy = y - lastPtrY;
        const dist = Math.hypot(dx, dy);

        if (dist > 1.2) {
          const speed = Math.min(24, dist);
          const norm = speed / 24;

          agitationEnergy = Math.min(1, agitationEnergy + norm * 0.24);
          driftPushX = Math.max(-45, Math.min(45, driftPushX + dx * 0.16));
          driftPushY = Math.max(-45, Math.min(45, driftPushY + dy * 0.16));

          const spawns = dist > 16 ? 2 : 1;
          for (let s = 0; s < spawns; s++) {
            const frac = (s + 1) / spawns;
            const px = lastPtrX + dx * frac;
            const py = lastPtrY + dy * frac;
            const baseR = Math.min(width, height) * (0.095 + norm * 0.08);
            eddies.push({
              x: px,
              y: py,
              vx: dx * (0.12 + norm * 0.12) + (Math.random() - 0.5) * 0.6,
              vy: dy * (0.12 + norm * 0.12) + (Math.random() - 0.5) * 0.6,
              radius: baseR * 0.55,
              maxRadius: baseR * (1.9 + Math.random() * 0.65),
              alpha: 0.028 + norm * 0.048,
              age: 0,
              life: 1.65 + Math.random() * 0.85,
              curl: (Math.random() > 0.5 ? 1 : -1) * (0.45 + norm * 1.1),
            });
          }

          while (eddies.length > MAX_EDDIES) {
            eddies.shift();
          }
        }
      }

      lastPtrX = x;
      lastPtrY = y;
    };

    const onPointerLeave = () => {
      lastPtrX = null;
      lastPtrY = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    let lastTs = performance.now();
    const startTs = lastTs;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = prefersReducedMotion ? 1.2 : (now - startTs) / 1000;

      const decay = Math.exp(-1.8 * dt);
      agitationEnergy *= decay;
      driftPushX *= Math.exp(-2.2 * dt);
      driftPushY *= Math.exp(-2.2 * dt);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // Deep restrained obsidian velvet folds (warm-neutral charcoal, never silver-washed)
      const foldBoost = 1 + agitationEnergy * 0.35;

      const cx1 = width * (0.36 + 0.12 * Math.sin(t * 0.22)) + driftPushX * 0.7;
      const cy1 = height * (0.42 + 0.09 * Math.cos(t * 0.18)) + driftPushY * 0.7;
      const r1 = Math.max(width, height) * 0.54;
      const g1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, r1);
      g1.addColorStop(0, `rgba(210, 212, 216, ${(0.032 * foldBoost).toFixed(4)})`);
      g1.addColorStop(0.5, `rgba(165, 168, 174, ${(0.01 * foldBoost).toFixed(4)})`);
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const cx2 = width * (0.64 + 0.11 * Math.cos(t * 0.19)) - driftPushX * 0.55;
      const cy2 = height * (0.58 + 0.08 * Math.sin(t * 0.16)) - driftPushY * 0.55;
      const r2 = Math.max(width, height) * 0.5;
      const g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2);
      g2.addColorStop(0, `rgba(180, 184, 190, ${(0.026 * foldBoost).toFixed(4)})`);
      g2.addColorStop(0.55, `rgba(130, 134, 140, ${(0.008 * foldBoost).toFixed(4)})`);
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Human-scribbled viscous obsidian mist eddies
      for (let i = eddies.length - 1; i >= 0; i--) {
        const eddy = eddies[i];
        eddy.age += dt;
        if (eddy.age >= eddy.life) {
          eddies.splice(i, 1);
          continue;
        }

        const progress = eddy.age / eddy.life;
        const angle = eddy.curl * dt;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const nvx = (eddy.vx * cosA - eddy.vy * sinA) * Math.exp(-1.4 * dt);
        const nvy = (eddy.vx * sinA + eddy.vy * cosA) * Math.exp(-1.4 * dt);
        eddy.vx = nvx;
        eddy.vy = nvy;
        eddy.x += eddy.vx * (dt * 60);
        eddy.y += eddy.vy * (dt * 60);

        const curR = eddy.radius + (eddy.maxRadius - eddy.radius) * (1 - Math.pow(1 - progress, 2.4));
        const envelope = Math.sin(Math.min(1, progress * 3.5) * (Math.PI / 2)) * Math.pow(1 - progress, 1.85);
        const a = eddy.alpha * envelope;

        if (a > 0.0015) {
          const eg = ctx.createRadialGradient(eddy.x, eddy.y, 0, eddy.x, eddy.y, curR);
          eg.addColorStop(0, `rgba(218, 220, 224, ${a.toFixed(4)})`);
          eg.addColorStop(0.45, `rgba(165, 168, 174, ${(a * 0.38).toFixed(4)})`);
          eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = eg;
          ctx.fillRect(eddy.x - curR, eddy.y - curR, curR * 2, curR * 2);
        }
      }

      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Graceful vertical & edge feather to pure #000000 so top & bottom merge invisibly with Hero and About
      const vFade = ctx.createLinearGradient(0, 0, 0, height);
      vFade.addColorStop(0, '#000000');
      vFade.addColorStop(0.24, 'rgba(0, 0, 0, 0)');
      vFade.addColorStop(0.76, 'rgba(0, 0, 0, 0)');
      vFade.addColorStop(1, '#000000');
      ctx.fillStyle = vFade;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none block h-full w-full', className)}
    />
  );
}
