import React, {useId} from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame} from 'remotion';
import {BreathStage, DesignStage, SingleSheenSweep} from '../../assets/lib/look';
import {E, EASE, at30fps, hash01, mix, ramp, seg} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  grainDissolveOutroMeta,
  grainDissolveOutroSchema,
  type GrainDissolveOutroProps,
} from './meta';

const SAND = Array.from({length: 150}, (_, i) => {
  const r = (k: number) => hash01(i * 13.7 + k * 101.3);
  const hx = 148 + r(1) * 344;
  const hy = 156 + r(2) * 26;
  const ang = r(3) * Math.PI * 2;
  return {
    hx,
    hy,
    dx: Math.cos(ang) * (10 + r(4) * 30),
    dy: Math.sin(ang) * (6 + r(5) * 16),
    tx: 162 + r(6) * 316,
    ty: 156 + r(7) * 28,
    size: 0.45 + r(8) * 0.85,
    alpha: 0.32 + r(9) * 0.65,
    lag: r(10) * 0.05,
    ph: r(11) * Math.PI * 2,
  };
});

export const GrainDissolveOutroCard: React.FC<GrainDissolveOutroProps> = ({
  leadText,
  brandName,
  sealMark,
  cornerTags,
  ctaTitle,
  ctaSub,
  accent,
  blue,
  muted,
}) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, isPortrait} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 160;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fid = `gdo-${uid}`;
  const sid = `gdo-${uid}-streak`;

  const stamp = 92;
  const t = Math.min(1, frame / 108);
  const burst = seg(t, 0.14, 0.34, E.outCubic);
  const cond = seg(t, 0.54, 0.72, E.inOutCubic);
  const lock = seg(t, 0.68, 0.9, E.outCubic);
  const settle = seg(t, 0.88, 1, E.outCubic);
  const glowAmt = Math.max(0, burst * 0.35 + cond * 0.85 - settle * 0.45);
  const markScale = 1 + 0.06 * (1 - lock);
  const streak = cond * (1 - seg(t, 0.78, 0.96, E.outCubic));
  const boil = Math.floor(t * 48);

  const flipIn = interpolate(frame, [stamp - 14, stamp], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const bloom =
    frame < stamp
      ? 0
      : spring({frame: frame - stamp, fps: 30, config: {damping: 11, stiffness: 150, mass: 0.9}});
  const sealScaleX = frame < stamp ? mix(1, 0.04, flipIn) : mix(0.04, 1, bloom);
  const sealOp = ramp(frame, stamp - 18, 8, EASE.out);

  const sweep = ramp(frame, 108, 42, EASE.swift);
  const ctaIn = ramp(frame, stamp + 8, 16, EASE.snappy);

  const offsets = isPortrait
    ? [
        {fx: -260, fy: -480},
        {fx: 260, fy: -480},
        {fx: -260, fy: 440},
        {fx: 260, fy: 440},
      ]
    : [
        {fx: -680, fy: -275},
        {fx: 680, fy: -275},
        {fx: -680, fy: 235},
        {fx: 680, fy: 235},
      ];

  return (
    <AbsoluteFill style={{background: '#050810', overflow: 'hidden'}}>
      <AudioCueTrack cues={grainDissolveOutroMeta.sfxCues} muted={muted} />

      <BreathStage seed={8} zoom={0.032} accent={accent} accent2={blue} dust={32} vignette={0.54}>
        {/* Four flying summary cards */}
        <DesignStage w={isPortrait ? 1080 : 1920} h={isPortrait ? 1920 : 1080} bg="transparent">
          {cornerTags.map((b, i) => {
            const pos = offsets[i];
            const fly = ramp(frame, 8 + i * 6, 22, EASE.snappy);
            const floatY = Math.sin(frame / 28 + i * 1.4) * 5;
            const cx = isPortrait ? 540 : 960;
            const cy = isPortrait ? 860 : 455;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx + mix(pos.fx * 1.4, pos.fx * 0.94, fly) - 130,
                  top: cy + mix(pos.fy * 1.45, pos.fy * 0.92, fly) - 48 + floatY,
                  width: 260,
                  height: 96,
                  borderRadius: 22,
                  background: 'rgba(13,19,34,0.9)',
                  border: `2px solid ${alpha(b.color, 0.62)}`,
                  boxShadow: `0 20px 52px rgba(0,0,0,0.6), 0 0 32px ${alpha(b.color, 0.22)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: fly * (0.78 + 0.22 * lock),
                }}
              >
                <span style={{fontFamily: FONT.mono, fontSize: 44, fontWeight: 900, color: b.color}}>
                  {b.label}
                </span>
              </div>
            );
          })}

          {/* Centered SVG GrainDissolve core (150 sand particles + feDisplacementMap) */}
          <svg
            viewBox="0 0 640 360"
            width={1920}
            height={1080}
            style={{
              position: 'absolute',
              left: isPortrait ? -420 : 0,
              top: isPortrait ? 340 : 0,
            }}
          >
            <defs>
              <filter id={fid} x="-40%" y="-150%" width="180%" height="400%" colorInterpolationFilters="sRGB">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency={0.9 + burst * 0.4}
                  numOctaves={2}
                  seed={boil}
                  result="n"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="n"
                  scale={burst * 44 * (1 - lock)}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="d"
                />
                <feGaussianBlur in="d" stdDeviation={burst * 1.0 * (1 - lock)} result="core" />
                <feGaussianBlur in="core" stdDeviation={1.2 + glowAmt * 1.4} result="g1" />
                <feColorMatrix
                  in="g1"
                  type="matrix"
                  result="g1c"
                  values={`0 0 0 0 0.98  0 0 0 0 0.85  0 0 0 0 0.35  0 0 0 ${(0.14 + glowAmt * 0.85).toFixed(3)} 0`}
                />
                <feGaussianBlur in="core" stdDeviation={4.5 + glowAmt * 5.5} result="g2" />
                <feColorMatrix
                  in="g2"
                  type="matrix"
                  result="g2c"
                  values={`0 0 0 0 0.25  0 0 0 0 0.72  0 0 0 0 0.98  0 0 0 ${(glowAmt * 0.65).toFixed(3)} 0`}
                />
                <feMerge>
                  <feMergeNode in="g2c" />
                  <feMergeNode in="g1c" />
                  <feMergeNode in="core" />
                </feMerge>
              </filter>
              <linearGradient id={sid} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={blue} stopOpacity="0" />
                <stop offset="0.5" stopColor="#FFFBEB" stopOpacity="1" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>

            {streak > 0.002 && (
              <g opacity={streak}>
                <ellipse cx={320} cy={168} rx={240} ry={7} fill={`url(#${sid})`} opacity={0.22} />
                <ellipse cx={320} cy={168} rx={220} ry={1.0} fill={`url(#${sid})`} opacity={0.9} />
              </g>
            )}

            <g>
              {SAND.map((s, i) => {
                const pull = seg(t, 0.54 + s.lag, 0.7 + s.lag * 0.4, E.inQuart);
                const jitter = Math.sin(boil * 1.7 + s.ph) * 1.3 * burst * (1 - pull);
                const sx = s.hx + s.dx * burst;
                const sy = s.hy + s.dy * burst + jitter;
                const x = sx + (s.tx - sx) * pull;
                const y = sy + (s.ty - sy) * pull;
                const a =
                  s.alpha *
                  burst *
                  (1 - seg(t, 0.66, 0.84, E.outCubic)) *
                  (0.55 + 0.45 * Math.abs(Math.sin(boil * 0.9 + s.ph)));
                if (a < 0.01) return null;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={s.size * (1 - 0.36 * pull)}
                    fill={i % 2 ? '#FEF08A' : '#BAE6FD'}
                    opacity={a}
                  />
                );
              })}
            </g>

            <g filter={`url(#${fid})`}>
              <text
                x={320}
                y={174}
                textAnchor="middle"
                opacity={1 - cond}
                style={{
                  fill: '#F8FAFC',
                  fontFamily: FONT.sans,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: '0.8px',
                }}
              >
                {leadText}
              </text>
              <text
                x={320}
                y={178}
                textAnchor="middle"
                opacity={cond}
                transform={`translate(320 166) scale(${markScale.toFixed(4)}) translate(-320 -166)`}
                style={{
                  fill: '#FFFFFF',
                  fontFamily: FONT.sans,
                  fontSize: 38,
                  fontWeight: 900,
                  letterSpacing: '1.2px',
                }}
              >
                {brandName}
              </text>
            </g>
          </svg>

          {/* Geometric seal flip-bloom centered cleanly above brand in both aspects */}
          <div
            style={{
              position: 'absolute',
              left: isPortrait ? 484 : 904,
              top: isPortrait ? 640 : 284,
              width: 112,
              height: 112,
              borderRadius: 24,
              background: `linear-gradient(135deg, ${accent} 0%, #1E293B 135%)`,
              border: `2.5px solid rgba(255,255,255,0.4)`,
              boxShadow: `0 18px 46px ${alpha(accent, 0.42)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              fontSize: 44,
              fontWeight: 900,
              color: '#0F172A',
              opacity: sealOp,
              transform: `scaleX(${sealScaleX.toFixed(4)})`,
              overflow: 'hidden',
            }}
          >
            {sealMark}
            <SingleSheenSweep progress={sweep} color="#FFFFFF" opacity={0.45} />
          </div>

          {/* Concise outro CTA */}
          <div
            style={{
              position: 'absolute',
              left: isPortrait ? 64 : 0,
              right: isPortrait ? 160 : 0,
              top: isPortrait ? 960 : 638,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 16,
              opacity: ctaIn,
              transform: `translateY(${((1 - ctaIn) * 18).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT.mono,
                fontSize: isPortrait ? 32 : 36,
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: '#CBD5E1',
                textShadow: '0 4px 24px rgba(0,0,0,0.75)',
              }}
            >
              {ctaTitle}
            </div>
            <div
              style={{
                padding: '10px 34px',
                borderRadius: 99,
                background: alpha(accent, 0.16),
                border: `1.5px solid ${alpha(accent, 0.55)}`,
                fontFamily: FONT.sans,
                fontSize: 32,
                fontWeight: 800,
                color: accent,
              }}
            >
              {ctaSub}
            </div>
          </div>
        </DesignStage>
      </BreathStage>
    </AbsoluteFill>
  );
};

export const grainDissolveOutroCard: CardDefinition<typeof grainDissolveOutroSchema> = {
  meta: grainDissolveOutroMeta,
  Component: GrainDissolveOutroCard,
};
