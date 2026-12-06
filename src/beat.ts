// 卡点工具：基于「千年之后」BPM=123 的节拍网格，为动画提供节拍脉冲。
import beatsData from './beats.json';

export const BPM = (beatsData as { bpm: number }).bpm || 123;
export const BEAT_SEC = 60 / BPM;          // ≈0.488s
export const BEAT_FRAMES = 30 * BEAT_SEC;  // ≈14.63 帧

/** 当前帧距离最近节拍的偏移(帧)，返回 0..BEAT_FRAMES/2 */
export function beatOffset(frame: number): number {
  const p = (frame / BEAT_FRAMES) % 1;
  return Math.min(p, 1 - p) * BEAT_FRAMES;
}

/** 节拍脉冲：拍点瞬间=1，之后指数衰减到 0。用于缩放/闪光卡点。 */
export function beatPulse(frame: number, decay = 8): number {
  return Math.exp(-beatOffset(frame) / decay);
}

/** 每 N 拍一次的强拍脉冲(如每 4 拍) */
export function downbeatPulse(frame: number, every = 4, decay = 7): number {
  const beat = frame / BEAT_FRAMES;
  const p = ((beat / every) % 1 + 1) % 1;
  const off = Math.min(p, 1 - p) * every * BEAT_FRAMES;
  return Math.exp(-off / decay);
}

/** 真实检测出的强拍时间(秒)列表，用于精确对齐重点特效 */
export const BEATS: number[] = (beatsData as { beats: number[] }).beats || [];

/** 返回距离当前秒最近的真实节拍时间差 */
export function nearestBeat(sec: number): number {
  let best = 999;
  for (const b of BEATS) { const d = Math.abs(b - sec); if (d < best) best = d; }
  return best;
}
