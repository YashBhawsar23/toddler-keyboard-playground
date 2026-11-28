import type {
  CategoryId,
  ExperienceItem,
  InteractionOrigin,
  PlayMode,
} from '@/types/experience';
import { getCandidateExperiences } from '@/lib/experiences';

const KEY_COLUMN_MAP: Record<string, { x: number; y: number }> = {
  // Top / Number row
  Backquote: { x: 16, y: 28 },
  Digit1: { x: 22, y: 28 },
  Digit2: { x: 28, y: 28 },
  Digit3: { x: 34, y: 28 },
  Digit4: { x: 40, y: 28 },
  Digit5: { x: 47, y: 28 },
  Digit6: { x: 53, y: 28 },
  Digit7: { x: 60, y: 28 },
  Digit8: { x: 66, y: 28 },
  Digit9: { x: 72, y: 28 },
  Digit0: { x: 78, y: 28 },
  Minus: { x: 82, y: 28 },
  Equal: { x: 84, y: 28 },
  Backspace: { x: 85, y: 28 },

  // QWERTY row
  Tab: { x: 18, y: 40 },
  KeyQ: { x: 23, y: 40 },
  KeyW: { x: 29, y: 40 },
  KeyE: { x: 36, y: 40 },
  KeyR: { x: 42, y: 40 },
  KeyT: { x: 48, y: 40 },
  KeyY: { x: 54, y: 40 },
  KeyU: { x: 60, y: 40 },
  KeyI: { x: 67, y: 40 },
  KeyO: { x: 73, y: 40 },
  KeyP: { x: 79, y: 40 },
  BracketLeft: { x: 82, y: 40 },
  BracketRight: { x: 84, y: 40 },
  Backslash: { x: 85, y: 40 },

  // ASDF row
  CapsLock: { x: 18, y: 52 },
  KeyA: { x: 24, y: 52 },
  KeyS: { x: 30, y: 52 },
  KeyD: { x: 37, y: 52 },
  KeyF: { x: 43, y: 52 },
  KeyG: { x: 50, y: 52 },
  KeyH: { x: 56, y: 52 },
  KeyJ: { x: 62, y: 52 },
  KeyK: { x: 69, y: 52 },
  KeyL: { x: 75, y: 52 },
  Semicolon: { x: 80, y: 52 },
  Quote: { x: 83, y: 52 },
  Enter: { x: 84, y: 52 },

  // ZXCV row
  ShiftLeft: { x: 20, y: 65 },
  KeyZ: { x: 27, y: 65 },
  KeyX: { x: 34, y: 65 },
  KeyC: { x: 41, y: 65 },
  KeyV: { x: 48, y: 65 },
  KeyB: { x: 54, y: 65 },
  KeyN: { x: 61, y: 65 },
  KeyM: { x: 68, y: 65 },
  Comma: { x: 74, y: 65 },
  Period: { x: 78, y: 65 },
  Slash: { x: 82, y: 65 },
  ShiftRight: { x: 84, y: 65 },

  // Bottom & Arrow keys
  ControlLeft: { x: 20, y: 76 },
  MetaLeft: { x: 28, y: 76 },
  AltLeft: { x: 34, y: 76 },
  Space: { x: 50, y: 75 },
  AltRight: { x: 66, y: 76 },
  MetaRight: { x: 72, y: 76 },
  ControlRight: { x: 78, y: 76 },
  ArrowLeft: { x: 74, y: 76 },
  ArrowUp: { x: 79, y: 70 },
  ArrowDown: { x: 79, y: 78 },
  ArrowRight: { x: 84, y: 76 },
};

const CRITICAL_SYSTEM_SHORTCUTS = new Set(['F11', 'F12', 'Escape']);

const DISRUPTIVE_SINGLE_KEYS = new Set([
  ' ',
  'Tab',
  'Enter',
  'Backspace',
  '/',
  "'",
  'Alt',
  'ContextMenu',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
]);

/**
 * Classifies physical keyboard events so every toddler key press triggers an
 * experience, held-down key repeats are ignored, and disruptive browser keys
 * do not scroll or navigate away while preserving critical OS/Dev shortcuts.
 */
export function classifyKeyboardEvent(
  event: KeyboardEvent,
  isParentPanelOpen: boolean
): { triggerPlayground: boolean; preventDefault: boolean; openParentShortcut: boolean } {
  const hasPrimaryModifier = event.ctrlKey || event.metaKey;

  // Parent convenience shortcut: Ctrl+Alt+P (or Cmd+Alt+P on macOS)
  if (hasPrimaryModifier && event.altKey && event.code === 'KeyP') {
    return {
      triggerPlayground: false,
      preventDefault: true,
      openParentShortcut: true,
    };
  }

  // Keep native accessibility and Escape/Tab navigation when Parent Controls drawer is open
  if (isParentPanelOpen) {
    return {
      triggerPlayground: false,
      preventDefault: false,
      openParentShortcut: false,
    };
  }

  // Ignore held-down key repeats so holding a key does not spam audio/visuals
  if (event.repeat) {
    return {
      triggerPlayground: false,
      preventDefault: !CRITICAL_SYSTEM_SHORTCUTS.has(event.key),
      openParentShortcut: false,
    };
  }

  // Never trap users from closing tab/window, reloading with Ctrl+R, fullscreen F11, or opening DevTools
  const lowerKey = event.key.toLowerCase();
  if (
    CRITICAL_SYSTEM_SHORTCUTS.has(event.key) ||
    (hasPrimaryModifier && ['w', 'q', 't', 'n', 'r'].includes(lowerKey)) ||
    (hasPrimaryModifier && event.shiftKey && lowerKey === 'i') ||
    (event.altKey && event.key === 'F4')
  ) {
    return {
      triggerPlayground: false,
      preventDefault: false,
      openParentShortcut: false,
    };
  }

  const preventDefault =
    DISRUPTIVE_SINGLE_KEYS.has(event.key) ||
    event.key.startsWith('Arrow') ||
    (hasPrimaryModifier &&
      ['s', 'p', 'f', 'g', 'h', 'j', 'u', 'a', 'l', 'k', 'o'].includes(lowerKey));

  return {
    triggerPlayground: true,
    preventDefault,
    openParentShortcut: false,
  };
}

export function getOriginFromKeyEvent(event: KeyboardEvent): InteractionOrigin {
  const mapped = KEY_COLUMN_MAP[event.code];
  const jitterX = (Math.random() - 0.5) * 8;
  const jitterY = (Math.random() - 0.5) * 8;

  const base = mapped ?? {
    x: 24 + Math.random() * 52,
    y: 28 + Math.random() * 46,
  };

  let keyLabel = event.key;
  if (keyLabel === ' ') keyLabel = 'Space';
  else if (keyLabel.length === 1) keyLabel = keyLabel.toUpperCase();
  else if (keyLabel.startsWith('Arrow')) keyLabel = keyLabel.replace('Arrow', '');
  else if (keyLabel === 'Control') keyLabel = 'Ctrl';

  return {
    xPercent: Math.min(88, Math.max(12, base.x + jitterX)),
    yPercent: Math.min(82, Math.max(18, base.y + jitterY)),
    keyLabel: keyLabel.slice(0, 8),
  };
}

/**
 * Weighted random selection that prevents immediate repeats, keeps a short
 * recent-history window, and subtly promotes variety across categories.
 */
export function pickNextExperience(params: {
  mode: PlayMode;
  enabledCategories: Record<CategoryId, boolean>;
  recentIds: string[];
  recentCategories: CategoryId[];
}): ExperienceItem {
  const { mode, enabledCategories, recentIds, recentCategories } = params;
  const candidates = getCandidateExperiences(mode, enabledCategories);

  if (candidates.length === 1) {
    return candidates[0];
  }

  const maxExclusion = Math.min(recentIds.length, Math.max(1, candidates.length - 2));
  const excludedSet = new Set(recentIds.slice(0, maxExclusion));

  let pool = candidates.filter((item) => !excludedSet.has(item.id));
  if (pool.length === 0) {
    const lastId = recentIds[0];
    pool = candidates.filter((item) => item.id !== lastId);
  }
  if (pool.length === 0) {
    pool = candidates;
  }

  const lastCategory = recentCategories[0];
  const prevCategory = recentCategories[1];

  const weighted = pool.map((item) => {
    let w = item.weight;
    if (mode === 'surprise' || mode === 'magic') {
      if (item.category === lastCategory) {
        w *= 0.45;
      } else if (item.category !== prevCategory) {
        w *= 1.35;
      }
    }
    return { item, weight: Math.max(0.1, w) };
  });

  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll <= 0) {
      return entry.item;
    }
  }

  return weighted[weighted.length - 1].item;
}
