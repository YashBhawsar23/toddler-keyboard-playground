'use client';

import { motion } from 'framer-motion';

interface CuteEyesProps {
  leftX?: number;
  rightX?: number;
  y?: number;
  radius?: number;
  color?: string;
}

export function CuteEyes({
  leftX = 122,
  rightX = 178,
  y = 135,
  radius = 10,
  color = '#2B2530',
}: CuteEyesProps) {
  return (
    <g>
      {[leftX, rightX].map((cx, idx) => (
        <motion.g
          key={idx}
          style={{ transformOrigin: `${cx}px ${y}px` }}
          animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{
            duration: 3.6,
            repeat: Infinity,
            times: [0, 0.88, 0.92, 0.96, 1],
            delay: idx * 0.03,
          }}
        >
          <circle cx={cx} cy={y} r={radius} fill={color} />
          <circle
            cx={cx - radius * 0.32}
            cy={y - radius * 0.32}
            r={radius * 0.36}
            fill="#FFFFFF"
          />
          <circle
            cx={cx + radius * 0.25}
            cy={y + radius * 0.28}
            r={radius * 0.18}
            fill="#FFFFFF"
            opacity={0.78}
          />
        </motion.g>
      ))}
    </g>
  );
}

interface RosyCheeksProps {
  leftX?: number;
  rightX?: number;
  y?: number;
  rx?: number;
  ry?: number;
  color?: string;
  opacity?: number;
}

export function RosyCheeks({
  leftX = 104,
  rightX = 196,
  y = 154,
  rx = 13,
  ry = 8,
  color = '#FF8FA3',
  opacity = 0.65,
}: RosyCheeksProps) {
  return (
    <g opacity={opacity}>
      <ellipse cx={leftX} cy={y} rx={rx} ry={ry} fill={color} />
      <ellipse cx={rightX} cy={y} rx={rx} ry={ry} fill={color} />
    </g>
  );
}

export function GroundShadow({ cy = 270, rx = 80 }: { cy?: number; rx?: number }) {
  return (
    <motion.ellipse
      cx={150}
      cy={cy}
      rx={rx}
      ry={12}
      fill="rgba(45, 38, 60, 0.14)"
      animate={{ scaleX: [1, 0.9, 1], opacity: [0.16, 0.1, 0.16] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformOrigin: `150px ${cy}px` }}
    />
  );
}

/**
 * Shared 3D cartoon highlight/rim lighting overlay gradients for plump
 * storybook-toy depth across SVG characters and shapes.
 */
export function ToyLightingDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <radialGradient id={`${idPrefix}-sheen`} cx="35%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
        <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.14" />
      </radialGradient>
      <linearGradient id={`${idPrefix}-gloss`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/**
 * Builds synchronized Framer Motion keyframes (values + normalized times)
 * aligned to audio beat timestamps in seconds.
 */
export function buildBeatKeyframes(
  beatOffsetsSec: number[],
  totalSec = 1.0,
  idleValue = 1,
  peakValue = 1.6,
  pulseWidthSec = 0.13
): { values: number[]; times: number[]; duration: number } {
  const safeTotal = Math.max(totalSec, (beatOffsetsSec.at(-1) ?? 0.3) + pulseWidthSec + 0.12);
  const points: Array<{ t: number; v: number }> = [{ t: 0, v: idleValue }];

  for (const beat of beatOffsetsSec) {
    const start = Math.max(0.005, (beat - 0.01) / safeTotal);
    const peak = Math.min(0.95, (beat + pulseWidthSec * 0.45) / safeTotal);
    const end = Math.min(0.99, (beat + pulseWidthSec) / safeTotal);
    if (start > points[points.length - 1].t + 0.005) {
      points.push({ t: start, v: idleValue });
    }
    points.push({ t: peak, v: peakValue });
    points.push({ t: end, v: idleValue });
  }
  points.push({ t: 1, v: idleValue });

  // Deduplicate strictly increasing timestamps
  const clean: Array<{ t: number; v: number }> = [];
  for (const pt of points) {
    if (clean.length === 0 || pt.t > clean[clean.length - 1].t + 0.001) {
      clean.push(pt);
    }
  }
  if (clean[clean.length - 1].t < 1) {
    clean.push({ t: 1, v: idleValue });
  }

  return {
    values: clean.map((p) => p.v),
    times: clean.map((p) => p.t),
    duration: safeTotal,
  };
}

/**
 * Visible sound wave arcs pulsing outward in sync with vocal calls/horns.
 */
export function SoundCallArcs({
  x = 224,
  y = 128,
  color = '#F59E0B',
  beatOffsetsSec = [0.05],
  direction = 'right',
}: {
  x?: number;
  y?: number;
  color?: string;
  beatOffsetsSec?: number[];
  direction?: 'right' | 'left' | 'up';
}) {
  const kf = buildBeatKeyframes(beatOffsetsSec, 1.0, 0, 1, 0.22);
  const transform =
    direction === 'left'
      ? `translate(${x}, ${y}) scale(-1, 1)`
      : direction === 'up'
      ? `translate(${x}, ${y}) rotate(-90)`
      : `translate(${x}, ${y})`;

  return (
    <motion.g
      transform={transform}
      animate={{ opacity: kf.values, scale: kf.values.map((v) => 0.8 + v * 0.35) }}
      transition={{ duration: kf.duration, times: kf.times, ease: 'easeOut' }}
    >
      <path
        d="M6 -14 Q20 0 6 14"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M18 -24 Q38 0 18 24"
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity={0.75}
      />
    </motion.g>
  );
}
