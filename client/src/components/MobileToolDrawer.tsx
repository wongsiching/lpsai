// 課室雲 ClassCloud — 手機版工具抽屜
// Design: 底部抽屜，包含計時器、抽籤、音效快捷鍵
import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { X, Play, Pause, RotateCcw, Plus, Minus, Shuffle, Volume2 } from 'lucide-react';

// ── 音效合成 ──────────────────────────────────────────────
function playSound(type: string) {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const g = ctx.createGain();
  g.connect(ctx.destination);
  const o = ctx.createOscillator();
  o.connect(g);

  const now = ctx.currentTime;
  switch (type) {
    case 'clap':
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(800, now); o.frequency.exponentialRampToValueAtTime(200, now + 0.3);
      break;
    case 'drum':
      g.gain.setValueAtTime(0.5, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o.type = 'sine'; o.frequency.setValueAtTime(150, now); o.frequency.exponentialRampToValueAtTime(50, now + 0.4);
      break;
    case 'ding':
      g.gain.setValueAtTime(0.4, now); g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      o.type = 'sine'; o.frequency.setValueAtTime(880, now);
      break;
    case 'countdown':
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      o.type = 'square'; o.frequency.setValueAtTime(440, now);
      break;
    case 'cheer':
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      o.type = 'sine'; o.frequency.setValueAtTime(523, now); o.frequency.setValueAtTime(659, now + 0.1); o.frequency.setValueAtTime(784, now + 0.2);
      break;
    case 'alert':
      g.gain.setValueAtTime(0.4, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      o.type = 'square'; o.frequency.setValueAtTime(300, now); o.frequency.setValueAtTime(200, now + 0.15);
      break;
    case 'correct':
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o.type = 'sine'; o.frequency.setValueAtTime(523, now); o.frequency.setValueAtTime(784, now + 0.2);
      break;
    case 'wrong':
      g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      o.type = 'sawtooth'; o.frequency.setValueAtTime(200, now); o.frequency.exponentialRampToValueAtTime(100, now + 0.4);
      break;
    default:
      return;
  }
  o.start(now); o.stop(now + 1.5);
}

const SOUND_BUTTONS = [
  { key: '1', label: '掌聲', type: 'clap', emoji: '👏' },
  { key: '2', label: '鼓聲', type: 'drum', emoji: '🥁' },
  { key: '3', label: '叮！', type: 'ding', emoji: '🔔' },
  { key: '4', label: '倒數', type: 'countdown', emoji: '⏰' },
  { key: '5', label: '歡呼', type: 'cheer', emoji: '🎉' },
  { key: '6', label: '警示', type: 'alert', emoji: '⚠️' },
  { key: '7', label: '正確', type: 'correct', emoji: '✅' },
  { key: '8', label: '錯誤', type: 'wrong', emoji: '❌' },
];

interface Props {
  onClose: () => void;
}

export default function MobileToolDrawer({ onClose }: Props) {
  const { activeClass } = useApp();
  const [tab, setTab] = useState<'timer' | 'lottery' | 'sound'>('timer');

  // ── 計時器狀態 ──────────────────────────────────────────
  const [totalSeconds, setTotalSeconds] = useState(5 * 60);
  const [remaining, setRemaining] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = useCallback(() => {
    if (remaining <= 0) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          playSound('ding');
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  }, [remaining]);

  const pauseTimer = useCallback(() => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const resetTimer = useCallback(() => {
    pauseTimer();
    setRemaining(totalSeconds);
  }, [pauseTimer, totalSeconds]);

  const adjustTime = (delta: number) => {
    const newTotal = Math.max(60, totalSeconds + delta * 60);
    setTotalSeconds(newTotal);
    if (!running) setRemaining(newTotal);
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = totalSeconds > 0 ? remaining / totalSeconds : 1;
  const circumference = 2 * Math.PI * 45;

  // ── 抽籤狀態 ──────────────────────────────────────────
  const students = activeClass?.students ?? [];
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const [displayName, setDisplayName] = useState('?');
  const rollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const available = students.filter(s => !excluded.has(s.id));

  const startLottery = () => {
    if (available.length === 0) return;
    setRolling(true);
    setPicked(null);
    let count = 0;
    const maxRolls = 20;
    rollRef.current = setInterval(() => {
      const r = available[Math.floor(Math.random() * available.length)];
      setDisplayName(r.name);
      count++;
      if (count >= maxRolls) {
        clearInterval(rollRef.current!);
        setRolling(false);
        setPicked(r.id);
        setDisplayName(r.name);
        playSound('ding');
      }
    }, 80);
  };

  const excludePicked = () => {
    if (picked) {
      setExcluded(prev => new Set(Array.from(prev).concat(picked)));
      setPicked(null);
      setDisplayName('?');
    }
  };

  const resetLottery = () => {
    setExcluded(new Set());
    setPicked(null);
    setDisplayName('?');
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col">
        {/* 把手 */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* 標題 + 關閉 */}
        <div className="flex items-center justify-between px-5 py-2 border-b border-gray-100 shrink-0">
          <h3 className="font-bold text-gray-800">課堂工具</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={20} /></button>
        </div>

        {/* Tab 切換 */}
        <div className="flex bg-gray-100 mx-4 mt-3 rounded-xl p-1 shrink-0">
          {(['timer', 'lottery', 'sound'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
              }`}>
              {t === 'timer' ? '⏱ 計時器' : t === 'lottery' ? '🎲 抽籤' : '🔊 音效'}
            </button>
          ))}
        </div>

        {/* 內容 */}
        <div className="flex-1 overflow-y-auto p-5">

          {/* ── 計時器 ── */}
          {tab === 'timer' && (
            <div className="flex flex-col items-center gap-5">
              {/* 圓形進度 */}
              <div className="relative w-44 h-44">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                  <circle cx="50" cy="50" r="45" fill="none"
                    stroke={progress < 0.2 ? '#ef4444' : progress < 0.5 ? '#f59e0b' : '#3b82f6'}
                    strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-gray-800 tabular-nums">
                    {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* 時間調整 */}
              <div className="flex items-center gap-3">
                {[1, 3, 5, 10].map(m => (
                  <button key={m} onClick={() => adjustTime(m)}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200">
                    +{m}m
                  </button>
                ))}
              </div>

              {/* 控制按鈕 */}
              <div className="flex items-center gap-3 w-full">
                <button onClick={() => adjustTime(-1)} className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200">
                  <Minus size={18} className="text-gray-600" />
                </button>
                <button onClick={running ? pauseTimer : startTimer}
                  className={`flex-1 h-12 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-colors ${
                    running ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'
                  }`}>
                  {running ? <><Pause size={18} /> 暫停</> : <><Play size={18} /> 開始</>}
                </button>
                <button onClick={() => adjustTime(1)} className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200">
                  <Plus size={18} className="text-gray-600" />
                </button>
                <button onClick={resetTimer} className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200">
                  <RotateCcw size={16} className="text-gray-600" />
                </button>
              </div>
            </div>
          )}

          {/* ── 抽籤 ── */}
          {tab === 'lottery' && (
            <div className="flex flex-col items-center gap-4">
              <div className="text-sm text-gray-500">{available.length} 人可抽 · 已排除 {excluded.size} 人</div>

              {/* 顯示區 */}
              <div className={`w-full h-36 rounded-2xl flex items-center justify-center text-3xl font-black transition-all ${
                rolling ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white animate-pulse' :
                picked ? 'bg-gradient-to-br from-orange-400 to-pink-500 text-white' :
                'bg-gray-100 text-gray-400'
              }`}>
                {displayName}
              </div>

              {/* 按鈕 */}
              <button onClick={startLottery} disabled={rolling || available.length === 0}
                className="w-full py-3.5 bg-[#ff6b47] text-white rounded-xl font-bold text-base hover:bg-[#e55a38] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                <Shuffle size={18} />
                {rolling ? '抽籤中...' : '開始抽籤'}
              </button>

              {picked && (
                <div className="flex gap-2 w-full">
                  <button onClick={excludePicked}
                    className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200">
                    排除，繼續抽
                  </button>
                  <button onClick={resetLottery}
                    className="flex-1 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100">
                    重置名單
                  </button>
                </div>
              )}

              {available.length === 0 && (
                <div className="text-center text-gray-400 text-sm">
                  <p>所有學生已被排除</p>
                  <button onClick={resetLottery} className="mt-1 text-blue-500 hover:underline text-sm">重置名單</button>
                </div>
              )}
            </div>
          )}

          {/* ── 音效 ── */}
          {tab === 'sound' && (
            <div>
              <p className="text-xs text-gray-400 text-center mb-4">點擊按鈕播放音效</p>
              <div className="grid grid-cols-4 gap-3">
                {SOUND_BUTTONS.map(btn => (
                  <button key={btn.key} onClick={() => playSound(btn.type)}
                    className="flex flex-col items-center gap-1.5 p-3 bg-gray-50 hover:bg-blue-50 active:bg-blue-100 rounded-xl transition-colors">
                    <span className="text-2xl">{btn.emoji}</span>
                    <span className="text-[10px] font-medium text-gray-600">{btn.label}</span>
                    <span className="text-[9px] text-gray-400">鍵 {btn.key}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                <div className="flex items-center gap-2 text-xs text-blue-600">
                  <Volume2 size={14} />
                  <span>桌面版可使用鍵盤數字鍵 1-8 快速播放</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
