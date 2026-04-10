// 課室雲 ClassCloud — 頂部通知欄
// Design: 白色背景，今日任務概覽，班級快速切換
import { useApp } from '@/contexts/AppContext';
import { useTeacherAuth } from '@/hooks/useTeacherAuth';
import { Bell, Calendar, AlertCircle, CheckCircle, BookOpen, FileText, LogOut, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'wouter';

export default function TopBar() {
  const { state, dispatch, todayTasks, activeClass } = useApp();
  const { teacher, isAdmin, logout } = useTeacherAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [, setLocation] = useLocation();

  const today = new Date();
  const dateStr = today.toLocaleDateString('zh-HK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const urgentCount = todayTasks.filter(t => t.urgent).length;

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-4 shrink-0 shadow-sm z-10">
      {/* 日期 */}
      <div className="flex items-center gap-2 text-gray-500 text-sm shrink-0">
        <Calendar size={15} className="text-blue-500" />
        <span className="font-medium text-gray-700">{dateStr}</span>
      </div>

      {/* 今日任務概覽 */}
      <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide">
        {todayTasks.length === 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full">
            <CheckCircle size={12} />
            <span>今日沒有緊急任務</span>
          </div>
        ) : (
          todayTasks.map((task, i) => (
            <button
              key={i}
              onClick={() => {
                dispatch({ type: 'SET_ACTIVE_CLASS', payload: task.classId });
                dispatch({ type: 'SET_ACTIVE_VIEW', payload: task.type === 'assignment' ? 'assignments' : 'quizzes' });
              }}
              className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full whitespace-nowrap transition-colors shrink-0 ${
                task.urgent
                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                  : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
              }`}
            >
              {task.type === 'assignment' ? <BookOpen size={11} /> : <FileText size={11} />}
              {task.title}
            </button>
          ))
        )}
      </div>

      {/* 班級快速切換 */}
      <div className="flex items-center gap-1 shrink-0">
        {state.classes.map(cls => (
          <button
            key={cls.id}
            onClick={() => dispatch({ type: 'SET_ACTIVE_CLASS', payload: cls.id })}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              cls.id === state.activeClassId
                ? 'text-white shadow-sm'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            style={cls.id === state.activeClassId ? { backgroundColor: cls.color } : {}}
          >
            {cls.name}
          </button>
        ))}
      </div>

      {/* 通知鈴 */}
      <div className="relative shrink-0">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
        >
          <Bell size={15} className="text-gray-600" />
          {urgentCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {urgentCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-10 w-72 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800 text-sm">今日提醒</h3>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {todayTasks.length === 0 ? (
                <div className="px-4 py-6 text-center text-gray-400 text-sm">
                  <CheckCircle size={24} className="mx-auto mb-2 text-green-400" />
                  今日沒有提醒
                </div>
              ) : (
                todayTasks.map((task, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      dispatch({ type: 'SET_ACTIVE_CLASS', payload: task.classId });
                      dispatch({ type: 'SET_ACTIVE_VIEW', payload: task.type === 'assignment' ? 'assignments' : 'quizzes' });
                      setShowNotifications(false);
                    }}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
                  >
                    <AlertCircle size={15} className={task.urgent ? 'text-red-500 mt-0.5 shrink-0' : 'text-amber-500 mt-0.5 shrink-0'} />
                    <div>
                      <div className="text-sm text-gray-700">{task.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">點擊前往處理</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* 當前班別顯示 */}
      {activeClass && (
        <div className="flex items-center gap-2 shrink-0 pl-2 border-l border-gray-100">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: activeClass.color }} />
          <span className="text-sm font-semibold text-gray-700">{activeClass.name}</span>
          <span className="text-xs text-gray-400">{activeClass.subject}</span>
        </div>
      )}

      {/* 教師帳戶 */}
      {teacher && (
        <div className="flex items-center gap-1 shrink-0 pl-2 border-l border-gray-100">
          <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-100 px-2.5 py-1.5 rounded-lg">
            <User size={13} className="text-gray-500" />
            <span className="font-medium">{teacher.displayName}</span>
          </div>
          {isAdmin && (
            <button
              onClick={() => setLocation('/admin')}
              className="w-7 h-7 rounded-lg bg-amber-50 hover:bg-amber-100 flex items-center justify-center transition-colors"
              title="管理員後台"
            >
              <ShieldCheck size={14} className="text-amber-600" />
            </button>
          )}
          <button
            onClick={logout}
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-red-50 flex items-center justify-center transition-colors"
            title="登出"
          >
            <LogOut size={14} className="text-gray-500 hover:text-red-500" />
          </button>
        </div>
      )}
    </header>
  );
}
