import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LOOKS, Stage, TextReveal, typeStyle} from '../../assets/lib/look';
import {EASE, at30fps, mix, ramp} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, Vignette, alpha, softShadow} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  crashZoomUiFocusMeta,
  crashZoomUiFocusSchema,
  type CrashZoomUiFocusProps,
} from './meta';

const L = LOOKS.porcelain;
const UP = '#0f9d76';

const WIN = {x: 140, y: 86, w: 1640, h: 890};
const CHROME = 52;
const WIN_R = 20;
const WIN_C = {x: WIN.x + WIN.w / 2, y: WIN.y + WIN.h / 2};
const CARD = {x: 936, y: 244, w: 774, h: 520};
const TARGET = {cx: CARD.x + CARD.w / 2, cy: CARD.y + CARD.h / 2};
const CARD_R = 16;

const PUSH = 34;
const HIT = 40;
const PEAK = 1.64;
const REST = 1.52;
const SHIFT = 50;
const CARD_X_END = 665;
const SHUTTER = 0.55;

const camAt = (f: number) => {
  const settle = ramp(f, 0, 28, EASE.smooth);
  const wind = ramp(f, 28, 6, EASE.smooth);
  const z0 = mix(0.84, 0.87, settle) * mix(1, 0.96, wind);
  const tilt0 = mix(11, 8.5, settle) + 1.5 * wind;
  const wideSx = 960 + (TARGET.cx - WIN_C.x) * z0;
  const wideSy = 515 + (TARGET.cy - WIN_C.y) * z0;

  let zoom = z0;
  let k = 0;
  if (f >= PUSH && f < HIT) {
    const p = ramp(f, PUSH, HIT - PUSH, EASE.exit);
    zoom = Math.exp(mix(Math.log(z0), Math.log(PEAK), p));
    k = p;
  } else if (f >= HIT) {
    const t = f - HIT;
    zoom = REST + (PEAK - REST) * Math.exp(-t / 2.2) * Math.cos((Math.PI * t) / 5.2);
    zoom *= 1 + 0.015 * ramp(f, 92, 50, EASE.smooth);
    k = 1;
  }
  const tilt = f >= PUSH ? tilt0 * (1 - ramp(f, PUSH, HIT - PUSH, EASE.exit)) : tilt0;
  const shift = ramp(f, SHIFT, 22, EASE.swift);
  const sx = mix(wideSx, mix(960, CARD_X_END, shift), k);
  const sy = mix(wideSy, 505, k);
  return {zoom, sx, sy, tilt};
};

const samplesAt = (f: number) => {
  const a = camAt(f);
  const b = camAt(f - SHUTTER);
  const edge =
    Math.abs(a.zoom - b.zoom) * 1000 +
    Math.hypot(a.sx - b.sx, a.sy - b.sy) +
    Math.abs(a.tilt - b.tilt) * 28;
  return Math.max(1, Math.min(14, Math.ceil(edge / 10)));
};

const World: React.FC<{
  f: number;
  lift: number;
  lock: number;
  breath: number;
  props: CrashZoomUiFocusProps;
}> = ({f, lift, lock, breath, props}) => {
  const {zoom, sx, sy, tilt} = camAt(f);
  const accent = props.accent;
  const tx = sx - TARGET.cx * zoom;
  const ty = sy - TARGET.cy * zoom;
  const pad = mix(150, 14, lock) + 8 * breath;
  const sw = 3 / zoom;
  const arm = 36 / Math.max(1, zoom * 0.72);
  const bx = CARD.x - pad;
  const by = CARD.y - pad;
  const bw = CARD.w + pad * 2;
  const bh = CARD.h + pad * 2;
  const tilted = tilt > 0.01;
  const switchOn = ramp(f, HIT + 1, 14, EASE.snappy);

  return (
    <AbsoluteFill style={tilted ? {perspective: 2600, perspectiveOrigin: '50% 42%'} : undefined}>
      <AbsoluteFill
        style={tilted ? {transform: `rotateX(${tilt.toFixed(3)}deg)`, transformOrigin: '50% 60%'} : undefined}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            transformOrigin: '0 0',
            transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(5)})`,
          }}
        >
          {/* Desktop window */}
          <div
            style={{
              position: 'absolute',
              left: WIN.x,
              top: WIN.y,
              width: WIN.w,
              height: WIN.h,
              borderRadius: WIN_R,
              overflow: 'hidden',
              background: '#ffffff',
              border: `1.5px solid ${L.line}`,
              boxShadow: `inset 0 1.5px 0 #ffffff, ${softShadow(36, {color: L.shadow, strength: 1.1})}`,
            }}
          >
            <div
              style={{
                height: CHROME,
                background: 'linear-gradient(180deg, #f8fafd, #eef2f8)',
                borderBottom: `1px solid ${L.line}`,
                display: 'flex',
                alignItems: 'center',
                padding: '0 22px',
                gap: 10,
              }}
            >
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
                <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
              ))}
              <div
                style={{
                  marginLeft: 'auto',
                  marginRight: 'auto',
                  padding: '5px 26px',
                  borderRadius: 10,
                  background: '#ffffff',
                  border: `1px solid ${L.line}`,
                  fontFamily: FONT.sans,
                  fontSize: 15,
                  fontWeight: 600,
                  color: L.ink2,
                }}
              >
                {props.windowTitle}
              </div>
              <div style={{width: 58}} />
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '736px 1fr', height: WIN.h - CHROME, background: '#f7f9fc'}}>
              {/* Left pane */}
              <div style={{background: '#ffffff', borderRight: `1px solid ${L.line}`, display: 'grid', gridTemplateColumns: '240px 1fr'}}>
                <div style={{background: '#f4f6fa', borderRight: `1px solid ${L.line}`, padding: '18px 12px'}}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: L.ink3,
                      padding: '0 8px 12px',
                      borderBottom: `1px solid ${L.line}`,
                      marginBottom: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{props.appName}</span>
                    <span style={{fontFamily: FONT.mono, color: accent}}>INDEX</span>
                  </div>
                  {[
                    {name: '00-总入口.md', active: true, badge: '地图'},
                    {name: '内容生产线/', badge: '04'},
                    {name: '技能卡片库/', badge: '31'},
                    {name: '  视觉与排版', indent: true, badge: '08'},
                    {name: '  视频与动效', indent: true, badge: '07'},
                    {name: '  自动化脚本', indent: true, badge: '16'},
                    {name: '规范与词库/', badge: '20'},
                  ].map((it) => (
                    <div
                      key={it.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: it.indent ? '7px 10px 7px 22px' : '9px 10px',
                        borderRadius: 8,
                        marginBottom: 3,
                        fontSize: it.indent ? 13.5 : 14.5,
                        fontWeight: it.active ? 700 : 500,
                        background: it.active ? alpha(accent, 0.11) : 'transparent',
                        color: it.active ? accent : it.indent ? L.ink2 : L.ink,
                      }}
                    >
                      <span>{it.name}</span>
                      <span style={{fontSize: 11.5, fontFamily: FONT.mono, color: it.active ? accent : L.ink3}}>
                        {it.badge}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{padding: '26px', display: 'flex', flexDirection: 'column', gap: 14}}>
                  <div style={{fontSize: 13, fontFamily: FONT.mono, color: L.ink3}}>Workspace / Overview</div>
                  <div style={{fontSize: 30, fontWeight: 800, color: L.ink, letterSpacing: '-0.02em'}}>
                    {props.appName}
                  </div>
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      background: alpha(accent, 0.07),
                      borderLeft: `3.5px solid ${accent}`,
                      fontSize: 15,
                      color: L.ink,
                      lineHeight: 1.5,
                    }}
                  >
                    纯文本规范 + 可复用卡片，一键驱动多平台高质量输出。
                  </div>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 6}}>
                    {[
                      {k: '标准文档', v: '69', sub: '纯文本零锁定'},
                      {k: '可复用卡片', v: props.metric, sub: '按场景归档'},
                      {k: '核心工位', v: '07', sub: '全流程闭环'},
                      {k: '质检规则', v: '20', sub: '自动拦截风险'},
                    ].map((s) => (
                      <div key={s.k} style={{padding: '14px 16px', borderRadius: 12, background: L.surface2, border: `1px solid ${L.line}`}}>
                        <div style={{fontSize: 32, fontWeight: 800, color: accent}}>{s.v}</div>
                        <div style={{fontSize: 14, fontWeight: 700, color: L.ink}}>{s.k}</div>
                        <div style={{fontSize: 12.5, color: L.ink3}}>{s.sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right pane header */}
              <div style={{padding: '22px 30px', position: 'relative'}}>
                <div style={{fontSize: 13.5, fontWeight: 700, color: accent, letterSpacing: '0.06em'}}>
                  LIVE INTERACTIVE DEMO
                </div>
                <div style={{fontSize: 26, fontWeight: 800, color: L.ink, marginTop: 2}}>
                  {props.subtitle}
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight dim mask */}
          {lift > 0.001 && (
            <div
              style={{
                position: 'absolute',
                left: CARD.x,
                top: CARD.y,
                width: CARD.w,
                height: CARD.h,
                borderRadius: CARD_R,
                boxShadow: `0 0 0 4000px rgba(235, 241, 250, ${(0.88 * lift).toFixed(3)}), ${softShadow(18 * lift, {color: L.shadow, strength: 1.4})}`,
              }}
            />
          )}

          {/* Hero comparison card */}
          <div
            style={{
              position: 'absolute',
              left: CARD.x,
              top: CARD.y,
              width: CARD.w,
              height: CARD.h,
              borderRadius: CARD_R,
              background: '#ffffff',
              border: `1.5px solid ${lift > 0.05 ? alpha(accent, 0.5) : L.line}`,
              boxShadow:
                lift > 0.001
                  ? `0 0 0 ${(1.5 / zoom).toFixed(2)}px ${alpha(accent, 0.72 * lift)}, 0 0 ${(28 / zoom).toFixed(1)}px ${alpha(accent, 0.28 * lift)}, ${softShadow(16 * lift, {color: L.shadow, strength: 1.1})}`
                  : softShadow(6, {color: L.shadow}),
              padding: '32px 34px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div>
                <div style={{...typeStyle(15, 700, {caps: true}), color: accent, letterSpacing: '0.08em'}}>
                  {props.cardTag}
                </div>
                <div style={{...typeStyle(28, 800), color: L.ink, marginTop: 4}}>
                  {switchOn > 0.5 ? props.cardTitleAfter : props.cardTitleBefore}
                </div>
              </div>
              <div
                style={{
                  padding: '7px 16px',
                  borderRadius: 999,
                  background: switchOn > 0.5 ? alpha(UP, 0.12) : alpha('#e5484d', 0.12),
                  color: switchOn > 0.5 ? UP : '#d93025',
                  fontSize: 16,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {switchOn > 0.5 ? '命中 96%' : '命中 14%'}
              </div>
            </div>

            <div
              style={{
                padding: '16px 20px',
                borderRadius: 12,
                background: '#f4f7fc',
                border: `1px solid ${L.line}`,
                fontSize: 18,
                color: L.ink,
                fontWeight: 600,
              }}
            >
              {props.promptText}
            </div>

            <div
              style={{
                padding: '18px 20px',
                borderRadius: 12,
                background: switchOn > 0.5 ? alpha(UP, 0.08) : alpha('#e5484d', 0.07),
                border: `1.5px solid ${switchOn > 0.5 ? alpha(UP, 0.38) : alpha('#e5484d', 0.32)}`,
                fontSize: 17.5,
                lineHeight: 1.55,
                color: L.ink,
                minHeight: 108,
              }}
            >
              {switchOn > 0.5 ? props.replyAfter : props.replyBefore}
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4}}>
              {[
                {
                  label: '上下文成本',
                  pct: mix(94, 22, switchOn),
                  color: switchOn > 0.5 ? accent : '#e5484d',
                  val: switchOn > 0.5 ? '按需秒读' : '重贴千字',
                },
                {
                  label: '规范命中率',
                  pct: mix(14, 96, switchOn),
                  color: switchOn > 0.5 ? UP : '#e5484d',
                  val: `${Math.round(mix(14, 96, switchOn))}%`,
                },
              ].map((bar) => (
                <div key={bar.label} style={{display: 'flex', alignItems: 'center', gap: 16}}>
                  <div style={{width: 124, fontSize: 15.5, fontWeight: 700, color: L.ink2}}>{bar.label}</div>
                  <div style={{flex: 1, height: 14, borderRadius: 7, background: '#edf1f7', overflow: 'hidden'}}>
                    <div style={{width: `${bar.pct.toFixed(1)}%`, height: '100%', borderRadius: 7, background: bar.color}} />
                  </div>
                  <div style={{width: 88, textAlign: 'right', fontSize: 16, fontWeight: 800, color: bar.color}}>
                    {bar.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lock-on corner brackets */}
          {lock > 0.001 && (
            <svg
              width={bw + 40}
              height={bh + 40}
              viewBox={`${bx - 20} ${by - 20} ${bw + 40} ${bh + 40}`}
              style={{
                position: 'absolute',
                left: bx - 20,
                top: by - 20,
                overflow: 'visible',
                opacity: Math.min(1, lock * 4) * (1 - 0.35 * lift),
              }}
            >
              <g fill="none" stroke={accent} strokeWidth={sw} strokeLinecap="square">
                <path d={`M${bx} ${by + arm} V${by} H${bx + arm}`} />
                <path d={`M${bx + bw - arm} ${by} H${bx + bw} V${by + arm}`} />
                <path d={`M${bx + bw} ${by + bh - arm} V${by + bh} H${bx + bw - arm}`} />
                <path d={`M${bx + arm} ${by + bh} H${bx} V${by + bh - arm}`} />
              </g>
            </svg>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CrashZoomUiFocusCard: React.FC<CrashZoomUiFocusProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useStage();
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 135;

  const lock = ramp(frame, 10, 16, EASE.snappy);
  const breath = ramp(frame, 28, 6, EASE.smooth) * (1 - ramp(frame, PUSH, 4, EASE.exit));
  const lift = ramp(frame, HIT + 1, 16, EASE.out);
  const flash = frame >= HIT ? Math.exp(-(frame - HIT) / 3) : 0;
  const n = frame >= PUSH && frame <= HIT + 1 ? samplesAt(frame) : 1;
  const callout = frame >= 52;
  const scrim = ramp(frame, 52, 14, EASE.out);
  const cam = camAt(frame);
  const scrimX = cam.sx + (CARD.w / 2) * cam.zoom + 60;

  return (
    <Stage look={L} keyLight={{x: 0.5, y: 0.0}} fill={{x: 0.85, y: 0.95}} vignette={0.1} grain={0.02}>
      <AudioCueTrack cues={crashZoomUiFocusMeta.sfxCues} muted={props.muted} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 46% 52% at 50% 48%, ${alpha(props.accent, 0.1)}, transparent 70%)`,
        }}
      />
      {n > 1 ? (
        Array.from({length: n}, (_, i) => (
          <AbsoluteFill key={i} style={{opacity: 1 / (i + 1)}}>
            <World f={frame - (SHUTTER * i) / (n - 1)} lift={lift} lock={lock} breath={breath} props={props} />
          </AbsoluteFill>
        ))
      ) : (
        <World f={frame} lift={lift} lock={lock} breath={breath} props={props} />
      )}

      {flash > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse 55% 60% at 50% 50%, ${alpha(props.accent, 0.22 * flash)}, transparent 75%)`,
          }}
        />
      )}

      {callout && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: scrim,
              background: `linear-gradient(90deg, ${alpha('#f4f7fc', 0)} ${(scrimX - 40).toFixed(1)}px, ${alpha('#f4f7fc', 0.96)} ${(scrimX + 50).toFixed(1)}px, #f4f7fc 100%)`,
            }}
          />
          <div style={{position: 'absolute', left: 1340, top: 220, width: 520, color: L.ink, opacity: scrim}}>
            <div
              style={{
                ...typeStyle(22, 700, {caps: true}),
                letterSpacing: '0.14em',
                color: props.accent,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span style={{width: 10, height: 10, borderRadius: 5, background: props.accent}} />
              {props.appName}
            </div>
            <div
              style={{
                ...typeStyle(160, 800),
                letterSpacing: '-0.04em',
                marginTop: 18,
                color: props.accent,
                display: 'flex',
                alignItems: 'baseline',
                gap: 16,
              }}
            >
              <TextReveal text={props.metric} by="char" variant="rise" start={18} each={14} gap={2} ease={EASE.snappy} />
              <span style={{fontSize: 52, fontWeight: 800, color: L.ink, letterSpacing: '0em', lineHeight: 1}}>
                {props.unit}
              </span>
            </div>
            <div
              style={{
                height: 2,
                width: 420,
                marginTop: 18,
                background: alpha(L.ink, 0.14),
                transform: `scaleX(${ramp(frame, 64, 20, EASE.snappy).toFixed(4)})`,
                transformOrigin: '0 50%',
              }}
            />
            <div style={{...typeStyle(44, 800), marginTop: 24, color: L.ink}}>{props.title}</div>
            <div style={{...typeStyle(30, 600), color: L.ink2, marginTop: 14}}>{props.subtitle}</div>
          </div>
        </>
      )}
      <Vignette strength={0.08} inner={0.5} color={L.shadow} cy={0.5} />
    </Stage>
  );
};

export const crashZoomUiFocusCard: CardDefinition<typeof crashZoomUiFocusSchema> = {
  meta: crashZoomUiFocusMeta,
  Component: CrashZoomUiFocusCard,
};
