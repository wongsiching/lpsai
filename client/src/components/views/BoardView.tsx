// 課室雲 ClassCloud — 公告板 / 今日任務
// Design: 今日課堂流程、可投影到大螢幕、勾選完成
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { DailyTask, DailyTaskItem } from '@/lib/types';
import {
  Layout, Plus, Trash2, Save, X, CheckSquare, Square,
  Clock, Maximize2, GripVertical, ChevronUp, ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';

export default function BoardView() {
  const { activeClass, activeDailyTask, dispatch } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const [items, setItems] = useState<DailyTaskItem[]>(
    activeDailyTask?.items ?? []
  );
  const [newLabel, setNewLabel] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  if (!activeClass) return null;

  const totalMinutes = items.reduce((sum, i) => sum + (i.duration ?? 0), 0);
  const doneCount = items.filter(i => i.done).length;

  const addItem = () => {
    if (!newLabel.trim()) return;
    const item: DailyTaskItem = {
      id: nanoid(),
      label: newLabel.trim(),
      done: false,
      duration: newDuration ? parseInt(newDuration) : undefined,
    };
    setItems(prev => [...prev, item]);
    setNewLabel(''); setNewDuration('');
    setIsDirty(true);
  };

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, done: !i.done } : i));
    setIsDirty(true);
    // 即時儲存 toggle 狀態
    if (activeDailyTask) {
      dispatch({ type: 'TOGGLE_DAILY_TASK', payload: { classId: activeClass.id, date: today, taskId: id } });
    }
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    setIsDirty(true);
  };

  const moveItem = (id: string, dir: 'up' | 'down') => {
    setItems(prev => {
      const idx = prev.findIndex(i => i.id === id);
      if (dir === 'up' && idx === 0) return prev;
      if (dir === 'down' && idx === prev.length - 1) return prev;
      const next = [...prev];
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
    setIsDirty(true);
  };

  const save = () => {
    const task: DailyTask = {
      id: activeDailyTask?.id ?? nanoid(),
      classId: activeClass.id,
      date: today,
      items,
    };
    dispatch({ type: 'SAVE_DAILY_TASKS', payload: task });
    setIsDirty(false);
    toast.success('今日任務已儲存');
  };

  const QUICK_TEMPLATES = [
    ['默書', '10'], ['講解新課', '20'], ['分組討論', '15'],
    ['練習時間', '15'], ['小測', '10'], ['總結回顧', '5'],
  ];

  const BoardContent = ({ fullscreen = false }: { fullscreen?: boolean }) => (
    <div className={`${fullscreen ? 'bg-[#1e3a5f] text-white min-h-screen p-10' : ''}`}>
      {fullscreen && (
        <div className="text-center mb-8">
          <div className="text-4xl font-bold mb-2">{activeClass.name} — 今日課堂流程</div>
          <div className="text-blue-300 text-lg">
            {new Date().toLocaleDateString('zh-HK', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </div>
        </div>
      )}
      <div className={`space-y-${fullscreen ? '4' : '2'}`}>
        {items.length === 0 ? (
          <div className={`text-center py-8 ${fullscreen ? 'text-blue-300' : 'text-gray-400'}`}>
            <Layout size={32} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm">尚未設定今日任務</p>
          </div>
        ) : items.map((item, idx) => (
          <div key={item.id}
            className={`flex items-center gap-3 rounded-${fullscreen ? '2xl' : 'xl'} p-${fullscreen ? '4' : '3'} transition-all ${
              fullscreen
                ? item.done ? 'bg-white/10 opacity-50' : 'bg-white/20 border border-white/30'
                : item.done ? 'bg-gray-50 opacity-60' : 'bg-white border border-gray-100 shadow-sm'
            }`}
          >
            {!fullscreen && (
              <div className="flex flex-col gap-0.5 shrink-0">
                <button onClick={() => moveItem(item.id, 'up')} className="text-gray-200 hover:text-gray-500"><ChevronUp size={12} /></button>
                <button onClick={() => moveItem(item.id, 'down')} className="text-gray-200 hover:text-gray-500"><ChevronDown size={12} /></button>
              </div>
            )}
            <button onClick={() => toggleItem(item.id)} className="shrink-0">
              {item.done
                ? <CheckSquare size={fullscreen ? 28 : 18} className={fullscreen ? 'text-green-400' : 'text-green-500'} />
                : <Square size={fullscreen ? 28 : 18} className={fullscreen ? 'text-white/50' : 'text-gray-300'} />
              }
            </button>
            <div className={`flex-1 ${fullscreen ? 'text-2xl font-bold' : 'text-sm font-medium text-gray-700'} ${item.done ? 'line-through' : ''}`}>
              <span className={`${fullscreen ? 'text-blue-300 mr-3' : 'text-gray-400 text-xs mr-2'}`}>{idx + 1}.</span>
              {item.label}
            </div>
            {item.duration && (
              <div className={`flex items-center gap-1 ${fullscreen ? 'text-blue-300 text-xl' : 'text-xs text-gray-400'}`}>
                <Clock size={fullscreen ? 18 : 11} /> {item.duration} 分
              </div>
            )}
            {!fullscreen && (
              <button onClick={() => removeItem(item.id)} className="text-gray-200 hover:text-red-400 shrink-0">
                <X size={13} />
              </button>
            )}
          </div>
        ))}
      </div>
      {fullscreen && totalMinutes > 0 && (
        <div className="mt-8 text-center text-blue-300 text-xl">
          共 {totalMinutes} 分鐘 · 已完成 {doneCount}/{items.length}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* 全螢幕投影模式 */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" onClick={() => setIsFullscreen(false)}>
          <BoardContent fullscreen />
          <button
            onClick={() => setIsFullscreen(false)}
            className="fixed top-4 right-4 bg-white/20 text-white px-4 py-2 rounded-xl hover:bg-white/30 text-sm"
          >
            <X size={16} className="inline mr-1" /> 關閉投影
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-5">
        {/* 標題 */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Layout size={18} className="text-blue-600" /> 今日課堂流程
            </h2>
            <p className="text-sm text-gray-500">
              {activeClass.name} · {new Date().toLocaleDateString('zh-HK', { month: 'long', day: 'numeric', weekday: 'short' })}
              {totalMinutes > 0 && ` · 共 ${totalMinutes} 分鐘`}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsFullscreen(true)}
              className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-2 rounded-lg text-sm hover:bg-gray-50">
              <Maximize2 size={14} /> 投影模式
            </button>
            {isDirty && (
              <button onClick={save}
                className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                <Save size={14} /> 儲存
              </button>
            )}
          </div>
        </div>

        {/* 進度條 */}
        {items.length > 0 && (
          <div className="mb-4 bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
              <span>課堂進度</span>
              <span className="font-bold text-blue-600">{doneCount} / {items.length} 完成</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${items.length > 0 ? (doneCount / items.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}

        {/* 任務列表 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-4">
          <div className="bg-[#1e3a5f] rounded-t-xl px-4 py-2.5 flex items-center gap-2">
            <Layout size={14} className="text-blue-300" />
            <span className="text-white text-sm font-semibold">課堂任務</span>
          </div>
          <div className="p-3">
            <BoardContent />
          </div>
        </div>

        {/* 新增任務 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4">
          <div className="text-xs font-semibold text-gray-500 mb-2">新增任務</div>
          <div className="flex gap-2 mb-2">
            <input
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addItem()}
              placeholder="任務名稱（例：默書）"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              value={newDuration}
              onChange={e => setNewDuration(e.target.value)}
              placeholder="分鐘"
              type="number"
              min="1"
              className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button onClick={addItem}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
              <Plus size={16} />
            </button>
          </div>
          {/* 快速模板 */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map(([label, dur]) => (
              <button
                key={label}
                onClick={() => {
                  const item: DailyTaskItem = { id: nanoid(), label, done: false, duration: parseInt(dur) };
                  setItems(prev => [...prev, item]);
                  setIsDirty(true);
                }}
                className="px-2.5 py-1 bg-gray-50 text-gray-600 rounded-lg text-xs hover:bg-blue-50 hover:text-blue-700 border border-gray-100 transition-colors"
              >
                {label} <span className="text-gray-400">{dur}分</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
