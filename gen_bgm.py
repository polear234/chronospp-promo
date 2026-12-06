# -*- coding: utf-8 -*-
"""用代码合成 30 秒科技感 BGM：鼓组 + 贝斯 + 琶音 + Pad。无版权、离线可控。"""
import numpy as np, wave

SR = 44100
DUR = 30
BPM = 120
BEAT = 60 / BPM                # 0.5s 每拍
N = SR * DUR
t = np.arange(N) / SR
out = np.zeros(N, dtype=np.float64)

def add(sig, start, gain=1.0):
    i = int(start * SR)
    n = min(len(sig), N - i)
    if n > 0: out[i:i+n] += sig[:n] * gain

def env(tt, a, d):             # 攻击-衰减包络
    return np.minimum(1.0, tt / a) * np.exp(-tt / d)

# --- 鼓组 ---
for b in range(int(DUR / BEAT)):
    tb = b * BEAT
    # kick: 150Hz->50Hz 扫频
    L = int(0.28 * SR); x = np.arange(L) / SR
    f = 50 + 100 * np.exp(-x * 30)
    kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(x, 0.002, 0.09)
    add(kick, tb, 0.75)
    # snare: 噪声 + 200Hz 音, 2/4 拍
    if b % 4 in (1, 3):
        L = int(0.18 * SR); x = np.arange(L) / SR
        noise = np.random.default_rng(b * 7).normal(0, 1, L)
        snare = (noise * 0.6 + np.sin(2*np.pi*200*x) * 0.4) * env(x, 0.001, 0.05)
        add(snare, tb, 0.32)
    # hihat: 高通噪声, 八分音符
    for h in range(2):
        L = int(0.06 * SR); x = np.arange(L) / SR
        noise = np.random.default_rng(b*13+h).normal(0,1,L)
        # 简易高通: 差分
        hp = np.diff(noise, prepend=0)
        hat = hp * env(x, 0.001, 0.012)
        add(hat, tb + h * BEAT/2, 0.12 if h else 0.08)

# --- 和弦进行 Am - F - C - G (每和弦 2 拍? 用 4 拍) ---
CHORDS = [
    [220.00, 261.63, 329.63],   # Am
    [174.61, 220.00, 261.63],   # F
    [261.63, 329.63, 392.00],   # C
    [196.00, 246.94, 293.66],   # G
]
CHORD_LEN = BEAT * 4           # 2 秒一个和弦
# pad: 柔和三角波堆叠 + 慢包络
for ci in range(int(DUR / CHORD_LEN) + 1):
    st = ci * CHORD_LEN
    L = int((CHORD_LEN + 0.3) * SR); x = np.arange(L) / SR
    pad = np.zeros(L)
    for f in CHORDS[ci % 4]:
        tri = 2/np.pi * np.arcsin(np.sin(2*np.pi*f*x))
        pad += tri / 3
    # 慢起慢落
    pe = np.minimum(1.0, x/0.4) * np.minimum(1.0, (CHORD_LEN+0.2-x)/0.5)
    pe = np.clip(pe, 0, 1)
    add(pad * pe, st, 0.10)

# 贝斯: 根音, 每拍
for b in range(int(DUR / BEAT)):
    ci = int((b * BEAT) / CHORD_LEN)
    root = CHORDS[ci % 4][0] / 2
    L = int(BEAT * 0.8 * SR); x = np.arange(L) / SR
    bass = np.sign(np.sin(2*np.pi*root*x)) * 0.5 + np.sin(2*np.pi*root*x) * 0.5
    bass *= env(x, 0.005, 0.18)
    add(bass, b * BEAT, 0.20)

# 琶音: 每 1/4 拍一个音, 上行
for step in range(int(DUR / (BEAT/2))):
    st = step * BEAT/2
    ci = int(st / CHORD_LEN)
    notes = CHORDS[ci % 4]
    f = notes[step % 3] * 2
    L = int(0.16 * SR); x = np.arange(L) / SR
    arp = (np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * env(x, 0.002, 0.035)
    add(arp, st, 0.10)

# 归一化 + 软限幅
peak = np.abs(out).max()
out = out / peak * 0.82
out = np.tanh(out * 1.2) * 0.9
pcm = (out * 32767).astype(np.int16)

wav = '/root/workspace/chronospp-video/public/bgm.wav'
with wave.open(wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('生成', wav, '时长', len(pcm)/SR, '秒')
