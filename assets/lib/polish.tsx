/**
 * Cinematic polish primitives ported from production Remotion projects:
 * - softShadow (contact + ambient double shadow)
 * - hairline / innerHighlight / surface
 * - Grain (6-tile cached deterministic dynamic film grain)
 * - Vignette
 * - SpeedBlur (directional velocity-driven SVG Gaussian motion blur, useId-isolated)
 * - AudioCueTrack (normalized SFX anchors)
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {hash01} from './motion';
import type {SfxCue} from './types';

export const rgbOf = (hex: string): string => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(f, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

export const alpha = (hex: string, a: number): string => `rgba(${rgbOf(hex)},${a})`;

const r1 = (x: number) => Math.round(x * 10) / 10;

export const FONT = {
  sans: '-apple-system, BlinkMacSystemFont, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", "Inter", system-ui, sans-serif',
  mono: '"JetBrains Mono", "Cascadia Code", "Consolas", "SF Mono", "Microsoft YaHei", monospace',
  serif: '"Iowan Old Style", "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif',
};

export const tracking = (size: number, caps = false) => {
  const base =
    size >= 96 ? -0.04 : size >= 56 ? -0.03 : size >= 28 ? -0.02 : size >= 16 ? -0.008 : 0.01;
  return `${(base + (caps ? 0.03 : 0)).toFixed(3)}em`;
};

export const softShadow = (
  elevation: number,
  opts: {color?: string; strength?: number} = {},
): string => {
  const e = Math.max(0, elevation);
  const c = rgbOf(opts.color ?? '#10121a');
  const s = opts.strength ?? 1;
  const contactA = (0.12 * s) / (1 + e / 24);
  const ambientA = (0.08 + (Math.min(e, 64) / 64) * 0.22) * s;
  return (
    `0 ${r1(0.5 + e * 0.06)}px ${r1(1 + e * 0.18)}px rgba(${c},${contactA.toFixed(3)}), ` +
    `0 ${r1(e * 0.55)}px ${r1(e * 1.3)}px ${r1(-e * 0.22)}px rgba(${c},${ambientA.toFixed(3)})`
  );
};

export const hairline = (a = 0.08, tone: 'light' | 'dark' = 'light') =>
  `1px solid ${tone === 'light' ? `rgba(20,22,28,${a})` : `rgba(255,255,255,${a})`}`;

export const innerHighlight = (a = 0.8) => `inset 0 1px 0 rgba(255,255,255,${a})`;

export const surface = (
  opts: {tone?: 'light' | 'dark'; elevation?: number; radius?: number; background?: string} = {},
): React.CSSProperties => {
  const tone = opts.tone ?? 'light';
  const dark = tone === 'dark';
  return {
    background: opts.background ?? (dark ? '#18191e' : '#ffffff'),
    border: hairline(0.08, tone),
    borderRadius: opts.radius ?? 14,
    boxShadow: `${innerHighlight(dark ? 0.06 : 0.85)}, ${softShadow(opts.elevation ?? 4, {
      strength: dark ? 2.6 : 1,
      color: dark ? '#000000' : '#10121a',
    })}`,
  };
};

// 6-tile cached seamless SVG noise data-URIs (rasterized once per Chromium session)
const grainCache = new Map<string, string>();
const grainTile = (variant: number, tile: number, freq: number) => {
  const key = `${variant}|${tile}|${freq}`;
  const hit = grainCache.get(key);
  if (hit) return hit;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>` +
    `<filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/>` +
    `<feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/>` +
    `<feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer></filter>` +
    `<rect width='100%' height='100%' filter='url(#g)'/></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  grainCache.set(key, url);
  return url;
};

export const Grain: React.FC<{
  opacity?: number;
  step?: number;
  scale?: number;
  freq?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  style?: React.CSSProperties;
}> = ({opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = 'overlay', style}) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / Math.max(1, step));
  const tile = 256;
  const ox = Math.floor(hash01(k * 3 + 1) * tile);
  const oy = Math.floor(hash01(k * 7 + 2) * tile);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        mixBlendMode: blend,
        backgroundImage: grainTile(k % 6, tile, freq),
        backgroundSize: `${tile * scale}px ${tile * scale}px`,
        backgroundPosition: `${ox}px ${oy}px`,
        ...style,
      }}
    />
  );
};

export const Vignette: React.FC<{
  strength?: number;
  inner?: number;
  color?: string;
  cx?: number;
  cy?: number;
  style?: React.CSSProperties;
}> = ({strength = 0.35, inner = 0.5, color = '#0b0c12', cx = 0.5, cy = 0.46, style}) => {
  const c = rgbOf(color);
  const mid = inner + (1 - inner) * 0.55;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background:
          `radial-gradient(ellipse 72% 72% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) ${inner * 100}%, ` +
          `rgba(${c},${(strength * 0.32).toFixed(3)}) ${(mid * 100).toFixed(1)}%, rgba(${c},${strength.toFixed(3)}) 100%), ` +
          `radial-gradient(ellipse 100% 100% at ${cx * 100}% ${cy * 100}%, rgba(${c},0) 60%, rgba(${c},${(strength * 0.6).toFixed(3)}) 100%)`,
        ...style,
      }}
    />
  );
};

/**
 * Velocity-driven directional Gaussian motion blur.
 * Zero overhead when speed ~ 0; SVG filter ID isolated with useId().
 */
export const SpeedBlur: React.FC<{
  vx: number;
  vy?: number;
  amount?: number;
  max?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({vx, vy = 0, amount = 0.45, max = 36, children, style}) => {
  const rid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const speed = Math.hypot(vx, vy);
  const sd = Math.min(max, speed * amount);
  const fill: React.CSSProperties = {position: 'absolute', inset: 0};
  if (sd < 0.35) return <div style={{...fill, ...style}}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  const id = `sb-${rid}`;
  return (
    <div style={{...fill, ...style}}>
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} edgeMode="none" />
        </filter>
      </svg>
      <div style={{...fill, transform: `rotate(${deg}deg)`, filter: `url(#${id})`}}>
        <div style={{...fill, transform: `rotate(${-deg}deg)`}}>{children}</div>
      </div>
    </div>
  );
};

/**
 * Normalized SFX track locked to composition timeline regardless of fps/duration.
 */
export const AudioCueTrack: React.FC<{
  cues: SfxCue[];
  muted?: boolean;
}> = ({cues, muted = false}) => {
  const {durationInFrames} = useVideoConfig();
  if (muted || cues.length === 0) return null;
  return (
    <>
      {cues.map((cue, idx) => {
        const startFrame = Math.max(
          0,
          Math.min(durationInFrames - 1, Math.round(cue.at * (durationInFrames - 1))),
        );
        return (
          <Sequence
            key={`${cue.file}-${idx}-${startFrame}`}
            from={startFrame}
            name={`sfx:${cue.file}`}
          >
            <Audio src={staticFile(`audio/${cue.file}`)} volume={cue.volume ?? 0.65} />
          </Sequence>
        );
      })}
    </>
  );
};
