# Little Keys — Toddler Keyboard Playground

An interactive, full-screen digital toy web application designed for toddlers aged **1–2 years**. Every physical key press (letters, numbers, symbols, arrows, function keys, spacebar, enter, tab) or tap triggers a large 3D-shaded animated illustration paired synchronously with its exact matching local sound effect.

## Features

- **70 Synchronized Experiences across 6 Categories**:
  - **Animal World (15)**: Lion, Elephant, Cat, Dog, Cow, Duck, Monkey, Horse, Sheep, Frog, Rooster, Bird, Pig, Owl, Dolphin — with mouth/beak/trunk animations timed to each vocal call.
  - **Colors & Shapes (14)**: Red, Blue, Yellow, Green, Orange, Purple, Pink across Circle, Square, Triangle, Star, Heart, Rectangle, and Diamond.
  - **Vehicles & Transportation (8)**: Car, Airplane, Train (on tracks), Helicopter, Fire Truck, Ship, Motorcycle, Bus.
  - **Musical Playground (9)**: Piano (highlighted keys), Xylophone (animated bars), Drum, Bell, Guitar, Trumpet, Flute, Tambourine, Music Notes.
  - **Nature & Environment (12)**: Sun, Moon, Stars, Clouds, Rainbow, Flower (blooming), Butterfly, Birds, Rain, Lightning, Ocean Waves, Snowflakes.
  - **Everyday Objects (12)**: Ball, Balloon, Clock, Hand Bell, Carrot, Apple, Banana, Milk Bottle, Toy Train, Teddy Bear, Football, Bubble Wand.
- **Audio-Visual Synchronization**: Centralized experience registry (`src/lib/experiences.ts`) pairing every item 1-to-1 with local 16-bit WAV audio assets under `public/sounds/` and synchronized Web Audio API fallback synthesis.
- **Toddler-Safe Controls**: Hold-or-double-tap parent drawer (`Ctrl+Alt+P`), 6 interactive modes (Surprise, Animals, Music, Colors, Vehicles, Magic), category toggles, mute/volume controls, optional Web Speech voice narration, fullscreen toggle, and reset.
- **Offline PWA Support**: Web app manifest (`src/app/manifest.ts`) and service worker (`public/sw.js`) for local offline playback.

## Scripts

```bash
npm run dev       # Start Next.js development server
npm run build     # Build production bundle
npm run start     # Serve production build
npm run lint      # Run ESLint
node scripts/validate_assets.mjs   # Verify all 70 experiences & WAV assets
```
