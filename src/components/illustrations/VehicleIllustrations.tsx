'use client';

import { motion } from 'framer-motion';
import type { SyncTimingConfig } from '@/types/experience';
import {
  CuteEyes,
  GroundShadow,
  SoundCallArcs,
  ToyLightingDefs,
  buildBeatKeyframes,
} from './SharedSvgParts';

export function VehicleIllustration({
  id,
  sync,
}: {
  id: string;
  sync?: SyncTimingConfig;
}) {
  const beats = sync?.beatOffsetsSec ?? [0.05, 0.3];
  const durSec = (sync?.durationMs ?? 850) / 1000;
  const honkBounce = buildBeatKeyframes(beats, durSec, 1.0, 1.07, 0.14);

  switch (id) {
    case 'car':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-car" />
          {/* Road Surface & Moving Lane Stripes */}
          <rect x={10} y={232} width={280} height={32} rx={14} fill="#64748B" />
          <motion.g
            animate={{ x: [0, -64] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
          >
            {[30, 94, 158, 222, 286].map((x) => (
              <rect key={x} x={x} y={245} width={34} height={6} rx={3} fill="#FEF08A" />
            ))}
          </motion.g>
          <SoundCallArcs x={258} y={168} color="#EF4444" beatOffsetsSec={beats} />
          {/* Driving Entrance Across Stage */}
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 3, -2], scale: honkBounce.values }}
            transition={{
              x: { type: 'spring', stiffness: 130, damping: 16 },
              y: { duration: 0.65, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: honkBounce.duration, times: honkBounce.times },
            }}
            style={{ transformOrigin: '150px 180px' }}
          >
            {/* Puff Clouds */}
            <motion.g
              animate={{ x: [-16, 4, -16], opacity: [0.35, 0.9, 0.35] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <circle cx={34} cy={208} r={12} fill="#FFFFFF" />
              <circle cx={48} cy={202} r={9} fill="#FFFFFF" />
            </motion.g>
            {/* Roof & Windows */}
            <path d="M78 156 C92 104 128 92 162 92 C196 92 220 112 230 156 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" />
            <path d="M96 152 C106 116 128 108 148 108 L148 152 Z" fill="#BAE6FD" stroke="#7F1D1D" strokeWidth="4" />
            <path d="M160 108 C184 108 206 120 214 152 L160 152 Z" fill="#BAE6FD" stroke="#7F1D1D" strokeWidth="4" />
            {/* Body */}
            <rect x={44} y={148} width={212} height={68} rx={30} fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" />
            <rect x={44} y={148} width={212} height={68} rx={30} fill="url(#veh-car-sheen)" />
            <circle cx={246} cy={176} r={12} fill="#FEF08A" stroke="#7F1D1D" strokeWidth="4" />
            <rect x={36} y={200} width={228} height={14} rx={7} fill="#E2E8F0" stroke="#475569" strokeWidth="4" />
            <CuteEyes leftX={176} rightX={198} y={132} radius={5.5} color="#1E293B" />
            {/* Spinning Wheels */}
            {[96, 204].map((cx) => (
              <motion.g
                key={cx}
                style={{ transformOrigin: `${cx}px 218px` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx={cx} cy={218} r={28} fill="#334155" stroke="#0F172A" strokeWidth="5" />
                <circle cx={cx} cy={218} r={14} fill="#F1F5F9" />
                <line x1={cx - 10} y1={218} x2={cx + 10} y2={218} stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                <line x1={cx} y1={208} x2={cx} y2={228} stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
              </motion.g>
            ))}
          </motion.g>
        </svg>
      );

    case 'airplane':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-air" />
          {/* Drifting Sky Clouds */}
          <motion.g
            animate={{ x: [28, -28, 28] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            opacity={0.85}
          >
            <circle cx={58} cy={88} r={18} fill="#FFFFFF" />
            <circle cx={78} cy={84} r={22} fill="#FFFFFF" />
            <circle cx={98} cy={90} r={16} fill="#FFFFFF" />
            <circle cx={216} cy={234} r={18} fill="#FFFFFF" />
            <circle cx={238} cy={230} r={22} fill="#FFFFFF" />
            <circle cx={258} cy={236} r={16} fill="#FFFFFF" />
          </motion.g>
          {/* Soaring Airplane Flight Path */}
          <motion.g
            initial={{ x: -240, y: 80, rotate: -14 }}
            animate={{ x: 0, y: [-8, 8, -8], rotate: [-4, 2, -4] }}
            transition={{
              x: { type: 'spring', stiffness: 120, damping: 16 },
              y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            <path d="M118 134 L82 68 L128 74 L172 134 Z" fill="#FACC15" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <path d="M52 146 L34 96 L74 102 L92 146 Z" fill="#EF4444" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <path
              d="M48 158 C48 134 94 126 174 126 C224 126 254 142 254 162 C254 182 222 192 174 192 C94 192 48 182 48 158 Z"
              fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5"
            />
            <path
              d="M48 158 C48 134 94 126 174 126 C224 126 254 142 254 162 C254 182 222 192 174 192 C94 192 48 182 48 158 Z"
              fill="url(#veh-air-sheen)"
            />
            <rect x={82} y={162} width={128} height={10} rx={5} fill="#FACC15" />
            {[114, 146, 178].map((cx) => (
              <circle key={cx} cx={cx} cy={148} r={10} fill="#E0F2FE" stroke="#0C4A6E" strokeWidth="3.5" />
            ))}
            <path d="M126 174 L94 226 L138 222 L176 174 Z" fill="#FACC15" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <circle cx={224} cy={150} r={5} fill="#0C4A6E" />
            <path d="M214 166 Q228 174 238 164" fill="none" stroke="#0C4A6E" strokeWidth="4" strokeLinecap="round" />
            <motion.ellipse
              cx={260} cy={162} rx={7} ry={36} fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="4"
              animate={{ scaleY: [1, 0.25, 1] }}
              transition={{ duration: 0.2, repeat: Infinity }}
              style={{ transformOrigin: '260px 162px' }}
            />
            <circle cx={256} cy={162} r={9} fill="#EF4444" stroke="#0C4A6E" strokeWidth="4" />
          </motion.g>
        </svg>
      );

    case 'train':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-train" />
          {/* Visible Railroad Tracks with Wooden Sleepers */}
          <rect x={10} y={246} width={280} height={8} rx={4} fill="#64748B" />
          <motion.g
            animate={{ x: [0, -32] }}
            transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
          >
            {[16, 48, 80, 112, 144, 176, 208, 240, 272, 304].map((x) => (
              <rect key={x} x={x} y={252} width={16} height={10} rx={3} fill="#92400E" />
            ))}
          </motion.g>
          <SoundCallArcs x={228} y={84} color="#059669" beatOffsetsSec={beats} direction="up" />
          {/* Train Gliding Along Tracks */}
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 2.5, -2] }}
            transition={{
              x: { type: 'spring', stiffness: 120, damping: 16 },
              y: { duration: 0.55, repeat: Infinity },
            }}
          >
            {[
              { cx: 196, cy: 76, r: 16, delay: 0 },
              { cx: 170, cy: 58, r: 22, delay: 0.35 },
              { cx: 136, cy: 48, r: 18, delay: 0.7 },
            ].map((puff, i) => (
              <motion.circle
                key={i}
                cx={puff.cx} cy={puff.cy} r={puff.r} fill="#FFFFFF" opacity={0.88}
                animate={{ y: [6, -14, 6], x: [0, -10, 0], scale: [0.9, 1.18, 0.9] }}
                transition={{ duration: 2.0, repeat: Infinity, delay: puff.delay }}
                style={{ transformOrigin: `${puff.cx}px ${puff.cy}px` }}
              />
            ))}
            <rect x={54} y={102} width={76} height={114} rx={12} fill="#EF4444" stroke="#1E293B" strokeWidth="5" />
            <rect x={46} y={92} width={92} height={18} rx={8} fill="#FACC15" stroke="#1E293B" strokeWidth="5" />
            <rect x={68} y={120} width={48} height={38} rx={8} fill="#BAE6FD" stroke="#1E293B" strokeWidth="4" />
            <path d="M188 140 L182 96 L216 96 L210 140 Z" fill="#334155" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
            <rect x={126} y={136} width={114} height={80} rx={16} fill="#10B981" stroke="#1E293B" strokeWidth="5" />
            <rect x={126} y={136} width={114} height={80} rx={16} fill="url(#veh-train-sheen)" />
            <rect x={126} y={172} width={114} height={12} fill="#FACC15" />
            <path d="M240 192 L268 220 L236 220 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="5" strokeLinejoin="round" />
            <circle cx={242} cy={156} r={10} fill="#FEF08A" stroke="#1E293B" strokeWidth="4" />
            {[88, 152, 208].map((cx, idx) => {
              const r = idx === 0 ? 28 : 22;
              const cy = 248 - r;
              return (
                <motion.g
                  key={cx}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
                >
                  <circle cx={cx} cy={cy} r={r} fill="#FACC15" stroke="#1E293B" strokeWidth="5" />
                  <circle cx={cx} cy={cy} r={8} fill="#EF4444" />
                </motion.g>
              );
            })}
          </motion.g>
        </svg>
      );

    case 'helicopter':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-heli" />
          <GroundShadow cy={262} rx={78} />
          <motion.g
            animate={{ y: [-12, 8, -12], rotate: [-2, 2, -2] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 150px' }}
          >
            <path d="M122 214 L116 236 M186 214 L192 236" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <path d="M90 236 L220 236 Q234 236 236 224" fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
            <path d="M104 166 L38 154 L36 170 L104 186 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="5" strokeLinejoin="round" />
            <motion.ellipse
              cx={38} cy={160} rx={6} ry={24} fill="#FACC15" stroke="#1E1B4B" strokeWidth="4"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.3, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '38px 160px' }}
            />
            <ellipse cx={166} cy={166} rx={68} ry={50} fill="#6366F1" stroke="#1E1B4B" strokeWidth="5" />
            <ellipse cx={166} cy={166} rx={68} ry={50} fill="url(#veh-heli-sheen)" />
            <path d="M168 122 C208 122 230 144 230 168 L168 168 Z" fill="#BAE6FD" stroke="#1E1B4B" strokeWidth="4.5" />
            <path d="M188 188 Q206 196 220 184" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
            <rect x={156} y={96} width={14} height={22} rx={4} fill="#334155" />
            <motion.ellipse
              cx={163} cy={96} rx={102} ry={8} fill="#FACC15" stroke="#1E1B4B" strokeWidth="4"
              animate={{ scaleX: [1, 0.22, 1] }}
              transition={{ duration: 0.18, repeat: Infinity }}
              style={{ transformOrigin: '163px 96px' }}
            />
            <circle cx={163} cy={96} r={9} fill="#EF4444" stroke="#1E1B4B" strokeWidth="4" />
          </motion.g>
        </svg>
      );

    case 'fire-truck':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-fire" />
          <rect x={10} y={234} width={280} height={30} rx={14} fill="#64748B" />
          <motion.g
            animate={{ x: [0, -64] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          >
            {[30, 94, 158, 222, 286].map((x) => (
              <rect key={x} x={x} y={246} width={34} height={6} rx={3} fill="#FEF08A" />
            ))}
          </motion.g>
          <SoundCallArcs x={228} y={92} color="#DC2626" beatOffsetsSec={beats} direction="up" />
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 3, -2] }}
            transition={{
              x: { type: 'spring', stiffness: 130, damping: 16 },
              y: { duration: 0.55, repeat: Infinity },
            }}
          >
            {/* Soft Glowing Beacon (safe, non-strobing) */}
            <motion.ellipse
              cx={202} cy={96} rx={22} ry={16} fill="#FDE047"
              animate={{ opacity: [0.35, 0.85, 0.35], scale: [0.95, 1.15, 0.95] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '202px 96px' }}
            />
            <rect x={192} y={96} width={20} height={16} rx={8} fill="#F59E0B" stroke="#7F1D1D" strokeWidth="4" />
            <rect x={54} y={102} width={112} height={14} rx={6} fill="#E2E8F0" stroke="#475569" strokeWidth="4" />
            {[68, 88, 108, 128, 148].map((x) => (
              <line key={x} x1={x} y1={102} x2={x} y2={116} stroke="#475569" strokeWidth="4" />
            ))}
            <path
              d="M46 130 L176 130 L176 112 L226 112 C244 112 254 134 256 164 L256 218 L46 218 Z"
              fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" strokeLinejoin="round"
            />
            <path
              d="M46 130 L176 130 L176 112 L226 112 C244 112 254 134 256 164 L256 218 L46 218 Z"
              fill="url(#veh-fire-sheen)"
            />
            <rect x={48} y={176} width={206} height={14} fill="#FACC15" />
            <path d="M188 124 L222 124 C234 124 242 138 244 162 L188 162 Z" fill="#BAE6FD" stroke="#7F1D1D" strokeWidth="4" />
            <rect x={68} y={142} width={88} height={24} rx={8} fill="#F1F5F9" stroke="#475569" strokeWidth="4" />
            <circle cx={250} cy={196} r={9} fill="#FEF08A" stroke="#7F1D1D" strokeWidth="3.5" />
            {[94, 212].map((cx) => (
              <motion.g
                key={cx}
                style={{ transformOrigin: `${cx}px 222px` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx={cx} cy={222} r={26} fill="#334155" stroke="#0F172A" strokeWidth="5" />
                <circle cx={cx} cy={222} r={12} fill="#E2E8F0" />
              </motion.g>
            ))}
          </motion.g>
        </svg>
      );

    case 'motorcycle':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-moto" />
          <rect x={10} y={234} width={280} height={30} rx={14} fill="#64748B" />
          <motion.g
            animate={{ x: [0, -64] }}
            transition={{ duration: 0.65, repeat: Infinity, ease: 'linear' }}
          >
            {[30, 94, 158, 222, 286].map((x) => (
              <rect key={x} x={x} y={246} width={34} height={6} rx={3} fill="#FEF08A" />
            ))}
          </motion.g>
          <SoundCallArcs x={246} y={140} color="#EA580C" beatOffsetsSec={beats} />
          <motion.g
            initial={{ x: -240, rotate: -10 }}
            animate={{ x: 0, rotate: [-5, 2, -2], y: [-3, 2, -3] }}
            transition={{
              x: { type: 'spring', stiffness: 150, damping: 16 },
              rotate: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 0.6, repeat: Infinity },
            }}
            style={{ transformOrigin: '150px 210px' }}
          >
            {/* Exhaust Pipe */}
            <path d="M56 196 L118 196 L124 210 L56 210 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="4.5" strokeLinejoin="round" />
            {/* Front Fork & Handlebars */}
            <line x1={182} y1={108} x2={220} y2={212} stroke="#94A3B8" strokeWidth="10" strokeLinecap="round" />
            <path d="M168 102 L192 108" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
            {/* Engine & Frame */}
            <rect x={122} y={162} width={58} height={42} rx={12} fill="#64748B" stroke="#1E293B" strokeWidth="4.5" />
            {/* Sporty Red/Orange Tank & Seat */}
            <path d="M84 156 C98 144 128 148 146 138 C164 126 190 132 198 158 L126 168 Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="5" strokeLinejoin="round" />
            <path d="M78 152 Q108 164 134 152" fill="none" stroke="#1E293B" strokeWidth="12" strokeLinecap="round" />
            {/* Headlight */}
            <circle cx={210} cy={136} r={14} fill="#FEF08A" stroke="#78350F" strokeWidth="4.5" />
            {/* Spinning Wheels */}
            {[84, 218].map((cx) => (
              <motion.g
                key={cx}
                style={{ transformOrigin: `${cx}px 212px` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx={cx} cy={212} r={32} fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
                <circle cx={cx} cy={212} r={16} fill="#FACC15" />
                <line x1={cx - 12} y1={212} x2={cx + 12} y2={212} stroke="#1E293B" strokeWidth="4" />
                <line x1={cx} y1={200} x2={cx} y2={224} stroke="#1E293B" strokeWidth="4" />
              </motion.g>
            ))}
          </motion.g>
        </svg>
      );

    case 'bus':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-bus" />
          <rect x={10} y={236} width={280} height={30} rx={14} fill="#64748B" />
          <motion.g
            animate={{ x: [0, -64] }}
            transition={{ duration: 0.95, repeat: Infinity, ease: 'linear' }}
          >
            {[30, 94, 158, 222, 286].map((x) => (
              <rect key={x} x={x} y={248} width={34} height={6} rx={3} fill="#FEF08A" />
            ))}
          </motion.g>
          <SoundCallArcs x={262} y={168} color="#D97706" beatOffsetsSec={beats} />
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 3, -2], scale: honkBounce.values }}
            transition={{
              x: { type: 'spring', stiffness: 125, damping: 16 },
              y: { duration: 0.7, repeat: Infinity },
              scale: { duration: honkBounce.duration, times: honkBounce.times },
            }}
            style={{ transformOrigin: '150px 180px' }}
          >
            {/* Friendly Yellow Bus Body */}
            <path
              d="M42 114 C42 96 58 88 82 88 L226 88 C246 88 258 106 258 134 L258 214 L42 214 Z"
              fill="#FACC15" stroke="#854D0E" strokeWidth="5" strokeLinejoin="round"
            />
            <path
              d="M42 114 C42 96 58 88 82 88 L226 88 C246 88 258 106 258 134 L258 214 L42 214 Z"
              fill="url(#veh-bus-sheen)"
            />
            {/* Black Stripe */}
            <rect x={44} y={168} width={212} height={12} fill="#1E293B" />
            {/* Windows */}
            {[58, 102, 146, 190].map((x) => (
              <rect key={x} x={x} y={108} width={36} height={46} rx={8} fill="#BAE6FD" stroke="#854D0E" strokeWidth="4" />
            ))}
            <path d="M234 108 L248 108 L254 154 L234 154 Z" fill="#BAE6FD" stroke="#854D0E" strokeWidth="4" />
            {/* Headlight & Bumper */}
            <circle cx={250} cy={192} r={9} fill="#FEF08A" stroke="#854D0E" strokeWidth="3.5" />
            <rect x={36} y={204} width={228} height={14} rx={7} fill="#E2E8F0" stroke="#475569" strokeWidth="4" />
            {/* Wheels */}
            {[94, 212].map((cx) => (
              <motion.g
                key={cx}
                style={{ transformOrigin: `${cx}px 220px` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx={cx} cy={220} r={26} fill="#334155" stroke="#0F172A" strokeWidth="5" />
                <circle cx={cx} cy={220} r={12} fill="#F1F5F9" />
              </motion.g>
            ))}
          </motion.g>
        </svg>
      );

    case 'ship':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-ship" />
          <SoundCallArcs x={176} y={64} color="#0369A1" beatOffsetsSec={beats} direction="up" />
          <motion.g
            initial={{ x: -160 }}
            animate={{ x: 0, y: [-5, 5, -5], rotate: [-2.5, 2.5, -2.5] }}
            transition={{
              x: { type: 'spring', stiffness: 110, damping: 16 },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 180px' }}
          >
            <rect x={136} y={76} width={28} height={48} rx={6} fill="#EF4444" stroke="#1E293B" strokeWidth="5" />
            <rect x={136} y={76} width={28} height={14} rx={4} fill="#FACC15" stroke="#1E293B" strokeWidth="4" />
            <line x1={194} y1={52} x2={194} y2={122} stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <motion.path
              d="M194 54 L236 68 L194 84 Z"
              fill="#F43F5E" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round"
              animate={{ skewY: [-4, 4, -4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            <rect x={92} y={114} width={116} height={54} rx={14} fill="#FFFFFF" stroke="#1E293B" strokeWidth="5" />
            {[118, 150, 182].map((cx) => (
              <circle key={cx} cx={cx} cy={140} r={10} fill="#38BDF8" stroke="#1E293B" strokeWidth="4" />
            ))}
            <path d="M44 166 L256 166 L228 228 L72 228 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <path d="M44 166 L256 166 L228 228 L72 228 Z" fill="url(#veh-ship-sheen)" />
            <path d="M56 192 L244 192 L236 210 L64 210 Z" fill="#EF4444" />
          </motion.g>
          <motion.path
            d="M24 228 Q56 214 88 228 T152 228 T216 228 T280 228 L280 264 L24 264 Z"
            fill="#38BDF8" opacity={0.85}
            animate={{ x: [-10, 10, -10] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M24 244 Q56 232 88 244 T152 244 T216 244 T280 244 L280 272 L24 272 Z"
            fill="#0EA5E9"
            animate={{ x: [10, -10, 10] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      );

    case 'tractor':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-trac" />
          <rect x={10} y={242} width={280} height={24} rx={12} fill="#854D0E" />
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 3, -2] }}
            transition={{
              x: { type: 'spring', stiffness: 120, damping: 16 },
              y: { duration: 0.5, repeat: Infinity },
            }}
          >
            {/* Exhaust Puff */}
            <motion.circle
              cx={202} cy={72} r={14} fill="#FFFFFF" opacity={0.85}
              animate={{ y: [0, -16, 0], scale: [0.85, 1.2, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <rect x={194} y={88} width={14} height={42} rx={5} fill="#334155" stroke="#0F172A" strokeWidth="4" />
            {/* Cab & Hood */}
            <rect x={68} y={92} width={76} height={74} rx={12} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
            <rect x={60} y={82} width={92} height={16} rx={8} fill="#FACC15" stroke="#854D0E" strokeWidth="4.5" />
            <rect x={82} y={108} width={48} height={42} rx={8} fill="#BAE6FD" stroke="#14532D" strokeWidth="4" />
            <rect x={144} y={128} width={96} height={68} rx={16} fill="#16A34A" stroke="#14532D" strokeWidth="5" />
            <rect x={144} y={128} width={96} height={68} rx={16} fill="url(#veh-trac-sheen)" />
            <circle cx={234} cy={154} r={10} fill="#FEF08A" stroke="#14532D" strokeWidth="3.5" />
            {/* Giant Rear Wheel + Front Wheel */}
            <motion.g
              style={{ transformOrigin: '98px 206px' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx={98} cy={206} r={42} fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
              <circle cx={98} cy={206} r={22} fill="#FACC15" stroke="#854D0E" strokeWidth="4" />
              <circle cx={98} cy={206} r={8} fill="#1E293B" />
            </motion.g>
            <motion.g
              style={{ transformOrigin: '214px 220px' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx={214} cy={220} r={26} fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
              <circle cx={214} cy={220} r={12} fill="#FACC15" />
            </motion.g>
          </motion.g>
        </svg>
      );

    case 'rocket':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-rocket" />
          {/* Twinkling Stars */}
          {[
            { cx: 64, cy: 84, r: 7 },
            { cx: 238, cy: 96, r: 8 },
            { cx: 56, cy: 204, r: 6 },
            { cx: 242, cy: 214, r: 7 },
          ].map((st, idx) => (
            <motion.circle
              key={idx}
              cx={st.cx} cy={st.cy} r={st.r} fill="#FDE047"
              animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: idx * 0.2 }}
              style={{ transformOrigin: `${st.cx}px ${st.cy}px` }}
            />
          ))}
          <motion.g
            initial={{ y: 120 }}
            animate={{ y: [-8, 8, -8], rotate: [-2, 2, -2] }}
            transition={{
              y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            {/* Fiery Exhaust Flame */}
            <motion.path
              d="M126 216 Q150 278 174 216 Z"
              fill="#FB923C"
              animate={{ scaleY: [0.85, 1.25, 0.85] }}
              transition={{ duration: 0.25, repeat: Infinity }}
              style={{ transformOrigin: '150px 216px' }}
            />
            <motion.path
              d="M136 216 Q150 258 164 216 Z"
              fill="#FACC15"
              animate={{ scaleY: [1.1, 0.8, 1.1] }}
              transition={{ duration: 0.25, repeat: Infinity }}
              style={{ transformOrigin: '150px 216px' }}
            />
            {/* Rocket Fins */}
            <path d="M104 164 L64 216 L106 206 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" strokeLinejoin="round" />
            <path d="M196 164 L236 216 L194 206 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" strokeLinejoin="round" />
            {/* Rocket Body */}
            <path
              d="M150 38 C194 74 202 146 192 216 L108 216 C98 146 106 74 150 38 Z"
              fill="#F8FAFC" stroke="#1E293B" strokeWidth="5.5" strokeLinejoin="round"
            />
            <path d="M150 38 C170 55 182 80 186 98 L114 98 C118 80 130 55 150 38 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4.5" />
            {/* Space Porthole Window */}
            <circle cx={150} cy={144} r={26} fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
            <circle cx={142} cy={136} r={7} fill="#FFFFFF" opacity={0.65} />
          </motion.g>
        </svg>
      );

    case 'bicycle':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-bike" />
          <rect x={10} y={244} width={280} height={22} rx={11} fill="#64748B" />
          <SoundCallArcs x={208} y={96} color="#0284C7" beatOffsetsSec={beats} />
          <motion.g
            initial={{ x: -240 }}
            animate={{ x: 0, y: [-2, 2, -2] }}
            transition={{
              x: { type: 'spring', stiffness: 135, damping: 16 },
              y: { duration: 0.7, repeat: Infinity },
            }}
          >
            {/* Spinning Spokes Wheels */}
            {[84, 216].map((cx) => (
              <motion.g
                key={cx}
                style={{ transformOrigin: `${cx}px 206px` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              >
                <circle cx={cx} cy={206} r={38} fill="none" stroke="#1E293B" strokeWidth="10" />
                <circle cx={cx} cy={206} r={10} fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
                <line x1={cx - 32} y1={206} x2={cx + 32} y2={206} stroke="#94A3B8" strokeWidth="3" />
                <line x1={cx} y1={174} x2={cx} y2={238} stroke="#94A3B8" strokeWidth="3" />
              </motion.g>
            ))}
            {/* Colorful Frame */}
            <path d="M84 206 L142 206 L192 142 L118 142 Z" fill="none" stroke="#0EA5E9" strokeWidth="10" strokeLinejoin="round" />
            <line x1={142} y1={206} x2={112} y2={114} stroke="#0EA5E9" strokeWidth="10" strokeLinecap="round" />
            <line x1={216} y1={206} x2={182} y2={106} stroke="#0EA5E9" strokeWidth="10" strokeLinecap="round" />
            {/* Seat & Handlebars & Brass Bell */}
            <ellipse cx={108} cy={112} rx={20} ry={7} fill="#EF4444" stroke="#7F1D1D" strokeWidth="3.5" />
            <path d="M168 106 L196 106 Q206 106 204 118" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
            <circle cx={194} cy={96} r={8} fill="#FACC15" stroke="#854D0E" strokeWidth="3" />
          </motion.g>
        </svg>
      );

    case 'submarine':
    default:
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="veh-sub" />
          {/* Underwater Bubbles */}
          {[
            { cx: 56, cy: 132, r: 9, delay: 0 },
            { cx: 44, cy: 102, r: 12, delay: 0.25 },
            { cx: 220, cy: 76, r: 8, delay: 0.45 },
          ].map((b, i) => (
            <motion.circle
              key={i}
              cx={b.cx} cy={b.cy} r={b.r} fill="#BAE6FD" fillOpacity={0.65} stroke="#FFFFFF" strokeWidth="3"
              animate={{ y: [10, -18, 10] }}
              transition={{ duration: 2.0, repeat: Infinity, delay: b.delay }}
            />
          ))}
          <motion.g
            initial={{ x: -160 }}
            animate={{ x: 0, y: [-8, 8, -8] }}
            transition={{
              x: { type: 'spring', stiffness: 110, damping: 16 },
              y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            {/* Periscope */}
            <path d="M148 92 L148 56 Q148 44 166 46 L176 46" fill="none" stroke="#0C4A6E" strokeWidth="10" strokeLinecap="round" />
            {/* Conning Tower */}
            <rect x={116} y={90} width={68} height={36} rx={12} fill="#F59E0B" stroke="#78350F" strokeWidth="5" />
            {/* Spinning Rear Propeller */}
            <motion.ellipse
              cx={46} cy={176} rx={8} ry={28} fill="#EF4444" stroke="#7F1D1D" strokeWidth="4"
              animate={{ scaleY: [1, 0.25, 1] }}
              transition={{ duration: 0.25, repeat: Infinity }}
              style={{ transformOrigin: '46px 176px' }}
            />
            {/* Yellow Hull */}
            <ellipse cx={154} cy={176} rx={98} ry={54} fill="#FACC15" stroke="#854D0E" strokeWidth="5.5" />
            <ellipse cx={154} cy={176} rx={98} ry={54} fill="url(#veh-sub-sheen)" />
            {/* Portholes */}
            {[106, 154, 202].map((cx) => (
              <circle key={cx} cx={cx} cy={172} r={16} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="4.5" />
            ))}
          </motion.g>
        </svg>
      );
  }
}
