// 可复用特效库：全部由 useCurrentFrame 驱动，卡在「千年之后」的节拍上。
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { beatPulse, downbeatPulse } from './beat';

export const C = {
  BG: '#07090f', BG2: '#0e1520', FG: '#e6eef7', DIM: '#5f7186',
  CYAN: '#3ddcae', GOLD: '#ffc857', RED: '#ff5d6c', BLUE: '#61a9ff',
  PURPLE: '#b98cff', WHITE: '#ffffff',
};
export const MONO = '"JetBrains Mono", "Noto Sans Mono CJK SC", "SFMono-Regular", Consolas, monospace';

/** 入场：从下方弹入 + 淡入 */
export const Enter: React.FC<{ children: React.ReactNode; delay?: number; dur?: number }> =
  ({ children, delay = 0, dur = 12 }) => {
    const f = useCurrentFrame();
    return (
      <div style={{
        opacity: interpolate(f, [delay, delay + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        translate: `0 ${interpolate(f, [delay, delay + dur], [40, 0], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
        })}px`,
      }}>{children}</div>
    );
  };

/** 节拍闪光：每个强拍全屏短暂高亮 */
export const BeatFlash: React.FC<{ color?: string; every?: number; strength?: number }> =
  ({ color = C.CYAN, every = 4, strength = 0.16 }) => {
    const f = useCurrentFrame();
    const p = downbeatPulse(f, every, 6) * strength;
    return p > 0.01 ? <AbsoluteFill style={{ backgroundColor: color, opacity: p }} /> : null;
  };

/** 粒子爆发：每拍从中心射出方块粒子 */
export const Particles: React.FC<{ color?: string; count?: number; seed?: number; every?: number }> =
  ({ color = C.CYAN, count = 28, seed = 1, every = 2 }) => {
    const f = useCurrentFrame();
    const beat = Math.floor(f / (30 * 60 / 123 * every));
    const local = f - beat * (30 * 60 / 123 * every);
    const p = local / (30 * 60 / 123 * every); // 0..1 本拍进度
    if (p > 0.75) return null;
    const rnd = (i: number) => {
      const x = Math.sin((i + seed) * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {Array.from({ length: count }).map((_, i) => {
          const ang = rnd(i) * Math.PI * 2;
          const dist = (40 + rnd(i + 100) * 360) * p;
          const size = 4 + Math.floor(rnd(i + 200) * 10);
          const x = 540 + Math.cos(ang) * dist;
          const y = 960 + Math.sin(ang) * dist;
          return <div key={i} style={{
            position: 'absolute', left: x, top: y, width: size, height: size,
            backgroundColor: i % 3 === 0 ? C.GOLD : color,
            opacity: 1 - p / 0.75,
          }} />;
        })}
      </AbsoluteFill>
    );
  };

/** 扫描线：横向移动的亮带，卡拍 */
export const ScanLine: React.FC<{ color?: string; reverse?: boolean }> =
  ({ color = C.CYAN, reverse = false }) => {
    const f = useCurrentFrame();
    const cycle = 60 * 60 / 123 * 2; // 每两拍一轮
    const p = (f % cycle) / cycle;
    const y = (reverse ? 1 - p : p) * 1920;
    return <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: y, left: 0, right: 0, height: 8,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        opacity: 0.5, boxShadow: `0 0 40px ${color}`,
      }} />
    </AbsoluteFill>;
  };

/** 故障闪烁：模拟信号干扰，在强拍触发 */
export const Glitch: React.FC<{ color?: string }> = ({ color = C.RED }) => {
  const f = useCurrentFrame();
  const p = downbeatPulse(f, 8, 3);
  if (p < 0.4) return null;
  const seed = Math.floor(f / 5);
  const bars = Array.from({ length: 5 }).map((_, i) => {
    const y = ((seed * 37 + i * 211) % 1800) + 60;
    const h = 4 + ((seed * 13 + i * 7) % 26);
    return { y, h, dx: ((seed * 17 + i * 29) % 40) - 20 };
  });
  return <AbsoluteFill style={{ pointerEvents: 'none', opacity: p }}>
    {bars.map((b, i) => (
      <div key={i} style={{
        position: 'absolute', left: b.dx, top: b.y, right: 0, height: b.h,
        backgroundColor: i % 2 ? color : C.CYAN, mixBlendMode: 'screen', opacity: 0.35,
      }} />
    ))}
  </AbsoluteFill>;
};

/** 节拍网格背景：随拍点明暗变化的点阵 */
export const BeatGrid: React.FC<{ color?: string }> = ({ color = C.DIM }) => {
  const f = useCurrentFrame();
  const pulse = beatPulse(f, 10);
  const cell = 60;
  const dots: React.ReactNode[] = [];
  for (let y = 0; y < 1920; y += cell) {
    for (let x = 0; x < 1080; x += cell) {
      dots.push(<div key={`${x}-${y}`} style={{
        position: 'absolute', left: x, top: y, width: 3, height: 3,
        backgroundColor: color, opacity: 0.12 + pulse * 0.18,
      }} />);
    }
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{dots}</AbsoluteFill>;
};

/** 脉冲圆环：强拍时扩散的圆环 */
export const PulseRing: React.FC<{ color?: string; cx?: number; cy?: number; every?: number }> =
  ({ color = C.CYAN, cx = 540, cy = 960, every = 4 }) => {
    const f = useCurrentFrame();
    const beatLen = 30 * 60 / 123 * every;
    const p = (f % beatLen) / beatLen;
    const size = 100 + p * 900;
    return <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', left: cx - size / 2, top: cy - size / 2,
        width: size, height: size, borderRadius: '50%',
        border: `${4 * (1 - p)}px solid ${color}`, opacity: (1 - p) * 0.5,
      }} />
    </AbsoluteFill>;
  };

/** 标题卡：大标题 + 副标题，卡拍弹入 */
export const TitleCard: React.FC<{ title: string; sub?: string; color?: string; start?: number }> =
  ({ title, sub, color = C.CYAN, start = 0 }) => {
    const f = useCurrentFrame() - start;
    const p = downbeatPulse(f + start, 1, 5);
    return (
      <div style={{ textAlign: 'center', fontFamily: MONO }}>
        <div style={{
          fontSize: 96, fontWeight: 900, color,
          textShadow: `0 0 ${30 + p * 50}px ${color}88`,
          scale: 1 + p * 0.04,
          opacity: interpolate(f, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        }}>{title}</div>
        {sub && <div style={{
          fontSize: 36, color: C.DIM, marginTop: 24,
          opacity: interpolate(f, [6, 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        }}>{sub}</div>}
      </div>
    );
  };
