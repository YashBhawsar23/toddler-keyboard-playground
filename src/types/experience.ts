export type CategoryId =
  | 'animals'
  | 'colors'
  | 'vehicles'
  | 'music'
  | 'nature'
  | 'objects';

export type PlayMode =
  | 'surprise'
  | 'animals'
  | 'music'
  | 'colors'
  | 'vehicles'
  | 'magic';

export type AnimationStyle =
  | 'bounce'
  | 'float'
  | 'zoom'
  | 'sway'
  | 'pulse'
  | 'flutter'
  | 'drive'
  | 'fly';

export type ParticleKind =
  | 'stars'
  | 'confetti'
  | 'notes'
  | 'bubbles'
  | 'hearts'
  | 'sparkles';

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'rectangle'
  | 'diamond';

export type SyncActionKind =
  | 'roar'
  | 'trumpet'
  | 'call'
  | 'bark'
  | 'quack'
  | 'chatter'
  | 'crow'
  | 'hoot'
  | 'oink'
  | 'splash'
  | 'drive'
  | 'fly'
  | 'track'
  | 'rotor'
  | 'sail'
  | 'keys'
  | 'bars'
  | 'beat'
  | 'swing'
  | 'strum'
  | 'blow'
  | 'shake'
  | 'bloom'
  | 'bounce'
  | 'float'
  | 'tick'
  | 'peel'
  | 'sip'
  | 'hug'
  | 'bubble'
  | 'shine'
  | 'storm';

export type SoundEffectId =
  // Animals (15)
  | 'lion'
  | 'elephant'
  | 'cat'
  | 'dog'
  | 'cow'
  | 'duck'
  | 'monkey'
  | 'horse'
  | 'sheep'
  | 'frog'
  | 'rooster'
  | 'bird'
  | 'pig'
  | 'owl'
  | 'dolphin'
  // Colors & Shapes (14)
  | 'red-heart'
  | 'blue-circle'
  | 'yellow-star'
  | 'green-square'
  | 'orange-triangle'
  | 'purple-diamond'
  | 'pink-rectangle'
  | 'red-circle'
  | 'blue-diamond'
  | 'yellow-rectangle'
  | 'green-triangle'
  | 'orange-square'
  | 'purple-star'
  | 'pink-heart'
  // Vehicles (8)
  | 'car'
  | 'airplane'
  | 'train'
  | 'helicopter'
  | 'fire-truck'
  | 'ship'
  | 'motorcycle'
  | 'bus'
  // Musical Playground (9)
  | 'piano'
  | 'xylophone'
  | 'drum'
  | 'bell'
  | 'guitar'
  | 'trumpet'
  | 'flute'
  | 'tambourine'
  | 'musical-notes'
  // Nature & Environment (12)
  | 'sun'
  | 'moon'
  | 'stars'
  | 'clouds'
  | 'rainbow'
  | 'flowers'
  | 'butterflies'
  | 'birds'
  | 'rain'
  | 'lightning'
  | 'ocean-waves'
  | 'snowflakes'
  // Everyday Objects (12)
  | 'ball'
  | 'balloon'
  | 'clock'
  | 'hand-bell'
  | 'carrot'
  | 'apple'
  | 'banana'
  | 'milk-bottle'
  | 'toy-train'
  | 'teddy-bear'
  | 'football'
  | 'bubble-wand';

export interface SyncTimingConfig {
  /** Expected duration of the matching audio asset in milliseconds */
  durationMs: number;
  /** Timestamps in seconds from start where visual actions peak in sync with sound */
  beatOffsetsSec: number[];
  /** Action cue driving synchronized SVG part motion */
  actionKind: SyncActionKind;
}

export interface ExperienceItem {
  id: SoundEffectId;
  category: CategoryId;
  label: string;
  spokenLabel: string;
  soundWord: string;
  visualId: SoundEffectId;
  soundId: SoundEffectId;
  /** Local static audio file path under public/ */
  soundAsset: string;
  bgGradient: [string, string, string];
  accentColor: string;
  badgeBg: string;
  textColor: string;
  animation: AnimationStyle;
  particles: ParticleKind;
  shapeKind?: ShapeKind;
  shapeColor?: string;
  sync: SyncTimingConfig;
  weight: number;
}

export interface InteractionOrigin {
  xPercent: number;
  yPercent: number;
  keyLabel: string;
}

export interface ActiveExperience {
  experience: ExperienceItem;
  triggerCount: number;
  origin: InteractionOrigin;
  isMagic: boolean;
  noteIndex: number;
}

export interface ParticleBurst {
  id: number;
  origin: InteractionOrigin;
  particles: ParticleKind;
  accentColor: string;
  isMagic: boolean;
}

export interface PlaygroundSettings {
  mode: PlayMode;
  muted: boolean;
  volume: number;
  voiceNarration: boolean;
  enabledCategories: Record<CategoryId, boolean>;
}
