import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LOOKS, Stage, typeStyle} from '../../assets/lib/look';
import {EASE, at30fps, bezier, mix, ramp, velocity} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, SpeedBlur, alpha, softShadow} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  typeFilterSpotlightMeta,
  typeFilterSpotlightSchema,
  type TypeFilterSpotlightProps,
} from './meta';

const L = LOOKS.porcelain;
const GRID_X = 240;
const GRID_Y = 266;
const COL_W = 342;
const ROW_H = 198;
const GAP = 24;
const SEARCH = {x: 240, y: 158, w: 1440, h: 68};

const posOf = (idx: number) => ({
  x: GRID_X + (idx % 4) * (COL_W + GAP),
  y: GRID_Y + Math.floor(idx / 4) * (ROW_H + GAP),
});

const TO = posOf(0);
const CLICK_C = {x: TO.x + COL_W / 2, y: TO.y + ROW_H / 2};
const CAM_EASE = bezier(0.33, 0, 0.15, 1);

export const TypeFilterSpotlightCard: React.FC<TypeFilterSpotlightProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 200;
  const ACC = props.accent;
  const targetIdx = Math.min(props.items.length - 1, Math.max(0, props.targetIndex));
  const FROM = posOf(targetIdx);

  const TYPE_START = 14;
  const TYPE_STEP = Math.max(2, Math.min(3.4, 42 / Math.max(1, props.query.length)));
  const TYPE_END = TYPE_START + props.query.length * TYPE_STEP;
  const FILTER_START = TYPE_END + 14;
  const CLICK = Math.min(142, FILTER_START + 44);

  const camAt = (f: number) => {
    let cx = 760;
    let cy = 205;
    let z = 1.62;
    const p1 = ramp(f, TYPE_END + 6, 22, CAM_EASE);
    cx = mix(cx, 960, p1);
    cy = mix(cy, 515, p1);
    z = mix(z, 1.0, p1);
    const p2 = ramp(f, CLICK + 10, 24, CAM_EASE);
    cx = mix(cx, CLICK_C.x + 340, p2);
    cy = mix(cy, CLICK_C.y + 40, p2);
    z = mix(z, 1.24, p2);
    return {cx, cy, z};
  };

  const cam = camAt(frame);
  const typedCount =
    frame < TYPE_START
      ? 0
      : Math.min(props.query.length, Math.floor((frame - TYPE_START) / TYPE_STEP) + 1);
  const caretOn =
    frame >= TYPE_START - 4 &&
    frame <= CLICK + 4 &&
    (frame <= TYPE_END + 12 || Math.floor(frame / 8) % 2 === 0);
  const focus = Math.max(
    0,
    Math.min(1, ramp(frame, 6, 8, EASE.out) * (1 - ramp(frame, CLICK + 4, 10, EASE.out))),
  );

  const slideAt = (f: number) => ramp(f, FILTER_START, 18, bezier(0.35, 0, 0.2, 1));
  const slideT = slideAt(frame);
  const slideVy = velocity((f) => (TO.y - FROM.y) * slideAt(f), frame);

  const ptrT = ramp(frame, FILTER_START + 14, 26, bezier(0.45, 0, 0.2, 1));
  const ptrX = mix(1320, CLICK_C.x, ptrT);
  const ptrY = mix(220, CLICK_C.y, ptrT) + Math.sin(ptrT * Math.PI) * 58;
  const ptrO = ramp(frame, FILTER_START + 10, 10, EASE.out) * (1 - ramp(frame, CLICK + 12, 10, EASE.out));
  const ptrPress =
    frame >= CLICK - 2 && frame <= CLICK + 8
      ? frame < CLICK + 1
        ? mix(1, 0.84, ramp(frame, CLICK - 2, 3, EASE.swift))
        : mix(0.84, 1, ramp(frame, CLICK + 1, 6, EASE.out))
      : 1;

  const selected = frame >= CLICK + 2;

  return (
    <AbsoluteFill style={{background: L.bg[1]}}>
      <AudioCueTrack cues={typeFilterSpotlightMeta.sfxCues} muted={props.muted} />
      <Stage look={L} keyLight={{x: 0.5, y: 0.0}} vignette={0.08} grain={0.02} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: `translate(${(960 - cam.cx * cam.z).toFixed(2)}px, ${(515 - cam.cy * cam.z).toFixed(2)}px) scale(${cam.z.toFixed(5)})`,
        }}
      >
        <div style={{position: 'absolute', left: GRID_X, top: 76, right: 240, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
          <div style={{...typeStyle(42, 800), color: L.ink}}>{props.title}</div>
          <div style={{...typeStyle(22, 700), color: ACC, fontFamily: FONT.mono}}>{props.badge}</div>
        </div>

        {/* Search box */}
        <div
          style={{
            position: 'absolute',
            left: SEARCH.x,
            top: SEARCH.y,
            width: SEARCH.w,
            height: SEARCH.h,
            borderRadius: 16,
            background: '#ffffff',
            border: `1.5px solid ${focus > 0.1 ? ACC : L.line}`,
            boxShadow:
              focus > 0.05
                ? `0 0 0 5px ${alpha(ACC, 0.14 * focus)}, ${softShadow(10, {color: L.shadow})}`
                : softShadow(4, {color: L.shadow}),
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            gap: 16,
          }}
        >
          <span style={{fontSize: 26, color: L.ink3}}>⌘</span>
          <span style={{fontSize: 28, fontWeight: 700, fontFamily: FONT.mono, color: typedCount ? L.ink : L.ink3}}>
            {typedCount ? props.query.slice(0, typedCount) : '输入关键词筛选...'}
          </span>
          {caretOn && <span style={{width: 3, height: 32, borderRadius: 2, background: ACC}} />}
          <span style={{marginLeft: 'auto', padding: '6px 14px', borderRadius: 10, background: L.surface2, color: L.ink2, fontSize: 18, fontWeight: 700}}>
            {frame >= FILTER_START ? `命中 1 / ${props.items.length}` : `${props.items.length} 项`}
          </span>
        </div>

        {/* Non-target cards sink & blur out */}
        {props.items.map((c, i) => {
          if (i === targetIdx) return null;
          const p = posOf(i);
          const outCue = FILTER_START + (i < targetIdx ? i : i - 1) * 1.4;
          if (frame >= outCue + 12) return null;
          const outT = ramp(frame, outCue, 12, EASE.smooth);
          return (
            <div
              key={`${c.name}-${i}`}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                width: COL_W,
                height: ROW_H,
                borderRadius: 18,
                background: '#ffffff',
                border: `1.5px solid ${L.line}`,
                padding: '24px 26px',
                transform: `translate3d(0, ${(14 * outT).toFixed(1)}px, 0) scale(${(1 - 0.03 * outT).toFixed(4)})`,
                opacity: 1 - outT,
                filter: outT > 0.05 ? `blur(${(2 * outT).toFixed(2)}px)` : undefined,
                boxShadow: softShadow(4, {color: L.shadow}),
              }}
            >
              <span style={{display: 'inline-block', padding: '4px 12px', borderRadius: 8, background: L.surface2, color: L.ink2, fontSize: 15, fontWeight: 700}}>
                {c.cat}
              </span>
              <div style={{...typeStyle(28, 800), color: L.ink, marginTop: 18}}>{c.name}</div>
              <div style={{...typeStyle(20, 500), color: L.ink3, marginTop: 8}}>{c.desc}</div>
            </div>
          );
        })}

        {/* Target card slides to slot 0 with vertical SpeedBlur */}
        {(() => {
          const target = props.items[targetIdx];
          const dx = (TO.x - FROM.x) * slideT;
          const dy = (TO.y - FROM.y) * slideT;
          const fl = Math.sin(slideT * Math.PI);
          return (
            <SpeedBlur vx={0} vy={slideVy} amount={0.04} max={7} style={{zIndex: 4}}>
              <div
                style={{
                  position: 'absolute',
                  left: FROM.x,
                  top: FROM.y,
                  width: COL_W,
                  height: ROW_H,
                  borderRadius: 18,
                  background: '#ffffff',
                  border: selected ? `3px solid ${ACC}` : `1.5px solid ${slideT > 0.1 ? ACC : L.line}`,
                  padding: '24px 26px',
                  transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${(1 + 0.05 * fl + (selected ? 0.02 : 0)).toFixed(4)})`,
                  boxShadow: selected
                    ? `0 0 0 6px ${alpha(ACC, 0.14)}, ${softShadow(20, {color: ACC, strength: 1.0})}`
                    : softShadow(6 + 22 * fl, {color: L.shadow, strength: 1.1}),
                }}
              >
                <span style={{display: 'inline-block', padding: '4px 12px', borderRadius: 8, background: alpha(ACC, 0.12), color: ACC, fontSize: 15, fontWeight: 800}}>
                  {target.cat}
                </span>
                <div style={{...typeStyle(29, 800), color: L.ink, marginTop: 18}}>{target.name}</div>
                <div style={{...typeStyle(20, 600), color: L.ink2, marginTop: 8}}>{target.desc}</div>
              </div>
            </SpeedBlur>
          );
        })()}

        {/* Detail card slides out beside target after click */}
        {selected && (
          <div
            style={{
              position: 'absolute',
              left: TO.x + COL_W + 40,
              top: TO.y,
              width: 660,
              height: ROW_H,
              borderRadius: 18,
              background: '#ffffff',
              border: `1.5px solid ${alpha(ACC, 0.35)}`,
              boxShadow: softShadow(16, {color: L.shadow}),
              padding: '26px 30px',
              opacity: ramp(frame, CLICK + 4, 14, EASE.out),
              transform: `translateX(${((1 - ramp(frame, CLICK + 4, 14, EASE.snappy)) * 24).toFixed(1)}px)`,
            }}
          >
            <div style={{...typeStyle(18, 800), color: ACC, fontFamily: FONT.mono}}>{props.detailTag}</div>
            <div style={{...typeStyle(28, 800), color: L.ink, marginTop: 10}}>{props.detailTitle}</div>
            <div style={{...typeStyle(20, 500), color: L.ink2, marginTop: 12}}>{props.detailDesc}</div>
          </div>
        )}

        {/* Double ripple on click */}
        {[0, 1].map((r) => {
          const st = CLICK + r * 3;
          if (frame < st || frame > st + 14) return null;
          const t = ramp(frame, st, 14, EASE.out);
          const rad = mix(16, r === 0 ? 58 : 88, t);
          return (
            <div
              key={r}
              style={{
                position: 'absolute',
                left: CLICK_C.x - rad,
                top: CLICK_C.y - rad,
                width: rad * 2,
                height: rad * 2,
                borderRadius: '50%',
                border: `${r === 0 ? 2.5 : 1.5}px solid ${ACC}`,
                opacity: 1 - t,
                zIndex: 8,
              }}
            />
          );
        })}

        {/* Constant-size counter-scaled cursor */}
        {ptrO > 0.01 && (
          <svg
            width={28}
            height={28}
            viewBox="0 0 28 28"
            style={{
              position: 'absolute',
              left: ptrX - 2,
              top: ptrY - 1,
              opacity: ptrO,
              transformOrigin: '2px 1px',
              transform: `scale(${((1 / cam.z) * 1.55 * ptrPress).toFixed(4)})`,
              filter: 'drop-shadow(0 2px 4px rgba(12,26,58,0.3))',
              zIndex: 10,
            }}
          >
            <path d="M2 1 L2 23 L8 17.5 L11.5 25 L15.5 23.2 L12 15.8 L20 15 Z" fill="#17181c" stroke="#ffffff" strokeWidth={1.6} strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const typeFilterSpotlightCard: CardDefinition<typeof typeFilterSpotlightSchema> = {
  meta: typeFilterSpotlightMeta,
  Component: TypeFilterSpotlightCard,
};
