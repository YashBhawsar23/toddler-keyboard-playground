'use client';

import { motion } from 'framer-motion';

interface AmbientBackdropProps {
  gradient: [string, string, string];
  isMagic: boolean;
}

const AMBIENT_BUBBLES = [
  { left: '8%', top: '18%', size: 96, duration: 9, delay: 0 },
  { left: '84%', top: '14%', size: 120, duration: 11, delay: 1.2 },
  { left: '14%', top: '74%', size: 110, duration: 10, delay: 0.6 },
  { left: '80%', top: '72%', size: 88, duration: 8.5, delay: 1.8 },
  { left: '48%', top: '10%', size: 72, duration: 9.5, delay: 2.1 },
];

export function AmbientBackdrop({ gradient, isMagic }: AmbientBackdropProps) {
  const [c1, c2, c3] = gradient;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden transition-all duration-700 ease-out"
      style={{
        background: `radial-gradient(circle at 50% 42%, ${c1} 0%, ${c2} 52%, ${c3} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Soft pastel atmospheric bubbles */}
      {AMBIENT_BUBBLES.map((bubble, idx) => (
        <motion.div
          key={idx}
          className="absolute rounded-full bg-white/35 backdrop-blur-[1px]"
          style={{
            left: bubble.left,
            top: bubble.top,
            width: bubble.size,
            height: bubble.size,
          }}
          animate={{
            y: [-14, 14, -14],
            x: [-8, 8, -8],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: bubble.duration,
            repeat: Infinity,
            delay: bubble.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Soft drifting clouds near top */}
      <motion.svg
        viewBox="0 0 220 90"
        className="absolute top-[6%] left-[5%] w-36 sm:w-48 opacity-45"
        animate={{ x: [0, 26, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M42 74 C22 74 12 60 16 44 C20 30 34 24 46 28 C54 10 78 4 98 12 C116 18 124 32 126 42 C142 40 156 52 154 64 C152 72 140 74 126 74 Z"
          fill="#FFFFFF"
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 220 90"
        className="absolute top-[11%] right-[8%] w-32 sm:w-44 opacity-40"
        animate={{ x: [0, -24, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M42 74 C22 74 12 60 16 44 C20 30 34 24 46 28 C54 10 78 4 98 12 C116 18 124 32 126 42 C142 40 156 52 154 64 C152 72 140 74 126 74 Z"
          fill="#FFFFFF"
        />
      </motion.svg>

      {/* Extra gentle magic glow ring in Magic Mode */}
      {isMagic && (
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[72vmin] w-[72vmin] rounded-full border-4 border-white/40"
          animate={{ scale: [0.95, 1.06, 0.95], opacity: [0.35, 0.65, 0.35] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </div>
  );
}
