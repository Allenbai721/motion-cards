/**
 * Cinematic Look & Stage system ported from production video projects:
 * - LOOKS palette system (midnight / porcelain / paper / ember)
 * - Stage (keyLight, fill, horizon glow, vignette, dynamic grain)
 * - BreathStage (subtle continuous zoom, drift lights, deterministic dust)
 * - SingleSheenSweep (clipped diagonal specular sheen)
 * - GridFloor (analytic perspective vanishing-point floor)
 * - TextReveal (char/word/line mask rise/blur/drop/scale/track)
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, clamp01, hash01} from './motion';
import {FONT, Grain, Vignette, alpha, tracking} from './polish';

export type LookName = 'midnight' | 'porcelain' | 'paper' | 'ember';

export interface Look {
  name: LookName;
  dark: boolean;
  bg: [string, string, string];
  light: string;
  surface: string;
  surface2: string;
  line: string;
  ink: string;
  ink2: string;
  ink3: string;
  accent: string;
  accent2: string;
  onAccent: string;
  shadow: string;
}

export const LOOKS: Record<LookName, Look> = {
  midnight: {
    name: 'midnight',
    dark: true,
    bg: ['#0d1426', '#090d1a', '#05070e'],
    light: '#3d63ff',
    surface: '#111827',
    surface2: '#172036',
    line: 'rgba(160,190,255,0.12)',
    ink: '#f2f5ff',
    ink2: '#a9b4d0',
    ink3: '#5d6883',
    accent: '#5b8cff',
    accent2: '#3ee6d0',
    onAccent: '#050816',
    shadow: '#000208',
  },
  porcelain: {
    name: 'porcelain',
    dark: false,
    bg: ['#f7f9fc', '#eef2f8', '#e3e9f2'],
    light: '#ffffff',
    surface: '#ffffff',
    surface2: '#f3f6fb',
    line: 'rgba(15,30,60,0.10)',
    ink: '#0d1324',
    ink2: '#4c566e',
    ink3: '#8d96ab',
    accent: '#2f5bff',
    accent2: '#00b39a',
    onAccent: '#ffffff',
    shadow: '#0c1a3a',
  },
  paper: {
    name: 'paper',
    dark: false,
    bg: ['#f6f2ea', '#f0ebe1', '#e7e0d3'],
    light: '#fffaf0',
    surface: '#fffdf8',
    surface2: '#f4efe5',
    line: 'rgba(40,30,20,0.12)',
    ink: '#17130f',
    ink2: '#5e554b',
    ink3: '#9b9184',
    accent: '#e5432d',
    accent2: '#1f5c4a',
    onAccent: '#fffaf3',
    shadow: '#2a1d10',
  },
  ember: {
    name: 'ember',
    dark: true,
    bg: ['#1c100a', '#100906', '#070403'],
    light: '#ff6a2a',
    surface: '#1a120e',
    surface2: '#251913',
    line: 'rgba(255,190,150,0.12)',
    ink: '#fff5ee',
    ink2: '#d4b6a4',
    ink3: '#7d6455',
    accent: '#ff6b2c',
    accent2: '#ffc24b',
    onAccent: '#140802',
    shadow: '#050100',
  },
};

export const glow = (color: string, strength = 0.6) =>
  `0 0 ${(6 * strength).toFixed(1)}px ${alpha(color, 0.55 * strength)}, 0 0 ${(24 * strength).toFixed(1)}px ${alpha(color, 0.45 * strength)}, 0 0 ${(70 * strength).toFixed(1)}px ${alpha(color, 0.3 * strength)}`;

export const typeStyle = (
  size: number,
  weight = 650,
  opts: {caps?: boolean; serif?: boolean; mono?: boolean} = {},
): React.CSSProperties => ({
  fontFamily: opts.mono ? FONT.mono : opts.serif ? FONT.serif : FONT.sans,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: opts.mono ? '0em' : tracking(size, opts.caps),
  lineHeight: size >= 90 ? 0.96 : size >= 50 ? 1.08 : 1.3,
  textTransform: opts.caps ? 'uppercase' : undefined,
  fontVariantNumeric: 'tabular-nums',
});

export const Stage: React.FC<{
  look: Look;
  keyLight?: {x: number; y: number};
  fill?: {x: number; y: number} | null;
  horizon?: number;
  intensity?: number;
  breathe?: number;
  grain?: number;
  vignette?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  look,
  keyLight = {x: 0.5, y: 0.1},
  fill = {x: 0.85, y: 0.9},
  horizon,
  intensity = 1,
  breathe = 0,
  grain,
  vignette,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const b = 1 + breathe * 0.12 * Math.sin(frame / 38);
  const [t, m, btm] = look.bg;
  const k = look.dark ? 0.55 * intensity * b : 0.9 * intensity;
  const f = look.dark ? 0.22 * intensity : 0.1 * intensity;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${t} 0%, ${m} 52%, ${btm} 100%)`,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            `radial-gradient(ellipse 58% 62% at ${keyLight.x * 100}% ${keyLight.y * 100}%, ${alpha(look.light, Math.min(1, k))} 0%, ${alpha(look.light, 0)} 70%)` +
            (fill
              ? `, radial-gradient(ellipse 50% 46% at ${fill.x * 100}% ${fill.y * 100}%, ${alpha(look.accent2, f)} 0%, ${alpha(look.accent2, 0)} 72%)`
              : ''),
          mixBlendMode: look.dark ? 'screen' : 'normal',
        }}
      />
      {horizon !== undefined && (
        <div
          style={{
            position: 'absolute',
            left: '-10%',
            right: '-10%',
            top: `${horizon * 100 - 9}%`,
            height: '18%',
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha(look.light, look.dark ? 0.28 * intensity : 0.5)} 0%, ${alpha(look.light, 0)} 70%)`,
            filter: 'blur(10px)',
          }}
        />
      )}
      {children}
      <Vignette
        strength={vignette ?? (look.dark ? 0.52 : 0.14)}
        color={look.shadow}
        inner={0.44}
      />
      {(grain ?? (look.dark ? 0.08 : 0.045)) > 0 && (
        <Grain
          opacity={grain ?? (look.dark ? 0.08 : 0.045)}
          blend={look.dark ? 'soft-light' : 'overlay'}
        />
      )}
    </div>
  );
};

export const BreathStage: React.FC<{
  seed?: number;
  zoom?: number;
  accent?: string;
  accent2?: string;
  dust?: number;
  vignette?: number;
  grain?: number;
  dark?: boolean;
  transparent?: boolean;
  children?: React.ReactNode;
}> = ({
  seed = 1,
  zoom = 0.028,
  accent = '#38BDF8',
  accent2 = '#FACC15',
  dust = 20,
  vignette = 0.44,
  grain = 0.055,
  dark = true,
  transparent = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const u = clamp01(frame / Math.max(1, durationInFrames - 1));
  const sc = 1 + zoom * (u * 0.72 + 0.28 * (0.5 - 0.5 * Math.cos(u * Math.PI)));
  const px = Math.sin((frame + seed * 37) / 68) * 5;
  const py = Math.cos((frame + seed * 53) / 84) * 3.5;

  const lx1 = 28 + Math.sin((frame + seed * 19) / 55) * 14;
  const ly1 = 24 + Math.cos((frame + seed * 29) / 64) * 10;
  const lx2 = 74 + Math.cos((frame + seed * 41) / 62) * 14;
  const ly2 = 72 + Math.sin((frame + seed * 17) / 70) * 10;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      {!transparent && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                `radial-gradient(ellipse 52% 48% at ${lx1.toFixed(2)}% ${ly1.toFixed(2)}%, ${alpha(accent, dark ? 0.14 : 0.08)} 0%, ${alpha(accent, 0)} 72%), ` +
                `radial-gradient(ellipse 46% 46% at ${lx2.toFixed(2)}% ${ly2.toFixed(2)}%, ${alpha(accent2, dark ? 0.1 : 0.05)} 0%, ${alpha(accent2, 0)} 70%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: -48,
              pointerEvents: 'none',
              opacity: dark ? 0.14 : 0.09,
              backgroundImage: dark
                ? 'linear-gradient(rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.18) 1px, transparent 1px)'
                : 'linear-gradient(rgba(15,23,42,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.12) 1px, transparent 1px)',
              backgroundSize: '84px 84px',
              transform: `translate(${(px * 0.6).toFixed(2)}px, ${(py * 0.6).toFixed(2)}px)`,
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 50%, #000 10%, transparent 90%)',
              maskImage:
                'radial-gradient(ellipse 75% 70% at 50% 50%, #000 10%, transparent 90%)',
            }}
          />
        </>
      )}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px) scale(${sc.toFixed(5)})`,
          transformOrigin: '50% 50%',
        }}
      >
        {children}
      </div>

      {!transparent && dust > 0 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {Array.from({length: dust}, (_, i) => {
            const bx = hash01(seed * 101 + i * 3.1) * width;
            const by = hash01(seed * 103 + i * 5.7) * height;
            const spdX = 0.25 + hash01(seed * 107 + i * 2.3) * 0.7;
            const spdY = 0.18 + hash01(seed * 109 + i * 4.1) * 0.6;
            const r = 1.2 + hash01(seed * 113 + i * 7.3) * 2.2;
            const ph = hash01(seed * 127 + i * 11.9) * Math.PI * 2;
            const x = (((bx + frame * spdX * (i % 2 === 0 ? 1 : -1)) % width) + width) % width;
            const y = (((by - frame * spdY) % height) + height) % height;
            const op = 0.14 + 0.24 * (0.5 + 0.5 * Math.sin(frame / 18 + ph));
            const col = i % 3 === 0 ? accent2 : i % 3 === 1 ? accent : dark ? '#E2E8F0' : '#64748B';
            return (
              <circle
                key={i}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={r.toFixed(1)}
                fill={col}
                opacity={op.toFixed(3)}
              />
            );
          })}
        </svg>
      )}

      {!transparent && vignette > 0 && (
        <Vignette strength={vignette} inner={0.44} color={dark ? '#03050A' : '#0c1a3a'} />
      )}
      {!transparent && grain > 0 && (
        <Grain opacity={grain} step={2} blend={dark ? 'soft-light' : 'overlay'} />
      )}
    </div>
  );
};

export const SingleSheenSweep: React.FC<{
  progress: number;
  color?: string;
  opacity?: number;
}> = ({progress, color = '#FFFFFF', opacity = 0.22}) => {
  if (progress <= 0 || progress >= 1) return null;
  const x = -40 + progress * 180;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: `linear-gradient(112deg, transparent ${x - 18}%, ${color} ${x}%, transparent ${x + 18}%)`,
        opacity: opacity * Math.sin(progress * Math.PI),
        mixBlendMode: 'screen',
      }}
    />
  );
};

export const GridFloor: React.FC<{
  look: Look;
  horizon?: number;
  cell?: number;
  scroll?: number;
  opacity?: number;
  color?: string;
}> = ({look, horizon = 0.62, cell = 1, scroll = 0, opacity = 0.5, color}) => {
  const W = 1920;
  const H = 1080;
  const hy = horizon * H;
  const cam = (H - hy) * 1.1;
  const c = color ?? (look.dark ? look.accent : look.ink);
  const rows: number[] = [];
  const off = ((scroll % 1) + 1) % 1;
  for (let i = 0; i < 36; i++) {
    const z = (0.9 + i - off) * cell;
    if (z > 0.2) rows.push(hy + cam / z);
  }
  const cols = Array.from({length: 37}, (_, i) => (i - 18) * cell);
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity, pointerEvents: 'none'}}
    >
      <defs>
        <linearGradient id={`gf${id}`} x1="0" y1={hy} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c} stopOpacity={0} />
          <stop offset="0.35" stopColor={c} stopOpacity={look.dark ? 0.45 : 0.22} />
          <stop offset="1" stopColor={c} stopOpacity={look.dark ? 0.85 : 0.35} />
        </linearGradient>
      </defs>
      <g stroke={`url(#gf${id})`} strokeWidth={1.5} fill="none">
        {rows
          .filter((y) => y <= H + 2)
          .map((y, i) => (
            <line key={`r${i}`} x1={0} y1={y} x2={W} y2={y} />
          ))}
        {cols.map((xw, i) => {
          const zNear = 0.25;
          return (
            <line
              key={`c${i}`}
              x1={W / 2 + (xw * W * 0.18) / zNear}
              y1={hy + cam / zNear}
              x2={W / 2}
              y2={hy}
            />
          );
        })}
      </g>
    </svg>
  );
};

export const DesignStage: React.FC<{
  w?: number;
  h?: number;
  bg?: string;
  children: React.ReactNode;
}> = ({w = 1920, h = 1080, bg, children}) => {
  const {width, height} = useVideoConfig();
  const scale = Math.min(width / w, height / h);
  const offsetX = (width - w * scale) / 2;
  const offsetY = (height - h * scale) / 2;
  return (
    <AbsoluteFill style={{background: bg ?? 'transparent', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: offsetX,
          top: offsetY,
          width: w,
          height: h,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const TextReveal: React.FC<{
  text: string;
  start?: number;
  by?: 'char' | 'word' | 'line';
  variant?: 'rise' | 'blur' | 'scale';
  each?: number;
  gap?: number;
  ease?: (t: number) => number;
  style?: React.CSSProperties;
}> = ({text, start = 0, by = 'char', variant = 'rise', each = 18, gap, ease = EASE.snappy, style}) => {
  const frame = useCurrentFrame();
  const units = by === 'line' ? text.split('\n') : by === 'word' ? text.split(/(\s+)/) : Array.from(text);
  const g = gap ?? (by === 'char' ? 1.6 : by === 'word' ? 4 : 7);
  let k = 0;
  return (
    <span style={{display: by === 'line' ? 'block' : 'inline', whiteSpace: 'pre', ...style}}>
      {units.map((u, i) => {
        if (by !== 'line' && /^\s+$/.test(u)) return <span key={i}>{u}</span>;
        const idx = k++;
        const p = ease(clamp01((frame - start - idx * g) / each));
        const inner: React.CSSProperties = {display: 'inline-block'};
        if (variant === 'rise') {
          inner.transform = `translateY(${((1 - p) * 110).toFixed(2)}%)`;
        } else if (variant === 'blur') {
          inner.opacity = p;
          inner.filter = `blur(${((1 - p) * 12).toFixed(2)}px)`;
          inner.transform = `translateY(${((1 - p) * 0.25).toFixed(3)}em)`;
        } else {
          inner.opacity = clamp01(p * 2);
          inner.transform = `scale(${(1 + (1 - p) * 0.5).toFixed(3)})`;
        }
        return variant === 'rise' ? (
          <span
            key={i}
            style={{
              display: by === 'line' ? 'block' : 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'top',
            }}
          >
            <span style={inner}>{u}</span>
          </span>
        ) : (
          <React.Fragment key={i}>
            <span style={inner}>{u}</span>
          </React.Fragment>
        );
      })}
    </span>
  );
};
