# Little Keys — Toddler Keyboard Playground

An interactive, full-screen digital toy web application designed for toddlers aged **1–2 years**. Every physical key press (letters, numbers, symbols, arrows, function keys, spacebar, enter, tab) or tap triggers a large 3D-shaded animated illustration paired synchronously with its exact matching local sound effect.

## Features

- **95 Synchronized Experiences across 6 Categories**:
  - **Animal World (20)**: Lion, Elephant, Cat, Dog, Cow, Duck, Monkey, Horse, Sheep, Frog, Rooster, Bird, Pig, Owl, Dolphin, Bear, Bee, Penguin, Goat, Rabbit — with mouth/beak/trunk animations timed to each vocal call.
  - **Colors & Shapes (20)**: Red, Blue, Yellow, Green, Orange, Purple, Pink across 11 shapes (Circle, Square, Triangle, Star, Heart, Rectangle, Diamond, Oval, Pentagon, Hexagon, Crescent).
  - **Vehicles & Transportation (12)**: Car, Airplane, Train (on tracks), Helicopter, Fire Truck, Ship, Motorcycle, Bus, Tractor, Rocket, Bicycle, Submarine.
  - **Musical Playground (13)**: Piano (highlighted keys), Xylophone (animated bars), Drum, Bell, Guitar, Trumpet, Flute, Tambourine, Music Notes, Saxophone, Maracas, Violin, Harp.
  - **Nature & Environment (12)**: Sun, Moon, Stars, Clouds, Rainbow, Flower (blooming), Butterfly, Birds, Rain, Lightning, Ocean Waves, Snowflakes.
  - **Everyday Objects (18)**: Ball, Balloon, Clock, Hand Bell, Carrot, Apple, Banana, Milk Bottle, Toy Train, Teddy Bear, Football, Bubble Wand, Toothbrush, Umbrella, Cup, Book, Spoon, Bath Duck.
- **Audio-Visual Synchronization**: Centralized experience registry (`src/lib/experiences.ts`) pairing every item 1-to-1 with local 16-bit WAV audio assets under `public/sounds/` and synchronized Web Audio API fallback synthesis.
- **Toddler-Safe Controls**: Hold-or-double-tap parent drawer (`Ctrl+Alt+P`), 6 interactive modes (Surprise, Animals, Music, Colors, Vehicles, Magic), category toggles, mute/volume controls, optional Web Speech voice narration, fullscreen toggle, and reset.
- **Offline PWA Support**: Web app manifest (`src/app/manifest.ts`) and service worker (`public/sw.js`) for local offline playback.

## Scripts

```bash
npm run dev       # Start Next.js development server
npm run build     # Build production bundle
npm run start     # Serve production build
npm run lint      # Run ESLint
node scripts/validate_assets.mjs   # Verify all 95 experiences & WAV assets
```
