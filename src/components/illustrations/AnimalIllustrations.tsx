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

export function AnimalIllustration({
  id,
  sync,
}: {
  id: string;
  sync?: SyncTimingConfig;
}) {
  const beats = sync?.beatOffsetsSec ?? [0.05];
  const durSec = (sync?.durationMs ?? 800) / 1000;
  const mouthOpen = buildBeatKeyframes(beats, durSec, 0.2, 1.0, 0.2);

  switch (id) {
    case 'lion': {
      const roarOpen = buildBeatKeyframes(beats, durSec, 0.15, 1.15, 0.32);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-lion" />
          <GroundShadow cy={274} rx={76} />
          <SoundCallArcs x={228} y={136} color="#EA580C" beatOffsetsSec={beats} />
          <SoundCallArcs x={72} y={136} color="#EA580C" beatOffsetsSec={beats} direction="left" />
          {/* Wagging Tail */}
          <motion.g
            style={{ transformOrigin: '215px 220px' }}
            animate={{ rotate: [-10, 14, -10] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M210 220 Q255 205 258 168" fill="none" stroke="#E59A38" strokeWidth="12" strokeLinecap="round" />
            <ellipse cx={258} cy={162} rx={15} ry={12} fill="#C25E1A" transform="rotate(-20 258 162)" />
          </motion.g>
          {/* Body */}
          <ellipse cx={150} cy={218} rx={58} ry={46} fill="#F9B84A" stroke="#78350F" strokeWidth="5" />
          <ellipse cx={150} cy={218} rx={58} ry={46} fill="url(#ani-lion-sheen)" />
          <ellipse cx={150} cy={222} rx={36} ry={30} fill="#FDE68A" />
          {/* Paws */}
          <ellipse cx={120} cy={258} rx={20} ry={13} fill="#F9B84A" stroke="#78350F" strokeWidth="5" />
          <ellipse cx={180} cy={258} rx={20} ry={13} fill="#F9B84A" stroke="#78350F" strokeWidth="5" />
          {/* Fluffy Mane pulsing with roar */}
          <motion.g
            style={{ transformOrigin: '150px 128px' }}
            animate={{ scale: roarOpen.values.map((v) => 1 + v * 0.06), rotate: [-2, 2, -2] }}
            transition={{
              scale: { duration: roarOpen.duration, times: roarOpen.times },
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              return (
                <circle
                  key={i}
                  cx={150 + Math.cos(angle) * 68}
                  cy={128 + Math.sin(angle) * 68}
                  r={28}
                  fill="#D96B1B"
                  stroke="#78350F"
                  strokeWidth="4"
                />
              );
            })}
            <circle cx={150} cy={128} r={68} fill="#E0731E" />
          </motion.g>
          {/* Ears */}
          <circle cx={102} cy={78} r={18} fill="#F9B84A" stroke="#78350F" strokeWidth="5" />
          <circle cx={102} cy={78} r={9} fill="#FDBA74" />
          <circle cx={198} cy={78} r={18} fill="#F9B84A" stroke="#78350F" strokeWidth="5" />
          <circle cx={198} cy={78} r={9} fill="#FDBA74" />
          {/* Head */}
          <circle cx={150} cy={130} r={54} fill="#FBC45C" stroke="#78350F" strokeWidth="5" />
          <circle cx={150} cy={130} r={54} fill="url(#ani-lion-sheen)" />
          <ellipse cx={150} cy={150} rx={30} ry={22} fill="#FEF3C7" />
          <CuteEyes leftX={128} rightX={172} y={118} radius={8.5} />
          <RosyCheeks leftX={108} rightX={192} y={139} />
          {/* Synchronized Roaring Open Mouth */}
          <motion.g
            style={{ transformOrigin: '150px 153px' }}
            animate={{ scaleY: roarOpen.values }}
            transition={{ duration: roarOpen.duration, times: roarOpen.times }}
          >
            <ellipse cx={150} cy={158} rx={15} ry={13} fill="#7F1D1D" stroke="#450A0A" strokeWidth="3.5" />
            <ellipse cx={150} cy={165} rx={9} ry={5} fill="#FB7185" />
          </motion.g>
          {/* Nose & Whiskers */}
          <path d="M139 138 Q150 132 161 138 L150 149 Z" fill="#8C3B14" />
          <path d="M104 142 L126 145 M102 152 L126 151 M196 142 L174 145 M198 152 L174 151" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    }

    case 'elephant': {
      const trunkLift = buildBeatKeyframes(beats, durSec, 0, -34, 0.28);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-ele" />
          <GroundShadow cy={274} rx={82} />
          <SoundCallArcs x={226} y={112} color="#4F46E5" beatOffsetsSec={beats} />
          {/* Flapping Ears */}
          <motion.g
            style={{ transformOrigin: '98px 135px' }}
            animate={{ rotate: trunkLift.values.map((v) => v * 0.3) }}
            transition={{ duration: trunkLift.duration, times: trunkLift.times }}
          >
            <ellipse cx={72} cy={135} rx={44} ry={58} fill="#93A8F4" stroke="#312E81" strokeWidth="5" />
            <ellipse cx={74} cy={138} rx={28} ry={40} fill="#FBCFE8" />
          </motion.g>
          <motion.g
            style={{ transformOrigin: '202px 135px' }}
            animate={{ rotate: trunkLift.values.map((v) => -v * 0.3) }}
            transition={{ duration: trunkLift.duration, times: trunkLift.times }}
          >
            <ellipse cx={228} cy={135} rx={44} ry={58} fill="#93A8F4" stroke="#312E81" strokeWidth="5" />
            <ellipse cx={226} cy={138} rx={28} ry={40} fill="#FBCFE8" />
          </motion.g>
          {/* Body */}
          <ellipse cx={150} cy={210} rx={64} ry={54} fill="#A5B4FC" stroke="#312E81" strokeWidth="5" />
          <ellipse cx={150} cy={210} rx={64} ry={54} fill="url(#ani-ele-sheen)" />
          <ellipse cx={150} cy={218} rx={40} ry={34} fill="#E0E7FF" />
          {/* Feet */}
          <rect x={102} y={236} width={36} height={32} rx={16} fill="#818CF8" stroke="#312E81" strokeWidth="5" />
          <rect x={162} y={236} width={36} height={32} rx={16} fill="#818CF8" stroke="#312E81" strokeWidth="5" />
          {/* Head */}
          <circle cx={150} cy={128} r={58} fill="#A5B4FC" stroke="#312E81" strokeWidth="5" />
          <circle cx={150} cy={128} r={58} fill="url(#ani-ele-sheen)" />
          <CuteEyes leftX={126} rightX={174} y={118} radius={9} color="#1E1B4B" />
          <RosyCheeks leftX={106} rightX={194} y={138} color="#F472B6" />
          {/* Trunk lifting high in sync with trumpet */}
          <motion.g
            style={{ transformOrigin: '150px 145px' }}
            animate={{ rotate: trunkLift.values }}
            transition={{ duration: trunkLift.duration, times: trunkLift.times, ease: 'easeInOut' }}
          >
            <path
              d="M137 142 C136 186 155 215 186 196 C196 190 198 176 186 172 C175 168 171 180 165 178 C159 175 161 155 163 142 Z"
              fill="#93A8F4"
              stroke="#312E81"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          </motion.g>
          {/* Tusks */}
          <path d="M124 148 Q112 162 122 169" fill="none" stroke="#FFFBEB" strokeWidth="7" strokeLinecap="round" />
          <path d="M176 148 Q188 162 178 169" fill="none" stroke="#FFFBEB" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    }

    case 'cat':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-cat" />
          <GroundShadow cy={274} rx={72} />
          <SoundCallArcs x={228} y={136} color="#E11D48" beatOffsetsSec={beats} />
          {/* Tail */}
          <motion.path
            d="M196 238 Q254 228 248 170 Q244 146 226 154"
            fill="none"
            stroke="#FF9F68"
            strokeWidth="16"
            strokeLinecap="round"
            style={{ transformOrigin: '196px 238px' }}
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Body */}
          <ellipse cx={150} cy={216} rx={54} ry={48} fill="#FFB385" stroke="#7C2D12" strokeWidth="5" />
          <ellipse cx={150} cy={222} rx={34} ry={34} fill="#FFF1E6" />
          <path d="M114 176 Q150 190 186 176" fill="none" stroke="#F43F5E" strokeWidth="10" strokeLinecap="round" />
          <circle cx={150} cy={187} r={9} fill="#FACC15" stroke="#7C2D12" strokeWidth="3.5" />
          <ellipse cx={124} cy={258} rx={18} ry={12} fill="#FFF1E6" stroke="#7C2D12" strokeWidth="5" />
          <ellipse cx={176} cy={258} rx={18} ry={12} fill="#FFF1E6" stroke="#7C2D12" strokeWidth="5" />
          {/* Ears */}
          <path d="M98 106 L94 52 L138 82 Z" fill="#FFB385" stroke="#7C2D12" strokeWidth="5" strokeLinejoin="round" />
          <path d="M104 98 L102 66 L128 84 Z" fill="#FDA4AF" />
          <path d="M202 106 L206 52 L162 82 Z" fill="#FFB385" stroke="#7C2D12" strokeWidth="5" strokeLinejoin="round" />
          <path d="M196 98 L198 66 L172 84 Z" fill="#FDA4AF" />
          {/* Head */}
          <ellipse cx={150} cy={128} rx={62} ry={52} fill="#FFB385" stroke="#7C2D12" strokeWidth="5" />
          <ellipse cx={150} cy={128} rx={62} ry={52} fill="url(#ani-cat-sheen)" />
          <path d="M150 78 L150 94 M136 82 L139 95 M164 82 L161 95" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
          <CuteEyes leftX={124} rightX={176} y={122} radius={9.5} />
          <RosyCheeks leftX={104} rightX={196} y={140} />
          <path d="M143 134 L157 134 L150 142 Z" fill="#F43F5E" />
          {/* Synced Meow Mouth */}
          <motion.ellipse
            cx={150}
            cy={152}
            rx={10}
            ry={8}
            fill="#9F1239"
            stroke="#7C2D12"
            strokeWidth="3.5"
            style={{ transformOrigin: '150px 148px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
          <path d="M84 132 L110 136 M82 144 L110 143 M216 132 L190 136 M218 144 L190 143" stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'dog': {
      const barkOpen = buildBeatKeyframes(beats, durSec, 0.25, 1.15, 0.14);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-dog" />
          <GroundShadow cy={274} rx={76} />
          <SoundCallArcs x={228} y={136} color="#D97706" beatOffsetsSec={beats} />
          {/* Wagging Tail */}
          <motion.path
            d="M202 224 Q248 202 246 166"
            fill="none"
            stroke="#D9822B"
            strokeWidth="16"
            strokeLinecap="round"
            style={{ transformOrigin: '202px 224px' }}
            animate={{ rotate: [-14, 18, -14] }}
            transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
          />
          <ellipse cx={150} cy={216} rx={58} ry={48} fill="#F4B266" stroke="#6B3410" strokeWidth="5" />
          <ellipse cx={150} cy={216} rx={58} ry={48} fill="url(#ani-dog-sheen)" />
          <ellipse cx={150} cy={222} rx={36} ry={34} fill="#FFF5E1" />
          <path d="M112 175 Q150 190 188 175" fill="none" stroke="#3B82F6" strokeWidth="11" strokeLinecap="round" />
          <circle cx={150} cy={188} r={9} fill="#FACC15" stroke="#6B3410" strokeWidth="3.5" />
          <ellipse cx={122} cy={258} rx={19} ry={13} fill="#F4B266" stroke="#6B3410" strokeWidth="5" />
          <ellipse cx={178} cy={258} rx={19} ry={13} fill="#F4B266" stroke="#6B3410" strokeWidth="5" />
          {/* Floppy Ears */}
          <motion.ellipse
            cx={88} cy={132} rx={22} ry={44} fill="#A85722" stroke="#6B3410" strokeWidth="5"
            style={{ transformOrigin: '100px 96px' }}
            animate={{ rotate: [-4, 10, -4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.ellipse
            cx={212} cy={132} rx={22} ry={44} fill="#A85722" stroke="#6B3410" strokeWidth="5"
            style={{ transformOrigin: '200px 96px' }}
            animate={{ rotate: [4, -10, 4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <circle cx={150} cy={126} r={58} fill="#F4B266" stroke="#6B3410" strokeWidth="5" />
          <circle cx={150} cy={126} r={58} fill="url(#ani-dog-sheen)" />
          <ellipse cx={176} cy={118} rx={22} ry={20} fill="#B86228" opacity={0.85} />
          <ellipse cx={150} cy={148} rx={30} ry={22} fill="#FFF5E1" />
          <CuteEyes leftX={124} rightX={176} y={118} radius={9} />
          <RosyCheeks leftX={106} rightX={194} y={140} />
          {/* Synced Barking Mouth & Tongue */}
          <motion.g
            style={{ transformOrigin: '150px 150px' }}
            animate={{ scaleY: barkOpen.values }}
            transition={{ duration: barkOpen.duration, times: barkOpen.times }}
          >
            <ellipse cx={150} cy={156} rx={13} ry={10} fill="#7F1D1D" stroke="#6B3410" strokeWidth="3" />
            <path d="M142 156 Q150 176 158 156 Z" fill="#FB7185" stroke="#6B3410" strokeWidth="3" />
          </motion.g>
          <ellipse cx={150} cy={138} rx={12} ry={9} fill="#3E2723" />
          <ellipse cx={147} cy={136} rx={4} ry={2} fill="#FFFFFF" opacity={0.5} />
        </svg>
      );
    }

    case 'cow':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-cow" />
          <GroundShadow cy={274} rx={82} />
          <SoundCallArcs x={228} y={132} color="#15803D" beatOffsetsSec={beats} />
          <ellipse cx={150} cy={214} rx={64} ry={50} fill="#FFFFFF" stroke="#334155" strokeWidth="5" />
          <path d="M102 204 Q122 192 126 218 Q112 232 96 220 Z" fill="#475569" />
          <path d="M180 198 Q206 196 204 224 Q182 232 174 214 Z" fill="#475569" />
          <rect x={110} y={244} width={26} height={24} rx={10} fill="#475569" stroke="#334155" strokeWidth="4" />
          <rect x={164} y={244} width={26} height={24} rx={10} fill="#475569" stroke="#334155" strokeWidth="4" />
          <ellipse cx={84} cy={108} rx={24} ry={14} fill="#FFFFFF" stroke="#334155" strokeWidth="5" transform="rotate(-18 84 108)" />
          <ellipse cx={216} cy={108} rx={24} ry={14} fill="#FFFFFF" stroke="#334155" strokeWidth="5" transform="rotate(18 216 108)" />
          <path d="M108 78 Q100 54 118 62" fill="#FDE047" stroke="#854D0E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M192 78 Q200 54 182 62" fill="#FDE047" stroke="#854D0E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={150} cy={124} rx={58} ry={52} fill="#FFFFFF" stroke="#334155" strokeWidth="5" />
          <path d="M156 75 Q190 78 198 112 Q174 116 160 98 Z" fill="#475569" />
          <CuteEyes leftX={124} rightX={176} y={114} radius={8.5} />
          <ellipse cx={150} cy={150} rx={46} ry={28} fill="#FBCFE8" stroke="#334155" strokeWidth="5" />
          <circle cx={132} cy={145} r={5.5} fill="#BE185D" />
          <circle cx={168} cy={145} r={5.5} fill="#BE185D" />
          {/* Synced Mooing Mouth */}
          <motion.ellipse
            cx={150}
            cy={163}
            rx={12}
            ry={7}
            fill="#831843"
            style={{ transformOrigin: '150px 160px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
          <motion.circle
            cx={150} cy={186} r={10} fill="#FACC15" stroke="#854D0E" strokeWidth="3.5"
            animate={{ x: [-3, 3, -3] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        </svg>
      );

    case 'duck': {
      const quackOpen = buildBeatKeyframes(beats, durSec, 0.25, 1.35, 0.12);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-duck" />
          <SoundCallArcs x={82} y={136} color="#0284C7" beatOffsetsSec={beats} direction="left" />
          <motion.ellipse
            cx={150} cy={255} rx={98} ry={18} fill="#67E8F9" opacity={0.75}
            animate={{ scaleX: [0.95, 1.06, 0.95] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            style={{ transformOrigin: '150px 255px' }}
          />
          <ellipse cx={150} cy={254} rx={72} ry={12} fill="#A5F3FC" />
          <ellipse cx={154} cy={202} rx={64} ry={48} fill="#FDE047" stroke="#92400E" strokeWidth="5" />
          <ellipse cx={154} cy={202} rx={64} ry={48} fill="url(#ani-duck-sheen)" />
          <path d="M210 186 Q244 168 232 204 Q224 214 206 206 Z" fill="#FACC15" stroke="#92400E" strokeWidth="5" strokeLinejoin="round" />
          <motion.path
            d="M138 184 Q190 178 194 212 Q162 230 132 208 Z"
            fill="#FEF08A" stroke="#92400E" strokeWidth="5"
            style={{ transformOrigin: '140px 195px' }}
            animate={{ rotate: [-6, 16, -6] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
          <circle cx={136} cy={124} r={50} fill="#FDE047" stroke="#92400E" strokeWidth="5" />
          <circle cx={136} cy={124} r={50} fill="url(#ani-duck-sheen)" />
          <path d="M132 74 Q142 52 152 70 Q162 56 156 76" fill="none" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
          <CuteEyes leftX={114} rightX={154} y={116} radius={8.5} />
          <RosyCheeks leftX={98} rightX={168} y={134} />
          {/* Beak Opening 3x on Quack-quack-quack! */}
          <ellipse cx={124} cy={138} rx={26} ry={9} fill="#FB923C" stroke="#92400E" strokeWidth="4.5" />
          <motion.ellipse
            cx={124}
            cy={146}
            rx={22}
            ry={8}
            fill="#EA580C"
            stroke="#92400E"
            strokeWidth="4.5"
            style={{ transformOrigin: '124px 140px' }}
            animate={{ scaleY: quackOpen.values, y: quackOpen.values.map((v) => v * 3) }}
            transition={{ duration: quackOpen.duration, times: quackOpen.times }}
          />
        </svg>
      );
    }

    case 'monkey': {
      const chatter = buildBeatKeyframes(beats, durSec, 0.2, 1.15, 0.1);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-mon" />
          <GroundShadow cy={274} rx={72} />
          <SoundCallArcs x={224} y={120} color="#65A30D" beatOffsetsSec={beats} />
          <motion.path
            d="M196 226 Q256 224 256 168 Q256 136 232 146 Q216 154 228 170"
            fill="none" stroke="#A16207" strokeWidth="12" strokeLinecap="round"
            style={{ transformOrigin: '196px 226px' }}
            animate={{ rotate: [-8, 10, -8] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <circle cx={88} cy={124} r={24} fill="#A16207" stroke="#451A03" strokeWidth="5" />
          <circle cx={88} cy={124} r={14} fill="#FDE68A" />
          <circle cx={212} cy={124} r={24} fill="#A16207" stroke="#451A03" strokeWidth="5" />
          <circle cx={212} cy={124} r={14} fill="#FDE68A" />
          <ellipse cx={150} cy={214} rx={52} ry={46} fill="#A16207" stroke="#451A03" strokeWidth="5" />
          <ellipse cx={150} cy={218} rx={34} ry={34} fill="#FDE68A" />
          <ellipse cx={120} cy={258} rx={20} ry={12} fill="#FDE68A" stroke="#451A03" strokeWidth="5" />
          <ellipse cx={180} cy={258} rx={20} ry={12} fill="#FDE68A" stroke="#451A03" strokeWidth="5" />
          <circle cx={150} cy={124} r={52} fill="#A16207" stroke="#451A03" strokeWidth="5" />
          <circle cx={150} cy={124} r={52} fill="url(#ani-mon-sheen)" />
          <circle cx={132} cy={116} r={24} fill="#FDE68A" />
          <circle cx={168} cy={116} r={24} fill="#FDE68A" />
          <ellipse cx={150} cy={142} rx={38} ry={26} fill="#FDE68A" />
          <CuteEyes leftX={130} rightX={170} y={114} radius={8.5} />
          <RosyCheeks leftX={112} rightX={188} y={135} />
          <ellipse cx={143} cy={133} rx={3.5} ry={4.5} fill="#451A03" />
          <ellipse cx={157} cy={133} rx={3.5} ry={4.5} fill="#451A03" />
          <motion.ellipse
            cx={150}
            cy={152}
            rx={12}
            ry={8}
            fill="#7F1D1D"
            stroke="#451A03"
            strokeWidth="3.5"
            style={{ transformOrigin: '150px 148px' }}
            animate={{ scaleY: chatter.values }}
            transition={{ duration: chatter.duration, times: chatter.times }}
          />
          <motion.path
            d="M214 216 Q244 198 232 166 Q224 190 202 204 Z"
            fill="#FACC15" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round"
            animate={{ rotate: [-6, 10, -6] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ transformOrigin: '214px 216px' }}
          />
        </svg>
      );
    }

    case 'horse':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-horse" />
          <GroundShadow cy={274} rx={78} />
          <SoundCallArcs x={224} y={120} color="#C2410C" beatOffsetsSec={beats} />
          <motion.path
            d="M174 72 Q226 98 214 160 Q192 148 188 124 Z"
            fill="#7C2D12" stroke="#431407" strokeWidth="5" strokeLinejoin="round"
            animate={{ rotate: [-3, 5, -3] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ transformOrigin: '174px 80px' }}
          />
          <ellipse cx={150} cy={218} rx={58} ry={46} fill="#C26D3B" stroke="#431407" strokeWidth="5" />
          <ellipse cx={150} cy={222} rx={34} ry={28} fill="#E6A57E" />
          <rect x={112} y={244} width={26} height={24} rx={10} fill="#431407" />
          <rect x={162} y={244} width={26} height={24} rx={10} fill="#431407" />
          <path d="M104 94 L94 50 L128 76 Z" fill="#C26D3B" stroke="#431407" strokeWidth="5" strokeLinejoin="round" />
          <path d="M196 94 L206 50 L172 76 Z" fill="#C26D3B" stroke="#431407" strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx={150} cy={128} rx={52} ry={58} fill="#C26D3B" stroke="#431407" strokeWidth="5" />
          <ellipse cx={150} cy={128} rx={52} ry={58} fill="url(#ani-horse-sheen)" />
          <path d="M142 78 Q150 76 158 78 L154 134 L146 134 Z" fill="#FEF3C7" />
          <path d="M138 72 Q152 52 168 76 Q152 84 138 72 Z" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
          <CuteEyes leftX={124} rightX={176} y={118} radius={8.5} />
          <ellipse cx={150} cy={156} rx={38} ry={26} fill="#FDE68A" stroke="#431407" strokeWidth="5" />
          <circle cx={136} cy={149} r={5} fill="#431407" />
          <circle cx={164} cy={149} r={5} fill="#431407" />
          <motion.ellipse
            cx={150} cy={168} rx={12} ry={8} fill="#7F1D1D"
            style={{ transformOrigin: '150px 164px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
        </svg>
      );

    case 'sheep':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-sheep" />
          <GroundShadow cy={274} rx={78} />
          <SoundCallArcs x={224} y={136} color="#7E22CE" beatOffsetsSec={beats} />
          <rect x={112} y={240} width={22} height={28} rx={10} fill="#475569" />
          <rect x={166} y={240} width={22} height={28} rx={10} fill="#475569" />
          <motion.g
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 185px' }}
          >
            <circle cx={108} cy={186} r={40} fill="#FFFFFF" stroke="#64748B" strokeWidth="4.5" />
            <circle cx={192} cy={186} r={40} fill="#FFFFFF" stroke="#64748B" strokeWidth="4.5" />
            <circle cx={124} cy={218} r={38} fill="#FFFFFF" stroke="#64748B" strokeWidth="4.5" />
            <circle cx={176} cy={218} r={38} fill="#FFFFFF" stroke="#64748B" strokeWidth="4.5" />
            <circle cx={150} cy={158} r={44} fill="#FFFFFF" stroke="#64748B" strokeWidth="4.5" />
            <circle cx={150} cy={195} r={56} fill="#FFFFFF" />
          </motion.g>
          <ellipse cx={86} cy={128} rx={24} ry={13} fill="#FDE68A" stroke="#64748B" strokeWidth="4.5" transform="rotate(-22 86 128)" />
          <ellipse cx={214} cy={128} rx={24} ry={13} fill="#FDE68A" stroke="#64748B" strokeWidth="4.5" transform="rotate(22 214 128)" />
          <ellipse cx={150} cy={136} rx={46} ry={42} fill="#FEF3C7" stroke="#64748B" strokeWidth="5" />
          <circle cx={132} cy={95} r={18} fill="#FFFFFF" stroke="#64748B" strokeWidth="4" />
          <circle cx={152} cy={90} r={20} fill="#FFFFFF" stroke="#64748B" strokeWidth="4" />
          <circle cx={170} cy={96} r={17} fill="#FFFFFF" stroke="#64748B" strokeWidth="4" />
          <circle cx={150} cy={98} r={18} fill="#FFFFFF" />
          <CuteEyes leftX={130} rightX={170} y={132} radius={8.5} />
          <RosyCheeks leftX={114} rightX={186} y={148} />
          <path d="M144 146 L156 146 L150 153 Z" fill="#F472B6" />
          <motion.ellipse
            cx={150} cy={162} rx={9} ry={6} fill="#7F1D1D"
            style={{ transformOrigin: '150px 158px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
        </svg>
      );

    case 'frog': {
      const throatPuff = buildBeatKeyframes(beats, durSec, 1.0, 1.38, 0.14);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-frog" />
          <SoundCallArcs x={228} y={130} color="#059669" beatOffsetsSec={beats} />
          <ellipse cx={150} cy={252} rx={104} ry={22} fill="#4ADE80" stroke="#166534" strokeWidth="5" />
          <path d="M150 252 L228 240 L216 266 Z" fill="#86EFAC" />
          <circle cx={236} cy={234} r={10} fill="#F472B6" stroke="#9D174D" strokeWidth="3" />
          <ellipse cx={96} cy={228} rx={26} ry={18} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <ellipse cx={204} cy={228} rx={26} ry={18} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <ellipse cx={150} cy={202} rx={68} ry={48} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <ellipse cx={150} cy={202} rx={68} ry={48} fill="url(#ani-frog-sheen)" />
          <ellipse cx={150} cy={210} rx={46} ry={32} fill="#DCFCE7" />
          <ellipse cx={116} cy={240} rx={16} ry={11} fill="#4ADE80" stroke="#14532D" strokeWidth="4.5" />
          <ellipse cx={184} cy={240} rx={16} ry={11} fill="#4ADE80" stroke="#14532D" strokeWidth="4.5" />
          <ellipse cx={150} cy={136} rx={66} ry={46} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <circle cx={116} cy={92} r={24} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <circle cx={184} cy={92} r={24} fill="#22C55E" stroke="#14532D" strokeWidth="5" />
          <circle cx={116} cy={92} r={16} fill="#FFFFFF" />
          <circle cx={184} cy={92} r={16} fill="#FFFFFF" />
          <CuteEyes leftX={116} rightX={184} y={92} radius={9} color="#14532D" />
          {/* Puffing Vocal Sac */}
          <motion.ellipse
            cx={150}
            cy={168}
            rx={28}
            ry={16}
            fill="#FBCFE8"
            stroke="#14532D"
            strokeWidth="3.5"
            style={{ transformOrigin: '150px 168px' }}
            animate={{ scale: throatPuff.values }}
            transition={{ duration: throatPuff.duration, times: throatPuff.times }}
          />
          <RosyCheeks leftX={98} rightX={202} y={142} color="#FDA4AF" opacity={0.85} />
          <path d="M110 140 Q150 166 190 140" fill="none" stroke="#14532D" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    }

    case 'rooster': {
      const crowOpen = buildBeatKeyframes(beats, durSec, 0.2, 1.35, 0.14);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-rooster" />
          <GroundShadow cy={272} rx={72} />
          <SoundCallArcs x={228} y={114} color="#DC2626" beatOffsetsSec={beats} />
          {/* Colorful Feathered Tail */}
          <path d="M98 186 Q44 128 64 90 Q96 118 112 166 Z" fill="#10B981" stroke="#064E3B" strokeWidth="4.5" />
          <path d="M96 196 Q36 164 44 126 Q84 140 108 178 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="4.5" />
          <path d="M98 206 Q46 196 52 162 Q86 168 112 192 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="4.5" />
          {/* Legs */}
          <path d="M132 238 L132 266 M168 238 L168 266" stroke="#F97316" strokeWidth="8" strokeLinecap="round" />
          {/* Plump Body */}
          <ellipse cx={148} cy={196} rx={62} ry={52} fill="#FEF3C7" stroke="#78350F" strokeWidth="5" />
          <ellipse cx={148} cy={196} rx={62} ry={52} fill="url(#ani-rooster-sheen)" />
          {/* Flapping Wing */}
          <motion.path
            d="M112 174 Q166 164 176 206 Q140 232 106 202 Z"
            fill="#FB923C" stroke="#78350F" strokeWidth="4.5"
            animate={{ rotate: [-6, 16, -6] }}
            transition={{ duration: 0.7, repeat: Infinity }}
            style={{ transformOrigin: '116px 186px' }}
          />
          {/* Comb */}
          <path d="M132 76 C128 52 152 46 156 64 C166 44 188 54 180 74 C194 66 202 84 186 92 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4.5" />
          {/* Head */}
          <circle cx={166} cy={118} r={42} fill="#FFFFFF" stroke="#78350F" strokeWidth="5" />
          {/* Wattle */}
          <ellipse cx={176} cy={154} rx={11} ry={14} fill="#EF4444" stroke="#7F1D1D" strokeWidth="4" />
          <CuteEyes leftX={152} rightX={184} y={110} radius={7.5} color="#451A03" />
          <RosyCheeks leftX={138} rightX={192} y={126} rx={8} ry={5} />
          {/* Crowing Beak */}
          <path d="M198 112 L236 120 L198 128 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round" />
          <motion.path
            d="M198 126 L230 134 L198 138 Z"
            fill="#F59E0B" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round"
            style={{ transformOrigin: '198px 126px' }}
            animate={{ scaleY: crowOpen.values }}
            transition={{ duration: crowOpen.duration, times: crowOpen.times }}
          />
        </svg>
      );
    }

    case 'bird':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-bird" />
          <SoundCallArcs x={232} y={136} color="#0284C7" beatOffsetsSec={beats} />
          {/* Branch */}
          <path d="M44 236 Q150 220 256 236" fill="none" stroke="#92400E" strokeWidth="12" strokeLinecap="round" />
          <ellipse cx={224} cy={214} rx={18} ry={10} fill="#22C55E" stroke="#14532D" strokeWidth="4" transform="rotate(-24 224 214)" />
          <path d="M132 214 L132 228 M166 214 L166 228" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
          <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
            <path d="M72 174 L34 150 L44 186 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            <ellipse cx={146} cy={154} rx={68} ry={58} fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" />
            <ellipse cx={146} cy={154} rx={68} ry={58} fill="url(#ani-bird-sheen)" />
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

    case 'pig': {
      const oinkBounce = buildBeatKeyframes(beats, durSec, 1.0, 1.14, 0.16);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-pig" />
          <GroundShadow cy={274} rx={76} />
          <SoundCallArcs x={226} y={132} color="#DB2777" beatOffsetsSec={beats} />
          {/* Curly Tail */}
          <motion.path
            d="M202 214 C232 210 240 184 224 176 C210 170 210 192 226 190"
            fill="none" stroke="#F472B6" strokeWidth="8" strokeLinecap="round"
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            style={{ transformOrigin: '202px 214px' }}
          />
          {/* Body */}
          <ellipse cx={150} cy={214} rx={60} ry={48} fill="#F9A8D4" stroke="#831843" strokeWidth="5" />
          <ellipse cx={150} cy={214} rx={60} ry={48} fill="url(#ani-pig-sheen)" />
          {/* Hooves */}
          <rect x={112} y={244} width={22} height={24} rx={9} fill="#F472B6" stroke="#831843" strokeWidth="4.5" />
          <rect x={166} y={244} width={22} height={24} rx={9} fill="#F472B6" stroke="#831843" strokeWidth="4.5" />
          {/* Ears */}
          <path d="M96 96 L84 56 L124 76 Z" fill="#F472B6" stroke="#831843" strokeWidth="5" strokeLinejoin="round" />
          <path d="M204 96 L216 56 L176 76 Z" fill="#F472B6" stroke="#831843" strokeWidth="5" strokeLinejoin="round" />
          {/* Head */}
          <circle cx={150} cy={126} r={58} fill="#F9A8D4" stroke="#831843" strokeWidth="5" />
          <circle cx={150} cy={126} r={58} fill="url(#ani-pig-sheen)" />
          <CuteEyes leftX={124} rightX={176} y={114} radius={8.5} color="#500724" />
          <RosyCheeks leftX={102} rightX={198} y={134} color="#F43F5E" opacity={0.45} />
          {/* Wiggling Pink Snout */}
          <motion.g
            style={{ transformOrigin: '150px 142px' }}
            animate={{ scale: oinkBounce.values }}
            transition={{ duration: oinkBounce.duration, times: oinkBounce.times }}
          >
            <ellipse cx={150} cy={142} rx={28} ry={20} fill="#F472B6" stroke="#831843" strokeWidth="4.5" />
            <ellipse cx={140} cy={142} rx={5} ry={7} fill="#831843" />
            <ellipse cx={160} cy={142} rx={5} ry={7} fill="#831843" />
          </motion.g>
          <motion.ellipse
            cx={150} cy={170} rx={10} ry={7} fill="#831843"
            style={{ transformOrigin: '150px 166px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
        </svg>
      );
    }

    case 'owl':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-owl" />
          <SoundCallArcs x={228} y={120} color="#4338CA" beatOffsetsSec={beats} />
          {/* Branch */}
          <path d="M52 252 Q150 238 248 252" fill="none" stroke="#78350F" strokeWidth="14" strokeLinecap="round" />
          {/* Ear Tufts */}
          <path d="M98 86 L82 48 L124 70 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="5" strokeLinejoin="round" />
          <path d="M202 86 L218 48 L176 70 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="5" strokeLinejoin="round" />
          {/* Wings */}
          <motion.ellipse
            cx={84} cy={176} rx={24} ry={52} fill="#4F46E5" stroke="#1E1B4B" strokeWidth="5"
            animate={{ rotate: [6, -12, 6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ transformOrigin: '96px 146px' }}
          />
          <motion.ellipse
            cx={216} cy={176} rx={24} ry={52} fill="#4F46E5" stroke="#1E1B4B" strokeWidth="5"
            animate={{ rotate: [-6, 12, -6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ transformOrigin: '204px 146px' }}
          />
          {/* Body */}
          <ellipse cx={150} cy={166} rx={68} ry={80} fill="#6366F1" stroke="#1E1B4B" strokeWidth="5" />
          <ellipse cx={150} cy={166} rx={68} ry={80} fill="url(#ani-owl-sheen)" />
          {/* Belly */}
          <ellipse cx={150} cy={196} rx={46} ry={42} fill="#EEF2FF" />
          <path d="M128 188 Q136 196 144 188 M156 188 Q164 196 172 188 M142 204 Q150 212 158 204" fill="none" stroke="#818CF8" strokeWidth="4" strokeLinecap="round" />
          {/* Big Owl Eye Circles */}
          <circle cx={124} cy={118} r={28} fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="5" />
          <circle cx={176} cy={118} r={28} fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="5" />
          <CuteEyes leftX={124} rightX={176} y={118} radius={12} color="#1E1B4B" />
          {/* Hooting Beak */}
          <motion.path
            d="M140 132 L160 132 L150 150 Z"
            fill="#FACC15" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round"
            style={{ transformOrigin: '150px 132px' }}
            animate={{ scaleY: mouthOpen.values.map((v) => 0.8 + v * 0.45) }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
          {/* Talons */}
          <path d="M122 240 L122 252 M130 240 L130 252 M170 240 L170 252 M178 240 L178 252" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'dolphin': {
      const leapY = buildBeatKeyframes(beats, durSec, 0, -18, 0.24);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-dol" />
          <SoundCallArcs x={238} y={120} color="#0891B2" beatOffsetsSec={beats} />
          {/* Sparkling Splash Droplets */}
          {[
            { cx: 76, cy: 204, r: 8 },
            { cx: 224, cy: 196, r: 9 },
            { cx: 146, cy: 58, r: 7 },
          ].map((d, i) => (
            <motion.circle
              key={i}
              cx={d.cx} cy={d.cy} r={d.r} fill="#67E8F9" stroke="#FFFFFF" strokeWidth="3"
              animate={{ y: [4, -10, 4], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.25 }}
            />
          ))}
          {/* Leaping 3D Dolphin */}
          <motion.g
            animate={{ y: leapY.values, rotate: [-14, -4, -14] }}
            transition={{
              y: { duration: leapY.duration, times: leapY.times },
              rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            {/* Dorsal Fin */}
            <path d="M138 96 Q146 56 172 68 Q164 88 160 102 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            {/* Tail Fluke */}
            <path d="M58 182 Q30 162 34 190 Q46 196 58 192 Q42 214 56 226 Q74 216 74 194 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round" />
            {/* Sleek Curved Body */}
            <path
              d="M58 184 C74 120 144 92 206 116 C228 126 244 142 260 148 C246 164 230 166 212 164 C188 196 118 214 58 184 Z"
              fill="#38BDF8" stroke="#0C4A6E" strokeWidth="5" strokeLinejoin="round"
            />
            <path
              d="M58 184 C74 120 144 92 206 116 C228 126 244 142 260 148 C246 164 230 166 212 164 C188 196 118 214 58 184 Z"
              fill="url(#ani-dol-sheen)"
            />
            {/* Cream Belly */}
            <path d="M84 186 C122 198 180 184 208 158 C182 152 124 162 84 186 Z" fill="#E0F2FE" />
            {/* Flipper */}
            <path d="M148 164 Q138 206 166 206 Q172 184 168 162 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="4.5" strokeLinejoin="round" />
            <CuteEyes leftX={206} rightX={206} y={136} radius={6.5} color="#0C4A6E" />
            <RosyCheeks leftX={192} rightX={192} y={148} rx={7} ry={4} />
          </motion.g>
          {/* Ocean Wave Base */}
          <motion.path
            d="M24 226 Q56 210 88 226 T152 226 T216 226 T280 226 L280 272 L24 272 Z"
            fill="#06B6D4"
            animate={{ x: [-8, 8, -8] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      );
    }

    case 'bear':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-bear" />
          <GroundShadow cy={274} rx={82} />
          <SoundCallArcs x={228} y={132} color="#9A3412" beatOffsetsSec={beats} />
          <circle cx={96} cy={78} r={24} fill="#9A4E22" stroke="#431407" strokeWidth="5" />
          <circle cx={96} cy={78} r={12} fill="#FED7AA" />
          <circle cx={204} cy={78} r={24} fill="#9A4E22" stroke="#431407" strokeWidth="5" />
          <circle cx={204} cy={78} r={12} fill="#FED7AA" />
          <ellipse cx={150} cy={214} rx={66} ry={52} fill="#A15628" stroke="#431407" strokeWidth="5" />
          <ellipse cx={150} cy={214} rx={66} ry={52} fill="url(#ani-bear-sheen)" />
          <ellipse cx={150} cy={220} rx={40} ry={34} fill="#FDE68A" />
          <ellipse cx={116} cy={260} rx={22} ry={14} fill="#9A4E22" stroke="#431407" strokeWidth="5" />
          <ellipse cx={184} cy={260} rx={22} ry={14} fill="#9A4E22" stroke="#431407" strokeWidth="5" />
          <circle cx={150} cy={126} r={58} fill="#A15628" stroke="#431407" strokeWidth="5" />
          <circle cx={150} cy={126} r={58} fill="url(#ani-bear-sheen)" />
          <ellipse cx={150} cy={146} rx={32} ry={24} fill="#FEF3C7" />
          <CuteEyes leftX={124} rightX={176} y={114} radius={8.5} color="#271206" />
          <RosyCheeks leftX={104} rightX={196} y={134} />
          <ellipse cx={150} cy={136} rx={12} ry={9} fill="#271206" />
          <motion.ellipse
            cx={150} cy={156} rx={12} ry={9} fill="#7F1D1D"
            style={{ transformOrigin: '150px 152px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
        </svg>
      );

    case 'bee':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-bee" />
          <SoundCallArcs x={238} y={134} color="#CA8A04" beatOffsetsSec={beats} />
          <motion.g
            initial={{ x: -160, y: 36 }}
            animate={{ x: 0, y: [-10, 10, -10], rotate: [-4, 4, -4] }}
            transition={{
              x: { type: 'spring', stiffness: 120, damping: 16 },
              y: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '150px 150px' }}
          >
            {/* Buzzing Translucent Wings */}
            <motion.ellipse
              cx={126} cy={92} rx={26} ry={40} fill="#E0F2FE" fillOpacity={0.85} stroke="#0284C7" strokeWidth="4"
              animate={{ rotate: [-14, 14, -14] }}
              transition={{ duration: 0.16, repeat: Infinity }}
              style={{ transformOrigin: '140px 128px' }}
            />
            <motion.ellipse
              cx={176} cy={92} rx={26} ry={40} fill="#E0F2FE" fillOpacity={0.85} stroke="#0284C7" strokeWidth="4"
              animate={{ rotate: [14, -14, 14] }}
              transition={{ duration: 0.16, repeat: Infinity }}
              style={{ transformOrigin: '160px 128px' }}
            />
            {/* Stinger */}
            <path d="M62 162 L38 172 L64 178 Z" fill="#1E293B" />
            {/* Plump Striped Body */}
            <ellipse cx={150} cy={166} rx={84} ry={58} fill="#FACC15" stroke="#451A03" strokeWidth="5" />
            <path d="M112 114 Q102 166 112 218" stroke="#1E293B" strokeWidth="18" fill="none" />
            <path d="M148 109 Q138 166 148 223" stroke="#1E293B" strokeWidth="18" fill="none" />
            <ellipse cx={150} cy={166} rx={84} ry={58} fill="url(#ani-bee-sheen)" />
            {/* Antennae */}
            <path d="M196 118 Q208 88 222 92" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={224} cy={92} r={6} fill="#1E293B" />
            <CuteEyes leftX={184} rightX={212} y={154} radius={7.5} color="#1E293B" />
            <RosyCheeks leftX={176} rightX={218} y={170} rx={8} ry={5} />
            <path d="M188 176 Q198 186 210 176" fill="none" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );

    case 'penguin':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-peng" />
          <ellipse cx={150} cy={262} rx={96} ry={18} fill="#BAE6FD" stroke="#0284C7" strokeWidth="4" />
          <SoundCallArcs x={220} y={122} color="#0284C7" beatOffsetsSec={beats} />
          <motion.g
            animate={{ rotate: [-5, 5, -5] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 248px' }}
          >
            {/* Orange Webbed Feet */}
            <ellipse cx={120} cy={254} rx={24} ry={11} fill="#FB923C" stroke="#9A3412" strokeWidth="4.5" />
            <ellipse cx={180} cy={254} rx={24} ry={11} fill="#FB923C" stroke="#9A3412" strokeWidth="4.5" />
            {/* Flapping Flippers */}
            <motion.ellipse
              cx={76} cy={176} rx={18} ry={48} fill="#1E293B" stroke="#0F172A" strokeWidth="5"
              animate={{ rotate: [12, -16, 12] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{ transformOrigin: '92px 150px' }}
            />
            <motion.ellipse
              cx={224} cy={176} rx={18} ry={48} fill="#1E293B" stroke="#0F172A" strokeWidth="5"
              animate={{ rotate: [-12, 16, -12] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{ transformOrigin: '208px 150px' }}
            />
            {/* Tuxedo Body */}
            <ellipse cx={150} cy={172} rx={72} ry={84} fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
            <ellipse cx={150} cy={184} rx={52} ry={64} fill="#FFFFFF" />
            <ellipse cx={150} cy={172} rx={72} ry={84} fill="url(#ani-peng-sheen)" />
            {/* Face */}
            <circle cx={130} cy={112} r={22} fill="#FFFFFF" />
            <circle cx={170} cy={112} r={22} fill="#FFFFFF" />
            <CuteEyes leftX={126} rightX={174} y={114} radius={8.5} color="#0F172A" />
            <RosyCheeks leftX={108} rightX={192} y={132} />
            {/* Beak */}
            <path d="M136 124 L164 124 L150 140 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="4" strokeLinejoin="round" />
            <motion.ellipse
              cx={150} cy={142} rx={10} ry={6} fill="#F97316"
              style={{ transformOrigin: '150px 136px' }}
              animate={{ scaleY: mouthOpen.values }}
              transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
            />
          </motion.g>
        </svg>
      );

    case 'goat':
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-goat" />
          <GroundShadow cy={274} rx={76} />
          <SoundCallArcs x={224} y={132} color="#65A30D" beatOffsetsSec={beats} />
          <ellipse cx={150} cy={216} rx={58} ry={46} fill="#FEF9C3" stroke="#78350F" strokeWidth="5" />
          <rect x={112} y={244} width={22} height={24} rx={9} fill="#78350F" />
          <rect x={166} y={244} width={22} height={24} rx={9} fill="#78350F" />
          {/* Ears & Curved Horns */}
          <ellipse cx={86} cy={116} rx={24} ry={12} fill="#FDE68A" stroke="#78350F" strokeWidth="4.5" transform="rotate(-18 86 116)" />
          <ellipse cx={214} cy={116} rx={24} ry={12} fill="#FDE68A" stroke="#78350F" strokeWidth="4.5" transform="rotate(18 214 116)" />
          <path d="M116 76 Q102 44 82 54 Q98 76 112 84 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="4.5" />
          <path d="M184 76 Q198 44 218 54 Q202 76 188 84 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="4.5" />
          <ellipse cx={150} cy={128} rx={52} ry={50} fill="#FEF9C3" stroke="#78350F" strokeWidth="5" />
          <ellipse cx={150} cy={128} rx={52} ry={50} fill="url(#ani-goat-sheen)" />
          {/* Cute Goatee */}
          <path d="M140 174 L160 174 L150 198 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="4" strokeLinejoin="round" />
          <CuteEyes leftX={126} rightX={174} y={118} radius={8.5} color="#451A03" />
          <RosyCheeks leftX={108} rightX={192} y={136} />
          <motion.ellipse
            cx={150} cy={156} rx={11} ry={7} fill="#9F1239"
            style={{ transformOrigin: '150px 152px' }}
            animate={{ scaleY: mouthOpen.values }}
            transition={{ duration: mouthOpen.duration, times: mouthOpen.times }}
          />
        </svg>
      );

    case 'rabbit':
    default: {
      const hopY = buildBeatKeyframes(beats, durSec, 0, -24, 0.18);
      return (
        <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl" aria-hidden="true">
          <ToyLightingDefs idPrefix="ani-rab" />
          <GroundShadow cy={274} rx={72} />
          <motion.g
            animate={{ y: hopY.values }}
            transition={{ duration: hopY.duration, times: hopY.times, ease: 'easeOut' }}
          >
            {/* Tall Floppy Bunny Ears */}
            <motion.g
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              style={{ transformOrigin: '122px 92px' }}
            >
              <ellipse cx={118} cy={58} rx={18} ry={44} fill="#FFFFFF" stroke="#831843" strokeWidth="5" transform="rotate(-10 118 58)" />
              <ellipse cx={118} cy={60} rx={9} ry={28} fill="#FBCFE8" transform="rotate(-10 118 60)" />
            </motion.g>
            <motion.g
              animate={{ rotate: [6, -6, 6] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              style={{ transformOrigin: '178px 92px' }}
            >
              <ellipse cx={182} cy={58} rx={18} ry={44} fill="#FFFFFF" stroke="#831843" strokeWidth="5" transform="rotate(10 182 58)" />
              <ellipse cx={182} cy={60} rx={9} ry={28} fill="#FBCFE8" transform="rotate(10 182 60)" />
            </motion.g>
            {/* Body */}
            <ellipse cx={150} cy={216} rx={56} ry={46} fill="#FFFFFF" stroke="#831843" strokeWidth="5" />
            <ellipse cx={150} cy={222} rx={34} ry={30} fill="#FCE7F3" />
            <ellipse cx={120} cy={256} rx={20} ry={13} fill="#FFFFFF" stroke="#831843" strokeWidth="5" />
            <ellipse cx={180} cy={256} rx={20} ry={13} fill="#FFFFFF" stroke="#831843" strokeWidth="5" />
            {/* Head */}
            <circle cx={150} cy={136} r={54} fill="#FFFFFF" stroke="#831843" strokeWidth="5" />
            <circle cx={150} cy={136} r={54} fill="url(#ani-rab-sheen)" />
            <CuteEyes leftX={126} rightX={174} y={128} radius={8.5} color="#500724" />
            <RosyCheeks leftX={106} rightX={194} y={144} color="#F9A8D4" />
            <path d="M142 142 L158 142 L150 150 Z" fill="#F43F5E" />
            <path d="M138 156 Q144 164 150 154 Q156 164 162 156" fill="none" stroke="#831843" strokeWidth="4.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      );
    }
  }
}
