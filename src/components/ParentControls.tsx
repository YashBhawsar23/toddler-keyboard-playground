'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Lock,
  Maximize2,
  MessageCircle,
  Minimize2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CATEGORY_META, PLAY_MODE_META } from '@/lib/experiences';
import type { CategoryId, PlayMode, PlaygroundSettings } from '@/types/experience';

interface ParentControlsProps {
  settings: PlaygroundSettings;
  isOpen: boolean;
  isFullscreen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChangeMode: (mode: PlayMode) => void;
  onToggleMute: () => void;
  onToggleVoiceNarration: () => void;
  onChangeVolume: (volume: number) => void;
  onToggleCategory: (category: CategoryId) => void;
  onToggleFullscreen: () => void;
  onReset: () => void;
}

const ALL_MODES: PlayMode[] = [
  'surprise',
  'animals',
  'music',
  'colors',
  'vehicles',
  'magic',
];

const ALL_CATEGORIES: CategoryId[] = [
  'animals',
  'colors',
  'vehicles',
  'music',
  'nature',
  'objects',
];

export function ParentControls({
  settings,
  isOpen,
  isFullscreen,
  onOpen,
  onClose,
  onChangeMode,
  onToggleMute,
  onToggleVoiceNarration,
  onChangeVolume,
  onToggleCategory,
  onToggleFullscreen,
  onReset,
}: ParentControlsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const [showLockHint, setShowLockHint] = useState(false);
  const [isHolding, setIsHolding] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  };

  const handlePointerDownTrigger = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isOpen) return;

    setIsHolding(true);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setIsHolding(false);
      setShowLockHint(false);
      onOpen();
    }, 550);
  };

  const handleSingleClickTrigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.blur();
    if (isOpen) {
      onClose();
      return;
    }
    // Toddler guard: single tap shows a brief hint instead of opening settings
    setShowLockHint(true);
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setShowLockHint(false);
    }, 2400);
  };

  const handleDoubleClickTrigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    clearHold();
    setShowLockHint(false);
    if (isOpen) onClose();
    else onOpen();
  };

  const activeCategoryCount = ALL_CATEGORIES.filter(
    (cat) => settings.enabledCategories[cat]
  ).length;

  const isMultiCategoryMode =
    settings.mode === 'surprise' || settings.mode === 'magic';

  return (
    <div
      ref={containerRef}
      data-parent-controls="true"
      className="fixed top-4 right-4 z-40 flex flex-col items-end"
    >
      <div className="flex items-center gap-2">
        {showLockHint && !isOpen && (
          <div
            data-testid="parent-lock-hint"
            className="rounded-full bg-slate-900/85 text-white px-3 py-1.5 text-[11px] font-semibold shadow-lg backdrop-blur-md flex items-center gap-1.5 animate-pulse"
          >
            <Lock className="w-3 h-3" />
            <span>Hold or double-tap for Parents</span>
          </div>
        )}

        <button
          type="button"
          onPointerDown={handlePointerDownTrigger}
          onPointerUp={clearHold}
          onPointerLeave={clearHold}
          onPointerCancel={clearHold}
          onClick={handleSingleClickTrigger}
          onDoubleClick={handleDoubleClickTrigger}
          aria-label={isOpen ? 'Close parent controls' : 'Parent controls (hold or double-tap to open)'}
          aria-expanded={isOpen}
          data-testid="parent-controls-toggle"
          className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold shadow-sm backdrop-blur-md transition-all duration-200 border ${
            isOpen
              ? 'bg-white/95 text-slate-800 border-slate-200 opacity-100'
              : isHolding
              ? 'bg-indigo-50 text-indigo-700 border-indigo-300 scale-95 opacity-100'
              : 'bg-white/60 text-slate-600 border-white/70 opacity-45 hover:opacity-100 focus-visible:opacity-100'
          }`}
        >
          {settings.muted ? (
            <VolumeX className="w-4 h-4 text-rose-500" />
          ) : (
            <Volume2 className="w-4 h-4 text-slate-600" />
          )}
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Parents</span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Parent Controls"
          data-testid="parent-controls-panel"
          className="mt-2 w-72 sm:w-80 rounded-3xl bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200/80 p-4 text-slate-800 select-auto max-h-[85vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h2 className="font-display text-base font-bold text-slate-800">
                Parent Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sound & Voice Controls */}
          <div className="py-3 border-b border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sound
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleVoiceNarration}
                  data-testid="voice-toggle-btn"
                  title="Spoken word label after sound effect"
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                    settings.voiceNarration
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <MessageCircle className="w-3 h-3" />
                  {settings.voiceNarration ? 'Voice On' : 'Voice Off'}
                </button>

                <button
                  type="button"
                  onClick={onToggleMute}
                  data-testid="mute-toggle-btn"
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    settings.muted
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {settings.muted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      Sound On
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.muted ? 0 : settings.volume}
                aria-label="Master volume"
                data-testid="volume-slider"
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <span className="w-9 text-right text-xs font-bold text-slate-600">
                {settings.muted ? '0%' : `${Math.round(settings.volume * 100)}%`}
              </span>
            </div>
          </div>

          {/* All 6 Interactive Modes */}
          <div className="py-3 border-b border-slate-100">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Play Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {ALL_MODES.map((mode) => {
                const meta = PLAY_MODE_META[mode];
                const selected = settings.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeMode(mode)}
                    data-testid={`mode-btn-${mode}`}
                    className={`rounded-xl px-2.5 py-2 text-left text-xs font-bold transition-all border ${
                      selected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-slate-100'
                    }`}
                  >
                    <div>{meta.label.replace(' Mode', '')}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All 6 Categories */}
          <div className="py-3 border-b border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Categories
              </span>
              {!isMultiCategoryMode && (
                <span className="text-[11px] text-slate-400">
                  Locked by mode
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const active = isMultiCategoryMode
                  ? settings.enabledCategories[category]
                  : settings.mode === category;
                const disabled =
                  !isMultiCategoryMode || (active && activeCategoryCount <= 1);

                return (
                  <button
                    key={category}
                    type="button"
                    disabled={disabled}
                    onClick={() => onToggleCategory(category)}
                    data-testid={`cat-toggle-${category}`}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold transition-all border ${
                      active
                        ? 'border-transparent shadow-xs'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    } ${disabled ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'}`}
                    style={
                      active
                        ? { backgroundColor: meta.bg, color: meta.color }
                        : undefined
                    }
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fullscreen & Reset */}
          <div className="pt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFullscreen}
              data-testid="fullscreen-btn"
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition-colors"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  Exit Full
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  Fullscreen
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              data-testid="reset-btn"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <p className="mt-2.5 text-center text-[11px] text-slate-400">
            Tip: Press <kbd className="font-mono">Ctrl+Alt+P</kbd> anytime to toggle
          </p>
        </div>
      )}
    </div>
  );
}
