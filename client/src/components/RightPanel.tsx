// 快樂教室 — 右側工具欄
// Design: 計時器、抽籤動畫、音效快捷鍵 (1-9)
import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  Timer, Shuffle, Volume2, Play, Pause, RotateCcw, Plus, Minus,
  Zap, Music, Drum, Clock, ChevronDown, ChevronUp, X, Star
} from 'lucide-react';
import { toast } from 'sonner';

// ============ 計時器 ============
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
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback((freq = 880, duration = 0.3) => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            playBeep(1200, 0.5);
            // 切換到下一階段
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

  const reset = () => {
    setRunning(false);
    setCurrentPhase(0);
    setTimeLeft(phases[0].duration);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const totalDuration = phases[currentPhase]?.duration ?? 1;
  const progress = (timeLeft / totalDuration) * 100;
  const isWarning = timeLeft <= 10 && running;

  const addPhase = () => {
    setPhases(prev => [...prev, { label: `階段 ${prev.length + 1}`, duration: 120 }]);
  };

  const updatePhase = (i: number, field: keyof TimerPhase, value: string | number) => {
    setPhases(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  };

  const removePhase = (i: number) => {
    if (phases.length <= 1) return;
    setPhases(prev => prev.filter((_, idx) => idx !== i));
    if (currentPhase >= phases.length - 1) {
      setCurrentPhase(0);
      setTimeLeft(phases[0].duration);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-[#1e3a5f] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Timer size={15} />
          <span className="text-sm font-semibold">計時器</span>
        </div>
        <button
          onClick={() => setShowPhaseEditor(!showPhaseEditor)}
          className="text-blue-300 hover:text-white transition-colors"
        >
          {showPhaseEditor ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      <div className="p-4">
        {/* 階段顯示 */}
        {phases.length > 1 && (
          <div className="flex gap-1 mb-3">
            {phases.map((p, i) => (
              <div
                key={i}
                className={`flex-1 text-[10px] text-center py-1 rounded transition-colors ${
                  i === currentPhase ? 'bg-blue-600 text-white font-semibold' :
                  i < currentPhase ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                }`}
              >
                {p.label.length > 4 ? p.label.slice(0, 4) + '…' : p.label}
              </div>
            ))}
          </div>
        )}

        {/* 計時顯示 */}
        <div className="text-center mb-3">
          <div className={`text-4xl font-bold font-mono transition-colors ${
            isWarning ? 'text-red-500 animate-pulse' : 'text-gray-800'
          }`}>
            {formatTime(timeLeft)}
          </div>
          {phases[currentPhase] && (
            <div className="text-xs text-gray-400 mt-1">{phases[currentPhase].label}</div>
          )}
        </div>

        {/* 進度環 */}
        <div className="relative w-20 h-20 mx-auto mb-3">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#f0f0f0" strokeWidth="6" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke={isWarning ? '#ef4444' : '#3b82f6'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-600">{Math.round(progress)}%</span>
          </div>
        </div>

        {/* 控制按鈕 */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTimeLeft(t => Math.max(0, t - 60))}
            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <Minus size={14} />
          </button>
          <button
            onClick={() => setRunning(!running)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
              running ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {running ? <><Pause size={15} /> 暫停</> : <><Play size={15} /> 開始</>}
          </button>
          <button
            onClick={() => setTimeLeft(t => t + 60)}
            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={reset}
            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {/* 快速設定 */}
        <div className="flex gap-1.5 mt-2">
          {[60, 180, 300, 600].map(s => (
            <button
              key={s}
              onClick={() => { setRunning(false); setTimeLeft(s); setCurrentPhase(0); }}
              className="flex-1 text-[10px] bg-gray-50 hover:bg-gray-100 text-gray-600 py-1 rounded transition-colors"
            >
              {s < 60 ? `${s}s` : `${s/60}m`}
            </button>
          ))}
        </div>
      </div>

      {/* 階段編輯器 */}
      {showPhaseEditor && (
        <div className="border-t border-gray-100 p-4">
          <div className="text-xs font-semibold text-gray-500 mb-2">階段式計時設定</div>
          <div className="space-y-2">
            {phases.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={p.label}
                  onChange={e => updatePhase(i, 'label', e.target.value)}
                  className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <input
                  type="number"
                  value={Math.floor(p.duration / 60)}
                  onChange={e => updatePhase(i, 'duration', Number(e.target.value) * 60)}
                  min={1}
                  className="w-12 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <span className="text-[10px] text-gray-400">分</span>
                <button onClick={() => removePhase(i)} className="text-gray-300 hover:text-red-400 transition-colors">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addPhase}
            className="mt-2 w-full text-xs text-blue-600 hover:text-blue-700 py-1.5 border border-dashed border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            + 新增階段
          </button>
          <button
            onClick={() => { reset(); setShowPhaseEditor(false); }}
            className="mt-2 w-full text-xs bg-blue-600 text-white py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            套用設定
          </button>
        </div>
      )}
    </div>
  );
}

// ============ 抽籤 ============
function LotteryPanel() {
  const { activeStudents, activeClass } = useApp();
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [displayName, setDisplayName] = useState('?');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const eligible = activeStudents.filter(s => !excluded.has(s.id));

  const playDrum = useCallback(() => {
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = 0.5;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {}
  }, []);

  const spin = () => {
    if (eligible.length === 0) { toast.error('沒有可抽籤的學生'); return; }
    setSpinning(true);
    setWinner(null);
    let count = 0;
    const maxCount = 20 + Math.floor(Math.random() * 15);
    let speed = 80;

    const roll = () => {
      const idx = Math.floor(Math.random() * eligible.length);
      setDisplayName(eligible[idx].name);
      setSpinAngle(a => a + 30);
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
        // Play fanfare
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
            osc.start(ctx.currentTime + i * 0.1);
            osc.stop(ctx.currentTime + i * 0.1 + 0.3);
          });
        } catch {}
      }
    };
    roll();
  };

  const winnerStudent = winner ? activeStudents.find(s => s.id === winner) : null;

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-[#ff6b47] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Shuffle size={15} />
            <span className="text-sm font-semibold">課堂抽籤</span>
          </div>
          <span className="text-orange-100 text-xs">{eligible.length} 人可抽</span>
        </div>

        <div className="p-4">
          {/* 抽籤顯示 */}
          <div
            className={`relative h-24 rounded-xl flex items-center justify-center mb-3 cursor-pointer transition-all ${
              spinning ? 'bg-gradient-to-br from-orange-400 to-red-500' :
              winner ? 'bg-gradient-to-br from-green-400 to-teal-500' :
              'bg-gradient-to-br from-blue-500 to-indigo-600'
            }`}
            onClick={() => !spinning && setShowFullscreen(true)}
          >
            <div className={`text-white text-center transition-all ${spinning ? 'animate-bounce' : ''}`}>
              <div className="text-2xl font-bold">{displayName}</div>
              {winner && <div className="text-xs opacity-80 mt-0.5">點擊放大顯示</div>}
            </div>
            {spinning && (
              <div className="absolute inset-0 rounded-xl overflow-hidden">
                <div className="absolute inset-0 bg-white/10 animate-pulse" />
              </div>
            )}
          </div>

          <button
            onClick={spin}
            disabled={spinning || eligible.length === 0}
            className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all ${
              spinning
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-[#ff6b47] hover:bg-[#e55a38] text-white shadow-sm hover:shadow-md active:scale-95'
            }`}
          >
            {spinning ? '抽籤中...' : '🎲 開始抽籤'}
          </button>

          {winner && (
            <button
              onClick={() => {
                if (winnerStudent) {
                  setExcluded(prev => new Set(Array.from(prev).concat(winner)));
                  setWinner(null);
                  setDisplayName('?');
                  toast.info(`${winnerStudent.name} 已排除`);
                }
              }}
              className="w-full mt-2 py-1.5 rounded-lg text-xs text-gray-500 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              排除此人，繼續抽籤
            </button>
          )}

          {excluded.size > 0 && (
            <button
              onClick={() => { setExcluded(new Set()); setWinner(null); setDisplayName('?'); }}
              className="w-full mt-1.5 py-1.5 rounded-lg text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              重置排除名單 ({excluded.size} 人)
            </button>
          )}
        </div>
      </div>

      {/* 全屏抽籤顯示 */}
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
          {/* 彩紙動畫 */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-3 h-3 rounded-sm animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  backgroundColor: ['#ff6b47', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'][i % 5],
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random()}s`,
                }}
              />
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
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const gain = ctx.createGain();
          gain.gain.value = 0.4;
          src.connect(gain); gain.connect(ctx.destination);
          src.start(ctx.currentTime + i * 0.08);
        }
      } else if (type === 'drum') {
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const gain = ctx.createGain(); gain.gain.value = 0.8;
        src.connect(gain); gain.connect(ctx.destination);
        src.start();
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
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Volume2 size={15} />
          <span className="text-sm font-semibold">音效快捷鍵</span>
        </div>
        <span className="text-purple-200 text-[10px]">按數字鍵 1-9</span>
      </div>
      <div className="p-3 grid grid-cols-3 gap-1.5">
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
            <span className="text-lg">{effect.emoji}</span>
            <span className="text-[10px] text-gray-600 font-medium">{effect.label}</span>
            <span className="text-[9px] text-gray-400 bg-gray-100 px-1 rounded">{effect.key}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RightPanel() {
  return (
    <aside className="w-64 bg-gray-50 border-l border-gray-100 flex flex-col h-screen overflow-y-auto p-3 gap-3 shrink-0">
      <TimerPanel />
      <LotteryPanel />
      <SoundPanel />
    </aside>
  );
}
