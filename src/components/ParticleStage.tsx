'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ParticleBurst, ParticleKind } from '@/types/experience';

interface ParticleSpec {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  color: string;
  shape: 'star' | 'circle' | 'heart' | 'note' | 'ribbon';
  delay: number;
}

const PALETTE = [
  '#FF595E',
  '#FFCA3A',
  '#8AC926',
  '#1982C4',
  '#6A4C93',
  '#FF70A6',
  '#06D6A0',
];

function deterministicFraction(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildParticles(
  burstId: number,
  kind: ParticleKind,
  isMagic: boolean
): ParticleSpec[] {
  const count = isMagic ? 18 : 11;
  return Array.from({ length: count }).map((_, idx) => {
    const r1 = deterministicFraction(burstId * 31 + idx);
    const r2 = deterministicFraction(burstId * 57 + idx + 3);
    const r3 = deterministicFraction(burstId * 83 + idx + 7);

    const floatsUpward = kind === 'notes' || kind === 'bubbles';
    const angle = (idx / count) * Math.PI * 2 + (r1 - 0.5) * 0.45;
    const distance = 90 + r2 * (isMagic ? 190 : 140);

    const dx = floatsUpward
      ? (r1 - 0.5) * (isMagic ? 260 : 190)
      : Math.cos(angle) * distance;
    const dy = floatsUpward
      ? -(85 + r2 * (isMagic ? 200 : 145))
      : Math.sin(angle) * distance - 24;

    let shape: ParticleSpec['shape'] = 'star';
    if (kind === 'bubbles') shape = 'circle';
    else if (kind === 'hearts') shape = 'heart';
    else if (kind === 'notes') shape = 'note';
    else if (kind === 'confetti') shape = idx % 2 === 0 ? 'ribbon' : 'circle';
    else if (kind === 'sparkles') shape = idx % 2 === 0 ? 'star' : 'circle';
    else shape = idx % 3 === 0 ? 'circle' : 'star';

    return {
      id: idx,
      dx,
      dy,
      rotate: floatsUpward ? (r3 - 0.5) * 36 : (r3 - 0.5) * 260,
      scale: 0.78 + r1 * 0.62,
      color: PALETTE[idx % PALETTE.length],
      shape,
      delay: r2 * 0.08,
    };
  });
}

function ParticleGlyph({
  shape,
  color,
}: {
  shape: ParticleSpec['shape'];
  color: string;
}) {
  switch (shape) {
    case 'circle':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill={color}
            fillOpacity={0.75}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <circle cx="9" cy="9" r="2.5" fill="#FFFFFF" opacity={0.85} />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6">
          <path
            d="M12 20 C12 20 3 14 3 8.5 C3 5.5 5.4 3.5 8 3.5 C9.8 3.5 11.2 4.5 12 5.8 C12.8 4.5 14.2 3.5 16 3.5 C18.6 3.5 21 5.5 21 8.5 C21 14 12 20 12 20 Z"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'note':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6">
          <circle cx="8.5" cy="17.5" r="3.8" fill={color} />
          <path
            d="M11.5 17.5 L11.5 5 L18 7.5"
            fill="none"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <rect
            x="5"
            y="7"
            width="14"
            height="9"
            rx="4.5"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6">
          <path
            d="M12 2 L14.8 8.4 L21.8 9.2 L16.6 14 L18 21 L12 17.5 L6 21 L7.4 14 L2.2 9.2 L9.2 8.4 Z"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function BurstGroup({
  burst,
  prefersReducedMotion,
}: {
  burst: ParticleBurst;
  prefersReducedMotion: boolean | null;
}) {
  const items = useMemo(
    () => buildParticles(burst.id, burst.particles, burst.isMagic),
    [burst.id, burst.particles, burst.isMagic]
  );

  return (
    <div
      className="absolute"
      style={{
        left: `${burst.origin.xPercent}%`,
        top: `${burst.origin.yPercent}%`,
      }}
    >
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4"
        style={{
          width: 36,
          height: 36,
          borderColor: burst.accentColor,
        }}
        initial={{ scale: 0.4, opacity: 0.75 }}
        animate={
          prefersReducedMotion
            ? { opacity: 0 }
            : { scale: burst.isMagic ? 4.4 : 3.2, opacity: 0 }
        }
        transition={{ duration: 0.75, ease: 'easeOut' }}
      />

      {burst.isMagic && !prefersReducedMotion && (
        <motion.svg
          viewBox="0 0 48 76"
          className="absolute -translate-x-1/2 -translate-y-1/2 w-10 h-16"
          initial={{ y: 10, opacity: 0, scale: 0.5 }}
          animate={{ y: -220, opacity: [0, 1, 1, 0], scale: [0.6, 1.05, 1] }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          <path
            d="M24 46 Q20 58 26 72"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18"
            ry="22"
            fill={burst.accentColor}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <ellipse
            cx="18"
            cy="16"
            rx="4"
            ry="7"
            fill="#FFFFFF"
            opacity={0.45}
            transform="rotate(-18 18 16)"
          />
        </motion.svg>
      )}

      {items.map((item) => (
        <motion.div
          key={item.id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          initial={{ x: 0, y: 0, scale: 0.25, opacity: 0, rotate: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: [0, 0.9, 0], scale: 1 }
              : {
                  x: item.dx,
                  y: item.dy,
                  scale: [0.3, item.scale, 0.4],
                  opacity: [0, 1, 1, 0],
                  rotate: item.rotate,
                }
          }
          transition={{
            duration: 1.05,
            delay: item.delay,
            ease: 'easeOut',
          }}
        >
          <ParticleGlyph shape={item.shape} color={item.color} />
        </motion.div>
      ))}
    </div>
  );
}

export function ParticleStage({ bursts }: { bursts: ParticleBurst[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {bursts.map((burst) => (
        <BurstGroup
          key={burst.id}
          burst={burst}
          prefersReducedMotion={prefersReducedMotion}
        />
      ))}
    </div>
  );
}
