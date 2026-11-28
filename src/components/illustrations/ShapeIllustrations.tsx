'use client';

import { motion } from 'framer-motion';
import type { ShapeKind, SyncTimingConfig } from '@/types/experience';
import { CuteEyes, RosyCheeks, ToyLightingDefs, buildBeatKeyframes } from './SharedSvgParts';

interface ShapeIllustrationProps {
  shapeKind?: ShapeKind;
  color?: string;
  sync?: SyncTimingConfig;
}

export function ShapeIllustration({
  shapeKind = 'star',
  color = '#FFBE0B',
  sync,
}: ShapeIllustrationProps) {
  const miniPositions = [
    { x: 48, y: 66, scale: 0.24, delay: 0 },
    { x: 252, y: 74, scale: 0.2, delay: 0.3 },
    { x: 54, y: 236, scale: 0.2, delay: 0.6 },
    { x: 248, y: 232, scale: 0.25, delay: 0.9 },
  ];

  const popScale = buildBeatKeyframes(
    sync?.beatOffsetsSec ?? [0.02, 0.22],
    (sync?.durationMs ?? 700) / 1000,
    1.0,
    1.12,
    0.18
  );

  const renderShapePath = (fillOverride?: string) => {
    const fill = fillOverride ?? color;
    const stroke = fillOverride ? 'none' : '#2D2A32';
    const sw = fillOverride ? 0 : 6;
    switch (shapeKind) {
      case 'circle':
        return (
          <circle
            cx={150}
            cy={150}
            r={96}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case 'square':
        return (
          <rect
            x={58}
            y={58}
            width={184}
            height={184}
            rx={34}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case 'rectangle':
        return (
          <rect
            x={32}
            y={82}
            width={236}
            height={136}
            rx={30}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case 'diamond':
        return (
          <path
            d="M150 38 Q162 38 172 50 L252 138 Q262 150 252 162 L172 250 Q162 262 150 262 Q138 262 128 250 L48 162 Q38 150 48 138 L128 50 Q138 38 150 38 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'oval':
        return (
          <ellipse
            cx={150}
            cy={150}
            rx={106}
            ry={74}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
        );
      case 'pentagon':
        return (
          <path
            d="M150 42 L248 114 L210 234 L90 234 L52 114 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'hexagon':
        return (
          <path
            d="M100 54 L200 54 L250 150 L200 246 L100 246 L50 150 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'crescent':
        return (
          <path
            d="M188 46 C118 46 66 94 66 152 C66 212 118 254 188 254 C214 254 236 244 250 226 C206 230 168 198 168 150 C168 106 198 74 234 66 C220 53 204 46 188 46 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'triangle':
        return (
          <path
            d="M150 42 Q162 42 170 56 L246 214 Q254 234 234 238 L66 238 Q46 234 54 214 L130 56 Q138 42 150 42 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'heart':
        return (
          <path
            d="M150 248 C150 248 48 182 48 112 C48 74 78 52 108 52 C128 52 142 64 150 78 C158 64 172 52 192 52 C222 52 252 74 252 112 C252 182 150 248 150 248 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      case 'star':
      default:
        return (
          <path
            d="M150 38 L182 106 L256 116 L202 168 L216 242 L150 206 L84 242 L98 168 L44 116 L118 106 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
    }
  };

  const faceX = shapeKind === 'crescent' ? 124 : 150;
  const faceY =
    shapeKind === 'triangle' || shapeKind === 'pentagon'
      ? 162
      : shapeKind === 'heart'
      ? 138
      : 150;

  return (
    <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
      <ToyLightingDefs idPrefix={`shape-${shapeKind}`} />

      {/* Orbiting Mini Shapes */}
      {miniPositions.map((pos, idx) => (
        <motion.g
          key={idx}
          animate={{ y: [-7, 7, -7], rotate: [-14, 14, -14], scale: [1, 1.18, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: pos.delay, ease: 'easeInOut' }}
          style={{ transformOrigin: `${pos.x}px ${pos.y}px` }}
        >
          <g
            transform={`translate(${pos.x - 150 * pos.scale}, ${pos.y - 150 * pos.scale}) scale(${pos.scale})`}
            opacity={0.82}
          >
            {renderShapePath()}
          </g>
        </motion.g>
      ))}

      {/* Main 3D-Shaded Hero Shape */}
      <motion.g
        style={{ transformOrigin: '150px 150px' }}
        animate={{
          scale: popScale.values,
          rotate: [-4, 4, -4],
        }}
        transition={{
          scale: { duration: popScale.duration, times: popScale.times, ease: 'easeOut' },
          rotate: { duration: 3.0, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {renderShapePath()}
        {/* 3D Lighting Sheen Overlay */}
        {renderShapePath(`url(#shape-${shapeKind}-sheen)`)}

        {/* Glossy Specular Highlight */}
        <ellipse
          cx={shapeKind === 'rectangle' ? 92 : 118}
          cy={shapeKind === 'triangle' ? 124 : shapeKind === 'rectangle' ? 108 : 98}
          rx={24}
          ry={11}
          fill="#FFFFFF"
          opacity={0.42}
          transform={`rotate(-22 ${shapeKind === 'rectangle' ? 92 : 118} ${shapeKind === 'triangle' ? 124 : 98})`}
        />

        {/* Friendly Face */}
        <CuteEyes
          leftX={faceX - (shapeKind === 'crescent' ? 16 : 24)}
          rightX={faceX + (shapeKind === 'crescent' ? 16 : 24)}
          y={faceY - 10}
          radius={shapeKind === 'crescent' ? 7.5 : 9}
          color="#1E1B24"
        />
        <RosyCheeks
          leftX={faceX - (shapeKind === 'crescent' ? 24 : 44)}
          rightX={faceX + (shapeKind === 'crescent' ? 24 : 44)}
          y={faceY + 8}
          color="#FFFFFF"
          opacity={0.5}
        />
        <path
          d={`M${faceX - 16} ${faceY + 12} Q${faceX} ${faceY + 26} ${faceX + 16} ${faceY + 12}`}
          fill="none"
          stroke="#1E1B24"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}
