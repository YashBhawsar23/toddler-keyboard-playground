import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const expSrc = fs.readFileSync(path.join(root, 'src/lib/experiences.ts'), 'utf8');

const entryRegex =
  /\{\s*id:\s*'([^']+)'[\s\S]*?category:\s*'([^']+)'[\s\S]*?label:\s*'([^']+)'[\s\S]*?visualId:\s*'([^']+)'[\s\S]*?soundId:\s*'([^']+)'[\s\S]*?soundAsset:\s*'([^']+)'[\s\S]*?sync:\s*\{\s*durationMs:\s*(\d+)/g;

const entries = [];
let m;
while ((m = entryRegex.exec(expSrc)) !== null) {
  entries.push({
    id: m[1],
    category: m[2],
    label: m[3],
    visualId: m[4],
    soundId: m[5],
    soundAsset: m[6],
    durationMs: Number(m[7]),
  });
}

if (entries.length < 95) {
  throw new Error(`Expected >= 95 experiences, found ${entries.length}`);
}

const errors = [];
const seenIds = new Set();
const categoryCounts = {};
let maxDurationDiff = 0;

for (const item of entries) {
  if (seenIds.has(item.id)) {
    errors.push(`Duplicate experience ID: ${item.id}`);
  }
  seenIds.add(item.id);

  if (item.visualId !== item.id || item.soundId !== item.id) {
    errors.push(`Visual/sound ID mismatch for ${item.id}`);
  }

  const wavPath = path.join(root, 'public', item.soundAsset.replace(/^\//, ''));
  if (!fs.existsSync(wavPath)) {
    errors.push(`Missing WAV file for ${item.id}: ${wavPath}`);
    continue;
  }

  const buf = fs.readFileSync(wavPath);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    errors.push(`Invalid WAV header for ${item.soundAsset}`);
    continue;
  }

  const sampleRate = buf.readUInt32LE(24);
  const bitsPerSample = buf.readUInt16LE(34);
  const dataSize = buf.readUInt32LE(40);
  const sampleCount = dataSize / (bitsPerSample / 8);
  const actualDurationMs = Math.round((sampleCount / sampleRate) * 1000);
  const diff = Math.abs(actualDurationMs - item.durationMs);
  if (diff > maxDurationDiff) maxDurationDiff = diff;
  if (diff > 40) {
    errors.push(
      `Duration mismatch for ${item.id}: metadata=${item.durationMs}ms vs wav=${actualDurationMs}ms`
    );
  }

  let sumSq = 0;
  let peak = 0;
  for (let off = 44; off < 44 + dataSize; off += 2) {
    const val = buf.readInt16LE(off) / 32768;
    const abs = Math.abs(val);
    if (abs > peak) peak = abs;
    sumSq += val * val;
  }
  const rms = Math.sqrt(sumSq / sampleCount);
  if (rms < 0.025) {
    errors.push(`WAV too quiet/silent for ${item.id}: rms=${rms.toFixed(4)}`);
  }
  if (peak > 0.9) {
    errors.push(`WAV peak too hot for ${item.id}: peak=${peak.toFixed(4)}`);
  }

  categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
}

const requiredCategories = ['animals', 'colors', 'vehicles', 'music', 'nature', 'objects'];
for (const cat of requiredCategories) {
  if (!categoryCounts[cat]) {
    errors.push(`Missing category: ${cat}`);
  }
}

for (const rel of ['public/icons/icon-192.png', 'public/icons/icon-512.png', 'public/sw.js']) {
  if (!fs.existsSync(path.join(root, rel))) {
    errors.push(`Missing PWA asset: ${rel}`);
  }
}

if (errors.length > 0) {
  console.error('Asset validation failed:\n' + errors.join('\n'));
  process.exit(1);
}

console.log(
  `Validated ${entries.length} experiences & WAV assets across ${requiredCategories.length} categories (max timing delta ${maxDurationDiff}ms):`,
  categoryCounts
);
