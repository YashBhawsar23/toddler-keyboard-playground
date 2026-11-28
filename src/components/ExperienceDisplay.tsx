'use client';

import { AnimatePresence, motion, type Variants } from 'framer-motion';
import type { ActiveExperience, PlayMode } from '@/types/experience';
import { ExperienceIllustration } from './illustrations/ExperienceIllustration';

interface ExperienceDisplayProps {
  active: ActiveExperience | null;
  mode: PlayMode;
}

const ENTRANCE_VARIANTS: Record<string, Variants> = {
  bounce: {
    initial: { scale: 0.45, y: 70, opacity: 0 },
    animate: {
      scale: 1,
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 360, damping: 18 },
    },
  },
  zoom: {
    initial: { scale: 0.3, rotate: -14, opacity: 0 },
    animate: {
      scale: 1,
      rotate: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 330, damping: 19 },
    },
  },
  float: {
    initial: { scale: 0.7, x: -75, y: 35, opacity: 0 },
    animate: {
      scale: 1,
      x: 0,
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 260, damping: 20 },
    },
  },
  sway: {
    initial: { scale: 0.65, rotate: -10, y: 40, opacity: 0 },
    animate: {
      scale: 1,
      rotate: 0,
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 18 },
    },
  },
  pulse: {
    initial: { scale: 0.55, opacity: 0 },
    animate: {
      scale: [0.65, 1.08, 1],
      opacity: 1,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  },
  flutter: {
    initial: { scale: 0.5, x: -90, y: 40, rotate: -12, opacity: 0 },
    animate: {
      scale: 1,
      x: 0,
      y: 0,
      rotate: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 280, damping: 17 },
    },
  },
  drive: {
    initial: { x: -160, scale: 0.75, opacity: 0 },
    animate: {
      x: 0,
      scale: 1,
      opacity: 1,
      transition: { type: 'spring', stiffness: 210, damping: 19 },
    },
  },
  fly: {
    initial: { x: -150, y: 65, scale: 0.65, rotate: -10, opacity: 0 },
    animate: {
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 200, damping: 18 },
    },
  },
};

function WelcomeToyStage({ mode }: { mode: PlayMode }) {
  return (
    <motion.div
      key="welcome-stage"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.1 } }}
      className="flex flex-col items-center justify-center text-center px-6"
    >
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 mb-4">
        <motion.div
          className="absolute inset-4 rounded-full bg-white/60 blur-2xl"
          animate={{ scale: [0.95, 1.12, 0.95] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <svg
          viewBox="0 0 300 300"
          className="relative w-full h-full drop-shadow-xl"
          aria-hidden="true"
        >
          {[
            { r: 108, color: '#FF6B6B' },
            { r: 94, color: '#FFA94D' },
            { r: 80, color: '#FFD43B' },
            { r: 66, color: '#69DB7C' },
            { r: 52, color: '#4DABF7' },
          ].map((arc, idx) => (
            <motion.path
              key={idx}
              d={`M${150 - arc.r} 196 A${arc.r} ${arc.r} 0 0 1 ${150 + arc.r} 196`}
              fill="none"
              stroke={arc.color}
              strokeWidth="14"
              strokeLinecap="round"
              animate={{ scale: [0.98, 1.02, 0.98] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.1 }}
              style={{ transformOrigin: '150px 196px' }}
            />
          ))}
          <motion.g
            animate={{ y: [-6, 6, -6], rotate: [-4, 4, -4] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '150px 158px' }}
          >
            <path
              d="M150 96 L168 134 L210 140 L180 169 L187 210 L150 190 L113 210 L120 169 L90 140 L132 134 Z"
              fill="#FACC15"
              stroke="#78350F"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <circle cx={136} cy={154} r={5.5} fill="#451A03" />
            <circle cx={164} cy={154} r={5.5} fill="#451A03" />
            <circle cx={134} cy={152} r={2} fill="#FFFFFF" />
            <circle cx={162} cy={152} r={2} fill="#FFFFFF" />
            <path
              d="M140 168 Q150 178 160 168"
              fill="none"
              stroke="#451A03"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </motion.g>
        </svg>
      </div>

      <div className="flex items-center gap-3 mb-4" aria-hidden="true">
        {[
          { label: 'A', bg: '#FF6B6B', delay: 0 },
          { label: '★', bg: '#FFBE0B', delay: 0.2 },
          { label: '♫', bg: '#4DABF7', delay: 0.4 },
          { label: '♥', bg: '#A855F7', delay: 0.6 },
        ].map((key, idx) => (
          <motion.div
            key={idx}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-b-4 border-black/20 shadow-md flex items-center justify-center font-display text-2xl font-bold text-white"
            style={{ backgroundColor: key.bg }}
            animate={{ y: [0, -10, 0], scale: [1, 1.07, 1] }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay: key.delay,
              ease: 'easeInOut',
            }}
          >
            {key.label}
          </motion.div>
        ))}
      </div>

      <h1
        className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-slate-800 drop-shadow-sm"
        data-testid="welcome-heading"
      >
        Press Any Key!
      </h1>
      <p className="mt-2 text-base sm:text-lg font-semibold text-slate-600/90">
        {mode === 'magic'
          ? 'Magic Mode ready — press any key to explore!'
          : 'Tap any key on the keyboard to play'}
      </p>
    </motion.div>
  );
}

export function ExperienceDisplay({ active, mode }: ExperienceDisplayProps) {
  return (
    <div className="relative z-20 flex flex-col items-center justify-center w-full h-full px-4 pointer-events-none">
      <AnimatePresence>
        {!active && <WelcomeToyStage mode={mode} />}
      </AnimatePresence>

      {active && (
        <motion.div
          key={`${active.experience.id}-${active.triggerCount}`}
          variants={
            ENTRANCE_VARIANTS[active.experience.animation] ??
            ENTRANCE_VARIANTS.bounce
          }
          initial="initial"
          animate="animate"
          className="flex flex-col items-center justify-center text-center"
        >
          <div className="relative flex items-center justify-center w-[56vmin] h-[56vmin] min-w-[250px] min-h-[250px] max-w-[440px] max-h-[440px]">
            <motion.div
              className="absolute inset-3 rounded-full bg-white/55 shadow-inner"
              animate={{ scale: [0.97, 1.04, 0.97] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative w-[88%] h-[88%]">
              <ExperienceIllustration
                experience={active.experience}
                noteIndex={active.noteIndex}
              />
            </div>
          </div>

          <motion.div
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.03, duration: 0.2 }}
            className="mt-2 sm:mt-4 flex flex-col items-center gap-2"
          >
            <h1
              className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-wide px-6 py-1 rounded-full"
              style={{
                color: active.experience.textColor,
                textShadow:
                  '0 4px 0 rgba(255,255,255,0.85), 0 8px 20px rgba(0,0,0,0.08)',
              }}
              data-testid="experience-label"
              data-experience-id={active.experience.id}
              data-experience-category={active.experience.category}
              data-trigger-count={active.triggerCount}
            >
              {active.experience.label}
            </h1>

            <span
              className="font-display text-xl sm:text-2xl font-semibold px-5 py-1 rounded-full shadow-sm border-2 border-white/80"
              style={{
                backgroundColor: active.experience.badgeBg,
                color: active.experience.accentColor,
              }}
              data-testid="experience-sound-word"
            >
              {active.experience.soundWord}
            </span>
          </motion.div>
        </motion.div>
      )}

      {active && (
        <motion.div
          key={`key-${active.triggerCount}`}
          initial={{ opacity: 0.3, scale: 0.72, y: 10 }}
          animate={{ opacity: 0.85, scale: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed bottom-5 left-5 sm:bottom-7 sm:left-7 rounded-2xl bg-white/75 backdrop-blur-sm px-4 py-2 shadow-sm border border-white/80 font-display text-lg font-bold text-slate-700"
          aria-hidden="true"
          data-testid="key-echo-badge"
        >
          {active.origin.keyLabel}
        </motion.div>
      )}
    </div>
  );
}
