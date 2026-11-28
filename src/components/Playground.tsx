'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { MotionConfig } from 'framer-motion';
import { audioEngine } from '@/lib/audio';
import {
  classifyKeyboardEvent,
  getOriginFromKeyEvent,
  pickNextExperience,
} from '@/lib/keyboard';
import { voiceNarrator } from '@/lib/voice';
import type {
  ActiveExperience,
  CategoryId,
  InteractionOrigin,
  ParticleBurst,
  PlayMode,
  PlaygroundSettings,
} from '@/types/experience';
import { AmbientBackdrop } from './AmbientBackdrop';
import { ExperienceDisplay } from './ExperienceDisplay';
import { ParentControls } from './ParentControls';
import { ParticleStage } from './ParticleStage';

const SETTINGS_STORAGE_KEY = 'little-keys-parent-settings-v2';
const TRIGGER_COOLDOWN_MS = 90;

const DEFAULT_SETTINGS: PlaygroundSettings = {
  mode: 'surprise',
  muted: false,
  volume: 0.7,
  voiceNarration: true,
  enabledCategories: {
    animals: true,
    colors: true,
    vehicles: true,
    music: true,
    nature: true,
    objects: true,
  },
};

const IDLE_GRADIENT: [string, string, string] = [
  '#FFFDF2',
  '#FFE9C9',
  '#FFD6E0',
];

let cachedClientSettings: PlaygroundSettings | null = null;
const settingsListeners = new Set<() => void>();

function getServerSettings(): PlaygroundSettings {
  return DEFAULT_SETTINGS;
}

function getClientSettings(): PlaygroundSettings {
  if (cachedClientSettings) return cachedClientSettings;
  try {
    const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<PlaygroundSettings>;
      cachedClientSettings = {
        mode: parsed.mode ?? DEFAULT_SETTINGS.mode,
        muted:
          typeof parsed.muted === 'boolean'
            ? parsed.muted
            : DEFAULT_SETTINGS.muted,
        volume:
          typeof parsed.volume === 'number'
            ? Math.min(1, Math.max(0, parsed.volume))
            : DEFAULT_SETTINGS.volume,
        voiceNarration:
          typeof parsed.voiceNarration === 'boolean'
            ? parsed.voiceNarration
            : DEFAULT_SETTINGS.voiceNarration,
        enabledCategories: parsed.enabledCategories
          ? {
              ...DEFAULT_SETTINGS.enabledCategories,
              ...parsed.enabledCategories,
            }
          : DEFAULT_SETTINGS.enabledCategories,
      };
      return cachedClientSettings;
    }
  } catch {
    // Ignore storage read errors
  }
  cachedClientSettings = DEFAULT_SETTINGS;
  return cachedClientSettings;
}

function subscribeSettings(listener: () => void): () => void {
  settingsListeners.add(listener);
  return () => {
    settingsListeners.delete(listener);
  };
}

function updateStoredSettings(
  updater: (prev: PlaygroundSettings) => PlaygroundSettings
): void {
  const next = updater(getClientSettings());
  cachedClientSettings = next;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures
  }
  settingsListeners.forEach((listener) => listener());
}

export function Playground() {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getClientSettings,
    getServerSettings
  );

  const [active, setActive] = useState<ActiveExperience | null>(null);
  const [bursts, setBursts] = useState<ParticleBurst[]>([]);
  const [isParentOpen, setIsParentOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLElement>(null);
  const recentIdsRef = useRef<string[]>([]);
  const recentCategoriesRef = useRef<CategoryId[]>([]);
  const triggerCountRef = useRef(0);
  const lastTriggerTimeRef = useRef(0);
  const burstTimersRef = useRef<number[]>([]);
  const settingsRef = useRef(settings);
  const isParentOpenRef = useRef(isParentOpen);

  useEffect(() => {
    settingsRef.current = settings;
    audioEngine.setMuted(settings.muted);
    audioEngine.setVolume(settings.volume);
    voiceNarrator.setEnabled(settings.voiceNarration);
    voiceNarrator.setMuted(settings.muted);
    voiceNarrator.setVolume(settings.volume);
  }, [settings]);

  useEffect(() => {
    isParentOpenRef.current = isParentOpen;
    if (!isParentOpen) {
      stageRef.current?.focus({ preventScroll: true });
    }
  }, [isParentOpen]);

  // Register offline Service Worker in production builds
  useEffect(() => {
    if (
      process.env.NODE_ENV === 'production' &&
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator
    ) {
      void navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration errors in restricted contexts
      });
    }
  }, []);

  useEffect(() => {
    const timers = burstTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      audioEngine.stopAll();
      voiceNarrator.cancel();
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const triggerExperience = useCallback((origin: InteractionOrigin) => {
    // Unified rapid-press gate: guarantees visual and audio ALWAYS fire together
    const nowMs = performance.now();
    if (nowMs - lastTriggerTimeRef.current < TRIGGER_COOLDOWN_MS) {
      return;
    }
    lastTriggerTimeRef.current = nowMs;

    const currentSettings = settingsRef.current;
    const nextExp = pickNextExperience({
      mode: currentSettings.mode,
      enabledCategories: currentSettings.enabledCategories,
      recentIds: recentIdsRef.current,
      recentCategories: recentCategoriesRef.current,
    });

    recentIdsRef.current = [nextExp.id, ...recentIdsRef.current].slice(0, 6);
    recentCategoriesRef.current = [
      nextExp.category,
      ...recentCategoriesRef.current,
    ].slice(0, 4);

    triggerCountRef.current += 1;
    const nextCount = triggerCountRef.current;
    const isMagic = currentSettings.mode === 'magic';

    // Strictly match visualId === soundId from the centralized ExperienceItem
    audioEngine.playExperience(nextExp.soundId, {
      noteIndex: nextCount,
      isMagic,
    });
    voiceNarrator.speakAfterDelay(
      nextExp.spokenLabel,
      Math.min(540, Math.round(nextExp.sync.durationMs * 0.62))
    );

    setActive({
      experience: nextExp,
      triggerCount: nextCount,
      origin,
      isMagic,
      noteIndex: nextCount,
    });

    const newBurst: ParticleBurst = {
      id: nextCount,
      origin,
      particles: nextExp.particles,
      accentColor: nextExp.accentColor,
      isMagic,
    };

    setBursts((prev) => [...prev.slice(-3), newBurst]);
    const timerId = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== newBurst.id));
    }, 1250);
    burstTimersRef.current.push(timerId);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const classification = classifyKeyboardEvent(
        event,
        isParentOpenRef.current
      );

      if (classification.preventDefault) {
        event.preventDefault();
      }

      if (classification.openParentShortcut) {
        setIsParentOpen((prev) => !prev);
        return;
      }

      if (!classification.triggerPlayground) {
        return;
      }

      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== stageRef.current
      ) {
        document.activeElement.blur();
      }

      triggerExperience(getOriginFromKeyEvent(event));
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [triggerExperience]);

  const handleStagePointerDown = (
    event: React.PointerEvent<HTMLElement>
  ) => {
    if ((event.target as HTMLElement).closest('[data-parent-controls="true"]')) {
      return;
    }

    if (isParentOpen) {
      setIsParentOpen(false);
      return;
    }

    audioEngine.init();
    const rect = event.currentTarget.getBoundingClientRect();
    const xPercent = Math.min(
      88,
      Math.max(12, ((event.clientX - rect.left) / rect.width) * 100)
    );
    const yPercent = Math.min(
      82,
      Math.max(18, ((event.clientY - rect.top) / rect.height) * 100)
    );

    triggerExperience({
      xPercent,
      yPercent,
      keyLabel: 'TAP',
    });
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in embedded previews
    }
  };

  const handleReset = () => {
    audioEngine.stopAll();
    voiceNarrator.cancel();
    recentIdsRef.current = [];
    recentCategoriesRef.current = [];
    setActive(null);
    setBursts([]);
    setIsParentOpen(false);
  };

  const handleToggleCategory = (category: CategoryId) => {
    updateStoredSettings((prev) => {
      const enabledCount = Object.values(prev.enabledCategories).filter(
        Boolean
      ).length;
      if (prev.enabledCategories[category] && enabledCount <= 1) {
        return prev;
      }
      return {
        ...prev,
        enabledCategories: {
          ...prev.enabledCategories,
          [category]: !prev.enabledCategories[category],
        },
      };
    });
  };

  const handleChangeMode = (mode: PlayMode) => {
    updateStoredSettings((prev) => ({ ...prev, mode }));
  };

  const handleChangeVolume = (volume: number) => {
    audioEngine.init();
    updateStoredSettings((prev) => ({
      ...prev,
      volume,
      muted: volume <= 0.001,
    }));
  };

  const handleToggleMute = () => {
    audioEngine.init();
    updateStoredSettings((prev) => ({
      ...prev,
      muted: !prev.muted,
      volume: prev.muted && prev.volume <= 0.05 ? 0.7 : prev.volume,
    }));
  };

  const handleToggleVoiceNarration = () => {
    updateStoredSettings((prev) => ({
      ...prev,
      voiceNarration: !prev.voiceNarration,
    }));
  };

  const currentGradient = active ? active.experience.bgGradient : IDLE_GRADIENT;
  const isMagicMode = settings.mode === 'magic';

  return (
    <MotionConfig reducedMotion="user">
      <main
        ref={stageRef}
        tabIndex={-1}
        onPointerDown={handleStagePointerDown}
        onContextMenu={(e) => {
          if (!isParentOpen) e.preventDefault();
        }}
        className="relative w-full h-full overflow-hidden outline-none cursor-pointer"
        aria-label="Toddler Keyboard Playground. Press any key or tap anywhere to play."
      >
        <AmbientBackdrop gradient={currentGradient} isMagic={isMagicMode} />

        <ParticleStage bursts={bursts} />

        <ExperienceDisplay active={active} mode={settings.mode} />

        <ParentControls
          settings={settings}
          isOpen={isParentOpen}
          isFullscreen={isFullscreen}
          onOpen={() => setIsParentOpen(true)}
          onClose={() => setIsParentOpen(false)}
          onChangeMode={handleChangeMode}
          onToggleMute={handleToggleMute}
          onToggleVoiceNarration={handleToggleVoiceNarration}
          onChangeVolume={handleChangeVolume}
          onToggleCategory={handleToggleCategory}
          onToggleFullscreen={handleToggleFullscreen}
          onReset={handleReset}
        />
      </main>
    </MotionConfig>
  );
}
