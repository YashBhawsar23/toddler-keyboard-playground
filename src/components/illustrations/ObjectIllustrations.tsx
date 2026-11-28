'use client';

import { motion } from 'framer-motion';
import type { SyncTimingConfig } from '@/types/experience';
import {
  CuteEyes,
  GroundShadow,
  RosyCheeks,
  SoundCallArcs,
  ToyLightingDefs,
  buildBeatKeyframes,
} from './SharedSvgParts';

export function ObjectIllustration({
  id,
  sync,
}: {
  id: string;
  sync?: SyncTimingConfig;
}) {
  const beats = sync?.beatOffsetsSec ?? [0.02, 0.25];
  const durSec = (sync?.durationMs ?? 720) / 1000;
  const beatPulse = buildBeatKeyframes(beats, durSec, 1.0, 1.12, 0.16);
  const bounceY = buildBeatKeyframes(beats, durSec, 0, -28, 0.18);

  switch (id) {
    case 'ball':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-ball" />
          <GroundShadow cy={266} rx={72} />
          <motion.g
            animate={{ y: bounceY.values, rotate: [0, 18, -12, 0] }}
            transition={{
              y: { duration: bounceY.duration, times: bounceY.times, ease: 'easeOut' },
              rotate: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 160px' }}
          >
            <circle cx={150} cy={156} r={88} fill="#FACC15" stroke="#1E293B" strokeWidth="5.5" />
            {/* Vibrant Striped Panels */}
            <path d="M150 68 C110 100 110 212 150 244 C118 238 62 206 62 156 C62 106 118 74 150 68 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="4.5" />
            <path d="M150 68 C190 100 190 212 150 244 C182 238 238 206 238 156 C238 106 182 74 150 68 Z" fill="#3B82F6" stroke="#1E293B" strokeWidth="4.5" />
            <circle cx={150} cy={156} r={22} fill="#FFFFFF" stroke="#1E293B" strokeWidth="4.5" />
            <circle cx={150} cy={156} r={88} fill="url(#obj-ball-sheen)" />
            <ellipse cx={116} cy={104} rx={22} ry={10} fill="#FFFFFF" opacity={0.45} transform="rotate(-28 116 104)" />
          </motion.g>
        </svg>
      );

    case 'balloon':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-balloon" />
          <motion.g
            initial={{ y: 46, scale: 0.78 }}
            animate={{ y: [-6, 8, -6], scale: beatPulse.values, rotate: [-4, 4, -4] }}
            transition={{
              y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: beatPulse.duration, times: beatPulse.times },
              rotate: { duration: 3.0, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 130px' }}
          >
            {/* Curled Ribbon String */}
            <path
              d="M150 202 Q132 228 158 248 Q174 262 146 284"
              fill="none"
              stroke="#EC4899"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Knot */}
            <path d="M140 202 L160 202 L150 188 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4" strokeLinejoin="round" />
            {/* Glossy Balloon */}
            <ellipse cx={150} cy={118} rx={72} ry={84} fill="#F43F5E" stroke="#881337" strokeWidth="5.5" />
            <ellipse cx={150} cy={118} rx={72} ry={84} fill="url(#obj-balloon-sheen)" />
            <ellipse cx={118} cy={78} rx={16} ry={30} fill="#FFFFFF" opacity={0.48} transform="rotate(-22 118 78)" />
            <CuteEyes leftX={126} rightX={174} y={114} radius={8.5} color="#4C0519" />
            <RosyCheeks leftX={108} rightX={192} y={132} color="#FDE047" opacity={0.55} />
            <path d="M136 136 Q150 148 164 136" fill="none" stroke="#4C0519" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'clock': {
      const pendulumKf = buildBeatKeyframes(beats, durSec, -14, 14, 0.16);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-clock" />
          <GroundShadow cy={266} rx={76} />
          {/* Twin Alarm Bells */}
          <motion.g
            animate={{ rotate: pendulumKf.values.map((v) => v * 0.45) }}
            transition={{ duration: pendulumKf.duration, times: pendulumKf.times }}
            style={{ transformOrigin: '150px 150px' }}
          >
            <circle cx={90} cy={74} r={24} fill="#FACC15" stroke="#78350F" strokeWidth="5" />
            <circle cx={210} cy={74} r={24} fill="#FACC15" stroke="#78350F" strokeWidth="5" />
            <rect x={142} y={44} width={16} height={18} rx={6} fill="#94A3B8" stroke="#1E293B" strokeWidth="4" />
            <circle cx={150} cy={42} r={8} fill="#EF4444" stroke="#7F1D1D" strokeWidth="3.5" />
          </motion.g>
          {/* Legs */}
          <line x1={104} y1={226} x2={88} y2={256} stroke="#312E81" strokeWidth="10" strokeLinecap="round" />
          <line x1={196} y1={226} x2={212} y2={256} stroke="#312E81" strokeWidth="10" strokeLinecap="round" />
          {/* Clock Case */}
          <circle cx={150} cy={156} r={82} fill="#6366F1" stroke="#312E81" strokeWidth="5.5" />
          <circle cx={150} cy={156} r={82} fill="url(#obj-clock-sheen)" />
          <circle cx={150} cy={156} r={66} fill="#FFFBEB" stroke="#312E81" strokeWidth="4" />
          {/* Hour Ticks */}
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1={150}
              y1={98}
              x2={150}
              y2={108}
              stroke="#4F46E5"
              strokeWidth="5"
              strokeLinecap="round"
              transform={`rotate(${deg} 150 156)`}
            />
          ))}
          <CuteEyes leftX={130} rightX={170} y={136} radius={6.5} color="#1E1B4B" />
          <path d="M138 178 Q150 188 162 178" fill="none" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
          {/* Hands Synced with Tick-Tock */}
          <line x1={150} y1={156} x2={122} y2={136} stroke="#1E1B4B" strokeWidth="6" strokeLinecap="round" />
          <motion.line
            x1={150}
            y1={156}
            x2={150}
            y2={106}
            stroke="#EF4444"
            strokeWidth="4.5"
            strokeLinecap="round"
            style={{ transformOrigin: '150px 156px' }}
            animate={{ rotate: [0, 12, 24, 36, 48] }}
            transition={{ duration: durSec, ease: 'linear' }}
          />
          <circle cx={150} cy={156} r={7} fill="#FACC15" stroke="#1E1B4B" strokeWidth="3.5" />
        </svg>
      );
    }

    case 'hand-bell': {
      const swingKf = buildBeatKeyframes(beats, durSec, 0, 16, 0.14);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-hbell" />
          <SoundCallArcs x={230} y={154} color="#F59E0B" beatOffsetsSec={beats} />
          <SoundCallArcs x={70} y={154} color="#F59E0B" beatOffsetsSec={beats} direction="left" />
          <motion.g
            animate={{ rotate: swingKf.values }}
            transition={{ duration: swingKf.duration, times: swingKf.times }}
            style={{ transformOrigin: '150px 58px' }}
          >
            {/* Wooden Handle */}
            <rect x={136} y={40} width={28} height={62} rx={14} fill="#B45309" stroke="#451A03" strokeWidth="5" />
            <circle cx={150} cy={42} r={16} fill="#D97706" stroke="#451A03" strokeWidth="5" />
            {/* Clapper */}
            <circle cx={150} cy={236} r={16} fill="#EA580C" stroke="#78350F" strokeWidth="4.5" />
            {/* Brass Bell Dome */}
            <path
              d="M150 94 C108 94 90 134 86 178 C82 204 66 218 66 226 L234 226 C234 218 218 204 214 178 C210 134 192 94 150 94 Z"
              fill="#FACC15"
              stroke="#92400E"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <path
              d="M150 94 C108 94 90 134 86 178 C82 204 66 218 66 226 L234 226 C234 218 218 204 214 178 C210 134 192 94 150 94 Z"
              fill="url(#obj-hbell-sheen)"
            />
            <CuteEyes leftX={132} rightX={168} y={166} radius={7.5} color="#78350F" />
            <path d="M138 186 Q150 196 162 186" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );
    }

    case 'carrot':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-carrot" />
          <GroundShadow cy={266} rx={64} />
          <motion.g
            animate={{ scale: beatPulse.values, rotate: [-6, 6, -6] }}
            transition={{
              scale: { duration: beatPulse.duration, times: beatPulse.times },
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 158px' }}
          >
            {/* Leafy Green Crown */}
            <path d="M148 92 Q120 40 100 58 Q122 86 144 96 Z" fill="#22C55E" stroke="#14532D" strokeWidth="4.5" />
            <path d="M150 92 Q150 28 168 44 Q166 78 154 96 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="4.5" />
            <path d="M152 94 Q188 46 202 68 Q178 92 156 98 Z" fill="#16A34A" stroke="#14532D" strokeWidth="4.5" />
            {/* Plump Carrot Body */}
            <path
              d="M96 106 C96 86 204 86 204 106 C204 152 174 252 150 256 C126 252 96 152 96 106 Z"
              fill="#FB923C"
              stroke="#9A3412"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <path
              d="M96 106 C96 86 204 86 204 106 C204 152 174 252 150 256 C126 252 96 152 96 106 Z"
              fill="url(#obj-carrot-sheen)"
            />
            {/* Carrot Ridge Stripes */}
            <path d="M108 134 Q124 138 132 134 M168 176 Q182 180 188 176" stroke="#C2410C" strokeWidth="4" strokeLinecap="round" />
            <CuteEyes leftX={130} rightX={170} y={136} radius={8} color="#7C2D12" />
            <RosyCheeks leftX={116} rightX={184} y={152} rx={9} ry={5.5} color="#FECACA" />
            <path d="M138 156 Q150 166 162 156" fill="none" stroke="#7C2D12" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'apple':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-apple" />
          <GroundShadow cy={266} rx={76} />
          <motion.g
            animate={{ scale: beatPulse.values, y: [0, -8, 0] }}
            transition={{
              scale: { duration: beatPulse.duration, times: beatPulse.times },
              y: { duration: 2.0, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Stem & Leaf */}
            <path d="M150 86 Q152 58 164 46" fill="none" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
            <path d="M154 68 Q192 42 208 66 Q184 90 154 74 Z" fill="#22C55E" stroke="#14532D" strokeWidth="4.5" />
            {/* Glossy Apple Body */}
            <path
              d="M150 96 C122 76 68 88 68 152 C68 214 110 250 138 248 C144 247 148 244 150 242 C152 244 156 247 162 248 C190 250 232 214 232 152 C232 88 178 76 150 96 Z"
              fill="#EF4444"
              stroke="#7F1D1D"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <path
              d="M150 96 C122 76 68 88 68 152 C68 214 110 250 138 248 C144 247 148 244 150 242 C152 244 156 247 162 248 C190 250 232 214 232 152 C232 88 178 76 150 96 Z"
              fill="url(#obj-apple-sheen)"
            />
            <ellipse cx={104} cy={128} rx={14} ry={24} fill="#FFFFFF" opacity={0.42} transform="rotate(-18 104 128)" />
            <CuteEyes leftX={126} rightX={174} y={152} radius={8.5} color="#450A0A" />
            <RosyCheeks leftX={108} rightX={192} y={170} color="#FECACA" opacity={0.7} />
            <path d="M136 176 Q150 188 164 176" fill="none" stroke="#450A0A" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'banana':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-banana" />
          <GroundShadow cy={266} rx={72} />
          <motion.g
            animate={{ rotate: [-6, 8, -6], scale: beatPulse.values }}
            transition={{
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: beatPulse.duration, times: beatPulse.times },
            }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Inner Creamy Banana Tip */}
            <path
              d="M138 46 C154 38 172 44 176 64 L172 114 L128 114 Z"
              fill="#FEF9C3"
              stroke="#92400E"
              strokeWidth="4.5"
            />
            {/* Main Peel Body */}
            <path
              d="M126 112 L174 112 C188 178 194 236 164 252 C136 266 106 238 112 182 Z"
              fill="#FACC15"
              stroke="#854D0E"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            {/* Left & Right Flared Peels */}
            <motion.path
              d="M126 114 Q76 116 64 166 Q94 168 122 146 Z"
              fill="#FDE047"
              stroke="#854D0E"
              strokeWidth="4.5"
              strokeLinejoin="round"
              animate={{ rotate: [0, -10, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ transformOrigin: '126px 114px' }}
            />
            <motion.path
              d="M174 114 Q224 116 236 166 Q206 168 178 146 Z"
              fill="#FDE047"
              stroke="#854D0E"
              strokeWidth="4.5"
              strokeLinejoin="round"
              animate={{ rotate: [0, 10, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ transformOrigin: '174px 114px' }}
            />
            <CuteEyes leftX={138} rightX={168} y={168} radius={7.5} color="#713F12" />
            <RosyCheeks leftX={126} rightX={180} y={182} rx={8} ry={5} />
            <path d="M142 186 Q153 196 164 186" fill="none" stroke="#713F12" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'milk-bottle':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-milk" />
          <GroundShadow cy={266} rx={68} />
          <motion.g
            animate={{ rotate: [-10, 12, -10], y: [-4, 4, -4] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 168px' }}
          >
            {/* Nipple / Cap */}
            <path d="M136 42 C136 28 164 28 164 42 L170 72 L130 72 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="4.5" />
            <rect x={112} y={70} width={76} height={24} rx={12} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" />
            {/* Glass Bottle */}
            <rect x={96} y={92} width={108} height={158} rx={30} fill="#E0F2FE" stroke="#0C4A6E" strokeWidth="5.5" />
            {/* Creamy Milk Wave Inside */}
            <motion.path
              d="M102 142 Q126 134 150 142 T198 142 L198 220 C198 236 186 244 170 244 L130 244 C114 244 102 236 102 220 Z"
              fill="#FFFFFF"
              animate={{ y: [-3, 3, -3] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
            <rect x={96} y={92} width={108} height={158} rx={30} fill="url(#obj-milk-sheen)" />
            {/* Ounce Marks */}
            {[132, 162, 192].map((y) => (
              <line key={y} x1={108} y1={y} x2={120} y2={y} stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
            ))}
            <CuteEyes leftX={134} rightX={168} y={178} radius={7.5} color="#0C4A6E" />
            <RosyCheeks leftX={120} rightX={182} y={194} rx={8} ry={5} />
            <path d="M140 196 Q151 206 162 196" fill="none" stroke="#0C4A6E" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'toy-train':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-ttrain" />
          {/* Wooden Playroom Floor Line */}
          <line x1={26} y1={248} x2={274} y2={248} stroke="#D97706" strokeWidth="8" strokeLinecap="round" />
          <motion.g
            initial={{ x: -160 }}
            animate={{ x: 0, y: [-2, 3, -2] }}
            transition={{
              x: { type: 'spring', stiffness: 150, damping: 16 },
              y: { duration: 0.7, repeat: Infinity },
            }}
          >
            {/* Cab Block */}
            <rect x={60} y={118} width={68} height={92} rx={12} fill="#F43F5E" stroke="#881337" strokeWidth="5" />
            <rect x={52} y={106} width={84} height={18} rx={9} fill="#FACC15" stroke="#854D0E" strokeWidth="4.5" />
            <rect x={74} y={134} width={40} height={32} rx={8} fill="#BAE6FD" stroke="#881337" strokeWidth="4" />
            {/* Blue Wooden Boiler */}
            <rect x={128} y={142} width={108} height={68} rx={14} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" />
            <rect x={144} y={112} width={34} height={30} rx={8} fill="#22C55E" stroke="#14532D" strokeWidth="4.5" />
            {/* Wooden Chimney */}
            <rect x={192} y={100} width={28} height={42} rx={8} fill="#FB923C" stroke="#7C2D12" strokeWidth="4.5" />
            <circle cx={206} cy={92} r={14} fill="#FFFFFF" opacity={0.85} />
            {/* Wooden Wheels */}
            {[90, 154, 210].map((cx) => (
              <motion.g
                key={cx}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: `${cx}px 222px` }}
              >
                <circle cx={cx} cy={222} r={22} fill="#FACC15" stroke="#78350F" strokeWidth="5" />
                <circle cx={cx} cy={222} r={8} fill="#EF4444" />
              </motion.g>
            ))}
          </motion.g>
        </svg>
      );

    case 'teddy-bear':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-teddy" />
          <GroundShadow cy={272} rx={78} />
          {/* Ears */}
          <circle cx={96} cy={82} r={26} fill="#D97706" stroke="#451A03" strokeWidth="5" />
          <circle cx={96} cy={82} r={14} fill="#FDE68A" />
          <circle cx={204} cy={82} r={26} fill="#D97706" stroke="#451A03" strokeWidth="5" />
          <circle cx={204} cy={82} r={14} fill="#FDE68A" />
          {/* Body */}
          <ellipse cx={150} cy={208} rx={62} ry={52} fill="#D97706" stroke="#451A03" strokeWidth="5" />
          <ellipse cx={150} cy={214} rx={38} ry={34} fill="#FEF3C7" />
          {/* Waving Hug Arms */}
          <motion.ellipse
            cx={86}
            cy={188}
            rx={22}
            ry={16}
            fill="#D97706"
            stroke="#451A03"
            strokeWidth="5"
            animate={{ rotate: [-14, 14, -14] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{ transformOrigin: '104px 188px' }}
          />
          <motion.ellipse
            cx={214}
            cy={188}
            rx={22}
            ry={16}
            fill="#D97706"
            stroke="#451A03"
            strokeWidth="5"
            animate={{ rotate: [14, -14, 14] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{ transformOrigin: '196px 188px' }}
          />
          {/* Paws */}
          <ellipse cx={116} cy={254} rx={22} ry={15} fill="#B45309" stroke="#451A03" strokeWidth="5" />
          <ellipse cx={116} cy={254} rx={11} ry={7} fill="#FDE68A" />
          <ellipse cx={184} cy={254} rx={22} ry={15} fill="#B45309" stroke="#451A03" strokeWidth="5" />
          <ellipse cx={184} cy={254} rx={11} ry={7} fill="#FDE68A" />
          {/* Cuddly Pink Heart */}
          <motion.path
            d="M150 236 C150 236 122 216 122 198 C122 186 132 180 140 180 C145 180 148 184 150 188 C152 184 155 180 160 180 C168 180 178 186 178 198 C178 216 150 236 150 236 Z"
            fill="#F43F5E"
            stroke="#881337"
            strokeWidth="3.5"
            animate={{ scale: beatPulse.values }}
            transition={{ duration: beatPulse.duration, times: beatPulse.times }}
            style={{ transformOrigin: '150px 206px' }}
          />
          {/* Head */}
          <circle cx={150} cy={124} r={56} fill="#D97706" stroke="#451A03" strokeWidth="5" />
          <circle cx={150} cy={124} r={56} fill="url(#obj-teddy-sheen)" />
          <ellipse cx={150} cy={142} rx={28} ry={22} fill="#FEF3C7" />
          <CuteEyes leftX={126} rightX={174} y={114} radius={8.5} color="#451A03" />
          <RosyCheeks leftX={108} rightX={192} y={134} />
          <ellipse cx={150} cy={132} rx={10} ry={7} fill="#451A03" />
          <path d="M138 148 Q150 158 162 148" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'football':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-fball" />
          <GroundShadow cy={266} rx={72} />
          <motion.g
            animate={{ y: bounceY.values, rotate: [0, 360] }}
            transition={{
              y: { duration: bounceY.duration, times: bounceY.times, ease: 'easeOut' },
              rotate: { duration: 2.8, repeat: Infinity, ease: 'linear' },
            }}
            style={{ transformOrigin: '150px 156px' }}
          >
            <circle cx={150} cy={156} r={86} fill="#FFFFFF" stroke="#1E293B" strokeWidth="5.5" />
            {/* Classic Pentagon Patches */}
            <polygon points="150,126 178,146 168,178 132,178 122,146" fill="#1E293B" />
            <polygon points="150,70 170,92 150,104 130,92" fill="#1E293B" />
            <polygon points="82,118 104,126 98,152 72,146" fill="#1E293B" />
            <polygon points="218,118 228,146 202,152 196,126" fill="#1E293B" />
            <polygon points="98,218 122,202 138,224 114,238" fill="#1E293B" />
            <polygon points="202,218 186,238 162,224 178,202" fill="#1E293B" />
            <line x1={150} y1={104} x2={150} y2={126} stroke="#1E293B" strokeWidth="4" />
            <line x1={122} y1={146} x2={98} y2={152} stroke="#1E293B" strokeWidth="4" />
            <line x1={178} y1={146} x2={202} y2={152} stroke="#1E293B" strokeWidth="4" />
            <line x1={132} y1={178} x2={122} y2={202} stroke="#1E293B" strokeWidth="4" />
            <line x1={168} y1={178} x2={178} y2={202} stroke="#1E293B" strokeWidth="4" />
            <circle cx={150} cy={156} r={86} fill="url(#obj-fball-sheen)" />
          </motion.g>
        </svg>
      );

    case 'bubble-wand':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-wand" />
          {/* Floating Iridescent Bubbles */}
          {[
            { cx: 190, cy: 110, r: 22, delay: 0, fill: '#BAE6FD' },
            { cx: 230, cy: 74, r: 16, delay: 0.16, fill: '#FBCFE8' },
            { cx: 158, cy: 64, r: 14, delay: 0.32, fill: '#DDD6FE' },
            { cx: 222, cy: 148, r: 12, delay: 0.45, fill: '#A5F3FC' },
          ].map((b, i) => (
            <motion.g
              key={i}
              initial={{ scale: 0.3, opacity: 0, y: 24 }}
              animate={{ scale: [0.5, 1.08, 1], opacity: [0.4, 0.95, 0.7], y: [18, -14, -24] }}
              transition={{ duration: 1.4, delay: b.delay, repeat: Infinity, repeatType: 'reverse' }}
              style={{ transformOrigin: `${b.cx}px ${b.cy}px` }}
            >
              <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.fill} fillOpacity={0.55} stroke="#FFFFFF" strokeWidth="3.5" />
              <circle cx={b.cx - b.r * 0.3} cy={b.cy - b.r * 0.3} r={b.r * 0.28} fill="#FFFFFF" opacity={0.85} />
            </motion.g>
          ))}

          {/* Starry Wand */}
          <motion.g
            animate={{ rotate: [-12, 8, -12] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '92px 236px' }}
          >
            <line x1={76} y1={256} x2={126} y2={156} stroke="#EC4899" strokeWidth="14" strokeLinecap="round" />
            <line x1={76} y1={256} x2={126} y2={156} stroke="#831843" strokeWidth="4" strokeLinecap="round" opacity={0.35} />
            {/* Bubble Ring */}
            <circle cx={142} cy={126} r={34} fill="#38BDF8" fillOpacity={0.35} stroke="#F43F5E" strokeWidth="10" />
            <circle cx={142} cy={126} r={34} fill="none" stroke="#FDE047" strokeWidth="3" />
          </motion.g>
        </svg>
      );

    case 'toothbrush':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-brush" />
          {[
            { cx: 196, cy: 84, r: 10, delay: 0 },
            { cx: 232, cy: 96, r: 13, delay: 0.2 },
            { cx: 214, cy: 64, r: 8, delay: 0.4 },
          ].map((b, i) => (
            <motion.circle
              key={i}
              cx={b.cx} cy={b.cy} r={b.r} fill="#CCFBF1" stroke="#FFFFFF" strokeWidth="3"
              animate={{ y: [6, -12, 6], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: b.delay }}
            />
          ))}
          <motion.g
            animate={{ x: [-16, 16, -16], rotate: [-16, -10, -16] }}
            transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Bristles */}
            {[164, 178, 192, 206, 220].map((x) => (
              <rect key={x} x={x} y={114} width={10} height={34} rx={5} fill="#FFFFFF" stroke="#0F766E" strokeWidth="3.5" />
            ))}
            {/* Mint Toothpaste Swirl */}
            <path d="M162 114 Q182 88 212 102 Q230 110 236 114 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
            {/* Brush Handle */}
            <rect x={44} y={144} width={196} height={26} rx={13} fill="#14B8A6" stroke="#134E4A" strokeWidth="5" />
            <rect x={68} y={150} width={66} height={14} rx={7} fill="#FACC15" />
          </motion.g>
        </svg>
      );

    case 'umbrella':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-umb" />
          <motion.g
            initial={{ scaleY: 0.55, scaleX: 0.45 }}
            animate={{ scaleY: 1, scaleX: 1, rotate: [-4, 4, -4] }}
            transition={{
              scaleY: { type: 'spring', stiffness: 220, damping: 14 },
              scaleX: { type: 'spring', stiffness: 220, damping: 14 },
              rotate: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            {/* Handle */}
            <path d="M150 62 L150 236 C150 256 176 258 178 236" fill="none" stroke="#B45309" strokeWidth="12" strokeLinecap="round" />
            {/* Colorful Rainbow Canopy */}
            <path d="M46 154 C46 92 94 56 150 56 C206 56 254 92 254 154 Q228 138 202 154 Q176 138 150 154 Q124 138 98 154 Q72 138 46 154 Z" fill="#EC4899" stroke="#831843" strokeWidth="5.5" strokeLinejoin="round" />
            <path d="M98 154 C104 92 126 56 150 56 C174 56 196 92 202 154 Q176 138 150 154 Q124 138 98 154 Z" fill="#FACC15" stroke="#831843" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M130 154 C134 94 142 56 150 56 C158 56 166 94 170 154 Q150 140 130 154 Z" fill="#38BDF8" stroke="#831843" strokeWidth="4" />
            <circle cx={150} cy={52} r={8} fill="#FACC15" stroke="#831843" strokeWidth="4" />
          </motion.g>
        </svg>
      );

    case 'cup':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-cup" />
          <GroundShadow cy={266} rx={72} />
          <motion.g
            animate={{ rotate: [-8, 8, -8] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 168px' }}
          >
            {/* Sippy Handles */}
            <path d="M96 134 C62 134 60 198 98 202" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
            <path d="M204 134 C238 134 240 198 202 202" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
            {/* Spout & Lid */}
            <path d="M138 58 L162 58 L166 88 L134 88 Z" fill="#FACC15" stroke="#0C4A6E" strokeWidth="4.5" />
            <ellipse cx={150} cy={104} rx={62} ry={20} fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="5" />
            {/* Cup Body */}
            <path d="M92 108 L208 108 L194 236 C192 248 174 254 150 254 C126 254 108 248 106 236 Z" fill="#BAE6FD" stroke="#0C4A6E" strokeWidth="5.5" strokeLinejoin="round" />
            <path d="M92 108 L208 108 L194 236 C192 248 174 254 150 254 C126 254 108 248 106 236 Z" fill="url(#obj-cup-sheen)" />
            <CuteEyes leftX={130} rightX={170} y={168} radius={7.5} color="#0C4A6E" />
            <RosyCheeks leftX={116} rightX={184} y={184} rx={8} ry={5} />
            <path d="M138 188 Q150 198 162 188" fill="none" stroke="#0C4A6E" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-book" />
          <GroundShadow cy={258} rx={96} />
          <motion.g
            initial={{ scale: 0.72 }}
            animate={{ scale: beatPulse.values, y: [-4, 4, -4] }}
            transition={{
              scale: { duration: beatPulse.duration, times: beatPulse.times },
              y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Cover */}
            <rect x={44} y={88} width={212} height={148} rx={16} fill="#6366F1" stroke="#312E81" strokeWidth="5.5" />
            {/* Left & Right Open Pages */}
            <path d="M56 98 Q106 86 150 104 L150 226 Q106 210 56 222 Z" fill="#FFFBEB" stroke="#312E81" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M244 98 Q194 86 150 104 L150 226 Q194 210 244 222 Z" fill="#FEF9C3" stroke="#312E81" strokeWidth="4.5" strokeLinejoin="round" />
            {/* Picture Star on Page */}
            <path d="M102 132 L110 150 L128 152 L114 164 L118 182 L102 172 L86 182 L90 164 L76 152 L94 150 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="3.5" strokeLinejoin="round" />
            {/* Picture Lines on Right Page */}
            <line x1={170} y1={134} x2={222} y2={134} stroke="#EC4899" strokeWidth="7" strokeLinecap="round" />
            <line x1={170} y1={156} x2={216} y2={156} stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
            <line x1={170} y1={178} x2={222} y2={178} stroke="#22C55E" strokeWidth="7" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'spoon':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-spoon" />
          <GroundShadow cy={268} rx={58} />
          <motion.g
            animate={{ rotate: [-14, 14, -14], scale: beatPulse.values }}
            transition={{
              rotate: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: beatPulse.duration, times: beatPulse.times },
            }}
            style={{ transformOrigin: '150px 160px' }}
          >
            {/* Handle */}
            <rect x={136} y={128} width={28} height={134} rx={14} fill="#A78BFA" stroke="#4C1D95" strokeWidth="5" />
            {/* Shiny Bowl */}
            <ellipse cx={150} cy={96} rx={44} ry={58} fill="#E2E8F0" stroke="#4C1D95" strokeWidth="5.5" />
            <ellipse cx={150} cy={96} rx={30} ry={42} fill="#F8FAFC" />
            <CuteEyes leftX={136} rightX={164} y={88} radius={6.5} color="#4C1D95" />
            <RosyCheeks leftX={124} rightX={176} y={102} rx={7} ry={4} />
            <path d="M140 106 Q150 116 160 106" fill="none" stroke="#4C1D95" strokeWidth="4" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'rubber-duck':
    default:
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="obj-rduck" />
          {/* Soapy Bath Foam */}
          <ellipse cx={150} cy={252} rx={104} ry={22} fill="#BAE6FD" stroke="#0284C7" strokeWidth="4" />
          {[82, 114, 186, 218].map((cx) => (
            <circle key={cx} cx={cx} cy={246} r={14} fill="#FFFFFF" opacity={0.85} />
          ))}
          <motion.g
            animate={{ scale: beatPulse.values, y: [-4, 4, -4] }}
            transition={{
              scale: { duration: beatPulse.duration, times: beatPulse.times },
              y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 180px' }}
          >
            <ellipse cx={154} cy={196} rx={64} ry={48} fill="#FACC15" stroke="#854D0E" strokeWidth="5" />
            <ellipse cx={154} cy={196} rx={64} ry={48} fill="url(#obj-rduck-sheen)" />
            <path d="M210 180 Q242 162 232 198 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="4.5" strokeLinejoin="round" />
            <ellipse cx={154} cy={196} rx={36} ry={24} fill="#FEF08A" stroke="#854D0E" strokeWidth="4" />
            <circle cx={136} cy={120} r={48} fill="#FACC15" stroke="#854D0E" strokeWidth="5" />
            <circle cx={136} cy={120} r={48} fill="url(#obj-rduck-sheen)" />
            <CuteEyes leftX={116} rightX={152} y={114} radius={8} color="#451A03" />
            <RosyCheeks leftX={100} rightX={168} y={132} />
            <ellipse cx={124} cy={138} rx={24} ry={12} fill="#FB923C" stroke="#854D0E" strokeWidth="4.5" />
          </motion.g>
        </svg>
      );
  }
}
