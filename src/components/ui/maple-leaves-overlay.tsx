'use client';

import React from 'react';

interface LeafSpec {
  id: number;
  leftPct: number;
  size: number;
  duration: number;
  delay: number;
  swayDuration: number;
  color: string;
  opacity: number;
  startRot: number;
  flip: boolean;
}

// Deterministic autumn maple leaves distributed cleanly across both mobile & desktop card widths
const MAPLE_LEAVES: LeafSpec[] = [
  { id: 1, leftPct: 6, size: 22, duration: 9.5, delay: -1.2, swayDuration: 3.8, color: '#B22222', opacity: 0.78, startRot: 12, flip: false },
  { id: 2, leftPct: 16, size: 17, duration: 11.2, delay: -5.4, swayDuration: 4.3, color: '#C84B11', opacity: 0.72, startRot: -25, flip: true },
  { id: 3, leftPct: 26, size: 24, duration: 10.4, delay: -3.1, swayDuration: 3.6, color: '#D96B1B', opacity: 0.76, startRot: 38, flip: false },
  { id: 4, leftPct: 37, size: 18, duration: 12.1, delay: -7.8, swayDuration: 4.5, color: '#9E2A2B', opacity: 0.7, startRot: -14, flip: false },
  { id: 5, leftPct: 48, size: 21, duration: 9.8, delay: -2.0, swayDuration: 3.9, color: '#C95B1C', opacity: 0.75, startRot: 28, flip: true },
  { id: 6, leftPct: 58, size: 25, duration: 11.6, delay: -6.3, swayDuration: 4.2, color: '#E0911E', opacity: 0.8, startRot: -32, flip: false },
  { id: 7, leftPct: 68, size: 19, duration: 10.1, delay: -4.1, swayDuration: 3.5, color: '#B22222', opacity: 0.74, startRot: 18, flip: true },
  { id: 8, leftPct: 78, size: 23, duration: 11.9, delay: -8.5, swayDuration: 4.4, color: '#C84B11', opacity: 0.78, startRot: -20, flip: false },
  { id: 9, leftPct: 87, size: 18, duration: 9.3, delay: -0.9, swayDuration: 3.7, color: '#D96B1B', opacity: 0.72, startRot: 42, flip: true },
  { id: 10, leftPct: 93, size: 22, duration: 10.8, delay: -5.9, swayDuration: 4.1, color: '#9E2A2B', opacity: 0.76, startRot: -10, flip: false },
  { id: 11, leftPct: 12, size: 20, duration: 12.4, delay: -9.2, swayDuration: 4.6, color: '#E0911E', opacity: 0.74, startRot: 30, flip: true },
  { id: 12, leftPct: 32, size: 16, duration: 9.6, delay: -4.7, swayDuration: 3.4, color: '#C95B1C', opacity: 0.68, startRot: -40, flip: false },
  { id: 13, leftPct: 53, size: 23, duration: 11.1, delay: -1.6, swayDuration: 4.0, color: '#B22222', opacity: 0.76, startRot: 15, flip: false },
  { id: 14, leftPct: 73, size: 17, duration: 10.5, delay: -7.1, swayDuration: 3.8, color: '#C84B11', opacity: 0.72, startRot: -28, flip: true },
  { id: 15, leftPct: 83, size: 24, duration: 12.0, delay: -3.5, swayDuration: 4.3, color: '#D96B1B', opacity: 0.78, startRot: 22, flip: false },
  { id: 16, leftPct: 42, size: 19, duration: 10.2, delay: -6.8, swayDuration: 3.9, color: '#E0911E', opacity: 0.74, startRot: -18, flip: true },
];

function MapleLeafSvg({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-1.1 -1.1 2.2 2.2"
      fill="none"
      aria-hidden="true"
      className="block drop-shadow-[0_2px_3px_rgba(60,25,0,0.18)]"
    >
      <path
        d="M0,-1 L0.15,-0.6 L0.35,-0.75 L0.3,-0.35 L0.75,-0.55 L0.62,-0.25 L0.95,-0.1 L0.55,0.1 L0.62,0.3 L0.25,0.25 L0.08,0.45 L-0.08,0.45 L-0.25,0.25 L-0.62,0.3 L-0.55,0.1 L-0.95,-0.1 L-0.62,-0.25 L-0.75,-0.55 L-0.3,-0.35 L-0.35,-0.75 L-0.15,-0.6 Z"
        fill={color}
      />
      <path
        d="M0,0.96 L0,-0.82 M0,0.4 L0.76,-0.08 M0,0.4 L-0.76,-0.08 M0,0.38 L0.56,-0.45 M0,0.38 L-0.56,-0.45"
        stroke="rgba(60,25,0,0.34)"
        strokeWidth="0.065"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MapleLeavesOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-2xl"
    >
      {MAPLE_LEAVES.map((leaf) => (
        <span
          key={leaf.id}
          className="maple-leaf-fall absolute top-0 will-change-transform"
          style={
            {
              left: `${leaf.leftPct}%`,
              opacity: leaf.opacity,
              '--fall-duration': `${leaf.duration}s`,
              '--fall-delay': `${leaf.delay}s`,
            } as React.CSSProperties
          }
        >
          <span
            className="maple-leaf-sway block will-change-transform"
            style={
              {
                '--sway-duration': `${leaf.swayDuration}s`,
                '--sway-delay': `${leaf.delay * 0.6}s`,
                '--start-rot': `${leaf.startRot}deg`,
                '--scale-x': leaf.flip ? '-1' : '1',
              } as React.CSSProperties
            }
          >
            <MapleLeafSvg color={leaf.color} size={leaf.size} />
          </span>
        </span>
      ))}
    </div>
  );
}
