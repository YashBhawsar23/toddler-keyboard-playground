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
  | 'diamond'
  | 'oval'
  | 'pentagon'
  | 'hexagon'
  | 'crescent';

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
  // Animals (20)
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
  | 'bear'
  | 'bee'
  | 'penguin'
  | 'goat'
  | 'rabbit'
  // Colors & Shapes (20)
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
  | 'orange-oval'
  | 'blue-oval'
  | 'green-pentagon'
  | 'purple-hexagon'
  | 'yellow-crescent'
  | 'pink-star'
  // Vehicles (12)
  | 'car'
  | 'airplane'
  | 'train'
  | 'helicopter'
  | 'fire-truck'
  | 'ship'
  | 'motorcycle'
  | 'bus'
  | 'tractor'
  | 'rocket'
  | 'bicycle'
  | 'submarine'
  // Musical Playground (13)
  | 'piano'
  | 'xylophone'
  | 'drum'
  | 'bell'
  | 'guitar'
  | 'trumpet'
  | 'flute'
  | 'tambourine'
  | 'musical-notes'
  | 'saxophone'
  | 'maracas'
  | 'violin'
  | 'harp'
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
  // Everyday Objects (18)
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
  | 'bubble-wand'
  | 'toothbrush'
  | 'umbrella'
  | 'cup'
  | 'book'
  | 'spoon'
  | 'rubber-duck';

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
