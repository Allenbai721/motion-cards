import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BreathStage, glow} from '../../assets/lib/look';
import {EASE, at30fps, mix, ramp} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, SpeedBlur, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  terminal3dFlythroughMeta,
  terminal3dFlythroughSchema,
  type Terminal3dFlythroughProps,
} from './meta';

const W = 1220;
const H = 610;
const PERSP = 1800;
const FLOOR_Y = 480;

type Pose = {x: number; y: number; z: number; ry: number};
const POSES: Pose[] = [
  {x: -1520, y: -25, z: -220, ry: 18},
  {x: 0, y: 15, z: 220, ry: -10},
  {x: 1520, y: -30, z: -160, ry: 20},
];
const VIEW = [6, -5, 7];
const TILT = -4;
const FLY = [
  [58, 92],
  [124, 156],
] as const;
const PULL_PEAK = 1180;
const BARS = [28, 16, 26, 14, 22];

const camAt = (f: number) => {
  let s = 0;
  let pull = 220 * (1 - ramp(f, 0, 18, EASE.out));
  FLY.forEach(([a, b], i) => {
    const u = ramp(f, a, b - a, EASE.swift);
    s += u;
    const raw = Math.min(1, Math.max(0, (f - a) / (b - a)));
    pull += Math.sin(Math.PI * Math.pow(raw, 0.85)) * PULL_PEAK * (i === 0 ? 1 : 1.04);
  });
  pull -= 50 * ramp(f, 162, 28, EASE.smooth);
  const i0 = Math.min(1, Math.floor(s));
  const k = s - i0;
  const a = POSES[i0];
  const b = POSES[i0 + 1];
  const pose: Pose = {
    x: mix(a.x, b.x, k),
    y: mix(a.y, b.y, k),
    z: mix(a.z, b.z, k),
    ry: mix(a.ry, b.ry, k),
  };
  const view = mix(VIEW[i0], VIEW[i0 + 1], k);
  return {s, pull, pose, yaw: view - pose.ry};
};

const project = (cam: ReturnType<typeof camAt>, p: [number, number, number]) => {
  const x0 = p[0] - cam.pose.x;
  const y0 = p[1] - cam.pose.y;
  const z0 = p[2] - cam.pose.z;
  const ty = (cam.yaw * Math.PI) / 180;
  const tx = (TILT * Math.PI) / 180;
  const x1 = x0 * Math.cos(ty) + z0 * Math.sin(ty);
  const z1 = -x0 * Math.sin(ty) + z0 * Math.cos(ty);
  const y2 = y0 * Math.cos(tx) - z1 * Math.sin(tx);
  const z2 = y0 * Math.sin(tx) + z1 * Math.cos(tx) - cam.pull;
  return {x: x1, y: y2, z: z2};
};

const toScreen = (q: {x: number; y: number; z: number}) => {
  const k = PERSP / (PERSP - q.z);
  return {x: 960 + q.x * k, y: 500 + q.y * k, k};
};

const Floor: React.FC<{cam: ReturnType<typeof camAt>}> = ({cam}) => {
  const segs: React.ReactNode[] = [];
  const CELL = 240;
  const near = PERSP - 120;
  const line = (a: [number, number, number], b: [number, number, number], key: string) => {
    const N = 8;
    for (let j = 0; j < N; j++) {
      const pa = project(cam, [mix(a[0], b[0], j / N), a[1], mix(a[2], b[2], j / N)]);
      const pb = project(cam, [mix(a[0], b[0], (j + 1) / N), a[1], mix(a[2], b[2], (j + 1) / N)]);
      if (pa.z > near || pb.z > near) continue;
      const depth = PERSP - (pa.z + pb.z) / 2;
      const op = Math.max(0, Math.min(1, 1.25 - depth / 4200));
      if (op < 0.02) continue;
      const sa = toScreen(pa);
      const sb = toScreen(pb);
      segs.push(<line key={`${key}${j}`} x1={sa.x} y1={sa.y} x2={sb.x} y2={sb.y} strokeOpacity={op * op} />);
    }
  };
  for (let i = -14; i <= 14; i++) line([i * CELL, FLOOR_Y, -3600], [i * CELL, FLOOR_Y, 2400], `c${i}`);
  for (let j = -15; j <= 10; j++) line([-3400, FLOOR_Y, j * CELL], [3400, FLOOR_Y, j * CELL], `r${j}`);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g stroke={alpha('#38BDF8', 0.34)} strokeWidth={1.4}>
        {segs}
      </g>
    </svg>
  );
};

export const Terminal3dFlythroughCard: React.FC<Terminal3dFlythroughProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 192;

  const cam = camAt(frame);
  const v = cam.pose;
  const a = camAt(frame - 0.5);
  const b = camAt(frame + 0.5);
  const kS = PERSP / (PERSP + cam.pull);
  const vx = -(b.pose.x - a.pose.x) * kS;
  const vy = -(b.pose.y - a.pose.y) * kS;
  const world = `translateZ(${(-cam.pull).toFixed(2)}px) rotateX(${TILT}deg) rotateY(${cam.yaw.toFixed(3)}deg) translate3d(${(-v.x).toFixed(2)}px,${(-v.y).toFixed(2)}px,${(-v.z).toFixed(2)}px)`;

  const nChars = Math.min(props.promptText.length, Math.floor(Math.max(0, (frame - 12) / 2.2)));
  const pillGlow = 1 - ramp(frame, 12, 48, EASE.smooth);
  const pillLand = ramp(frame, 0, 16, EASE.snappy);
  const steps = [props.step1Label, props.step2Label, props.step3Label];

  return (
    <AbsoluteFill style={{background: '#050810', overflow: 'hidden'}}>
      <AudioCueTrack cues={terminal3dFlythroughMeta.sfxCues} muted={props.muted} />
      <BreathStage seed={7} zoom={0.024} accent="#38BDF8" accent2={props.accent} dust={30} vignette={0.54}>
        <Floor cam={cam} />
        <SpeedBlur vx={vx} vy={vy} amount={0.14} max={12}>
          <div style={{position: 'absolute', inset: 0, perspective: PERSP, overflow: 'hidden'}}>
            <div
              style={{
                position: 'absolute',
                left: 960,
                top: 490,
                width: 0,
                height: 0,
                transformStyle: 'preserve-3d',
                transform: world,
              }}
            >
              {POSES.map((p, i) => {
                const wide = Math.min(1, Math.max(0, cam.pull / PULL_PEAK));
                const focus = Math.min(1, Math.max(0, 1 - Math.abs(cam.s - i) * 1.25) + wide * 0.45);
                const blur = (1 - focus) * 2.8;
                const renderProg = ramp(frame, 88, 32, EASE.out);
                const readyPop = ramp(frame, 158, 14, EASE.overshoot);
                const readyGlow = ramp(frame, 158, 18, EASE.out);

                return (
                  <React.Fragment key={i}>
                    {/* Giant outlined step numeral behind window */}
                    <div
                      style={{
                        position: 'absolute',
                        left: -W / 2 - 120,
                        top: -H / 2 - 260,
                        transform: `translate3d(${p.x}px,${p.y}px,${p.z - 380}px) rotateY(${p.ry}deg)`,
                        fontFamily: FONT.sans,
                        fontSize: 520,
                        fontWeight: 900,
                        lineHeight: 1,
                        color: 'transparent',
                        WebkitTextStroke: `2.5px ${alpha(props.accent, 0.08 + 0.34 * focus)}`,
                      }}
                    >
                      0{i + 1}
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        left: -W / 2,
                        top: -H / 2,
                        width: W,
                        height: H,
                        transform: `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateY(${p.ry}deg)`,
                        borderRadius: 28,
                        background: 'linear-gradient(180deg, #162036 0%, #0C1220 48%, #070B14 100%)',
                        boxShadow: `0 50px 120px rgba(0,0,0,0.78), inset 0 0 0 1.5px ${alpha('#38BDF8', 0.22 + 0.2 * focus)}, inset 0 2px 0 rgba(255,255,255,0.12)`,
                        filter:
                          blur > 0.3
                            ? `blur(${blur.toFixed(2)}px) brightness(${(0.66 + 0.34 * focus).toFixed(3)})`
                            : undefined,
                        opacity: 0.72 + 0.28 * focus,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: 74,
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0 34px',
                          gap: 14,
                          borderBottom: '1px solid rgba(255,255,255,0.1)',
                        }}
                      >
                        {[0, 1, 2].map((k) => (
                          <div
                            key={k}
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: 8,
                              background: k === 0 ? '#FF5F56' : k === 1 ? '#FFBD2E' : '#27C93F',
                            }}
                          />
                        ))}
                        <span style={{marginLeft: 18, fontFamily: FONT.mono, fontSize: 32, fontWeight: 800, color: props.accent}}>
                          0{i + 1}
                        </span>
                        <span style={{fontFamily: FONT.sans, fontSize: 32, fontWeight: 700, color: '#E2E8F0'}}>
                          {steps[i]}
                        </span>
                      </div>

                      {i === 0 && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: '74px 48px 40px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 38,
                          }}
                        >
                          {/* Glass dictation pill WITHOUT slow backdrop-filter blur */}
                          <div
                            style={{
                              position: 'relative',
                              width: 1080,
                              height: 140,
                              borderRadius: 70,
                              overflow: 'hidden',
                              display: 'flex',
                              alignItems: 'center',
                              padding: '0 22px 0 54px',
                              boxSizing: 'border-box',
                              transform: `scale(${mix(1.14, 1, pillLand).toFixed(3)})`,
                              background:
                                'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(15,23,42,0.72))',
                              border: '2px solid rgba(255,255,255,0.45)',
                              boxShadow: `0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.35), 0 0 ${(52 * pillGlow).toFixed(0)}px ${alpha(props.accent, 0.36 * pillGlow)}`,
                            }}
                          >
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: pillGlow,
                                background: `linear-gradient(90deg, ${alpha(props.accent, 0)} 0%, ${alpha(props.accent, 0.18)} 45%, rgba(255,181,71,0.52) 100%)`,
                              }}
                            />
                            <div
                              style={{
                                position: 'relative',
                                fontFamily: FONT.sans,
                                fontSize: 50,
                                fontWeight: 800,
                                color: '#FFFFFF',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {props.promptText.slice(0, nChars)}
                              <span
                                style={{
                                  display: 'inline-block',
                                  width: 5,
                                  height: 54,
                                  marginLeft: 6,
                                  verticalAlign: 'middle',
                                  background: props.accent,
                                  opacity: Math.floor(frame) % 8 < 5 ? 1 : 0.2,
                                }}
                              />
                            </div>
                            <div
                              style={{
                                position: 'relative',
                                marginLeft: 'auto',
                                width: 92,
                                height: 92,
                                borderRadius: 46,
                                background: pillGlow > 0.2 ? props.accent : 'rgba(255,255,255,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                              }}
                            >
                              {BARS.map((h, bi) => (
                                <div
                                  key={bi}
                                  style={{
                                    width: 5,
                                    borderRadius: 3,
                                    height: h + 3 * Math.sin(frame * 0.55 + bi * 1.7),
                                    background: pillGlow > 0.2 ? '#0F172A' : '#E2E8F0',
                                  }}
                                />
                              ))}
                            </div>
                          </div>
                          <div style={{fontFamily: FONT.sans, fontSize: 38, fontWeight: 800, color: '#94A3B8'}}>
                            {props.promptSub}
                          </div>
                        </div>
                      )}

                      {i === 1 && (
                        <div style={{padding: '72px 68px', fontFamily: FONT.mono, display: 'flex', flexDirection: 'column', gap: 38}}>
                          <div style={{fontSize: 46, fontWeight: 800, color: '#F8FAFC'}}>
                            <span style={{color: props.accent}}>❯ </span>
                            {props.command}
                          </div>
                          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                            <div style={{flex: 1, display: 'flex', gap: 6}}>
                              {Array.from({length: 24}, (_, j) => (
                                <div
                                  key={j}
                                  style={{
                                    flex: 1,
                                    height: 42,
                                    borderRadius: 6,
                                    background: j < Math.round(renderProg * 24) ? props.accent : 'rgba(255,255,255,0.1)',
                                  }}
                                />
                              ))}
                            </div>
                            <span style={{fontSize: 42, fontWeight: 900, color: props.accent}}>
                              {Math.round(renderProg * 100)}%
                            </span>
                          </div>
                          <div style={{fontSize: 34, fontWeight: 700, color: '#4ADE80'}}>{props.logLine1}</div>
                          <div style={{fontSize: 34, fontWeight: 700, color: '#7DD3FC'}}>{props.logLine2}</div>
                        </div>
                      )}

                      {i === 2 && (
                        <div style={{padding: '76px 68px', fontFamily: FONT.mono, display: 'flex', flexDirection: 'column', gap: 40}}>
                          <div style={{fontSize: 46, fontWeight: 800, color: '#F8FAFC'}}>
                            <span style={{color: props.accent}}>❯ </span>
                            {props.outputCmd}
                          </div>
                          <div style={{fontSize: 36, fontWeight: 700, color: '#CBD5E1'}}>{props.outLine1}</div>
                          <div style={{fontSize: 36, fontWeight: 700, color: '#CBD5E1'}}>{props.outLine2}</div>
                          <div
                            style={{
                              marginTop: 12,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 26,
                              transform: `scale(${mix(0.9, 1, readyPop).toFixed(3)})`,
                              transformOrigin: 'left center',
                            }}
                          >
                            <div
                              style={{
                                padding: '12px 28px',
                                borderRadius: 14,
                                background: props.accent,
                                color: '#0F172A',
                                fontSize: 36,
                                fontWeight: 900,
                                boxShadow: `0 0 ${(44 * readyGlow).toFixed(0)}px ${alpha(props.accent, 0.58 * readyGlow)}`,
                              }}
                            >
                              {props.outputBadge}
                            </div>
                            <span
                              style={{
                                fontSize: 46,
                                fontWeight: 900,
                                color: props.accent,
                                textShadow: glow(props.accent, 0.55 * readyGlow),
                              }}
                            >
                              {props.outputFile}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </SpeedBlur>
      </BreathStage>
    </AbsoluteFill>
  );
};

export const terminal3dFlythroughCard: CardDefinition<typeof terminal3dFlythroughSchema> = {
  meta: terminal3dFlythroughMeta,
  Component: Terminal3dFlythroughCard,
};
