/**
 * Deterministic motion & easing library for motion-cards.
 * Combines Newton-Raphson cubic-bezier solver, named filmic presets,
 * proportional stage helpers, and deterministic PRNG.
 * Never use Math.random() or Date.now() inside cards.
 */

export const clamp01 = (v: number): number => {
  if (Number.isNaN(v)) return 0;
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
};

/**
 * Deterministic PRNG (mulberry32). Identical seed always yields identical sequence.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Simple deterministic hash in [0, 1). */
export const hash01 = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Convert current frame at any fps to equivalent 30fps frame count.
 */
export function at30fps(frame: number, fps: number): number {
  if (fps <= 0) return 0;
  return (frame * 30) / fps;
}

/**
 * cubic-bezier(x1,y1,x2,y2) solver matching CSS timing functions.
 * Uses Newton-Raphson with bisection fallback.
 */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === y1 && x2 === y2) return (t: number) => clamp01(t);
  const ax = 1 - 3 * x2 + 3 * x1;
  const bx = 3 * x2 - 6 * x1;
  const cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1;
  const by = 3 * y2 - 6 * y1;
  const cy = 3 * y1;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  const solve = (x: number) => {
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - x;
      if (Math.abs(err) < 1e-7) return u;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 40; i++) {
      const v = sx(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u;
      else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };

  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : sy(solve(t)));
};

/** Tuned cinematic easing presets ported from real production videos. */
export const EASE = {
  snappy: bezier(0.16, 1, 0.3, 1),
  out: bezier(0.22, 1, 0.36, 1),
  smooth: bezier(0.65, 0, 0.35, 1),
  swift: bezier(0.4, 0, 0.2, 1),
  exit: bezier(0.7, 0, 0.84, 0),
  anticip: bezier(0.5, -0.32, 0.25, 1),
  overshoot: bezier(0.34, 1.45, 0.64, 1),
  linear: (t: number) => clamp01(t),
};

export const E = {
  linear: (t: number) => clamp01(t),
  inQuad: (t: number) => {
    const x = clamp01(t);
    return x * x;
  },
  outQuad: (t: number) => {
    const x = clamp01(t);
    return x * (2 - x);
  },
  inOutQuad: (t: number) => {
    const x = clamp01(t);
    return x < 0.5 ? 2 * x * x : -1 + (4 - 2 * x) * x;
  },
  inCubic: (t: number) => {
    const x = clamp01(t);
    return x * x * x;
  },
  outCubic: (t: number) => {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 3);
  },
  inOutCubic: (t: number) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  inQuart: (t: number) => {
    const x = clamp01(t);
    return x * x * x * x;
  },
  outQuart: (t: number) => {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 4);
  },
  outQuint: (t: number) => {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 5);
  },
  outExpo: (t: number) => {
    const x = clamp01(t);
    return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
  },
  inExpo: (t: number) => {
    const x = clamp01(t);
    return x === 0 ? 0 : Math.pow(2, 10 * x - 10);
  },
};

/** Normalize frame within [start, start+dur] and pass through ease. */
export const ramp = (
  frame: number,
  start: number,
  dur: number,
  ease: (t: number) => number = EASE.snappy,
) => ease(clamp01((frame - start) / Math.max(1e-6, dur)));

/** Linear interpolation (unclamped so overshoot/anticip works naturally). */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Central-difference numerical velocity (px/frame) for SpeedBlur. */
export const velocity = (f: (frame: number) => number, frame: number) =>
  f(frame + 0.5) - f(frame - 0.5);

/** Normalized progress for a sub-window [start, end] in [0, 1]. */
export function subProgress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

export const seg = (
  t: number,
  t0: number,
  t1: number,
  ease: (x: number) => number = EASE.linear,
) => ease(subProgress(t, t0, t1));

/** Whip-brake speed ramp curve: rapid dash with elastic settle. */
export const whipBrakeProgress = (t: number): number => {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.72
    ? (x / 0.72) ** 0.36 * 0.94
    : 0.94 + EASE.out((x - 0.72) / 0.28) * 0.06;
};

/** Distributed stagger start time for n items over span frames. */
export const stagger = (
  i: number,
  n: number,
  span: number,
  ease: (t: number) => number = EASE.linear,
) => (n <= 1 ? 0 : ease(i / (n - 1)) * span);

export interface StagePhases {
  t: number;
  enter: number;
  hold: number;
  exit: number;
}

export function stagePhases(
  frame: number,
  durationInFrames: number,
  enterRatio = 0.28,
  holdRatio = 0.57,
): StagePhases {
  const safeDuration = Math.max(1, durationInFrames - 1);
  const t = clamp01(frame / safeDuration);
  const eEnd = clamp01(enterRatio);
  const hEnd = clamp01(eEnd + holdRatio);
  return {
    t,
    enter: subProgress(t, 0, eEnd),
    hold: subProgress(t, eEnd, hEnd),
    exit: subProgress(t, hEnd, 1),
  };
}

export function expoOut(x: number): number {
  const t = clamp01(x);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function expoInOut(x: number): number {
  const t = clamp01(x);
  if (t === 0 || t === 1) return t;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
}

export function backOut(x: number, overshoot = 1.70158): number {
  const t = clamp01(x);
  if (t === 0 || t === 1) return t;
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

export function cubicOut(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

export function dampedSettle(
  x: number,
  damping = 6.5,
  frequency = 14,
): number {
  const t = clamp01(x);
  if (t === 0) return 0;
  if (t === 1) return 1;
  return 1 - Math.exp(-damping * t) * Math.cos(frequency * t);
}

export function impactShake(
  t: number,
  amplitude = 12,
  seed = 7,
): {x: number; y: number} {
  const p = clamp01(t);
  if (p <= 0 || p >= 1) return {x: 0, y: 0};
  const decay = Math.exp(-7 * p);
  const rand = mulberry32(seed + Math.floor(p * 60));
  return {
    x: (rand() * 2 - 1) * amplitude * decay,
    y: (rand() * 2 - 1) * amplitude * decay,
  };
}
