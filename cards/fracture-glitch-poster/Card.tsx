import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BreathStage, DesignStage} from '../../assets/lib/look';
import {E, at30fps, bezier, hash01, mix, ramp, seg} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  fractureGlitchPosterMeta,
  fractureGlitchPosterSchema,
  type FractureGlitchPosterProps,
} from './meta';

const N = 5;
const PW = 408;
const PH = 224;
const TW = PW / N;
const TH = PH / N;
const SEAM = 0.45;
const landEase = bezier(0.42, 0, 0.3, 1);

const POOL = '429ERROR#$%&<>/\\0198X!';
const SPLIT_A = '#FF3B5C';
const SPLIT_B = '#38BDF8';
const GLITCH_KF = [1, 0.78, 0.25, 0.65, 0.32, 0.85, 0.1];

const glitchAt = (kf: number[], p: number) => {
  const segs = kf.length - 1;
  const x = Math.min(segs - 1e-6, Math.max(0, p * segs));
  const i = Math.floor(x);
  return kf[i] + (kf[i + 1] - kf[i]) * (x - i);
};

const TILES = Array.from({length: N * N}, (_, seed) => {
  const r = Math.floor(seed / N);
  const c = seed % N;
  const ang =
    r === 2 && c === 2
      ? hash01(seed + 300) * Math.PI * 2
      : Math.atan2(
          r - 2 + (hash01(seed + 310) - 0.5) * 0.8,
          c - 2 + (hash01(seed + 320) - 0.5) * 0.8,
        );
  return {
    r,
    c,
    dx: (hash01(seed) - 0.5) * 840,
    dy: (hash01(seed + 50) - 0.5) * 520,
    dz: (hash01(seed + 100) - 0.3) * 660,
    rx: (hash01(seed + 150) - 0.5) * 320,
    ry: (hash01(seed + 200) - 0.5) * 320,
    rz: (hash01(seed + 250) - 0.5) * 300,
    exX: Math.cos(ang) * (680 + hash01(seed + 330) * 280),
    exY: Math.sin(ang) * (500 + hash01(seed + 340) * 240),
    exR: (hash01(seed + 350) - 0.5) * 320,
    wob: hash01(seed + 360) < 0.5 ? -1 : 1,
    delay: (Math.abs(r - 2) + Math.abs(c - 2)) * 0.04,
  };
});

export const FractureGlitchPosterCard: React.FC<FractureGlitchPosterProps> = ({
  eyebrow,
  headline,
  subline,
  accent,
  danger,
  shatter,
  muted,
}) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, isPortrait} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 84;
  const shatterAt = 46;

  const t = Math.min(1, frame / 28);
  const exitT = shatter ? seg(frame, shatterAt, shatterAt + 24, bezier(0.6, 0, 0.88, 0.35)) : 0;
  const push = 1 + 0.06 * seg(frame, 0, shatterAt, E.inOutQuad);
  const bucket = Math.floor(frame / 2);
  const g = frame >= 24 && frame <= 66 ? glitchAt(GLITCH_KF, (frame - 24) / 42) : 0;
  const split = 1.6 + g * 5.2;

  const POSTER_BG = [
    `radial-gradient(circle at 50% 45%, ${alpha(danger, 0.3)} 0%, ${alpha(danger, 0.08)} 48%, rgba(0,0,0,0) 76%)`,
    `radial-gradient(ellipse 68% 55% at 18% 12%, ${alpha(accent, 0.16)} 0%, ${alpha(accent, 0)} 65%)`,
    'linear-gradient(165deg, #240914 0%, #110814 55%, #060812 100%)',
  ].join(', ');

  const stageW = isPortrait ? 450 : 480;
  const stageH = isPortrait ? 800 : 270;

  const blocks =
    g > 0.3
      ? Array.from({length: 5}, (_, k) => ({
          x: 6 + hash01(bucket * 19 + k * 7) * 78,
          y: 16 + hash01(bucket * 23 + k * 5) * 66,
          w: 90 + hash01(bucket * 29 + k) * 260,
          h: 8 + hash01(bucket * 31 + k) * 20,
          c: k % 2 ? SPLIT_B : SPLIT_A,
        }))
      : [];

  return (
    <AbsoluteFill style={{background: '#050810', overflow: 'hidden'}}>
      <AudioCueTrack cues={fractureGlitchPosterMeta.sfxCues} muted={muted} />

      <BreathStage seed={1} zoom={0.04} accent={danger} accent2={accent} dust={24} vignette={0.55}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.24 + g * 0.28,
            background:
              'repeating-linear-gradient(180deg, transparent 0px, transparent 3px, rgba(0,0,0,0.34) 4px)',
          }}
        />

        <DesignStage w={stageW} h={stageH} bg="transparent">
          <div style={{position: 'absolute', inset: 0, perspective: 900, overflow: 'hidden'}}>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: isPortrait ? '44%' : '48%',
                width: PW,
                height: PH,
                margin: `${-PH / 2}px 0 0 ${-PW / 2}px`,
                transformStyle: 'preserve-3d',
                transform: `scale(${(push * (isPortrait ? 0.94 : 1)).toFixed(4)})`,
              }}
            >
              {TILES.map((tl, i) => {
                const land = tl.delay + 0.38;
                const tin = seg(t, tl.delay, land, landEase);
                const tout = seg(exitT, tl.delay * 0.55, Math.min(1, tl.delay * 0.55 + 0.6), E.inCubic);
                const inv = 1 - tin;
                const since = (t - land) * 34;
                const settle =
                  since > 0 && since < 12 ? Math.exp(-since / 3.0) * Math.sin(since * 0.8) : 0;
                const rx = tl.rx * inv + tl.wob * 2.5 * settle + tout * 42 * tl.wob;
                const ry = tl.ry * inv + tout * 36 * (tl.c - 2);
                const rz = tl.rz * inv + tl.exR * tout;
                const tz = tl.dz * inv - 4 * Math.abs(settle) + tout * 160;
                const facing = Math.abs(
                  Math.cos((rx * Math.PI) / 180) * Math.cos((ry * Math.PI) / 180),
                );
                const shade = (1 - facing) * 0.55;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: tl.c * TW + SEAM / 2,
                      top: tl.r * TH + SEAM / 2,
                      width: TW - SEAM,
                      height: TH - SEAM,
                      borderRadius: 2.2,
                      overflow: 'hidden',
                      transform: `translate3d(${(tl.dx * inv + tl.exX * tout).toFixed(2)}px,${(
                        tl.dy * inv +
                        tl.exY * tout
                      ).toFixed(2)}px,${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
                        2,
                      )}deg) rotateZ(${rz.toFixed(2)}deg)`,
                      opacity: Math.min(1, 0.35 + tin * 1.4) * (1 - tout * 0.92),
                      boxShadow: `inset 0 0.5px 0 rgba(255,255,255,0.20), inset 0 0 0 0.45px ${alpha(danger, 0.32)}`,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: -tl.c * TW - SEAM / 2,
                        top: -tl.r * TH - SEAM / 2,
                        width: PW,
                        height: PH,
                        background: POSTER_BG,
                        border: `0.7px solid ${alpha(danger, 0.55)}`,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 5,
                          fontFamily: FONT.mono,
                          padding: '0 16px',
                          textAlign: 'center',
                        }}
                      >
                        <div
                          style={{
                            fontSize: 9.2,
                            fontWeight: 800,
                            letterSpacing: '0.16em',
                            color: '#FDA4AF',
                          }}
                        >
                          {eyebrow}
                        </div>
                        <div
                          style={{
                            fontSize: Array.from(headline).length > 3 ? 58 : 78,
                            fontWeight: 900,
                            lineHeight: 0.94,
                            letterSpacing: '-0.04em',
                            color: '#FFFFFF',
                            textShadow:
                              g > 0.05
                                ? `${split.toFixed(1)}px 0 ${alpha(SPLIT_A, 0.9)}, ${(-split).toFixed(1)}px 0 ${alpha(SPLIT_B, 0.9)}`
                                : `0 0 18px ${alpha(danger, 0.7)}`,
                          }}
                        >
                          {headline}
                        </div>
                        <div
                          style={{
                            fontSize: 13.2,
                            fontWeight: 800,
                            letterSpacing: '0.12em',
                            color: accent,
                          }}
                        >
                          {Array.from(subline).map((ch, idx) => {
                            if (ch === ' ')
                              return <span key={idx} style={{display: 'inline-block', width: 5}} />;
                            const hit = hash01(idx * 31 + bucket * 17 + 97) < g * 0.55;
                            return (
                              <span
                                key={idx}
                                style={{color: hit ? (idx % 2 ? SPLIT_B : danger) : '#FFE4E8'}}
                              >
                                {hit ? POOL[Math.floor(hash01(idx * 131 + bucket * 7) * POOL.length)] : ch}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    {shade > 0.004 && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: `rgba(4,6,12,${shade.toFixed(3)})`,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </DesignStage>

        {/* RGB tear ghost blocks */}
        {blocks.map((b, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.w,
              height: b.h,
              background: alpha(b.c, 0.34),
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Single shockwave ring on shatter */}
        {shatter && frame >= shatterAt && frame < shatterAt + 24 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: isPortrait ? '44%' : '48%',
              width: mix(120, 920, ramp(frame, shatterAt, 24, E.outQuad)) * 2,
              height: mix(120, 920, ramp(frame, shatterAt, 24, E.outQuad)) * 2,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              border: `${mix(10, 1.5, ramp(frame, shatterAt, 24, E.outQuad)).toFixed(1)}px solid ${alpha(danger, 1 - ramp(frame, shatterAt, 24, E.outQuad))}`,
              pointerEvents: 'none',
            }}
          />
        )}
      </BreathStage>
    </AbsoluteFill>
  );
};

export const fractureGlitchPosterCard: CardDefinition<typeof fractureGlitchPosterSchema> = {
  meta: fractureGlitchPosterMeta,
  Component: FractureGlitchPosterCard,
};
