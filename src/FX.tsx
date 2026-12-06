// 黑金风格基础库 · vibe-knowledge-video 规范
// 字体必须实际加载：内嵌子集，云端渲染不依赖系统字体。
import React from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';

export const C = {
  BG: '#07090f', BG2: '#11151d', FG: '#f5efe2', DIM: '#8a8578',
  GOLD: '#ffc857', GOLD2: '#ffb020', CYAN: '#6fd3c7', RED: '#ff5d6c',
  GREEN: '#5fd08a', BLUE: '#7fa8d8', LINE: '#3a3a3a',
};

export const FONT = 'NotoSansSC';

/** 内嵌字体样式：@font-face 由 FontStyle 组件注入 */
export const FontStyle: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'NotoSansSC';
      src: url('${staticFile('fonts/NotoSansSC-subset.ttf')}') format('truetype');
      font-weight: 400 900;
    }
    * { font-family: 'NotoSansSC', sans-serif; }
  `}</style>
);

/** 安全区 + 黑金底纹 */
export const Shell: React.FC<{ children: React.ReactNode; accent?: string; num: number; total?: number }> =
  ({ children, accent = C.GOLD, num, total = 12 }) => {
    const f = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    const flip = num % 2 === 0; // 奇偶页方向交替
    // 入场：遮罩擦除 0→18 帧；出场：末尾 15 帧遮罩回来
    const enter = interpolate(f, [0, 18], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.2, 1),
    });
    const exit = interpolate(f, [durationInFrames - 14, durationInFrames], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.2, 1),
    });
    const reveal = enter * (1 - exit); // 0=完全遮住, 1=完全露出
    // 扫光带位置：入场时掠过屏幕
    const sweepX = interpolate(f, [0, 22], [-400, 2320], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    // 内容随转场轻微缩放
    const contentScale = 0.94 + reveal * 0.06;
    return (
      <AbsoluteFill style={{ backgroundColor: C.BG }}>
        <FontStyle />
        {/* 内容层：缩放淡入，clip 由遮罩控制 */}
        <AbsoluteFill style={{
          transform: `scale(${contentScale})`,
          opacity: reveal,
          clipPath: flip
            ? `inset(0 ${(1 - reveal) * 100}% 0 0)`
            : `inset(0 0 0 ${(1 - reveal) * 100}%)`,
        }}>
          <AbsoluteFill style={{
            background: `radial-gradient(ellipse at 50% 0%, ${accent}14 0%, ${C.BG} 60%)`,
          }} />
          <div style={{
            position: 'absolute', top: 0, left: 0, height: 5,
            width: `${(num / total) * 100}%`, backgroundColor: accent, opacity: 0.7,
          }} />
          {children}
          <div style={{
            position: 'absolute', bottom: 34, left: 60, fontSize: 22, color: C.DIM, letterSpacing: 2,
          }}>Chronospp · 一门能回退时间的编程语言</div>
          <div style={{
            position: 'absolute', bottom: 34, right: 60, fontSize: 22, color: accent, letterSpacing: 2,
          }}>{String(num).padStart(2, '0')} / {total}</div>
        </AbsoluteFill>
        {/* 转场光带：斜向掠过，奇偶反向 */}
        {f < 24 && (
          <div style={{
            position: 'absolute', top: -200, left: flip ? 2320 - sweepX : sweepX,
            width: 180, height: 1480, transform: `rotate(${flip ? 18 : -18}deg)`,
            background: `linear-gradient(90deg, transparent, ${accent}88, #fff, ${accent}88, transparent)`,
            opacity: (1 - f / 24) * 0.9, filter: 'blur(2px)', pointerEvents: 'none',
          }} />
        )}
        {/* 出场遮罩：另一方向擦除 */}
        {exit > 0 && (
          <AbsoluteFill style={{
            backgroundColor: C.BG,
            clipPath: flip
              ? `inset(0 0 0 ${exit * 100}%)`
              : `inset(0 ${exit * 100}% 0 0)`,
          }} />
        )}
      </AbsoluteFill>
    );
  };

/** 标题卡：黑金大字 + 副标题，缩放淡入 */
export const Title: React.FC<{ text: string; sub?: string; color?: string; delay?: number }> =
  ({ text, sub, color = C.GOLD, delay = 0 }) => {
    const f = useCurrentFrame();
    const p = interpolate(f, [delay, delay + 12], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    return (
      <div style={{ textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        <div style={{ fontSize: 88, fontWeight: 900, color, letterSpacing: 4, textShadow: `0 0 50px ${color}55` }}>
          {text}
        </div>
        {sub && <div style={{ fontSize: 36, color: C.DIM, marginTop: 20 }}>{sub}</div>}
      </div>
    );
  };

/** 逐项淡入 */
export const Item: React.FC<{ children: React.ReactNode; delay: number; dur?: number }> =
  ({ children, delay, dur = 10 }) => {
    const f = useCurrentFrame();
    const p = interpolate(f, [delay, delay + dur], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    return <div style={{ opacity: p, transform: `translateX(${(1 - p) * 24}px)` }}>{children}</div>;
  };

/** 代码块卡片 */
export const Code: React.FC<{ lines: [string, string][]; delay?: number; gap?: number; fontSize?: number }> =
  ({ lines, delay = 10, gap = 8, fontSize = 34 }) => (
    <div style={{
      background: C.BG2, border: `2px solid ${C.LINE}`, borderRadius: 16,
      padding: '34px 44px', display: 'flex', flexDirection: 'column', gap,
    }}>
      {lines.map(([t, c], i) => (
        <Item key={i} delay={delay + i * gap} dur={6}>
          <div style={{ fontSize, color: c, lineHeight: 1.4, fontFamily: 'NotoSansSC, monospace' }}>{t}</div>
        </Item>
      ))}
    </div>
  );

/** 流动点：沿水平路径移动的发光点，代表数据流 */
export const FlowDot: React.FC<{ y: number; startX: number; endX: number; begin: number; span: number; color?: string }> =
  ({ y, startX, endX, begin, span, color = C.GOLD }) => {
    const f = useCurrentFrame();
    const p = interpolate(f, [begin, begin + span], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });
    if (p <= 0 || p >= 1) return null;
    return <div style={{
      position: 'absolute', left: startX + (endX - startX) * p, top: y,
      width: 16, height: 16, borderRadius: '50%', backgroundColor: color,
      boxShadow: `0 0 24px ${color}`, transform: 'translate(-50%, -50%)',
    }} />;
  };

/** 高亮框 */
export const Panel: React.FC<{ children: React.ReactNode; accent?: string; style?: React.CSSProperties }> =
  ({ children, accent = C.GOLD, style }) => (
    <div style={{
      background: C.BG2, border: `2px solid ${accent}66`, borderRadius: 16,
      padding: '28px 36px', ...style,
    }}>{children}</div>
  );
