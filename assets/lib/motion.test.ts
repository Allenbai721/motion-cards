import {describe, expect, it} from 'vitest';
import {
  EASE,
  at30fps,
  backOut,
  bezier,
  clamp01,
  cubicOut,
  dampedSettle,
  expoInOut,
  expoOut,
  impactShake,
  mix,
  mulberry32,
  ramp,
  stagePhases,
  subProgress,
  velocity,
  whipBrakeProgress,
} from './motion';

describe('motion helpers', () => {
  it('mulberry32 is deterministic for identical seeds', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect(Array.from({length: 5}, () => a())).toEqual(
      Array.from({length: 5}, () => b()),
    );
  });

  it('clamp01 handles NaN and out-of-range inputs', () => {
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(1.8)).toBe(1);
  });

  it('bezier solver matches CSS boundary & overshoot semantics', () => {
    const linear = bezier(0, 0, 1, 1);
    expect(linear(0.35)).toBeCloseTo(0.35);
    expect(EASE.snappy(0)).toBe(0);
    expect(EASE.snappy(1)).toBe(1);
    expect(EASE.snappy(0.25)).toBeGreaterThan(0.5);
    expect(EASE.overshoot(0.7)).toBeGreaterThan(1);
  });

  it('ramp, mix, velocity and whipBrakeProgress work cleanly', () => {
    expect(ramp(0, 10, 20)).toBe(0);
    expect(ramp(30, 10, 20)).toBe(1);
    expect(mix(10, 20, 0.5)).toBe(15);
    expect(velocity((f) => f * 4, 12)).toBeCloseTo(4);
    expect(whipBrakeProgress(0)).toBe(0);
    expect(whipBrakeProgress(1)).toBe(1);
    expect(whipBrakeProgress(0.5)).toBeGreaterThan(0.7);
  });

  it('at30fps scales frames proportionally across fps', () => {
    expect(at30fps(60, 60)).toBe(30);
    expect(at30fps(30, 30)).toBe(30);
    expect(at30fps(10, 0)).toBe(0);
  });

  it('stagePhases and subProgress handle boundaries safely', () => {
    expect(stagePhases(0, 101, 0.3, 0.5)).toEqual({t: 0, enter: 0, hold: 0, exit: 0});
    expect(stagePhases(100, 101, 0.3, 0.5)).toEqual({t: 1, enter: 1, hold: 1, exit: 1});
    expect(subProgress(0.5, 0.5, 0.5)).toBe(1);
    expect(subProgress(0.2, 0.5, 0.5)).toBe(0);
  });

  it('easings and impactShake satisfy boundary conditions', () => {
    for (const fn of [expoOut, expoInOut, cubicOut, dampedSettle, backOut]) {
      expect(fn(-1)).toBe(0);
      expect(fn(0)).toBe(0);
      expect(fn(1)).toBe(1);
      expect(fn(2)).toBe(1);
    }
    expect(impactShake(0)).toEqual({x: 0, y: 0});
    expect(impactShake(1)).toEqual({x: 0, y: 0});
    expect(impactShake(0.2, 10, 9)).toEqual(impactShake(0.2, 10, 9));
  });
});
