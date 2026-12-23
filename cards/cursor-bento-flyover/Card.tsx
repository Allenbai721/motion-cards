import React, {useId} from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {LOOKS, Stage, typeStyle} from '../../assets/lib/look';
import {EASE, at30fps, bezier, mix, ramp} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, SpeedBlur, alpha, softShadow} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  cursorBentoFlyoverMeta,
  cursorBentoFlyoverSchema,
  type CursorBentoFlyoverProps,
} from './meta';

const L = LOOKS.porcelain;
const UP = '#0f9d76';

const WW = 2400;
const WH = 1500;
const MOD = {
  l1: {x: 60, y: 150, w: 1120, h: 640},
  l2: {x: 1220, y: 150, w: 1120, h: 640},
  l3: {x: 1220, y: 830, w: 1120, h: 640},
  l4: {x: 60, y: 830, w: 1120, h: 640},
};
const center = (m: {x: number; y: number; w: number; h: number}) => ({x: m.x + m.w / 2, y: m.y + m.h / 2});

const CH = {x: 64, y: 196, w: 992, h: 350};
const LY = [0.68, 0.61, 0.56, 0.52, 0.44, 0.46, 0.36, 0.32, 0.25, 0.22, 0.18, 0.12];
const ptX = (i: number) => CH.x + (i / (LY.length - 1)) * CH.w;
const ptY = (i: number) => CH.y + LY[i] * CH.h;
const HOT = 9;

const TARGETS = [
  {x: MOD.l1.x + MOD.l1.w - 100, y: MOD.l1.y + 70},
  {x: MOD.l2.x + ptX(HOT), y: MOD.l2.y + ptY(HOT)},
  {x: MOD.l3.x + MOD.l3.w - 110, y: MOD.l3.y + 228},
  {x: MOD.l4.x + 100, y: MOD.l4.y + 350},
];

const CAMS = [
  {x: WW / 2, y: WH / 2 + 24, s: 0.66},
  {...center(MOD.l1), s: 1.24},
  {...center(MOD.l2), s: 1.24},
  {...center(MOD.l3), s: 1.24},
  {...center(MOD.l4), s: 1.24},
];

const CAM_EASE = bezier(0.55, 0, 0.18, 1);

const smoothPath = (pts: [number, number][]) => {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};
const LINE = smoothPath(LY.map((_, i) => [ptX(i), ptY(i)] as [number, number]));
const BARS_A = [0.28, 0.34, 0.3, 0.38, 0.35, 0.42, 0.39, 0.45, 0.4, 0.48, 0.44, 0.5];
const BARS_B = [0.46, 0.56, 0.62, 0.58, 0.68, 0.74, 0.72, 0.82, 0.85, 0.91, 0.94, 0.98];

const springAt = (f: number, start: number, damping = 16, stiffness = 210) =>
  spring({frame: f - start, fps: 30, config: {damping, stiffness, mass: 1}});

const Module: React.FC<{
  m: {x: number; y: number; w: number; h: number};
  title: string;
  meta: string;
  badge: string;
  accent: string;
  active: number;
  children: React.ReactNode;
}> = ({m, title, meta, badge, accent, active, children}) => (
  <div
    style={{
      position: 'absolute',
      left: m.x,
      top: m.y,
      width: m.w,
      height: m.h,
      borderRadius: 28,
      background: L.surface,
      overflow: 'hidden',
      border: `1.5px solid ${active > 0.01 ? alpha(accent, 0.35 * active) : L.line}`,
      boxShadow: `inset 0 1.5px 0 #ffffff, ${softShadow(6 + 16 * active, {color: L.shadow, strength: 0.9})}`,
    }}
  >
    <div style={{position: 'absolute', left: 64, top: 48, display: 'flex', alignItems: 'center', gap: 16}}>
      <span
        style={{
          padding: '6px 14px',
          borderRadius: 10,
          background: alpha(accent, 0.1),
          color: accent,
          fontSize: 22,
          fontWeight: 800,
          fontFamily: FONT.mono,
        }}
      >
        {badge}
      </span>
      <span style={{...typeStyle(36, 800), color: L.ink}}>{title}</span>
    </div>
    <div style={{position: 'absolute', left: 64, top: 108, ...typeStyle(25, 500), color: L.ink3}}>{meta}</div>
    {children}
  </div>
);

const Cursor: React.FC<{press: number}> = ({press}) => (
  <svg
    viewBox="0 0 24 24"
    width={40}
    height={40}
    style={{
      position: 'absolute',
      left: -3,
      top: -2,
      overflow: 'visible',
      filter: 'drop-shadow(0 2px 2px rgba(12,26,58,0.35)) drop-shadow(0 8px 12px rgba(12,26,58,0.25))',
      transform: `scale(${(1 - 0.16 * press).toFixed(3)})`,
      transformOrigin: '3px 2px',
    }}
  >
    <path
      d="M4.5 2.5 L4.5 19.2 L8.9 15 L11.9 21.6 L14.9 20.3 L11.9 13.8 L18.2 13.4 Z"
      fill="#0d1324"
      stroke="#ffffff"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
);

const Toggle: React.FC<{on: number; accent: string}> = ({on, accent}) => (
  <div style={{position: 'relative', width: 92, height: 54, borderRadius: 27, background: '#d5dbe6'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 27, background: accent, opacity: Math.min(1, Math.max(0, on))}} />
    <div
      style={{
        position: 'absolute',
        top: 5,
        left: 5 + 38 * on,
        width: 44,
        height: 44,
        borderRadius: 22,
        background: '#ffffff',
        boxShadow: '0 2px 6px rgba(12,26,58,0.25)',
      }}
    />
  </div>
);

export const CursorBentoFlyoverCard: React.FC<CursorBentoFlyoverProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useStage();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const areaGradId = `cbf-area-${uid}`;
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 240;
  const ACC = props.accent;

  const LEG0 = 26;
  const BACK = 206;
  const LEG = (BACK - LEG0) / 4;
  const legStart = (k: number) => LEG0 + k * LEG;
  const clickAt = (k: number) => legStart(k) + LEG * 0.34;

  const camAt = (f: number) => {
    let {x, y, s} = CAMS[0];
    s *= mix(0.93, 1, ramp(f, 0, 22, EASE.snappy));
    let hop = 0;
    for (let k = 0; k < 4; k++) {
      const u = ramp(f, legStart(k) + 2, 22, CAM_EASE);
      const to = CAMS[k + 1];
      x = mix(x, to.x, u);
      y = mix(y, to.y, u);
      s = mix(s, to.s, u);
      if (k > 0 && u > 0 && u < 1) hop = 0.08 * Math.sin(Math.PI * u);
    }
    const b = ramp(f, BACK, 24, EASE.smooth);
    x = mix(x, CAMS[0].x, b);
    y = mix(y, CAMS[0].y, b);
    s = mix(s, CAMS[0].s, b);
    s *= (1 - hop) * (1 + 0.01 * ramp(f, BACK + 16, 20, EASE.smooth));
    return {x, y, s};
  };

  const cursorAt = (f: number) => {
    let x = WW / 2 + 40;
    let y = WH / 2 + 60;
    for (let k = 0; k < 4; k++) {
      const u = ramp(f, legStart(k), 16, EASE.swift);
      const to = TARGETS[k];
      const dx = to.x - x;
      const dy = to.y - y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const bow = Math.sin(Math.PI * u) * Math.min(90, len * 0.12);
      x = mix(x, to.x, u) + (-dy / len) * bow;
      y = mix(y, to.y, u) + (dx / len) * bow;
    }
    return {x, y};
  };

  const resp = (k: number, dur = 16, ease = EASE.snappy) => ramp(frame, clickAt(k) + 2, dur, ease);

  const cam = camAt(frame);
  const scr = (f: number) => {
    const c = camAt(f);
    return {x: 960 - c.x * c.s, y: 515 - c.y * c.s};
  };
  const a = scr(frame + 0.5);
  const b = scr(frame - 0.5);
  const cur = cursorAt(frame);
  const cx = 960 + (cur.x - cam.x) * cam.s;
  const cy = 515 + (cur.y - cam.y) * cam.s;

  let press = 0;
  let ripple = -1;
  for (let k = 0; k < 4; k++) {
    const pf = frame - clickAt(k);
    if (pf > -2 && pf < 8) {
      press = Math.max(press, pf < 1 ? ramp(pf, -2, 3, EASE.swift) : 1 - ramp(pf, 1, 6, EASE.overshoot));
    }
    if (pf >= 0 && pf < 18) ripple = pf / 18;
  }

  const r0 = resp(0);
  const sel0 = ramp(frame, clickAt(0), 8, EASE.snappy);
  const r1 = resp(1);
  const tip1 = frame < clickAt(1) + 2 ? 0 : springAt(frame, clickAt(1) + 2, 14, 210);
  const guide1 = resp(1, 14, EASE.snappy);
  const on2 = frame < clickAt(2) + 1 ? 0 : springAt(frame, clickAt(2) + 1, 16, 240);
  const roll2 = resp(2, 22, EASE.out);
  const r3 = resp(3, 14);
  const tick3 = resp(3, 14, EASE.out);

  const hx = ptX(HOT);
  const hy = ptY(HOT);
  const base = CH.y + CH.h;
  const intro = ramp(frame, 0, 12, EASE.out);

  return (
    <AbsoluteFill style={{background: L.bg[1]}}>
      <AudioCueTrack cues={cursorBentoFlyoverMeta.sfxCues} muted={props.muted} />
      <Stage look={L} keyLight={{x: 0.5, y: -0.1}} fill={{x: 0.1, y: 1}} vignette={0.08} grain={0.02} />
      <SpeedBlur vx={a.x - b.x} vy={a.y - b.y} amount={0.08} max={8}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: WW,
            height: WH,
            transformOrigin: '0 0',
            transform: `translate(${(960 - cam.x * cam.s).toFixed(2)}px, ${(515 - cam.y * cam.s).toFixed(2)}px) scale(${cam.s.toFixed(5)})`,
            opacity: intro,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: -40,
              top: -30,
              width: WW + 80,
              height: WH + 60,
              borderRadius: 48,
              background: 'linear-gradient(180deg, #f4f7fb, #ebf0f7)',
              border: `1.5px solid ${L.line}`,
              boxShadow: `inset 0 2px 0 #ffffff, ${softShadow(40, {color: L.shadow, strength: 1.0})}`,
            }}
          />

          <div style={{position: 'absolute', left: 60, top: 38, right: 60, height: 74, display: 'flex', alignItems: 'center'}}>
            <div style={{width: 52, height: 52, borderRadius: 14, background: ACC, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 22, fontFamily: FONT.mono}}>
              {props.boardMark}
            </div>
            <div style={{marginLeft: 18, ...typeStyle(36, 800), color: L.ink}}>{props.boardTitle}</div>
            <div style={{marginLeft: 'auto', display: 'flex', gap: 12}}>
              {props.tabLabels.map((t, i) => {
                const isAct = frame >= legStart(i) && frame < (i < 3 ? legStart(i + 1) : BACK);
                return (
                  <div
                    key={t}
                    style={{
                      height: 52,
                      padding: '0 24px',
                      borderRadius: 14,
                      display: 'flex',
                      alignItems: 'center',
                      ...typeStyle(24, isAct ? 700 : 550),
                      color: isAct ? ACC : L.ink3,
                      background: isAct ? '#ffffff' : 'transparent',
                      boxShadow: isAct ? softShadow(4, {color: L.shadow}) : undefined,
                    }}
                  >
                    {t}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Module 1: Switch + rolling % + rising bars */}
          <Module m={MOD.l1} badge="L1" title={props.m1Title} meta={props.m1Meta} accent={ACC} active={r0}>
            <div style={{position: 'absolute', right: 44, top: 44, width: 320, height: 56, borderRadius: 14, background: L.surface2, border: `1.5px solid ${L.line}`}}>
              <div style={{position: 'absolute', top: 5, left: 5 + mix(0, 156, sel0), width: 154, height: 44, borderRadius: 10, background: '#ffffff', boxShadow: softShadow(3, {color: L.shadow})}} />
              {['旧模式', '新规范'].map((s, i) => (
                <div key={s} style={{position: 'absolute', top: 0, left: 5 + i * 156, width: 154, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center', ...typeStyle(24, 700), color: (i === 0 && sel0 < 0.5) || (i === 1 && sel0 >= 0.5) ? L.ink : L.ink3}}>
                  {s}
                </div>
              ))}
            </div>
            <div style={{position: 'absolute', left: 60, top: 176, height: 160, width: 650, overflow: 'hidden'}}>
              {[{v: '18%', p: -r0}, {v: '96%', p: 1 - r0}].map(({v, p}, i) => (
                <div key={i} style={{position: 'absolute', left: 0, top: 0, ...typeStyle(142, 800), color: i === 1 ? ACC : L.ink, transform: `translateY(${(p * 145).toFixed(1)}px)`, opacity: 1 - Math.abs(p) * 0.9}}>
                  {v}
                </div>
              ))}
            </div>
            <div style={{position: 'absolute', right: 64, top: 230, height: 52, padding: '0 22px', borderRadius: 26, display: 'flex', alignItems: 'center', background: alpha(UP, 0.12), color: UP, ...typeStyle(28, 700)}}>
              ▲ 规范命中率
            </div>
            <div style={{position: 'absolute', left: 64, right: 64, bottom: 58, height: 200, display: 'flex', alignItems: 'flex-end', gap: 18}}>
              {BARS_A.map((bv, i) => {
                const sp = frame < clickAt(0) + 2 ? 0 : springAt(frame, clickAt(0) + 2 + i * 1.4, 15, 190);
                const h = mix(bv, BARS_B[i], sp);
                return <div key={i} style={{flex: 1, height: `${(h * 100).toFixed(2)}%`, borderRadius: 10, background: i === BARS_A.length - 1 ? `linear-gradient(180deg, ${ACC}, #5c80ff)` : alpha(ACC, 0.16 + 0.12 * r0 * (i / 11))}} />;
              })}
            </div>
          </Module>

          {/* Module 2: Area chart + tooltip pop */}
          <Module m={MOD.l2} badge="L2" title={props.m2Title} meta={props.m2Meta} accent={ACC} active={r1}>
            <div style={{position: 'absolute', right: 64, top: 52, ...typeStyle(32, 800), color: UP}}>{props.m2Gain}</div>
            <svg width={MOD.l2.w} height={MOD.l2.h} style={{position: 'absolute', left: 0, top: 0}}>
              <defs>
                <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={ACC} stopOpacity={0.2} />
                  <stop offset="1" stopColor={ACC} stopOpacity={0} />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3].map((k) => (
                <line key={k} x1={CH.x} x2={CH.x + CH.w} y1={CH.y + (k * CH.h) / 3} y2={CH.y + (k * CH.h) / 3} stroke={L.line} strokeWidth={1.5} />
              ))}
              <path d={`${LINE} L${CH.x + CH.w},${base} L${CH.x},${base} Z`} fill={`url(#${areaGradId})`} />
              <path d={LINE} fill="none" stroke={ACC} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              <line x1={hx} x2={hx} y1={hy} y2={hy + (base - hy) * guide1} stroke={ACC} strokeWidth={2.5} strokeDasharray="6 6" opacity={0.85} />
              <circle cx={hx} cy={hy} r={9 + 7 * tip1} fill="#ffffff" stroke={ACC} strokeWidth={5} />
              {['S1', 'S2', 'S3', 'S4', 'S5'].map((m, i) => (
                <text key={m} x={CH.x + (i * CH.w) / 4} y={base + 44} fill={L.ink3} fontSize={23} fontFamily={FONT.mono} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}>
                  {m}
                </text>
              ))}
            </svg>
            <div
              style={{
                position: 'absolute',
                left: hx - 165,
                top: hy - 148,
                width: 310,
                height: 118,
                borderRadius: 20,
                padding: '18px 24px',
                background: L.ink,
                color: '#ffffff',
                boxShadow: softShadow(24, {color: L.shadow, strength: 1.3}),
                opacity: Math.min(1, tip1 * 2),
                transform: `translateY(${((1 - tip1) * 16).toFixed(1)}px) scale(${(0.86 + 0.14 * tip1).toFixed(3)})`,
                transformOrigin: '50% 100%',
              }}
            >
              <div style={{...typeStyle(20, 600), color: alpha('#fff', 0.65)}}>全链路闭环</div>
              <div style={{marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 12}}>
                <span style={{...typeStyle(40, 800)}}>4 端联动</span>
                <span style={{...typeStyle(24, 700), color: '#5ee0b8'}}>零遗漏</span>
              </div>
            </div>
          </Module>

          {/* Module 3: Toggle switches + mount progress */}
          <Module m={MOD.l3} badge="L3" title={props.m3Title} meta={props.m3Meta} accent={ACC} active={resp(2)}>
            {[
              {n: '视频与动效（07 张）', d: '运镜卡 / Remotion / 字幕'},
              {n: '前端与设计（08 张）', d: '卡片 / 网页 / 去模板规范'},
              {n: '内容与办公（16 张）', d: '排版 / 调研 / 表格 / 发布'},
            ].map((fl, i) => {
              const first = i === 0;
              return (
                <div key={fl.n} style={{position: 'absolute', left: 64, right: 64, top: 196 + i * 140, height: first ? 132 : 100, borderTop: i ? `1.5px solid ${L.line}` : undefined}}>
                  <div style={{position: 'absolute', left: 0, top: i ? 22 : 6, ...typeStyle(34, 700), color: L.ink}}>{fl.n}</div>
                  <div style={{position: 'absolute', left: 0, top: i ? 70 : 54, ...typeStyle(25, 500), color: L.ink3}}>{fl.d}</div>
                  <div style={{position: 'absolute', right: 0, top: i ? 22 : 4}}>
                    <Toggle on={first ? on2 : i === 1 ? 1 : on2} accent={ACC} />
                  </div>
                  {first && (
                    <div style={{position: 'absolute', left: 0, right: 0, top: 102, display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, roll2 * 3)}}>
                      <div style={{flex: 1, height: 10, borderRadius: 5, background: L.surface2, overflow: 'hidden'}}>
                        <div style={{width: `${(roll2 * 100).toFixed(1)}%`, height: '100%', borderRadius: 5, background: ACC}} />
                      </div>
                      <div style={{...typeStyle(24, 700), color: ACC, width: 170, textAlign: 'right'}}>
                        已挂载 {Math.round(roll2 * 31)}/31
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </Module>

          {/* Module 4: Checklist with animated tick */}
          <Module m={MOD.l4} badge="L4" title={props.m4Title} meta={props.m4Meta} accent={ACC} active={r3}>
            {[
              {n: '工位规格', p: '7 份', v: 'S1–S7'},
              {n: '质检词库', p: '20 组', v: '硬拦截'},
              {n: '全景画布', p: '3 张', v: '可视化'},
              {n: '动态视图', p: '2 张', v: '实时算'},
            ].map((it, i) => {
              const sel = i === 1 ? r3 : 0;
              return (
                <div key={it.n} style={{position: 'absolute', left: 40, right: 40, top: 196 + i * 104, height: 96, borderRadius: 18, background: sel > 0 ? alpha(ACC, 0.08 * sel) : 'transparent', borderTop: i && sel < 0.01 && i !== 2 ? `1.5px solid ${L.line}` : '1.5px solid transparent'}}>
                  <div style={{position: 'absolute', left: 0, top: 20, width: 6, height: 56, borderRadius: 3, background: ACC, transform: `scaleY(${sel.toFixed(3)})`}} />
                  <div style={{position: 'absolute', left: 42, top: 30, width: 36, height: 36, borderRadius: 10, border: `2.5px solid ${sel > 0.3 ? ACC : '#c4cbd8'}`, background: sel > 0.3 ? ACC : '#ffffff'}}>
                    {i === 1 && (
                      <svg width={36} height={36} viewBox="0 0 36 36" style={{position: 'absolute', left: -2.5, top: -2.5}}>
                        <path d="M10 18.5 L15.5 24 L26 12.5" fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={26} strokeDashoffset={26 * (1 - tick3)} />
                      </svg>
                    )}
                  </div>
                  <div style={{position: 'absolute', left: 112, top: 26, ...typeStyle(34, sel > 0.5 ? 800 : 600), color: L.ink}}>{it.n}</div>
                  <div style={{position: 'absolute', left: 590, top: 28, height: 40, padding: '0 16px', borderRadius: 20, display: 'flex', alignItems: 'center', background: L.surface2, ...typeStyle(24, 650), color: L.ink2}}>{it.p}</div>
                  <div style={{position: 'absolute', right: 32, top: 28, ...typeStyle(30, 700), color: sel > 0.5 ? ACC : L.ink2}}>{it.v}</div>
                </div>
              );
            })}
          </Module>
        </div>
      </SpeedBlur>

      {ripple >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx - 40,
            top: cy - 40,
            width: 80,
            height: 80,
            borderRadius: 40,
            border: `3px solid ${alpha(ACC, (1 - ripple) * 0.9)}`,
            background: alpha(ACC, (1 - ripple) * 0.12),
            transform: `scale(${(0.3 + EASE.out(ripple) * 1.25).toFixed(3)})`,
          }}
        />
      )}
      <div style={{position: 'absolute', left: cx, top: cy, opacity: intro}}>
        <Cursor press={press} />
      </div>
    </AbsoluteFill>
  );
};

export const cursorBentoFlyoverCard: CardDefinition<typeof cursorBentoFlyoverSchema> = {
  meta: cursorBentoFlyoverMeta,
  Component: CursorBentoFlyoverCard,
};
