// 知识分享动画 · 黑金风格 · 横屏 1920×1080 · 120s
// 每个镜头由 useCurrentFrame 驱动，信息按「问题→参与者→机制→结果」推进。
import React from 'react';
import { AbsoluteFill, Audio, Series, staticFile, useCurrentFrame, interpolate, Easing } from 'remotion';
import { C, Shell, Title, Item, Code, FlowDot, Panel } from './FX';

const FPS = 30;
const S = (sec: number) => Math.round(sec * FPS);
const CENTER: React.CSSProperties = { flexDirection: 'column', alignItems: 'center', justifyContent: 'center' };

// ── 1 提问 ──
const Sc1: React.FC = () => {
  const f = useCurrentFrame();
  const err = f > S(4) ? 1 : 0;
  return (
    <Shell num={1} accent={C.RED}>
      <AbsoluteFill style={CENTER}>
        <Title text="写错了，能撤销吗？" color={C.FG} />
        <div style={{ marginTop: 50 }}>
          <Code lines={[
            ['make int hp = 100', C.CYAN],
            ['hp = 30   // 改坏了', err ? C.RED : C.DIM],
            ['print(hp)', C.FG],
          ]} delay={S(1)} gap={12} fontSize={42} />
        </div>
        <Item delay={S(5)}>
          <div style={{ marginTop: 46, fontSize: 40, color: err ? C.RED : C.DIM }}>
            普通语言：重跑一遍？
          </div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 2 定位 ──
const Sc2: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 20], [0.9, 1.06], { extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <Shell num={2}>
      <AbsoluteFill style={CENTER}>
        <div style={{ fontSize: 180, color: C.GOLD, transform: `scale(${p})`, textShadow: `0 0 80px ${C.GOLD}66` }}>◎</div>
        <div style={{ fontSize: 96, fontWeight: 900, color: C.FG, marginTop: 10 }}>Chronospp</div>
        <div style={{ fontSize: 46, color: C.GOLD, marginTop: 20 }}>一门能回退时间的编程语言</div>
        <div style={{ display: 'flex', gap: 24, marginTop: 44 }}>
          {['Go 手写', '零依赖', '单文件二进制'].map((t, i) => (
            <Item key={i} delay={S(1) + i * 10}>
              <div style={{
                border: `2px solid ${C.GOLD}88`, borderRadius: 999, padding: '14px 34px',
                fontSize: 30, color: C.GOLD,
              }}>{t}</div>
            </Item>
          ))}
        </div>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 3 历史栈 ──
const Sc3: React.FC = () => {
  const f = useCurrentFrame();
  const vals = [100, 80, 30, 10];
  return (
    <Shell num={3} accent={C.CYAN}>
      <AbsoluteFill style={{ ...CENTER, gap: 30 }}>
        <Title text="变量自带历史栈" sub="traveller：每次赋值都记录" color={C.CYAN} />
        <div style={{ display: 'flex', gap: 26, alignItems: 'flex-end', marginTop: 40, height: 320 }}>
          {vals.map((v, i) => {
            const h = interpolate(f, [S(1.2) + i * 12, S(2) + i * 12], [0, 90 + i * 30], {
              extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1),
            });
            return (
              <div key={i} style={{ textAlign: 'center' }}>
                <Item delay={S(1) + i * 12}>
                  <div style={{
                    width: 120, height: h, background: `${C.CYAN}${i === vals.length - 1 ? 'cc' : '55'}`,
                    border: `2px solid ${C.CYAN}`, borderRadius: '10px 10px 0 0',
                  }} />
                  <div style={{ fontSize: 34, color: C.CYAN, marginTop: 10 }}>{v}</div>
                </Item>
              </div>
            );
          })}
        </div>
        <Item delay={S(5.5)}>
          <div style={{ fontSize: 36, color: C.DIM }}>第 0 次 ← 每次赋值，压入一层历史</div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 4 回滚 ──
const Sc4: React.FC = () => {
  const f = useCurrentFrame();
  const active = f < S(2) ? 2 : f < S(4) ? 1 : 0; // 30→80→100 回跳
  const vals = [100, 80, 30];
  return (
    <Shell num={4} accent={C.GOLD}>
      <AbsoluteFill style={{ ...CENTER, gap: 34 }}>
        <Title text="rollback：回到过去" sub="一次调用，退回上一个状态" color={C.GOLD} />
        <div style={{ display: 'flex', gap: 40, alignItems: 'center', marginTop: 20 }}>
          {vals.map((v, i) => (
            <Panel key={i} accent={i === active ? C.GOLD : C.LINE} style={{ minWidth: 220, textAlign: 'center' }}>
              <div style={{ fontSize: 76, fontWeight: 800, color: i === active ? C.GOLD : C.DIM }}>{v}</div>
              <div style={{ fontSize: 26, color: C.DIM, marginTop: 8 }}>hp 状态 {i}</div>
            </Panel>
          ))}
        </div>
        <Item delay={S(4)}>
          <div style={{ fontSize: 44, color: C.GOLD }}>hp.rollback()  ← 回到 80</div>
        </Item>
        <FlowDot y={470} startX={1380} endX={730} begin={S(4)} span={S(2)} color={C.GOLD} />
      </AbsoluteFill>
    </Shell>
  );
};

// ── 5 时间点 ──
const Sc5: React.FC = () => {
  const f = useCurrentFrame();
  const marked = f > S(3);
  const restored = f > S(6);
  return (
    <Shell num={5} accent={C.CYAN}>
      <AbsoluteFill style={{ ...CENTER, gap: 30 }}>
        <Title text="打标记，瞬间还原" sub="mark / restore / diff" color={C.CYAN} />
        <div style={{ position: 'relative', width: 1400, height: 200, marginTop: 40 }}>
          {/* 时间轴 */}
          <div style={{ position: 'absolute', top: 100, left: 60, right: 60, height: 4, background: C.LINE }} />
          {[['冒险前', 120], ['战斗中', 600], ['战后', 1080]].map(([label, x], i) => (
            <Item key={i} delay={S(1) + i * 10}>
              <div style={{ position: 'absolute', left: x as number, top: 70, textAlign: 'center' }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: i === 0 && marked ? C.GOLD : C.CYAN,
                }} />
                <div style={{ fontSize: 28, color: C.DIM, marginTop: 14 }}>{label}</div>
              </div>
            </Item>
          ))}
          <FlowDot y={100} startX={1080} endX={120} begin={S(6)} span={S(2)} color={C.GOLD} />
        </div>
        <Item delay={S(4)}>
          <div style={{ fontSize: 38, color: marked ? C.GOLD : C.DIM }}>
            {marked ? 'mark("冒险前")  ✓ 已记录全部变量' : 'mark("冒险前")'}
          </div>
        </Item>
        <Item delay={S(7)}>
          <div style={{ fontSize: 36, color: restored ? C.CYAN : C.DIM }}>
            {restored ? 'diff → ["hp","gold"]   restore → 全部恢复' : 'diff → 看哪些变量变了'}
          </div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 6 事务 ──
const Sc6: React.FC = () => {
  const f = useCurrentFrame();
  const failed = f > S(4);
  const restored = f > S(6);
  return (
    <Shell num={6} accent={C.RED}>
      <AbsoluteFill style={{ ...CENTER, gap: 30 }}>
        <Title text="出错自动回滚" sub="withSnapshot：回调结束后自动还原" color={C.RED} />
        <div style={{ display: 'flex', gap: 50, marginTop: 36 }}>
          <Panel accent={C.RED} style={{ minWidth: 520 }}>
            <div style={{ fontSize: 32, color: C.RED, marginBottom: 20 }}>回调内部</div>
            <div style={{ fontSize: 40, color: C.FG }}>arr = [1,2,3]</div>
            <div style={{ fontSize: 40, color: C.RED, marginTop: 12 }}>arr.push(99) → [1,2,3,99]</div>
            <Item delay={S(3)}>
              <div style={{ fontSize: 30, color: C.RED, marginTop: 20 }}>{failed ? '× 抛错' : ''}</div>
            </Item>
          </Panel>
          <Panel accent={C.GREEN} style={{ minWidth: 520 }}>
            <div style={{ fontSize: 32, color: C.GREEN, marginBottom: 20 }}>回调之后</div>
            <Item delay={S(6)}>
              <div style={{ fontSize: 40, color: restored ? C.GREEN : C.DIM }}>
                arr = [1,2,3]
              </div>
            </Item>
            <Item delay={S(7)}>
              <div style={{ fontSize: 32, color: restored ? C.GREEN : C.DIM, marginTop: 20 }}>
                {restored ? '✓ 自动恢复，不留痕' : ''}
              </div>
            </Item>
          </Panel>
        </div>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 7 管道 ──
const Sc7: React.FC = () => {
  const nodes = [['[1,2,3,4,5]', C.FG], ['map ×2', C.CYAN], ['filter %4', C.CYAN], ['[4,8]', C.GOLD]];
  return (
    <Shell num={7} accent={C.BLUE}>
      <AbsoluteFill style={{ ...CENTER, gap: 26 }}>
        <Title text="管道：数据流向左" sub="a |> f 等价于 f(a)" color={C.BLUE} />
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginTop: 50 }}>
          {nodes.map(([t, c], i) => (
            <React.Fragment key={i}>
              <Item delay={S(0.8) + i * 14}>
                <Panel accent={c as string} style={{ minWidth: 240, textAlign: 'center' }}>
                  <div style={{ fontSize: 40, color: c as string }}>{t}</div>
                </Panel>
              </Item>
              {i < nodes.length - 1 && <div style={{ fontSize: 46, color: C.DIM }}>→</div>}
            </React.Fragment>
          ))}
        </div>
        {[0, 1, 2].map(i => (
          <FlowDot key={i} y={430} startX={100 + i * 450} endX={520 + i * 450}
            begin={S(2) + i * 16} span={S(1.4)} color={C.GOLD} />
        ))}
        <Item delay={S(6)}>
          <div style={{ fontSize: 34, color: C.DIM, marginTop: 30 }}>嵌套调用 → 从左到右的数据流</div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 8 完整语言 ──
const Sc8: React.FC = () => {
  const feats = [
    ['闭包 / 递归', C.CYAN], ['类 · 继承 · 接口', C.GOLD],
    ['指针 &x / *p', C.RED], ['try / catch', C.BLUE],
    ['match / case', C.GREEN], ['Unicode 中文名', C.DIM],
  ];
  return (
    <Shell num={8} accent={C.GOLD}>
      <AbsoluteFill style={{ ...CENTER, gap: 26 }}>
        <Title text="不是玩具，是完整语言" color={C.GOLD} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 40 }}>
          {feats.map(([t, c], i) => (
            <Item key={i} delay={S(0.6) + i * 8}>
              <Panel accent={c as string} style={{ minWidth: 400, textAlign: 'center' }}>
                <div style={{ fontSize: 38, color: c as string }}>{t}</div>
              </Panel>
            </Item>
          ))}
        </div>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 9 并行 ──
const Sc9: React.FC = () => {
  const f = useCurrentFrame();
  const wA = interpolate(f, [S(1), S(5)], [0, 900], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wB = interpolate(f, [S(1), S(7)], [0, 900], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Shell num={9} accent={C.GREEN}>
      <AbsoluteFill style={{ ...CENTER, gap: 34 }}>
        <Title text="start() 真并行" sub="两条任务同时跑，可挂 else、可取消" color={C.GREEN} />
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ fontSize: 32, color: C.CYAN, width: 200 }}>任务 A</div>
            <div style={{ width: 900, height: 40, background: `${C.CYAN}22`, borderRadius: 20 }}>
              <div style={{ width: wA, height: 40, background: C.CYAN, borderRadius: 20 }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ fontSize: 32, color: C.GOLD, width: 200 }}>任务 B</div>
            <div style={{ width: 900, height: 40, background: `${C.GOLD}22`, borderRadius: 20 }}>
              <div style={{ width: wB, height: 40, background: C.GOLD, borderRadius: 20 }} />
            </div>
          </div>
        </div>
        <Item delay={S(7)}>
          <div style={{ fontSize: 52, color: C.GREEN, marginTop: 20 }}>实测快 3 倍</div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 10 工具链 ──
const Sc10: React.FC = () => {
  const cmds = [
    ['chpp impact app:12', '改这行会影响谁', C.CYAN],
    ['chpp lint app.chpp', '静态检查 6 条规则', C.GOLD],
    ['chpp fmt -w app.chpp', '幂等格式化', C.BLUE],
    ['chpp test ./tests', '单元测试', C.GREEN],
    ['chpp run --profile app', '找出最慢的函数', C.DIM],
  ];
  return (
    <Shell num={10}>
      <AbsoluteFill style={{ ...CENTER, gap: 26 }}>
        <Title text="工具链齐全" sub="围绕「改代码」设计" color={C.GOLD} />
        <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {cmds.map(([c, d, col], i) => (
            <Item key={i} delay={S(0.5) + i * 10}>
              <div style={{ display: 'flex', gap: 30, alignItems: 'center', width: 1100 }}>
                <div style={{ fontSize: 34, color: col as string, width: 620 }}>{c}</div>
                <div style={{ fontSize: 30, color: C.DIM }}>// {d}</div>
              </div>
            </Item>
          ))}
        </div>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 11 三形态 ──
const Sc11: React.FC = () => {
  const forms = [
    ['⌘', 'chpp', '命令行解释器 / 编译器', C.CYAN],
    ['▣', 'Studio', 'Win32 + GTK3 编辑器', C.GOLD],
    ['▤', 'Android IDE', 'WebView + WASM', C.GREEN],
  ];
  return (
    <Shell num={11}>
      <AbsoluteFill style={{ ...CENTER, gap: 30 }}>
        <Title text="三种形态，一处运行" color={C.GOLD} />
        <div style={{ display: 'flex', gap: 36, marginTop: 40 }}>
          {forms.map(([icon, name, d, col], i) => (
            <Item key={i} delay={S(0.6) + i * 12}>
              <Panel accent={col as string} style={{ minWidth: 420, textAlign: 'center', padding: '44px 36px' }}>
                <div style={{ fontSize: 90, color: col as string }}>{icon}</div>
                <div style={{ fontSize: 48, color: C.FG, marginTop: 16 }}>{name}</div>
                <div style={{ fontSize: 28, color: C.DIM, marginTop: 12 }}>{d}</div>
              </Panel>
            </Item>
          ))}
        </div>
        <Item delay={S(5)}>
          <div style={{ fontSize: 40, color: C.GOLD, marginTop: 20 }}>▣ 脚本 → 真正的 APK，离线运行</div>
        </Item>
      </AbsoluteFill>
    </Shell>
  );
};

// ── 12 结尾 ──
const Sc12: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 30], [0.9, 1.08], { extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const fade = interpolate(f, [S(8), S(10)], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Shell num={12}>
      <AbsoluteFill style={{ ...CENTER, gap: 26, opacity: fade }}>
        <div style={{ fontSize: 170, color: C.GOLD, transform: `scale(${p})`, textShadow: `0 0 80px ${C.GOLD}66` }}>◎</div>
        <div style={{ fontSize: 64, color: C.FG }}>给时间一个撤销键</div>
        <div style={{ fontSize: 40, color: C.GOLD, marginTop: 10 }}>github.com/polear234/chronospp</div>
        <div style={{
          marginTop: 16, padding: '14px 40px', border: `2px solid ${C.GOLD}`, borderRadius: 999,
          fontSize: 32, color: C.GOLD,
        }}>MIT 开源</div>
      </AbsoluteFill>
    </Shell>
  );
};

// 场景表：严格按分镜时长
const SCENES = [
  { d: 8, comp: Sc1 }, { d: 8, comp: Sc2 }, { d: 10, comp: Sc3 },
  { d: 11, comp: Sc4 }, { d: 10, comp: Sc5 }, { d: 11, comp: Sc6 },
  { d: 10, comp: Sc7 }, { d: 10, comp: Sc8 }, { d: 10, comp: Sc9 },
  { d: 10, comp: Sc10 }, { d: 12, comp: Sc11 }, { d: 10, comp: Sc12 },
];
// 总计 120s

export const ChronosppFull: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.BG }}>
      <Audio
        src={staticFile('qiannian.mp3')}
        loop
        volume={0.5 * interpolate(frame, [S(112), S(120)], [1, 0], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
        })}
      />
      <Series>
        {SCENES.map((s, i) => (
          <Series.Sequence key={i} durationInFrames={S(s.d)}>
            <s.comp />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
