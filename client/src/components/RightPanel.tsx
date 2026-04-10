// 課室雲 ClassCloud — 右側工具欄
// Design: 計時器（緊湊）、抽籤動畫、音效快捷鍵 (1-9)
// Fix: 面板整體可滾動，計時器採緊湊佈局，避免截斷
import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  Timer, Shuffle, Volume2, Play, Pause, RotateCcw, Plus, Minus,
  ChevronDown, ChevronUp, X
} from 'lucide-react';
import { toast } from 'sonner';

// ============ 計時器（緊湊版）============
interface TimerPhase {
  label: string;
  duration: number;
}

function TimerPanel() {
  const [phases, setPhases] = useState<TimerPhase[]>([
    { label: '討論時間', duration: 300 },
  ]);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [timeLeft, setTimeLeft] = useState(phases[0].duration);
  const [running, setRunning] = useState(false);
  const [showPhaseEditor, setShowPhaseEditor] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback((freq = 880, duration = 0.3) => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + duration);
    } catch {}
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            playBeep(1200, 0.5);
            setCurrentPhase(cp => {
              const next = cp + 1;
              if (next < phases.length) {
                setTimeLeft(phases[next].duration);
                toast.success(`進入下一階段：${phases[next].label}`);
                return next;
              } else {
                setRunning(false);
                toast.success('計時完成！');
                return cp;
              }
            });
            return prev;
          }
          if (prev === 11) playBeep(660, 0.2);
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, phases, playBeep]);

  const reset = () => { setRunning(false); setCurrentPhase(0); setTimeLeft(phases[0].duration); };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const totalDuration = phases[currentPhase]?.duration ?? 1;
  const progress = (timeLeft / totalDuration) * 100;
  const isWarning = timeLeft <= 10 && running;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden shrink-0">
      {/* 標題 */}
      <div className="bg-[#1e3a5f] px-3 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Timer size={14} />
          <span className="text-sm font-semibold">計時器</span>
          {running && (
            <span className={`text-xs font-mono font-bold ${isWarning ? 'text-red-300 animate-pulse' : 'text-blue-200'}`}>
              {formatTime(timeLeft)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setShowPhaseEditor(!showPhaseEditor)} className="text-blue-300 hover:text-white transition-colors p-0.5">
            {showPhaseEditor ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          <button onClick={() => setExpanded(!expanded)} className="text-blue-300 hover:text-white transition-colors p-0.5 ml-1">
            {expanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-3">
          {/* 階段標籤（多階段時顯示） */}
          {phases.length > 1 && (
            <div className="flex gap-1 mb-2">
              {phases.map((p, i) => (
                <div key={i} className={`flex-1 text-[9px] text-center py-0.5 rounded ${
                  i === currentPhase ? 'bg-blue-600 text-white font-semibold' :
                  i < currentPhase ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {p.label.length > 3 ? p.label.slice(0, 3) + '…' : p.label}
                </div>
              ))}
            </div>
          )}

          {/* 主計時顯示 — 橫向緊湊佈局 */}
          <div className="flex items-center gap-3 mb-2">
            {/* 進度環（小） */}
            <div className="relative w-14 h-14 shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="22" fill="none" stroke="#f0f0f0" strokeWidth="5" />
                <circle cx="28" cy="28" r="22" fill="none"
                  stroke={isWarning ? '#ef4444' : '#3b82f6'}
                  strokeWidth="5" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 22}`}
                  strokeDashoffset={`${2 * Math.PI * 22 * (1 - progress / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[9px] font-bold text-gray-500">{Math.round(progress)}%</span>
              </div>
            </div>

            {/* 時間 + 標籤 */}
            <div className="flex-1">
              <div className={`text-3xl font-bold font-mono leading-none ${isWarning ? 'text-red-500 animate-pulse' : 'text-gray-800'}`}>
                {formatTime(timeLeft)}
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5">{phases[currentPhase]?.label}</div>
            </div>
          </div>

          {/* 控制按鈕 */}
          <div className="flex items-center gap-1.5 mb-2">
            <button onClick={() => setTimeLeft(t => Math.max(0, t - 60))}
              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0">
              <Minus size={12} />
            </button>
            <button onClick={() => setRunning(!running)}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                running ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}>
              {running ? <><Pause size={13} /> 暫停</> : <><Play size={13} /> 開始</>}
            </button>
            <button onClick={() => setTimeLeft(t => t + 60)}
              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0">
              <Plus size={12} />
            </button>
            <button onClick={reset}
              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0">
              <RotateCcw size={12} />
            </button>
          </div>

          {/* 快速設定 */}
          <div className="flex gap-1">
            {[60, 180, 300, 600].map(s => (
              <button key={s} onClick={() => { setRunning(false); setTimeLeft(s); setCurrentPhase(0); }}
                className="flex-1 text-[10px] bg-gray-50 hover:bg-gray-100 text-gray-600 py-1 rounded transition-colors">
                {s < 60 ? `${s}s` : `${s / 60}m`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 階段編輯器 */}
      {showPhaseEditor && (
        <div className="border-t border-gray-100 p-3">
          <div className="text-[10px] font-semibold text-gray-500 mb-2">階段式計時設定</div>
          <div className="space-y-1.5">
            {phases.map((p, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <input value={p.label} onChange={e => setPhases(prev => prev.map((ph, idx) => idx === i ? { ...ph, label: e.target.value } : ph))}
                  className="flex-1 border border-gray-200 rounded px-2 py-1 text-[10px] focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <input type="number" value={Math.floor(p.duration / 60)}
                  onChange={e => setPhases(prev => prev.map((ph, idx) => idx === i ? { ...ph, duration: Number(e.target.value) * 60 } : ph))}
                  min={1} className="w-10 border border-gray-200 rounded px-1 py-1 text-[10px] text-center focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <span className="text-[9px] text-gray-400">分</span>
                <button onClick={() => { if (phases.length > 1) setPhases(prev => prev.filter((_, idx) => idx !== i)); }}
                  className="text-gray-300 hover:text-red-400"><X size={11} /></button>
              </div>
            ))}
          </div>
          <button onClick={() => setPhases(prev => [...prev, { label: `階段 ${prev.length + 1}`, duration: 120 }])}
            className="mt-1.5 w-full text-[10px] text-blue-600 py-1 border border-dashed border-blue-200 rounded hover:bg-blue-50 transition-colors">
            + 新增階段
          </button>
          <button onClick={() => { reset(); setShowPhaseEditor(false); }}
            className="mt-1.5 w-full text-[10px] bg-blue-600 text-white py-1.5 rounded hover:bg-blue-700 transition-colors">
            套用設定
          </button>
        </div>
      )}
    </div>
  );
}

// ============ 抽籤 ============
function LotteryPanel() {
  const { activeStudents } = useApp();
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [displayName, setDisplayName] = useState('?');
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const eligible = activeStudents.filter(s => !excluded.has(s.id));

  const playDrum = useCallback(() => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain(); gain.gain.value = 0.5;
      src.connect(gain); gain.connect(ctx.destination);
      src.start();
    } catch {}
  }, []);

  const spin = () => {
    if (eligible.length === 0) { toast.error('沒有可抽籤的學生'); return; }
    setSpinning(true); setWinner(null);
    let count = 0;
    const maxCount = 20 + Math.floor(Math.random() * 15);
    let speed = 80;

    const roll = () => {
      const idx = Math.floor(Math.random() * eligible.length);
      setDisplayName(eligible[idx].name);
      playDrum();
      count++;
      if (count < maxCount) {
        speed = count > maxCount * 0.7 ? speed * 1.15 : speed;
        intervalRef.current = setTimeout(roll, speed);
      } else {
        const finalIdx = Math.floor(Math.random() * eligible.length);
        const finalWinner = eligible[finalIdx];
        setDisplayName(finalWinner.name);
        setWinner(finalWinner.id);
        setSpinning(false);
        toast.success(`🎉 抽中：${finalWinner.name}！`);
        try {
          if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
          const ctx = audioCtxRef.current;
          [523, 659, 784, 1047].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
            osc.start(ctx.currentTime + i * 0.1); osc.stop(ctx.currentTime + i * 0.1 + 0.3);
          });
        } catch {}
      }
    };
    roll();
  };

  const winnerStudent = winner ? activeStudents.find(s => s.id === winner) : null;

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden shrink-0">
        <div className="bg-[#ff6b47] px-3 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Shuffle size={14} />
            <span className="text-sm font-semibold">課堂抽籤</span>
          </div>
          <span className="text-orange-100 text-[10px]">{eligible.length} 人可抽</span>
        </div>

        <div className="p-3">
          {/* 抽籤顯示 */}
          <div
            className={`relative h-16 rounded-xl flex items-center justify-center mb-2.5 cursor-pointer transition-all ${
              spinning ? 'bg-gradient-to-br from-orange-400 to-red-500' :
              winner ? 'bg-gradient-to-br from-green-400 to-teal-500' :
              'bg-gradient-to-br from-blue-500 to-indigo-600'
            }`}
            onClick={() => !spinning && winner && setShowFullscreen(true)}
          >
            <div className={`text-white text-center ${spinning ? 'animate-bounce' : ''}`}>
              <div className="text-xl font-bold">{displayName}</div>
              {winner && <div className="text-[9px] opacity-70 mt-0.5">點擊放大顯示</div>}
            </div>
          </div>

          <button
            onClick={spin}
            disabled={spinning || eligible.length === 0}
            className={`w-full py-2 rounded-xl text-sm font-bold transition-all ${
              spinning ? 'bg-gray-200 text-gray-400 cursor-not-allowed' :
              'bg-[#ff6b47] hover:bg-[#e55a38] text-white shadow-sm hover:shadow-md active:scale-95'
            }`}
          >
            {spinning ? '抽籤中...' : '🎲 開始抽籤'}
          </button>

          {winner && winnerStudent && (
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={() => {
                  setExcluded(prev => new Set(Array.from(prev).concat(winner)));
                  setWinner(null); setDisplayName('?');
                  toast.info(`${winnerStudent.name} 已排除`);
                }}
                className="flex-1 py-1.5 rounded-lg text-[10px] text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                排除，繼續抽
              </button>
              <button
                onClick={() => { setExcluded(new Set()); setWinner(null); setDisplayName('?'); }}
                className="flex-1 py-1.5 rounded-lg text-[10px] text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                重置名單
              </button>
            </div>
          )}

          {excluded.size > 0 && !winner && (
            <button
              onClick={() => { setExcluded(new Set()); setWinner(null); setDisplayName('?'); }}
              className="w-full mt-1.5 py-1.5 rounded-lg text-[10px] text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              重置排除名單（已排除 {excluded.size} 人）
            </button>
          )}
        </div>
      </div>

      {/* 全屏顯示 */}
      {showFullscreen && winner && winnerStudent && (
        <div
          className="fixed inset-0 z-50 bg-gradient-to-br from-[#1e3a5f] to-[#0f1f35] flex items-center justify-center"
          onClick={() => setShowFullscreen(false)}
        >
          <div className="text-center">
            <div className="text-8xl mb-4">🎉</div>
            <div className="text-white text-6xl font-bold mb-4">{winnerStudent.name}</div>
            <div className="text-blue-300 text-xl">恭喜被抽中！</div>
            <div className="text-blue-400 text-sm mt-8 opacity-60">點擊任意位置關閉</div>
          </div>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="absolute w-3 h-3 rounded-sm animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
                  backgroundColor: ['#ff6b47', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'][i % 5],
                  animationDelay: `${Math.random() * 2}s`, animationDuration: `${1 + Math.random()}s`,
                }} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ============ 音效快捷鍵 ============
const SOUND_EFFECTS = [
  { key: '1', label: '掌聲', emoji: '👏', freq: [800, 900, 1000], type: 'applause' },
  { key: '2', label: '鼓聲', emoji: '🥁', freq: [200], type: 'drum' },
  { key: '3', label: '叮！', emoji: '🔔', freq: [1047], type: 'bell' },
  { key: '4', label: '倒數', emoji: '⏰', freq: [440, 880], type: 'countdown' },
  { key: '5', label: '歡呼', emoji: '🎉', freq: [523, 659, 784, 1047], type: 'fanfare' },
  { key: '6', label: '警示', emoji: '⚠️', freq: [300, 200, 300], type: 'warning' },
  { key: '7', label: '正確', emoji: '✅', freq: [523, 784], type: 'correct' },
  { key: '8', label: '錯誤', emoji: '❌', freq: [300, 200], type: 'wrong' },
  { key: '9', label: '靜音', emoji: '🤫', freq: [], type: 'silence' },
];

function SoundPanel() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const playSound = useCallback((type: string, freqs: number[]) => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      if (type === 'applause') {
        for (let i = 0; i < 8; i++) {
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let j = 0; j < data.length; j++) data[j] = (Math.random() * 2 - 1) * 0.3;
          const src = ctx.createBufferSource(); src.buffer = buf;
          const gain = ctx.createGain(); gain.gain.value = 0.4;
          src.connect(gain); gain.connect(ctx.destination);
          src.start(ctx.currentTime + i * 0.08);
        }
      } else if (type === 'drum') {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
        const src = ctx.createBufferSource(); src.buffer = buf;
        const gain = ctx.createGain(); gain.gain.value = 0.8;
        src.connect(gain); gain.connect(ctx.destination); src.start();
      } else if (type === 'silence') {
        toast.info('🤫 請保持安靜！');
      } else {
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = type === 'warning' ? 'sawtooth' : 'sine';
          const t = ctx.currentTime + i * 0.12;
          gain.gain.setValueAtTime(0.3, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
          osc.start(t); osc.stop(t + 0.4);
        });
      }
    } catch {}
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const effect = SOUND_EFFECTS.find(s => s.key === e.key);
      if (effect && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
        playSound(effect.type, effect.freq);
        setActiveKey(effect.key);
        setTimeout(() => setActiveKey(null), 300);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [playSound]);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden shrink-0">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Volume2 size={14} />
          <span className="text-sm font-semibold">音效快捷鍵</span>
        </div>
        <span className="text-purple-200 text-[9px]">數字鍵 1-9</span>
      </div>
      <div className="p-2.5 grid grid-cols-3 gap-1.5">
        {SOUND_EFFECTS.map(effect => (
          <button
            key={effect.key}
            onClick={() => { playSound(effect.type, effect.freq); setActiveKey(effect.key); setTimeout(() => setActiveKey(null), 300); }}
            className={`flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border transition-all ${
              activeKey === effect.key
                ? 'bg-purple-100 border-purple-300 scale-95'
                : 'bg-gray-50 border-gray-100 hover:bg-purple-50 hover:border-purple-200'
            }`}
          >
            <span className="text-base">{effect.emoji}</span>
            <span className="text-[9px] text-gray-600 font-medium">{effect.label}</span>
            <span className="text-[8px] text-gray-400 bg-gray-100 px-1 rounded">{effect.key}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ============ 主組件 ============
export default function RightPanel() {
  return (
    <aside className="w-64 bg-gray-50 border-l border-gray-100 flex flex-col h-screen shrink-0">
      {/* 可滾動容器 */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <TimerPanel />
        <LotteryPanel />
        <SoundPanel />
      </div>
    </aside>
  );
}
