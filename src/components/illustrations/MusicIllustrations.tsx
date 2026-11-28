'use client';

import { motion } from 'framer-motion';
import type { SyncTimingConfig } from '@/types/experience';
import {
  CuteEyes,
  GroundShadow,
  RosyCheeks,
  ToyLightingDefs,
  buildBeatKeyframes,
} from './SharedSvgParts';

function RisingMusicNotes({ color1 = '#EC4899', color2 = '#8B5CF6' }: { color1?: string; color2?: string }) {
  return (
    <>
      {[
        { x: 90, y: 84, delay: 0, color: color1 },
        { x: 204, y: 74, delay: 0.18, color: color2 },
        { x: 150, y: 64, delay: 0.34, color: '#F59E0B' },
      ].map((note, idx) => (
        <motion.g
          key={idx}
          initial={{ y: 24, opacity: 0, scale: 0.6 }}
          animate={{ y: [24, -18, -32], opacity: [0, 1, 0], scale: [0.7, 1.05, 0.9], rotate: [-8, 8, -8] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: note.delay, ease: 'easeOut' }}
          style={{ transformOrigin: `${note.x}px ${note.y}px` }}
        >
          <circle cx={note.x} cy={note.y} r={9} fill={note.color} />
          <path
            d={`M${note.x + 6} ${note.y} L${note.x + 6} ${note.y - 26} L${note.x + 20} ${note.y - 20}`}
            fill="none"
            stroke={note.color}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      ))}
    </>
  );
}

export function MusicIllustration({
  id,
  sync,
  noteIndex = 0,
}: {
  id: string;
  sync?: SyncTimingConfig;
  noteIndex?: number;
}) {
  const beats = sync?.beatOffsetsSec ?? [0, 0.14, 0.28];
  const durSec = (sync?.durationMs ?? 800) / 1000;

  switch (id) {
    case 'piano': {
      const colors = [
        '#FF6B6B',
        '#FF9F43',
        '#FECA57',
        '#48DBFB',
        '#1DD1A1',
        '#A29BFE',
        '#FF9FF3',
      ];
      const activeKeys = [
        noteIndex % 7,
        (noteIndex + 2) % 7,
        (noteIndex + 4) % 7,
      ];

      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-piano" />
          <GroundShadow cy={258} rx={94} />
          <RisingMusicNotes color1="#EC4899" color2="#8B5CF6" />
          <rect x={68} y={208} width={18} height={44} rx={8} fill="#7C3AED" stroke="#3B0764" strokeWidth="4" />
          <rect x={214} y={208} width={18} height={44} rx={8} fill="#7C3AED" stroke="#3B0764" strokeWidth="4" />
          <path d="M58 148 C66 86 122 72 178 78 C218 82 242 112 244 148 Z" fill="#8B5CF6" stroke="#3B0764" strokeWidth="5" />
          <rect x={46} y={142} width={208} height={74} rx={20} fill="#A78BFA" stroke="#3B0764" strokeWidth="5" />
          <rect x={46} y={142} width={208} height={74} rx={20} fill="url(#mus-piano-sheen)" />
          {colors.map((col, idx) => {
            const hitPos = activeKeys.indexOf(idx);
            const hitBeat = hitPos >= 0 ? [beats[hitPos] ?? hitPos * 0.12] : [];
            const keyDepress = buildBeatKeyframes(hitBeat, durSec, 0, 10, 0.16);
            return (
              <motion.rect
                key={idx}
                x={60 + idx * 26}
                y={158}
                width={22}
                height={46}
                rx={7}
                fill={col}
                stroke={hitPos >= 0 ? '#FFFFFF' : '#3B0764'}
                strokeWidth={hitPos >= 0 ? '4.5' : '3.5'}
                animate={hitPos >= 0 ? { y: keyDepress.values.map((dy) => 158 + dy) } : undefined}
                transition={{ duration: keyDepress.duration, times: keyDepress.times }}
              />
            );
          })}
          {[76, 102, 154, 180, 206].map((x) => (
            <rect key={x} x={x} y={156} width={14} height={26} rx={5} fill="#2E1065" />
          ))}
        </svg>
      );
    }

    case 'xylophone': {
      const bars = [
        { color: '#EF4444', h: 126 },
        { color: '#F97316', h: 114 },
        { color: '#FACC15', h: 102 },
        { color: '#22C55E', h: 90 },
        { color: '#38BDF8', h: 78 },
        { color: '#A855F7', h: 66 },
      ];
      const baseIdx = noteIndex % 4;
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-xylo" />
          <GroundShadow cy={258} rx={96} />
          <RisingMusicNotes color1="#EC4899" color2="#38BDF8" />
          <path d="M44 128 L256 144" stroke="#B45309" strokeWidth="14" strokeLinecap="round" />
          <path d="M44 202 L256 186" stroke="#B45309" strokeWidth="14" strokeLinecap="round" />
          {bars.map((bar, i) => {
            const x = 52 + i * 34;
            const y = 165 - bar.h / 2;
            const order = i - baseIdx;
            const active = order >= 0 && order < 3;
            const barKf = buildBeatKeyframes(active ? [beats[order] ?? order * 0.11] : [], durSec, 0, -10, 0.16);
            return (
              <motion.g
                key={i}
                animate={active ? { y: barKf.values } : undefined}
                transition={{ duration: barKf.duration, times: barKf.times }}
              >
                <rect
                  x={x} y={y} width={26} height={bar.h} rx={13}
                  fill={bar.color}
                  stroke={active ? '#FFFFFF' : '#1E293B'}
                  strokeWidth={active ? '5' : '4.5'}
                />
                <circle cx={x + 13} cy={y + 16} r={3.5} fill="#FFFFFF" />
                <circle cx={x + 13} cy={y + bar.h - 16} r={3.5} fill="#FFFFFF" />
              </motion.g>
            );
          })}
          <motion.g
            animate={{ rotate: [-14, 10, -14] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            style={{ transformOrigin: '60px 62px' }}
          >
            <line x1={52} y1={52} x2={112} y2={114} stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
            <circle cx={116} cy={118} r={14} fill="#F43F5E" stroke="#1E293B" strokeWidth="4" />
          </motion.g>
          <motion.g
            animate={{ rotate: [14, -10, 14] }}
            transition={{ duration: 0.45, repeat: Infinity, delay: 0.22 }}
            style={{ transformOrigin: '240px 62px' }}
          >
            <line x1={248} y1={52} x2={188} y2={118} stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
            <circle cx={184} cy={122} r={14} fill="#38BDF8" stroke="#1E293B" strokeWidth="4" />
          </motion.g>
        </svg>
      );
    }

    case 'drum': {
      const squashY = buildBeatKeyframes(beats, durSec, 1.0, 0.9, 0.12);
      const scaleX = buildBeatKeyframes(beats, durSec, 1.0, 1.08, 0.12);
      const leftHit = buildBeatKeyframes([beats[0] ?? 0, beats[2] ?? 0.3], durSec, -18, 8, 0.12);
      const rightHit = buildBeatKeyframes([beats[1] ?? 0.15], durSec, 18, -8, 0.12);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-drum" />
          <GroundShadow cy={262} rx={84} />
          <RisingMusicNotes color1="#EA580C" color2="#FACC15" />
          <motion.g
            animate={{ scaleY: squashY.values, scaleX: scaleX.values }}
            transition={{ duration: squashY.duration, times: squashY.times }}
            style={{ transformOrigin: '150px 210px' }}
          >
            <path
              d="M72 134 L228 134 L212 232 C212 248 184 256 150 256 C116 256 88 248 88 232 Z"
              fill="#EF4444" stroke="#7F1D1D" strokeWidth="5"
            />
            <path
              d="M84 146 L110 226 L136 146 L164 226 L190 146 L214 224"
              fill="none" stroke="#FACC15" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
            />
            <path d="M88 228 Q150 248 212 228" fill="none" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" />
            <ellipse cx={150} cy={134} rx={82} ry={28} fill="#FEF3C7" stroke="#7F1D1D" strokeWidth="5" />
            <ellipse cx={150} cy={134} rx={62} ry={18} fill="#FDE68A" />
          </motion.g>
          <motion.g
            animate={{ rotate: leftHit.values }}
            transition={{ duration: leftHit.duration, times: leftHit.times }}
            style={{ transformOrigin: '54px 66px' }}
          >
            <line x1={54} y1={66} x2={126} y2={122} stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
            <circle cx={130} cy={126} r={10} fill="#FFFBEB" stroke="#78350F" strokeWidth="4" />
          </motion.g>
          <motion.g
            animate={{ rotate: rightHit.values }}
            transition={{ duration: rightHit.duration, times: rightHit.times }}
            style={{ transformOrigin: '246px 66px' }}
          >
            <line x1={246} y1={66} x2={174} y2={122} stroke="#B45309" strokeWidth="9" strokeLinecap="round" />
            <circle cx={170} cy={126} r={10} fill="#FFFBEB" stroke="#78350F" strokeWidth="4" />
          </motion.g>
        </svg>
      );
    }

    case 'bell': {
      const swingKf = buildBeatKeyframes(beats, durSec, 0, 16, 0.18);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-bell" />
          <RisingMusicNotes color1="#F59E0B" color2="#EC4899" />
          {[
            { d: 'M52 132 Q32 162 52 192', delay: 0 },
            { d: 'M248 132 Q268 162 248 192', delay: 0.15 },
            { d: 'M34 114 Q6 162 34 210', delay: 0.3 },
            { d: 'M266 114 Q294 162 266 210', delay: 0.3 },
          ].map((wave, i) => (
            <motion.path
              key={i}
              d={wave.d} fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round"
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: wave.delay }}
              style={{ transformOrigin: '150px 162px' }}
            />
          ))}
          <motion.g
            animate={{ rotate: swingKf.values }}
            transition={{ duration: swingKf.duration, times: swingKf.times }}
            style={{ transformOrigin: '150px 58px' }}
          >
            <circle cx={150} cy={234} r={20} fill="#EA580C" stroke="#78350F" strokeWidth="5" />
            <circle cx={150} cy={58} r={18} fill="none" stroke="#B45309" strokeWidth="9" />
            <path
              d="M150 70 C102 70 84 112 80 166 C76 196 58 214 58 222 L242 222 C242 214 224 196 220 166 C216 112 198 70 150 70 Z"
              fill="#FACC15" stroke="#92400E" strokeWidth="5.5" strokeLinejoin="round"
            />
            <path
              d="M150 70 C102 70 84 112 80 166 C76 196 58 214 58 222 L242 222 C242 214 224 196 220 166 C216 112 198 70 150 70 Z"
              fill="url(#mus-bell-sheen)"
            />
            <CuteEyes leftX={130} rightX={170} y={154} radius={8} color="#78350F" />
            <path d="M138 176 Q150 186 162 176" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );
    }

    case 'guitar':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-guitar" />
          <GroundShadow cy={272} rx={68} />
          <RisingMusicNotes color1="#EA580C" color2="#3B82F6" />
          <motion.g
            animate={{ rotate: [-5, 4, -5], y: [-4, 4, -4] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 160px' }}
          >
            <path
              d="M150 112 C116 112 96 132 102 158 C106 172 90 182 86 202 C82 238 110 262 150 262 C190 262 218 238 214 202 C210 182 194 172 198 158 C204 132 184 112 150 112 Z"
              fill="#FB923C" stroke="#7C2D12" strokeWidth="5.5"
            />
            <path
              d="M150 112 C116 112 96 132 102 158 C106 172 90 182 86 202 C82 238 110 262 150 262 C190 262 218 238 214 202 C210 182 194 172 198 158 C204 132 184 112 150 112 Z"
              fill="url(#mus-guitar-sheen)"
            />
            <circle cx={150} cy={196} r={30} fill="#7C2D12" stroke="#FDE047" strokeWidth="5" />
            <circle cx={150} cy={196} r={20} fill="#431407" />
            <rect x={126} y={232} width={48} height={12} rx={5} fill="#431407" />
            <rect x={138} y={42} width={24} height={96} rx={6} fill="#92400E" stroke="#431407" strokeWidth="4.5" />
            <rect x={132} y={24} width={36} height={28} rx={8} fill="#EA580C" stroke="#431407" strokeWidth="4.5" />
            {[32, 42].map((y) => (
              <g key={y}>
                <circle cx={126} cy={y} r={5} fill="#FACC15" stroke="#431407" strokeWidth="2.5" />
                <circle cx={174} cy={y} r={5} fill="#FACC15" stroke="#431407" strokeWidth="2.5" />
              </g>
            ))}
            {[142, 147, 153, 158].map((x, idx) => (
              <motion.line
                key={x}
                x1={x} y1={42} x2={x} y2={232} stroke="#FEF3C7" strokeWidth="2.5"
                animate={{ x: [0, idx % 2 === 0 ? 2 : -2, 0] }}
                transition={{ duration: 0.2, repeat: Infinity, delay: idx * 0.05 }}
              />
            ))}
          </motion.g>
        </svg>
      );

    case 'trumpet': {
      const flare = buildBeatKeyframes(beats, durSec, 1.0, 1.12, 0.14);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-trump" />
          <GroundShadow cy={256} rx={84} />
          <RisingMusicNotes color1="#F59E0B" color2="#EF4444" />
          <motion.g
            animate={{ scale: flare.values, rotate: [-5, 2, -5] }}
            transition={{
              scale: { duration: flare.duration, times: flare.times },
              rotate: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 156px' }}
          >
            {/* Mouthpiece */}
            <path d="M38 148 L56 154 L56 164 L38 170 Z" fill="#FDE047" stroke="#854D0E" strokeWidth="4" />
            {/* Main Brass Tubing */}
            <rect x={56} y={152} width={118} height={14} rx={7} fill="#FACC15" stroke="#854D0E" strokeWidth="4.5" />
            <rect x={86} y={172} width={88} height={24} rx={12} fill="none" stroke="#854D0E" strokeWidth="14" />
            <rect x={86} y={172} width={88} height={24} rx={12} fill="none" stroke="#FACC15" strokeWidth="8" />
            {/* 3 Animated Valves */}
            {[114, 132, 150].map((x, idx) => {
              const valveKf = buildBeatKeyframes([beats[idx] ?? idx * 0.14], durSec, 0, 8, 0.14);
              return (
                <motion.g
                  key={x}
                  animate={{ y: valveKf.values }}
                  transition={{ duration: valveKf.duration, times: valveKf.times }}
                >
                  <rect x={x} y={122} width={12} height={44} rx={5} fill="#FDE047" stroke="#854D0E" strokeWidth="3.5" />
                  <circle cx={x + 6} cy={120} r={7} fill="#FFFFFF" stroke="#854D0E" strokeWidth="3" />
                </motion.g>
              );
            })}
            {/* Flared Bell */}
            <path
              d="M170 152 C202 146 226 112 246 98 L246 220 C226 206 202 172 170 166 Z"
              fill="#FACC15" stroke="#854D0E" strokeWidth="5" strokeLinejoin="round"
            />
            <ellipse cx={246} cy={159} rx={12} ry={61} fill="#D97706" stroke="#854D0E" strokeWidth="4.5" />
          </motion.g>
        </svg>
      );
    }

    case 'flute':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-flute" />
          <RisingMusicNotes color1="#0D9488" color2="#3B82F6" />
          <motion.g
            animate={{ rotate: [-12, -8, -12], y: [-5, 5, -5] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 156px' }}
          >
            {/* Flute Cylinder */}
            <rect x={34} y={142} width={232} height={28} rx={14} fill="#E2E8F0" stroke="#0F766E" strokeWidth="5" />
            <rect x={34} y={142} width={232} height={28} rx={14} fill="url(#mus-flute-gloss)" />
            {/* Colorful Bands */}
            <rect x={54} y={142} width={16} height={28} fill="#14B8A6" />
            <rect x={232} y={142} width={16} height={28} fill="#14B8A6" />
            {/* Glowing Finger Keys */}
            {[102, 126, 150, 174, 198].map((cx, i) => (
              <motion.circle
                key={cx}
                cx={cx} cy={156} r={7.5} fill="#FACC15" stroke="#0F766E" strokeWidth="3.5"
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.14 }}
                style={{ transformOrigin: `${cx}px 156px` }}
              />
            ))}
          </motion.g>
        </svg>
      );

    case 'tambourine': {
      const shakeRot = buildBeatKeyframes(beats, durSec, -10, 14, 0.11);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-tamb" />
          <RisingMusicNotes color1="#DB2777" color2="#FACC15" />
          <motion.g
            animate={{ rotate: shakeRot.values }}
            transition={{ duration: shakeRot.duration, times: shakeRot.times }}
            style={{ transformOrigin: '150px 156px' }}
          >
            {/* Outer Brass Zills */}
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 150 156)`}>
                <ellipse cx={150} cy={52} rx={16} ry={8} fill="#FACC15" stroke="#854D0E" strokeWidth="3.5" />
                <ellipse cx={150} cy={47} rx={14} ry={6} fill="#FDE047" stroke="#854D0E" strokeWidth="3" />
              </g>
            ))}
            {/* Drum Frame & Head */}
            <circle cx={150} cy={156} r={88} fill="#EC4899" stroke="#831843" strokeWidth="6" />
            <circle cx={150} cy={156} r={70} fill="#FEF3C7" stroke="#831843" strokeWidth="4.5" />
            <circle cx={150} cy={156} r={70} fill="url(#mus-tamb-sheen)" />
            <CuteEyes leftX={126} rightX={174} y={148} radius={8.5} color="#831843" />
            <RosyCheeks leftX={108} rightX={192} y={166} />
            <path d="M134 170 Q150 184 166 170" fill="none" stroke="#831843" strokeWidth="5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );
    }

    case 'musical-notes':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <RisingMusicNotes color1="#6366F1" color2="#EC4899" />
          <motion.g
            animate={{ y: [-8, 8, -8], rotate: [-4, 4, -4] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '130px 160px' }}
          >
            <path d="M104 72 L204 54 L204 78 L104 96 Z" fill="#6366F1" stroke="#312E81" strokeWidth="5" strokeLinejoin="round" />
            <rect x={104} y={76} width={16} height={122} rx={8} fill="#6366F1" stroke="#312E81" strokeWidth="4" />
            <rect x={188} y={60} width={16} height={122} rx={8} fill="#EC4899" stroke="#312E81" strokeWidth="4" />
            <ellipse cx={86} cy={204} rx={36} ry={28} fill="#6366F1" stroke="#312E81" strokeWidth="5" transform="rotate(-16 86 204)" />
            <ellipse cx={170} cy={188} rx={36} ry={28} fill="#EC4899" stroke="#312E81" strokeWidth="5" transform="rotate(-16 170 188)" />
            <CuteEyes leftX={76} rightX={98} y={200} radius={5.5} color="#FFFFFF" />
            <CuteEyes leftX={160} rightX={182} y={184} radius={5.5} color="#FFFFFF" />
            <RosyCheeks leftX={70} rightX={102} y={210} rx={5} ry={3} color="#FDE047" />
          </motion.g>
          <motion.g
            animate={{ y: [6, -14, 6], rotate: [6, -6, 6] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: 0.35 }}
            style={{ transformOrigin: '246px 136px' }}
          >
            <ellipse cx={236} cy={166} rx={22} ry={17} fill="#FACC15" stroke="#78350F" strokeWidth="4.5" transform="rotate(-16 236 166)" />
            <path d="M252 162 L252 94 Q276 102 272 126" fill="none" stroke="#FACC15" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M252 162 L252 94 Q276 102 272 126" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      );

    case 'saxophone':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-sax" />
          <RisingMusicNotes color1="#D97706" color2="#F59E0B" />
          <motion.g
            animate={{ rotate: [-5, 5, -5], scale: [1, 1.04, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Curved Golden Saxophone */}
            <path
              d="M114 48 L140 62 L152 192 C154 226 196 226 202 184 L208 148 L244 134 C238 202 216 254 156 254 C112 254 114 196 112 142 L106 72 L86 58 Z"
              fill="#FACC15" stroke="#854D0E" strokeWidth="5.5" strokeLinejoin="round"
            />
            <ellipse cx={226} cy={140} rx={24} ry={10} fill="#B45309" stroke="#854D0E" strokeWidth="4" transform="rotate(-22 226 140)" />
            {/* Pearl Keys */}
            {[106, 130, 154, 178].map((y, idx) => (
              <motion.circle
                key={y}
                cx={132} cy={y} r={6.5} fill="#FFFFFF" stroke="#854D0E" strokeWidth="3"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 0.55, repeat: Infinity, delay: idx * 0.14 }}
                style={{ transformOrigin: `132px ${y}px` }}
              />
            ))}
          </motion.g>
        </svg>
      );

    case 'maracas': {
      const leftShake = buildBeatKeyframes([beats[0] ?? 0, beats[2] ?? 0.28], durSec, -14, 16, 0.12);
      const rightShake = buildBeatKeyframes([beats[1] ?? 0.14, beats[3] ?? 0.44], durSec, 14, -16, 0.12);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-mar" />
          <RisingMusicNotes color1="#E11D48" color2="#22C55E" />
          {/* Left Red/Yellow Maraca */}
          <motion.g
            animate={{ rotate: leftShake.values }}
            transition={{ duration: leftShake.duration, times: leftShake.times }}
            style={{ transformOrigin: '104px 236px' }}
          >
            <rect x={96} y={156} width={18} height={86} rx={9} fill="#B45309" stroke="#451A03" strokeWidth="4.5" />
            <ellipse cx={105} cy={112} rx={40} ry={50} fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" />
            <path d="M68 106 Q105 120 142 106" fill="none" stroke="#FACC15" strokeWidth="10" />
            <path d="M72 130 Q105 144 138 130" fill="none" stroke="#22C55E" strokeWidth="8" />
          </motion.g>
          {/* Right Blue/Pink Maraca */}
          <motion.g
            animate={{ rotate: rightShake.values }}
            transition={{ duration: rightShake.duration, times: rightShake.times }}
            style={{ transformOrigin: '196px 236px' }}
          >
            <rect x={186} y={156} width={18} height={86} rx={9} fill="#B45309" stroke="#451A03" strokeWidth="4.5" />
            <ellipse cx={195} cy={112} rx={40} ry={50} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" />
            <path d="M158 106 Q195 120 232 106" fill="none" stroke="#F472B6" strokeWidth="10" />
            <path d="M162 130 Q195 144 228 130" fill="none" stroke="#FACC15" strokeWidth="8" />
          </motion.g>
        </svg>
      );
    }

    case 'violin':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-vio" />
          <GroundShadow cy={272} rx={68} />
          <RisingMusicNotes color1="#B45309" color2="#EC4899" />
          <motion.g
            animate={{ rotate: [-6, 4, -6] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 160px' }}
          >
            <path
              d="M150 108 C114 108 98 132 106 156 C112 170 92 182 88 206 C84 242 114 264 150 264 C186 264 216 242 212 206 C208 182 188 170 194 156 C202 132 186 108 150 108 Z"
              fill="#D97706" stroke="#78350F" strokeWidth="5.5"
            />
            <rect x={140} y={36} width={20} height={116} rx={6} fill="#78350F" stroke="#451A03" strokeWidth="4" />
            <circle cx={150} cy={32} r={12} fill="#B45309" stroke="#451A03" strokeWidth="4" />
            <rect x={136} y={224} width={28} height={24} rx={6} fill="#1E293B" />
            {[144, 148, 152, 156].map((x) => (
              <line key={x} x1={x} y1={42} x2={x} y2={224} stroke="#FEF3C7" strokeWidth="2" />
            ))}
          </motion.g>
          {/* Gliding Bow */}
          <motion.g
            animate={{ x: [-28, 28, -28] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1={62} y1={184} x2={238} y2={166} stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
            <line x1={66} y1={190} x2={234} y2={172} stroke="#FFFBEB" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'harp':
    default:
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="mus-harp" />
          <GroundShadow cy={270} rx={72} />
          <RisingMusicNotes color1="#7C3AED" color2="#FACC15" />
          {/* Shimmering Harp Strings */}
          {[104, 120, 136, 152, 168, 184].map((x, idx) => (
            <motion.line
              key={x}
              x1={x} y1={72 + idx * 8} x2={x} y2={226} stroke="#FEF08A" strokeWidth="3"
              animate={{ opacity: [0.55, 1, 0.55], x: [0, 1.5, 0] }}
              transition={{ duration: 0.45, repeat: Infinity, delay: idx * 0.08 }}
            />
          ))}
          {/* Golden Winged Harp Frame */}
          <path d="M84 236 L216 236 L204 256 L96 256 Z" fill="#D97706" stroke="#78350F" strokeWidth="5" strokeLinejoin="round" />
          <path d="M90 236 L82 62 C80 42 104 40 116 58 C134 86 168 86 206 112 C226 126 218 154 200 162 L188 236" fill="none" stroke="#FACC15" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M90 236 L82 62 C80 42 104 40 116 58 C134 86 168 86 206 112 C226 126 218 154 200 162 L188 236" fill="none" stroke="#854D0E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
