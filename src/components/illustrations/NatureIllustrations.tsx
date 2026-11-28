'use client';

import { motion } from 'framer-motion';
import type { SyncTimingConfig } from '@/types/experience';
import { CuteEyes, RosyCheeks, ToyLightingDefs, buildBeatKeyframes } from './SharedSvgParts';

export function NatureIllustration({
  id,
  sync,
}: {
  id: string;
  sync?: SyncTimingConfig;
}) {
  const beats = sync?.beatOffsetsSec ?? [0.04, 0.25];
  const durSec = (sync?.durationMs ?? 820) / 1000;
  const mouthOpen = buildBeatKeyframes(beats, durSec, 0.25, 1.25, 0.14);

  switch (id) {
    case 'sun':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-sun" />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '150px 150px' }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <path
                key={i}
                d="M150 24 L165 56 L135 56 Z"
                fill="#FB923C" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round"
                transform={`rotate(${i * 30} 150 150)`}
              />
            ))}
          </motion.g>
          <motion.circle
            cx={150} cy={150} r={86} fill="#FDE047" opacity={0.45}
            animate={{ scale: [1, 1.09, 1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            style={{ transformOrigin: '150px 150px' }}
          />
          <circle cx={150} cy={150} r={74} fill="#FACC15" stroke="#9A3412" strokeWidth="5" />
          <circle cx={150} cy={150} r={74} fill="url(#nat-sun-sheen)" />
          <CuteEyes leftX={124} rightX={176} y={142} radius={9.5} color="#7C2D12" />
          <RosyCheeks leftX={106} rightX={194} y={162} color="#FB7185" />
          <path d="M130 166 Q150 184 170 166" fill="none" stroke="#7C2D12" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-moon" />
          {[
            { cx: 74, cy: 80, r: 14, delay: 0 },
            { cx: 234, cy: 96, r: 16, delay: 0.4 },
            { cx: 214, cy: 224, r: 12, delay: 0.8 },
          ].map((s, idx) => (
            <motion.path
              key={idx}
              d={`M${s.cx} ${s.cy - s.r} L${s.cx + s.r * 0.35} ${s.cy - s.r * 0.35} L${s.cx + s.r} ${s.cy} L${s.cx + s.r * 0.35} ${s.cy + s.r * 0.35} L${s.cx} ${s.cy + s.r} L${s.cx - s.r * 0.35} ${s.cy + s.r * 0.35} L${s.cx - s.r} ${s.cy} L${s.cx - s.r * 0.35} ${s.cy - s.r * 0.35} Z`}
              fill="#FEF08A"
              animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: s.delay }}
              style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}
            />
          ))}
          <motion.g
            animate={{ rotate: [-5, 5, -5], y: [-5, 5, -5] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 150px' }}
          >
            <path
              d="M178 52 C112 52 70 102 70 156 C70 214 118 254 178 254 C206 254 230 242 246 222 C202 228 160 198 160 150 C160 106 190 74 228 66 C212 57 196 52 178 52 Z"
              fill="#FEF08A" stroke="#4338CA" strokeWidth="5" strokeLinejoin="round"
            />
            <path d="M110 140 Q120 150 130 140" fill="none" stroke="#312E81" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx={112} cy={158} rx={10} ry={6} fill="#FDA4AF" opacity={0.75} />
            <path d="M120 174 Q134 186 146 174" fill="none" stroke="#312E81" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'stars':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-stars" />
          {[
            { cx: 74, cy: 194, scale: 0.44, fill: '#F472B6', delay: 0.2 },
            { cx: 230, cy: 184, scale: 0.4, fill: '#38BDF8', delay: 0.45 },
          ].map((star, idx) => (
            <motion.g
              key={idx}
              animate={{ scale: [0.92, 1.15, 0.92], rotate: [-10, 10, -10] }}
              transition={{ duration: 2.0, repeat: Infinity, delay: star.delay }}
              style={{ transformOrigin: `${star.cx}px ${star.cy}px` }}
            >
              <g transform={`translate(${star.cx - 150 * star.scale}, ${star.cy - 150 * star.scale}) scale(${star.scale})`}>
                <path
                  d="M150 38 L182 106 L256 116 L202 168 L216 242 L150 206 L84 242 L98 168 L44 116 L118 106 Z"
                  fill={star.fill} stroke="#312E81" strokeWidth="8" strokeLinejoin="round"
                />
              </g>
            </motion.g>
          ))}
          <motion.g
            animate={{ scale: [1, 1.07, 1], rotate: [-4, 4, -4] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 136px' }}
          >
            <g transform="translate(30, 16) scale(0.8)">
              <path
                d="M150 38 L182 106 L256 116 L202 168 L216 242 L150 206 L84 242 L98 168 L44 116 L118 106 Z"
                fill="#FACC15" stroke="#854D0E" strokeWidth="6" strokeLinejoin="round"
              />
              <path
                d="M150 38 L182 106 L256 116 L202 168 L216 242 L150 206 L84 242 L98 168 L44 116 L118 106 Z"
                fill="url(#nat-stars-sheen)"
              />
              <CuteEyes leftX={128} rightX={172} y={142} radius={9} color="#78350F" />
              <RosyCheeks leftX={112} rightX={188} y={160} color="#FB7185" />
              <path d="M136 164 Q150 176 164 164" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            </g>
          </motion.g>
        </svg>
      );

    case 'clouds':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-cloud" />
          <motion.g
            animate={{ y: [-6, 6, -6], x: [-5, 5, -5] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M84 208 C54 208 38 184 44 158 C50 134 72 122 92 126 C100 90 134 72 168 80 C196 86 212 108 214 130 C238 128 260 148 258 174 C256 198 234 208 210 208 Z"
              fill="#FFFFFF" stroke="#0284C7" strokeWidth="5.5" strokeLinejoin="round"
            />
            <CuteEyes leftX={126} rightX={174} y={152} radius={9} color="#0369A1" />
            <RosyCheeks leftX={106} rightX={194} y={170} color="#FDA4AF" />
            <path d="M136 172 Q150 184 164 172" fill="none" stroke="#0369A1" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'rainbow':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <motion.g
            initial={{ scale: 0.72, opacity: 0.5 }}
            animate={{ scale: [0.97, 1.03, 0.97], opacity: 1 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 210px' }}
          >
            {[
              { r: 112, color: '#EF4444' },
              { r: 98, color: '#F97316' },
              { r: 84, color: '#FACC15' },
              { r: 70, color: '#22C55E' },
              { r: 56, color: '#3B82F6' },
              { r: 42, color: '#A855F7' },
            ].map((band, idx) => (
              <path
                key={idx}
                d={`M${150 - band.r} 204 A${band.r} ${band.r} 0 0 1 ${150 + band.r} 204`}
                fill="none" stroke={band.color} strokeWidth="15" strokeLinecap="round"
              />
            ))}
          </motion.g>
          {[
            { cx: 66, cy: 206 },
            { cx: 234, cy: 206 },
          ].map((c, idx) => (
            <motion.g
              key={idx}
              animate={{ y: [idx === 0 ? -3 : 3, idx === 0 ? 3 : -3, idx === 0 ? -3 : 3] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              <circle cx={c.cx - 22} cy={c.cy + 6} r={22} fill="#FFFFFF" stroke="#93C5FD" strokeWidth="4" />
              <circle cx={c.cx + 22} cy={c.cy + 6} r={22} fill="#FFFFFF" stroke="#93C5FD" strokeWidth="4" />
              <circle cx={c.cx} cy={c.cy - 8} r={26} fill="#FFFFFF" stroke="#93C5FD" strokeWidth="4" />
              <rect x={c.cx - 28} y={c.cy - 4} width={56} height={30} rx={12} fill="#FFFFFF" />
            </motion.g>
          ))}
        </svg>
      );

    case 'flowers':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-flower" />
          <path d="M150 156 Q146 210 150 264" fill="none" stroke="#16A34A" strokeWidth="12" strokeLinecap="round" />
          <path d="M148 228 Q106 218 96 194 Q130 194 148 216 Z" fill="#22C55E" stroke="#14532D" strokeWidth="4" />
          <path d="M152 216 Q194 206 204 182 Q170 182 152 204 Z" fill="#22C55E" stroke="#14532D" strokeWidth="4" />
          {/* Blooming Petals Opening on Entrance */}
          <motion.g
            initial={{ scale: 0.35, rotate: -18 }}
            animate={{ scale: 1, rotate: [-5, 5, -5] }}
            transition={{
              scale: { type: 'spring', stiffness: 200, damping: 14 },
              rotate: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 124px' }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <ellipse
                key={i}
                cx={150} cy={74} rx={26} ry={38}
                fill={i % 2 === 0 ? '#FB7185' : '#F472B6'}
                stroke="#9D174D" strokeWidth="4.5"
                transform={`rotate(${i * 60} 150 124)`}
              />
            ))}
            <circle cx={150} cy={124} r={36} fill="#FACC15" stroke="#92400E" strokeWidth="5" />
            <circle cx={150} cy={124} r={36} fill="url(#nat-flower-sheen)" />
            <CuteEyes leftX={136} rightX={164} y={120} radius={6.5} color="#78350F" />
            <RosyCheeks leftX={126} rightX={174} y={132} rx={6} ry={3.5} />
            <path d="M138 134 Q150 144 162 134" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'butterflies':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-bfly" />
          {/* Flying across the screen */}
          <motion.g
            initial={{ x: -200, y: 46 }}
            animate={{ x: 0, y: [-8, 8, -8], rotate: [-4, 4, -4] }}
            transition={{
              x: { type: 'spring', stiffness: 115, damping: 15 },
              y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            <motion.g
              animate={{ scaleX: [1, 0.42, 1] }}
              transition={{ duration: 0.48, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '146px 150px' }}
            >
              <path d="M144 142 C108 66 36 62 44 128 C48 158 94 166 144 156 Z" fill="#C084FC" stroke="#581C87" strokeWidth="5" />
              <path d="M144 160 C96 164 56 196 74 228 C92 254 132 224 144 174 Z" fill="#F472B6" stroke="#581C87" strokeWidth="5" />
              <circle cx={84} cy={118} r={14} fill="#FEF08A" />
              <circle cx={96} cy={204} r={10} fill="#BAE6FD" />
            </motion.g>
            <motion.g
              animate={{ scaleX: [1, 0.42, 1] }}
              transition={{ duration: 0.48, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '154px 150px' }}
            >
              <path d="M156 142 C192 66 264 62 256 128 C252 158 206 166 156 156 Z" fill="#C084FC" stroke="#581C87" strokeWidth="5" />
              <path d="M156 160 C204 164 244 196 226 228 C208 254 168 224 156 174 Z" fill="#F472B6" stroke="#581C87" strokeWidth="5" />
              <circle cx={216} cy={118} r={14} fill="#FEF08A" />
              <circle cx={204} cy={204} r={10} fill="#BAE6FD" />
            </motion.g>
            <path d="M144 102 Q130 68 114 72" fill="none" stroke="#4C1D95" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={112} cy={72} r={5} fill="#FACC15" />
            <path d="M156 102 Q170 68 186 72" fill="none" stroke="#4C1D95" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={188} cy={72} r={5} fill="#FACC15" />
            <ellipse cx={150} cy={168} rx={13} ry={50} fill="#4C1D95" />
            <circle cx={150} cy={114} r={18} fill="#6D28D9" stroke="#3B0764" strokeWidth="4" />
            <CuteEyes leftX={143} rightX={157} y={112} radius={3.5} color="#FFFFFF" />
          </motion.g>
        </svg>
      );

    case 'birds':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-birds" />
          <path d="M44 236 Q150 220 256 236" fill="none" stroke="#92400E" strokeWidth="12" strokeLinecap="round" />
          <ellipse cx={224} cy={214} rx={18} ry={10} fill="#22C55E" stroke="#14532D" strokeWidth="4" transform="rotate(-24 224 214)" />
          <path d="M128 214 L128 228 M160 214 L160 228" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
          <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
            <path d="M72 174 L34 150 L44 186 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <ellipse cx={146} cy={154} rx={68} ry={58} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" />
            <ellipse cx={146} cy={154} rx={68} ry={58} fill="url(#nat-birds-sheen)" />
            <ellipse cx={158} cy={170} rx={42} ry={34} fill="#FEF3C7" />
            <motion.path
              d="M92 146 Q144 128 156 176 Q116 196 92 146 Z"
              fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="5"
              animate={{ rotate: [-6, 14, -6] }}
              transition={{ duration: 0.7, repeat: Infinity }}
              style={{ transformOrigin: '104px 150px' }}
            />
            <path d="M148 96 Q156 72 170 92 Q182 76 176 98" fill="none" stroke="#0C4A6E" strokeWidth="5" strokeLinecap="round" />
            <CuteEyes leftX={158} rightX={186} y={132} radius={7.5} color="#0C4A6E" />
            <RosyCheeks leftX={148} rightX={194} y={148} rx={7} ry={4.5} />
            <path d="M206 134 L236 142 L206 148 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
            <motion.path
              d="M206 146 L232 152 L206 158 Z"
              fill="#F97316" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round"
              style={{ transformOrigin: '206px 146px' }}
              animate={{ scaleY: mouthOpen.values }}
              transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
            />
          </motion.g>
        </svg>
      );

    case 'rain':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          {[
            { x: 96, y: 204, delay: 0 },
            { x: 134, y: 218, delay: 0.35 },
            { x: 170, y: 204, delay: 0.15 },
            { x: 206, y: 218, delay: 0.5 },
          ].map((drop, i) => (
            <motion.path
              key={i}
              d={`M${drop.x} ${drop.y} C${drop.x - 10} ${drop.y + 18} ${drop.x - 10} ${drop.y + 30} ${drop.x} ${drop.y + 30} C${drop.x + 10} ${drop.y + 30} ${drop.x + 10} ${drop.y + 18} ${drop.x} ${drop.y} Z`}
              fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5"
              animate={{ y: [-6, 22], opacity: [0.3, 1, 0.2] }}
              transition={{ duration: 1.15, repeat: Infinity, delay: drop.delay, ease: 'easeIn' }}
            />
          ))}
          <motion.g animate={{ y: [-4, 4, -4] }} transition={{ duration: 2.8, repeat: Infinity }}>
            <path
              d="M84 180 C54 180 38 156 44 130 C50 106 72 94 92 98 C100 62 134 44 168 52 C196 58 212 80 214 102 C238 100 260 120 258 146 C256 170 234 180 210 180 Z"
              fill="#E0F2FE" stroke="#1D4ED8" strokeWidth="5.5" strokeLinejoin="round"
            />
            <CuteEyes leftX={126} rightX={174} y={126} radius={8.5} color="#1E3A8A" />
            <RosyCheeks leftX={108} rightX={192} y={144} color="#F472B6" />
            <path d="M136 146 Q150 156 164 146" fill="none" stroke="#1E3A8A" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'lightning':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <motion.circle
            cx={150} cy={206} r={62} fill="#FEF08A"
            animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 206px' }}
          />
          <motion.path
            d="M162 146 L116 208 L152 208 L138 266 L192 194 L154 194 Z"
            fill="#FACC15" stroke="#92400E" strokeWidth="5.5" strokeLinejoin="round"
            animate={{ scale: [0.96, 1.05, 0.96], y: [-2, 3, -2] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '154px 206px' }}
          />
          <path
            d="M84 162 C54 162 38 138 44 112 C50 88 72 76 92 80 C100 44 134 26 168 34 C196 40 212 62 214 84 C238 82 260 102 258 128 C256 152 234 162 210 162 Z"
            fill="#C7D2FE" stroke="#312E81" strokeWidth="5.5" strokeLinejoin="round"
          />
          <CuteEyes leftX={126} rightX={174} y={108} radius={8.5} color="#1E1B4B" />
          <RosyCheeks leftX={108} rightX={192} y={126} color="#F472B6" />
          <path d="M138 128 Q150 138 162 128" fill="none" stroke="#1E1B4B" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'ocean-waves':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="nat-ocean" />
          {/* Warm Sun & Fluffy Sea Cloud */}
          <circle cx={232} cy={76} r={30} fill="#FDE047" stroke="#EA580C" strokeWidth="4" />
          <motion.g
            animate={{ y: [0, -32, 0], x: [-20, 20, -20], rotate: [-18, 18, -18] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 144px' }}
          >
            {/* Happy Jumping Orange Fish */}
            <path d="M108 148 L88 134 L88 162 Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="4" strokeLinejoin="round" />
            <ellipse cx={134} cy={148} rx={28} ry={18} fill="#FB923C" stroke="#7C2D12" strokeWidth="4" />
            <circle cx={148} cy={144} r={4} fill="#451A03" />
          </motion.g>
          {/* Layered Rolling Turquoise Waves */}
          <motion.path
            d="M16 176 Q48 150 80 176 T144 176 T208 176 T272 176 L284 260 L16 260 Z"
            fill="#22D3EE" stroke="#0E7490" strokeWidth="4.5"
            animate={{ x: [-12, 12, -12], y: [-4, 4, -4] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M16 206 Q52 184 88 206 T160 206 T232 206 T288 206 L288 268 L16 268 Z"
            fill="#0EA5E9" stroke="#0369A1" strokeWidth="4.5"
            animate={{ x: [12, -12, 12], y: [3, -3, 3] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M16 234 Q56 218 96 234 T176 234 T256 234 T290 234 L290 274 L16 274 Z"
            fill="#0284C7"
            animate={{ x: [-8, 8, -8] }}
            transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      );

    case 'snowflakes':
    default:
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          {/* Companion Drifting Snowflakes */}
          {[
            { cx: 68, cy: 94, r: 22, delay: 0 },
            { cx: 234, cy: 204, r: 24, delay: 0.4 },
            { cx: 74, cy: 222, r: 18, delay: 0.7 },
          ].map((s, idx) => (
            <motion.g
              key={idx}
              animate={{ y: [-6, 8, -6], rotate: [0, 60, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
              style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}
            >
              {[0, 60, 120].map((deg) => (
                <line
                  key={deg}
                  x1={s.cx - s.r} y1={s.cy} x2={s.cx + s.r} y2={s.cy}
                  stroke="#93C5FD" strokeWidth="5" strokeLinecap="round"
                  transform={`rotate(${deg} ${s.cx} ${s.cy})`}
                />
              ))}
              <circle cx={s.cx} cy={s.cy} r={6} fill="#FFFFFF" stroke="#3B82F6" strokeWidth="3" />
            </motion.g>
          ))}

          {/* Giant Smiling Crystalline Snowflake */}
          <motion.g
            animate={{ rotate: [-12, 12, -12], scale: [0.96, 1.05, 0.96] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 148px' }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 150 148)`}>
                <line x1={150} y1={148} x2={150} y2={56} stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
                <line x1={150} y1={148} x2={150} y2={56} stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
                <path d="M130 88 L150 72 L170 88" fill="none" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={150} cy={52} r={8} fill="#BAE6FD" stroke="#0284C7" strokeWidth="3.5" />
              </g>
            ))}
            <circle cx={150} cy={148} r={34} fill="#E0F2FE" stroke="#0284C7" strokeWidth="5" />
            <CuteEyes leftX={138} rightX={162} y={144} radius={5.5} color="#0369A1" />
            <RosyCheeks leftX={130} rightX={170} y={154} rx={5.5} ry={3.5} />
            <path d="M141 158 Q150 166 159 158" fill="none" stroke="#0369A1" strokeWidth="4" strokeLinecap="round" />
          </motion.g>
        </svg>
      );
  }
}
