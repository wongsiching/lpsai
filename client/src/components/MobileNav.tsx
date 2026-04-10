// 課室雲 ClassCloud — 手機版底部導航列
// Design: 固定底部，5個主要功能快捷入口 + 更多選單
import { useApp } from '@/contexts/AppContext';
import {
  BarChart3, Users, ClipboardList, Timer, MoreHorizontal,
  Grid3x3, Star, FileText, BookMarked, NotebookPen,
  Layout, BarChart2, Calendar, X, Shuffle
} from 'lucide-react';
import { useState } from 'react';

const BOTTOM_NAV = [
  { id: 'overview', label: '總覽', icon: BarChart3 },
  { id: 'students', label: '學生', icon: Users },
  { id: 'assignments', label: '功課', icon: ClipboardList },
  { id: 'timer', label: '工具', icon: Timer },
  { id: 'more', label: '更多', icon: MoreHorizontal },
];

const MORE_ITEMS = [
  { group: '班級管理', items: [
    { id: 'seating', label: '座位表', icon: Grid3x3 },
    { id: 'points', label: '積分系統', icon: Star },
  ]},
  { group: '功課 & 測驗', items: [
    { id: 'quizzes', label: '測驗管理', icon: FileText },
    { id: 'analytics', label: '成績分析', icon: BarChart2 },
  ]},
  { group: '課堂工具', items: [
    { id: 'board', label: '今日流程', icon: Layout },
    { id: 'notes', label: '課堂筆記', icon: NotebookPen },
    { id: 'topics', label: '教學進度', icon: BookMarked },
    { id: 'calendar', label: '課程日曆', icon: Calendar },
    { id: 'grouping', label: '智慧分組', icon: Shuffle },
  ]},
];

interface MobileNavProps {
  onTimerOpen: () => void;
  onGroupingOpen: () => void;
}

export default function MobileNav({ onTimerOpen, onGroupingOpen }: MobileNavProps) {
  const { state, dispatch } = useApp();
  const [showMore, setShowMore] = useState(false);

  const handleNavClick = (id: string) => {
    if (id === 'timer') {
      onTimerOpen();
      return;
    }
    if (id === 'more') {
      setShowMore(true);
      return;
    }
    dispatch({ type: 'SET_ACTIVE_VIEW', payload: id as any });
  };

  const handleMoreItem = (id: string) => {
    if (id === 'grouping') {
      onGroupingOpen();
    } else {
      dispatch({ type: 'SET_ACTIVE_VIEW', payload: id as any });
    }
    setShowMore(false);
  };

  const isActive = (id: string) => {
    if (id === 'more') return false;
    if (id === 'timer') return false;
    return state.activeView === id;
  };

  return (
    <>
      {/* 底部導航列 */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 shadow-lg md:hidden safe-area-pb">
        <div className="flex items-stretch h-16">
          {BOTTOM_NAV.map(item => {
            const Icon = item.icon;
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <div className={`p-1.5 rounded-xl transition-colors ${active ? 'bg-blue-50' : ''}`}>
                  <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                </div>
                <span className={`text-[10px] font-medium ${active ? 'text-blue-600' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 更多選單抽屜 */}
      {showMore && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowMore(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl">
            {/* 拖曳把手 */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-gray-200 rounded-full" />
            </div>
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-800">更多功能</h3>
              <button onClick={() => setShowMore(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={20} />
              </button>
            </div>
            <div className="px-4 py-3 space-y-4 max-h-[60vh] overflow-y-auto pb-8">
              {MORE_ITEMS.map(group => (
                <div key={group.group}>
                  <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
                    {group.group}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const active = state.activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleMoreItem(item.id)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-colors ${
                            active ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          <Icon size={22} strokeWidth={1.8} />
                          <span className="text-[10px] font-medium text-center leading-tight">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
