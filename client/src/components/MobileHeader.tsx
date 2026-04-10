// 課室雲 ClassCloud — 手機版頂部標題欄
// Design: 緊湊標題列，含班別選擇抽屜、通知、Logo
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Class } from '@/lib/types';
import {
  ChevronDown, Bell, Plus, X, CheckCircle, AlertCircle,
  BookOpen, FileText, CloudIcon
} from 'lucide-react';

const CLASS_COLORS = ['#3b82f6', '#f97316', '#22c55e', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444'];

const VIEW_LABELS: Record<string, string> = {
  overview: '教師總覽', students: '學生名單', assignments: '功課管理',
  quizzes: '測驗管理', topics: '教學進度', seating: '座位表',
  points: '積分系統', notes: '課堂筆記', board: '今日流程',
  analytics: '成績分析', calendar: '課程日曆',
};

export default function MobileHeader() {
  const { state, dispatch, todayTasks, activeClass } = useApp();
  const [showClassDrawer, setShowClassDrawer] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAddClass, setShowAddClass] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newColor, setNewColor] = useState(CLASS_COLORS[0]);

  const urgentCount = todayTasks.filter(t => t.urgent).length;
  const viewLabel = VIEW_LABELS[state.activeView] ?? '總覽';

  const addNewClass = () => {
    if (!newName.trim()) return;
    const cls: Class = {
      id: nanoid(), name: newName.trim(),
      subject: newSubject.trim() || '未分類',
      students: [], color: newColor, totalPoints: 0,
    };
    dispatch({ type: 'ADD_CLASS', payload: cls });
    dispatch({ type: 'SET_ACTIVE_CLASS', payload: cls.id });
    setNewName(''); setNewSubject(''); setNewColor(CLASS_COLORS[0]);
    setShowAddClass(false); setShowClassDrawer(false);
  };

  return (
    <>
      {/* 頂部欄 */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#1e3a5f] text-white h-14 flex items-center px-4 gap-3 shadow-lg">
        {/* Logo */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
            <CloudIcon size={16} className="text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight">ClassCloud</span>
        </div>

        {/* 班別選擇器 */}
        <button
          onClick={() => setShowClassDrawer(true)}
          className="flex items-center gap-1.5 flex-1 min-w-0 bg-white/10 hover:bg-white/20 rounded-lg px-3 py-1.5 transition-colors"
        >
          {activeClass ? (
            <>
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: activeClass.color }} />
              <span className="text-sm font-semibold truncate">{activeClass.name}</span>
              <span className="text-xs text-blue-200 truncate">{activeClass.subject}</span>
            </>
          ) : (
            <span className="text-sm text-blue-200">選擇班別</span>
          )}
          <ChevronDown size={14} className="ml-auto shrink-0 text-blue-300" />
        </button>

        {/* 當前頁面標題 */}
        <span className="text-xs text-blue-200 shrink-0 hidden xs:block">{viewLabel}</span>

        {/* 通知鈴 */}
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center shrink-0 transition-colors"
        >
          <Bell size={16} />
          {urgentCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {urgentCount}
            </span>
          )}
        </button>
      </header>

      {/* 班別選擇抽屜 */}
      {showClassDrawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowClassDrawer(false)} />
          <div className="absolute top-0 left-0 bottom-0 w-72 bg-[#1e3a5f] shadow-2xl flex flex-col">
            {/* 標題 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <CloudIcon size={18} className="text-blue-300" />
                <span className="font-bold text-white text-base">課室雲 ClassCloud</span>
              </div>
              <button onClick={() => setShowClassDrawer(false)} className="text-white/60 hover:text-white p-1">
                <X size={20} />
              </button>
            </div>

            {/* 班別列表 */}
            <div className="flex-1 overflow-y-auto py-3 px-3">
              <div className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-2 px-2">我的班別</div>
              <div className="space-y-1">
                {state.classes.map(cls => (
                  <button
                    key={cls.id}
                    onClick={() => {
                      dispatch({ type: 'SET_ACTIVE_CLASS', payload: cls.id });
                      setShowClassDrawer(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-left ${
                      cls.id === state.activeClassId
                        ? 'bg-white/15 text-white'
                        : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                      style={{ backgroundColor: cls.color }}>
                      {cls.name.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{cls.name}</div>
                      <div className="text-xs text-blue-300">{cls.subject} · {cls.students.length} 人</div>
                    </div>
                    {cls.id === state.activeClassId && (
                      <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* 新增班別 */}
              {!showAddClass ? (
                <button
                  onClick={() => setShowAddClass(true)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 mt-2 rounded-xl text-blue-300 hover:bg-white/10 transition-colors text-sm"
                >
                  <Plus size={16} />
                  新增班別
                </button>
              ) : (
                <div className="mt-3 bg-white/10 rounded-xl p-3 space-y-2">
                  <input value={newName} onChange={e => setNewName(e.target.value)}
                    placeholder="班別名稱（如：1A）"
                    className="w-full bg-white/10 text-white placeholder-blue-300 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    autoFocus />
                  <input value={newSubject} onChange={e => setNewSubject(e.target.value)}
                    placeholder="科目（如：中文）"
                    className="w-full bg-white/10 text-white placeholder-blue-300 border border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  <div className="flex gap-1.5 flex-wrap">
                    {CLASS_COLORS.map(c => (
                      <button key={c} onClick={() => setNewColor(c)}
                        className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                        style={{ backgroundColor: c, borderColor: newColor === c ? 'white' : 'transparent' }} />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowAddClass(false)}
                      className="flex-1 py-2 rounded-lg bg-white/10 text-white text-xs">取消</button>
                    <button onClick={addNewClass}
                      className="flex-1 py-2 rounded-lg bg-blue-500 text-white text-xs font-medium">新增</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 通知抽屜 */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowNotifications(false)} />
          <div className="absolute top-14 right-3 w-72 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-sm">今日提醒</h3>
              <button onClick={() => setShowNotifications(false)} className="text-gray-400">
                <X size={16} />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {todayTasks.length === 0 ? (
                <div className="px-4 py-8 text-center text-gray-400 text-sm">
                  <CheckCircle size={28} className="mx-auto mb-2 text-green-400" />
                  今日沒有提醒
                </div>
              ) : todayTasks.map((task, i) => (
                <button key={i}
                  onClick={() => {
                    dispatch({ type: 'SET_ACTIVE_CLASS', payload: task.classId });
                    dispatch({ type: 'SET_ACTIVE_VIEW', payload: task.type === 'assignment' ? 'assignments' : 'quizzes' });
                    setShowNotifications(false);
                  }}
                  className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 text-left border-b border-gray-50 last:border-0"
                >
                  <AlertCircle size={15} className={task.urgent ? 'text-red-500 mt-0.5 shrink-0' : 'text-amber-500 mt-0.5 shrink-0'} />
                  <div>
                    <div className="text-sm text-gray-700">{task.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">點擊前往處理</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
