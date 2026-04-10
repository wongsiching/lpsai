// 課室雲 ClassCloud — 積分系統
// Design: 即時加減分、排行榜、積分記錄
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { PointEvent } from '@/lib/types';
import {
  Star, Plus, Minus, Trophy, Users, RotateCcw,
  TrendingUp, Zap, Award
} from 'lucide-react';
import { toast } from 'sonner';

const QUICK_REASONS = [
  { label: '答對問題', delta: 1, emoji: '✅' },
  { label: '積極參與', delta: 1, emoji: '🙋' },
  { label: '字跡工整', delta: 1, emoji: '✏️' },
  { label: '幫助同學', delta: 1, emoji: '🤝' },
  { label: '違規行為', delta: -1, emoji: '⚠️' },
  { label: '未完成功課', delta: -1, emoji: '📚' },
];

const MEDAL_CONFIG = [
  { rank: 1, icon: '🥇', color: 'text-yellow-500', bg: 'bg-yellow-50 border-yellow-200' },
  { rank: 2, icon: '🥈', color: 'text-gray-400', bg: 'bg-gray-50 border-gray-200' },
  { rank: 3, icon: '🥉', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
];

export default function PointsView() {
  const { activeClass, activeStudents, activePointEvents, dispatch } = useApp();
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [customDelta, setCustomDelta] = useState(1);
  const [customReason, setCustomReason] = useState('');
  const [tab, setTab] = useState<'board' | 'log'>('board');

  if (!activeClass) return null;

  const sorted = [...activeStudents].sort((a, b) => (b.points || 0) - (a.points || 0));

  const toggleStudent = (id: string) => {
    setSelectedStudents(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedStudents(new Set(activeStudents.map(s => s.id)));
  const clearSelection = () => setSelectedStudents(new Set());

  const addPoints = (delta: number, reason: string) => {
    if (selectedStudents.size === 0 && delta !== 0) {
      toast.error('請先選擇學生');
      return;
    }
    const targets = selectedStudents.size > 0 ? Array.from(selectedStudents) : null;

    if (targets === null) {
      // 全班
      const event: PointEvent = {
        id: nanoid(), classId: activeClass.id,
        studentId: null, delta, reason,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_POINT_EVENT', payload: event });
      toast.success(`全班 ${delta > 0 ? '+' : ''}${delta} 分：${reason}`);
    } else {
      targets.forEach(studentId => {
        const event: PointEvent = {
          id: nanoid(), classId: activeClass.id,
          studentId, delta, reason,
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: 'ADD_POINT_EVENT', payload: event });
      });
      const names = activeStudents.filter(s => targets.includes(s.id)).map(s => s.name).join('、');
      toast.success(`${names} ${delta > 0 ? '+' : ''}${delta} 分：${reason}`);
    }
    clearSelection();
  };

  const recentEvents = [...activePointEvents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 30);

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 標題 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Star size={18} className="text-yellow-500" /> 積分系統
          </h2>
          <p className="text-sm text-gray-500">{activeClass.name} · 點擊學生選取，再按加減分</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTab('board')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === 'board' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            <Trophy size={14} className="inline mr-1" />排行榜
          </button>
          <button onClick={() => setTab('log')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${tab === 'log' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            <TrendingUp size={14} className="inline mr-1" />記錄
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        {/* 左側：學生選取 + 快速加分 */}
        <div className="w-64 shrink-0 space-y-3">
          {/* 選取控制 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">
                已選 {selectedStudents.size} 人
              </span>
              <div className="flex gap-1">
                <button onClick={selectAll} className="text-[10px] text-blue-500 hover:underline">全選</button>
                <span className="text-gray-300">|</span>
                <button onClick={clearSelection} className="text-[10px] text-gray-400 hover:underline">清除</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 max-h-48 overflow-y-auto">
              {activeStudents.sort((a, b) => a.number - b.number).map(s => (
                <button
                  key={s.id}
                  onClick={() => toggleStudent(s.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-all ${
                    selectedStudents.has(s.id)
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-[9px] opacity-60">{s.number}</span>
                  <span className="truncate">{s.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 快速加分按鈕 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-2">快速加減分</div>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_REASONS.map((r, i) => (
                <button
                  key={i}
                  onClick={() => addPoints(r.delta, r.label)}
                  className={`flex items-center gap-1 px-2 py-2 rounded-lg text-[10px] font-medium transition-all ${
                    r.delta > 0
                      ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-100'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100'
                  }`}
                >
                  <span>{r.emoji}</span>
                  <span className="truncate">{r.label}</span>
                  <span className="ml-auto font-bold">{r.delta > 0 ? `+${r.delta}` : r.delta}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 自定義加分 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-2">自定義</div>
            <input
              value={customReason}
              onChange={e => setCustomReason(e.target.value)}
              placeholder="原因（選填）"
              className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex items-center gap-2">
              <button onClick={() => setCustomDelta(d => Math.max(-10, d - 1))}
                className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center font-bold">
                <Minus size={14} />
              </button>
              <div className={`flex-1 text-center text-xl font-bold ${customDelta > 0 ? 'text-green-600' : customDelta < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                {customDelta > 0 ? `+${customDelta}` : customDelta}
              </div>
              <button onClick={() => setCustomDelta(d => Math.min(10, d + 1))}
                className="w-8 h-8 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center font-bold">
                <Plus size={14} />
              </button>
            </div>
            <button
              onClick={() => addPoints(customDelta, customReason || (customDelta > 0 ? '加分' : '扣分'))}
              className="w-full mt-2 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-1"
            >
              <Zap size={12} /> 確認加分
            </button>
          </div>

          {/* 全班加分 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
              <Users size={11} /> 全班操作
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => { clearSelection(); addPoints(1, '全班表現良好'); }}
                className="flex-1 py-2 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors">
                全班 +1
              </button>
              <button onClick={() => { clearSelection(); addPoints(-1, '全班需要改善'); }}
                className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors">
                全班 -1
              </button>
            </div>
          </div>
        </div>

        {/* 右側：排行榜 / 記錄 */}
        <div className="flex-1">
          {tab === 'board' ? (
            <div className="space-y-2">
              {/* 前三名特別顯示 */}
              {sorted.length >= 3 && (
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[sorted[1], sorted[0], sorted[2]].map((s, displayIdx) => {
                    const actualRank = displayIdx === 0 ? 2 : displayIdx === 1 ? 1 : 3;
                    const medal = MEDAL_CONFIG.find(m => m.rank === actualRank)!;
                    if (!s) return null;
                    return (
                      <div key={s.id} className={`rounded-xl border p-3 text-center ${medal.bg} ${actualRank === 1 ? 'scale-105 shadow-md' : ''}`}>
                        <div className="text-2xl mb-1">{medal.icon}</div>
                        <div className="font-bold text-gray-800 text-sm">{s.name}</div>
                        <div className={`text-lg font-bold ${medal.color}`}>{s.points || 0}</div>
                        <div className="text-[10px] text-gray-400">分</div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 完整排行榜 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="bg-[#1e3a5f] px-4 py-2.5 flex items-center gap-2">
                  <Trophy size={14} className="text-yellow-400" />
                  <span className="text-white text-sm font-semibold">積分排行榜</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {sorted.map((s, idx) => {
                    const medal = MEDAL_CONFIG.find(m => m.rank === idx + 1);
                    return (
                      <div key={s.id}
                        onClick={() => toggleStudent(s.id)}
                        className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                          selectedStudents.has(s.id) ? 'bg-blue-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-6 text-center">
                          {medal ? (
                            <span className="text-base">{medal.icon}</span>
                          ) : (
                            <span className="text-xs text-gray-400 font-bold">{idx + 1}</span>
                          )}
                        </div>
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                          {s.number}
                        </div>
                        <div className="flex-1 text-sm font-medium text-gray-700">{s.name}</div>
                        {/* 積分條 */}
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                            style={{ width: `${Math.min(100, ((s.points || 0) / Math.max(1, sorted[0].points || 1)) * 100)}%` }}
                          />
                        </div>
                        <div className={`text-sm font-bold w-10 text-right ${
                          (s.points || 0) > 0 ? 'text-green-600' : (s.points || 0) < 0 ? 'text-red-500' : 'text-gray-400'
                        }`}>
                          {s.points || 0}
                        </div>
                        {selectedStudents.has(s.id) && (
                          <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                            <span className="text-white text-[8px]">✓</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* 積分記錄 */
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-[#1e3a5f] px-4 py-2.5 flex items-center gap-2">
                <TrendingUp size={14} className="text-blue-300" />
                <span className="text-white text-sm font-semibold">積分記錄</span>
                <span className="text-blue-300 text-xs ml-auto">最近 30 條</span>
              </div>
              {recentEvents.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Award size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">尚無積分記錄</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentEvents.map(event => {
                    const student = event.studentId
                      ? activeStudents.find(s => s.id === event.studentId)
                      : null;
                    const time = new Date(event.createdAt);
                    return (
                      <div key={event.id} className="flex items-center gap-3 px-4 py-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          event.delta > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'
                        }`}>
                          {event.delta > 0 ? `+${event.delta}` : event.delta}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700">
                            {student ? student.name : '全班'}
                          </div>
                          <div className="text-xs text-gray-400">{event.reason}</div>
                        </div>
                        <div className="text-[10px] text-gray-300">
                          {time.getHours().toString().padStart(2, '0')}:{time.getMinutes().toString().padStart(2, '0')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
