/**
 * Pure Node.js PCM WAV synthesizer producing 6 crisp, CC0 royalty-free SFX
 * saved to public/audio/ so motion-cards previews ship with real sound design.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../public/audio');
const SAMPLE_RATE = 44100;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

function makeSamples(durationSec, fn) {
  const len = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = fn(t, i / len);
  }
  return out;
}

// 1. Heavy punchy stamp / impact
function genStamp() {
  const rand = mulberry32(101);
  let phase = 0;
  return makeSamples(0.36, (t, p) => {
    const freq = 140 * Math.exp(-t * 14) + 38;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const body = Math.sin(phase) * Math.exp(-t * 9.5);
    const click = (rand() * 2 - 1) * Math.exp(-t * 85) * 0.45;
    const fadeOut = p > 0.85 ? (1 - p) / 0.15 : 1;
    return (body * 0.9 + click) * fadeOut;
  });
}

// 2. Smooth filtered air whoosh
function genWhoosh() {
  const rand = mulberry32(202);
  let lp = 0;
  let hp = 0;
  return makeSamples(0.42, (t, p) => {
    const env = Math.sin(Math.PI * Math.pow(p, 0.85));
    const cutoff = 0.04 + 0.36 * Math.sin(Math.PI * p);
    const noise = rand() * 2 - 1;
    lp += cutoff * (noise - lp);
    hp += 0.015 * (lp - hp);
    return (lp - hp) * env * 1.15;
  });
}

// 3. Crisp mechanical odometer tick
function genTick() {
  const rand = mulberry32(303);
  return makeSamples(0.055, (t) => {
    const tone = Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 95);
    const click = (rand() * 2 - 1) * Math.exp(-t * 180) * 0.5;
    return (tone * 0.45 + click * 0.55) * 0.75;
  });
}

// 4. Tactile UI pop
function genPop() {
  let phase = 0;
  return makeSamples(0.14, (t) => {
    const freq = 260 + 520 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    return Math.sin(phase) * Math.exp(-t * 26) * 0.8;
  });
}

// 5. Crisp camera shutter snap
function genShutter() {
  const rand = mulberry32(505);
  return makeSamples(0.16, (t) => {
    const snap1 = (rand() * 2 - 1) * Math.exp(-t * 110);
    const t2 = t - 0.045;
    const snap2 = t2 >= 0 ? (rand() * 2 - 1) * Math.exp(-t2 * 95) * 0.8 : 0;
    const body = Math.sin(2 * Math.PI * 240 * t) * Math.exp(-t * 50) * 0.25;
    return (snap1 + snap2) * 0.75 + body;
  });
}

// 6. Clean editorial chime
function genChime() {
  return makeSamples(0.65, (t, p) => {
    const fade = p > 0.8 ? (1 - p) / 0.2 : 1;
    const f1 = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 6);
    const f2 = Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t * 8) * 0.45;
    const f3 = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 11) * 0.22;
    return (f1 + f2 + f3) * 0.42 * fade;
  });
}

fs.mkdirSync(outDir, {recursive: true});
const assets = [
  ['stamp.wav', genStamp()],
  ['whoosh.wav', genWhoosh()],
  ['tick.wav', genTick()],
  ['pop.wav', genPop()],
  ['shutter.wav', genShutter()],
  ['chime.wav', genChime()],
];

for (const [name, samples] of assets) {
  const target = path.join(outDir, name);
  writeWav(target, samples);
  const bytes = fs.statSync(target).size;
  console.log(`Generated ${name} (${(bytes / 1024).toFixed(1)} KB)`);
}
