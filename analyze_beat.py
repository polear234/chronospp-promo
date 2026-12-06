# -*- coding: utf-8 -*-
"""检测音乐 BPM 和节拍(鼓点)时间，用于 Remotion 卡点动画。"""
import subprocess, numpy as np, json

SRC = '/root/workspace/chronospp-video/public/qiannian.mp3'
SR = 22050
raw = subprocess.run(['ffmpeg','-v','error','-i',SRC,'-ac','1','-ar',str(SR),'-f','f32le','-'],
                     capture_output=True).stdout
y = np.frombuffer(raw, np.float32).astype(np.float64)
dur = len(y)/SR
print(f'时长 {dur:.2f}s')

# 分帧计算能量
hop = 512
n = len(y)//hop
rms = np.array([np.sqrt(np.mean(y[i*hop:(i+1)*hop]**2)) for i in range(n)])
t = np.arange(n)*hop/SR

# 谱通量(onset strength): 相邻帧正差分
flux = np.maximum(0, np.diff(rms, prepend=rms[0]))
# 平滑
k = np.ones(9)/9
flux_s = np.convolve(flux, k, mode='same')

# 找峰值(局部最大+阈值)
thr = np.percentile(flux_s, 75) + (flux_s.max()-np.percentile(flux_s,75))*0.12
peaks = []
for i in range(2, n-2):
    if flux_s[i] > thr and flux_s[i] >= flux_s[i-1] and flux_s[i] > flux_s[i+1]:
        peaks.append((t[i], flux_s[i]))
# 合并过近的峰(<0.18s)
merged = []
for tt, v in peaks:
    if not merged or tt - merged[-1][0] > 0.18:
        merged.append((tt, v))
    elif v > merged[-1][1]:
        merged[-1] = (tt, v)
print(f'检测到 {len(merged)} 个节拍候选')

# 估计 BPM：间隔直方图
gaps = np.diff([p[0] for p in merged])
gaps = gaps[(gaps>0.25)&(gaps<1.5)]
if len(gaps):
    bpm = 60/np.median(gaps)
    print(f'估计 BPM ≈ {bpm:.1f} (中位间隔 {np.median(gaps):.3f}s)')

# 保存节拍时间(前240秒，取强度最高的用于卡点)
beats = [round(p[0],3) for p in merged]
json.dump({'duration': round(dur,3), 'bpm': round(float(bpm),1) if len(gaps) else None,
           'beats': beats},
          open('/root/workspace/chronospp-video/src/beats.json','w'))
# 打印前40个节拍
print('前40个节拍时间:', [b for b in beats[:40]])
