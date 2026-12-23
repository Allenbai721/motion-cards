import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BreathStage} from '../../assets/lib/look';
import {
  EASE,
  at30fps,
  mix,
  ramp,
  velocity,
  whipBrakeProgress,
} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, SpeedBlur, alpha, softShadow} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  sliderBeforeAfterScrubMeta,
  sliderBeforeAfterScrubSchema,
  type SliderBeforeAfterScrubProps,
} from './meta';

const STORM_BARS = [92, 88, 95, 76, 98, 84, 96, 91, 89, 99, 86, 94, 97, 82, 95, 90, 98, 87, 94, 92];

const posAt = (f: number): number => {
  if (f < 30) return mix(12, 8.5, ramp(f, 20, 10, EASE.smooth));
  if (f < 48) return mix(8.5, 93, ramp(f, 30, 18, EASE.out));
  if (f < 88) return 91;
  return mix(91, 56, ramp(f, 88, 42, EASE.smooth));
};

export const SliderBeforeAfterScrubCard: React.FC<SliderBeforeAfterScrubProps> = ({
  beforeTag,
  beforeTitle,
  beforeRate,
  beforeUnit,
  afterTag,
  afterTitle,
  afterSub,
  afterRate,
  afterUnit,
  danger,
  accent,
  muted,
}) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, width, height, isPortrait} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 145;

  const inXAt = (f: number) => width * (1 - whipBrakeProgress(f / 14));
  const enterX = inXAt(frame);
  const enterV = frame < 24 ? velocity(inXAt, frame) : 0;

  const p = posAt(frame);
  const splitX = (p / 100) * width;
  const vx = velocity((f) => (posAt(f) / 100) * width, frame);
  const afterNum =
    frame < 36 ? afterRate : Math.round(mix(Math.max(0, afterRate - 14), afterRate, ramp(frame, 36, 30, EASE.out)));

  return (
    <AbsoluteFill style={{background: '#060A13', overflow: 'hidden'}}>
      <AudioCueTrack cues={sliderBeforeAfterScrubMeta.sfxCues} muted={muted} />

      <SpeedBlur vx={enterV} amount={0.14} max={40}>
        <AbsoluteFill style={{transform: `translateX(${enterX.toFixed(1)}px)`}}>
          {/* BEFORE right/bottom storm layer (solid opaque background) */}
          <AbsoluteFill
            style={{
              background: 'linear-gradient(155deg, #240912 0%, #12060B 55%, #070306 100%)',
            }}
          >
            <BreathStage seed={61} zoom={0.02} accent={danger} accent2="#F97316" dust={18} vignette={0.48}>
              <div
                style={{
                  position: 'absolute',
                  ...(isPortrait
                    ? {left: 64, right: 160, top: 380}
                    : {left: width * 0.605, right: 70, top: 170}),
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '10px 24px',
                    borderRadius: 99,
                    background: alpha(danger, 0.18),
                    border: `1.5px solid ${alpha(danger, 0.62)}`,
                    fontFamily: FONT.mono,
                    fontSize: isPortrait ? 28 : 30,
                    fontWeight: 800,
                    color: '#FDA4AF',
                  }}
                >
                  {beforeTag}
                </div>
                <div
                  style={{
                    marginTop: 28,
                    fontFamily: FONT.mono,
                    fontSize: isPortrait ? 44 : 48,
                    fontWeight: 900,
                    color: '#FFE4E6',
                    wordBreak: 'break-word',
                  }}
                >
                  {beforeTitle}
                </div>
                <div
                  style={{
                    marginTop: 44,
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: isPortrait ? 8 : 11,
                    height: isPortrait ? 220 : 250,
                    width: '100%',
                    maxWidth: 620,
                  }}
                >
                  {STORM_BARS.slice(0, isPortrait ? 14 : 20).map((h, i) => {
                    const jitter = 0.85 + 0.15 * Math.sin(frame * 0.45 + i * 1.7);
                    return (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: `${Math.round(h * jitter)}%`,
                          borderRadius: '6px 6px 2px 2px',
                          background: `linear-gradient(180deg, ${danger}, rgba(136,19,55,0.4))`,
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{marginTop: 34, display: 'flex', alignItems: 'baseline', gap: 18}}>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: isPortrait ? 116 : 132,
                      fontWeight: 900,
                      color: danger,
                      lineHeight: 0.9,
                    }}
                  >
                    {beforeRate}
                  </span>
                  <span style={{fontFamily: FONT.sans, fontSize: 34, fontWeight: 700, color: '#FDA4AF'}}>
                    {beforeUnit}
                  </span>
                </div>
              </div>
            </BreathStage>
          </AbsoluteFill>

          {/* AFTER clipped left reveal layer (solid emerald-slate background) */}
          <AbsoluteFill
            style={{
              clipPath: `inset(0 ${width - splitX}px 0 0)`,
              background: 'linear-gradient(155deg, #06211B 0%, #051319 55%, #03080D 100%)',
            }}
          >
            <BreathStage seed={62} zoom={0.024} accent={accent} accent2="#38BDF8" dust={20} vignette={0.48}>
              <div
                style={{
                  position: 'absolute',
                  ...(isPortrait
                    ? {left: 64, width: width - 224, top: 380}
                    : {left: 96, width: width * 0.48, top: 170}),
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '10px 24px',
                    borderRadius: 99,
                    background: alpha(accent, 0.18),
                    border: `1.5px solid ${alpha(accent, 0.62)}`,
                    fontFamily: FONT.mono,
                    fontSize: isPortrait ? 28 : 30,
                    fontWeight: 800,
                    color: '#86EFAC',
                  }}
                >
                  {afterTag}
                </div>
                <div
                  style={{
                    marginTop: 28,
                    fontFamily: FONT.sans,
                    fontSize: isPortrait ? 52 : 62,
                    fontWeight: 900,
                    color: '#F0FDF4',
                    lineHeight: 1.12,
                    wordBreak: 'break-word',
                  }}
                >
                  {afterTitle}
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT.mono,
                    fontSize: isPortrait ? 28 : 32,
                    color: '#4ADE80',
                    wordBreak: 'break-word',
                  }}
                >
                  {afterSub}
                </div>
                <div style={{marginTop: 58, display: 'flex', alignItems: 'baseline', gap: 20}}>
                  <span
                    style={{
                      fontFamily: FONT.mono,
                      fontSize: isPortrait ? 156 : 204,
                      fontWeight: 900,
                      color: '#4ADE80',
                      lineHeight: 0.9,
                      textShadow: `0 0 60px ${alpha(accent, 0.5)}`,
                    }}
                  >
                    {afterNum}%
                  </span>
                  <span style={{fontFamily: FONT.sans, fontSize: 38, fontWeight: 800, color: '#DCFCE7'}}>
                    {afterUnit}
                  </span>
                </div>
              </div>
            </BreathStage>
          </AbsoluteFill>

          {/* Scrub handle with directional SpeedBlur */}
          <SpeedBlur vx={vx} amount={0.1} max={18}>
            <div
              style={{
                position: 'absolute',
                left: splitX - 3,
                top: 0,
                bottom: 0,
                width: 6,
                background: '#FFFFFF',
                boxShadow: `0 0 28px ${alpha(accent, 0.85)}`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: splitX - 38,
                top: height * 0.45 - 38,
                width: 76,
                height: 76,
                borderRadius: 38,
                background: '#0B1120',
                border: '3px solid #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4ADE80',
                fontFamily: FONT.mono,
                fontSize: 32,
                fontWeight: 900,
                boxShadow: softShadow(20, {color: '#000000', strength: 1.8}),
              }}
            >
              ↔
            </div>
          </SpeedBlur>
        </AbsoluteFill>
      </SpeedBlur>
    </AbsoluteFill>
  );
};

export const sliderBeforeAfterScrubCard: CardDefinition<typeof sliderBeforeAfterScrubSchema> = {
  meta: sliderBeforeAfterScrubMeta,
  Component: SliderBeforeAfterScrubCard,
};
