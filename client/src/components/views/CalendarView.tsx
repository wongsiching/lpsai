// 課室雲 ClassCloud — 課程日曆
// Design: 月曆視圖，支援「單班」和「全校總覽」兩種模式
import { useState, useMemo } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { CalendarEvent } from '@/lib/types';
import {
  Calendar, ChevronLeft, ChevronRight, Plus, X, Globe, BookOpen
} from 'lucide-react';
import { toast } from 'sonner';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const EVENT_TYPE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  assignment: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  quiz:       { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  topic:      { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
  holiday:    { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500' },
  custom:     { bg: 'bg-pink-100', text: 'text-pink-700', dot: 'bg-pink-500' },
};

const EVENT_LABELS: Record<string, string> = {
  assignment: '功課', quiz: '測驗', topic: '課題', holiday: '假期', custom: '自定義',
};

// 班別顏色（全校模式用）
const CLASS_BG_COLORS = [
  'bg-blue-500', 'bg-orange-500', 'bg-green-500', 'bg-purple-500',
  'bg-pink-500', 'bg-teal-500', 'bg-amber-500', 'bg-red-500',
];
const CLASS_LIGHT_COLORS = [
  'bg-blue-50 text-blue-700', 'bg-orange-50 text-orange-700',
  'bg-green-50 text-green-700', 'bg-purple-50 text-purple-700',
  'bg-pink-50 text-pink-700', 'bg-teal-50 text-teal-700',
  'bg-amber-50 text-amber-700', 'bg-red-50 text-red-700',
];

type ViewMode = 'class' | 'all';

export default function CalendarView() {
  const { activeClass, state, dispatch } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>('class');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CalendarEvent['type']>('custom');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newClassId, setNewClassId] = useState<string>(activeClass?.id ?? '');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // 班別顏色索引 map
  const classColorMap = useMemo(() => {
    const map: Record<string, number> = {};
    state.classes.forEach((c, i) => { map[c.id] = i % CLASS_BG_COLORS.length; });
    return map;
  }, [state.classes]);

  // 建立全部事件（含班別資訊）
  interface RichEvent extends CalendarEvent {
    className?: string;
    classColor?: number;
  }

  const allEventsGlobal: RichEvent[] = useMemo(() => {
    const events: RichEvent[] = [];
    state.classes.forEach((cls, idx) => {
      const colorIdx = idx % CLASS_BG_COLORS.length;
      // 功課
      state.assignments.filter(a => a.classId === cls.id).forEach(a => {
        events.push({ id: `assignment-${a.id}`, classId: cls.id, title: a.title, date: a.dueDate, type: 'assignment', className: cls.name, classColor: colorIdx });
      });
      // 測驗
      state.quizzes.filter(q => q.classId === cls.id).forEach(q => {
        events.push({ id: `quiz-${q.id}`, classId: cls.id, title: q.title, date: q.date, type: 'quiz', className: cls.name, classColor: colorIdx });
      });
    });
    // 自定義事件
    state.calendarEvents.forEach(e => {
      const cls = state.classes.find(c => c.id === e.classId);
      events.push({ ...e, className: cls?.name, classColor: cls ? classColorMap[cls.id] : undefined });
    });
    return events;
  }, [state.assignments, state.quizzes, state.calendarEvents, state.classes, classColorMap]);

  // 單班事件
  const allEventsSingleClass: RichEvent[] = useMemo(() => {
    if (!activeClass) return [];
    return allEventsGlobal.filter(e => e.classId === activeClass.id || (!e.classId));
  }, [allEventsGlobal, activeClass]);

  const activeEvents = viewMode === 'all' ? allEventsGlobal : allEventsSingleClass;

  const getEventsForDate = (dateStr: string) =>
    activeEvents.filter(e => e.date === dateStr);

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  const addEvent = () => {
    if (!newTitle.trim()) { toast.error('請輸入事件標題'); return; }
    const targetClassId = viewMode === 'all' ? newClassId : (activeClass?.id ?? '');
    const event: CalendarEvent = {
      id: nanoid(),
      classId: targetClassId,
      title: newTitle.trim(),
      date: newDate,
      type: newType,
    };
    dispatch({ type: 'ADD_CALENDAR_EVENT', payload: event });
    setShowAddDialog(false);
    setNewTitle(''); setNewType('custom');
    toast.success('事件已新增');
  };

  const deleteEvent = (id: string) => {
    if (!id.startsWith('assignment-') && !id.startsWith('quiz-')) {
      dispatch({ type: 'DELETE_CALENDAR_EVENT', payload: id });
      toast.success('事件已刪除');
    } else {
      toast.error('功課/測驗事件請在對應頁面刪除');
    }
  };

  if (!activeClass && viewMode === 'class') {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <div className="text-center">
          <Calendar size={40} className="mx-auto mb-3 opacity-20" />
          <p className="text-sm">請先選擇班別，或切換至「全校總覽」</p>
          <button onClick={() => setViewMode('all')}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
            切換全校總覽
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 標題列 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Calendar size={18} className="text-blue-600" /> 課程日曆
          </h2>
          <p className="text-sm text-gray-500">
            {viewMode === 'all'
              ? `全校總覽 · ${state.classes.length} 個班別`
              : `${activeClass?.name} · 功課截止、測驗、假期一覽`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* 模式切換 */}
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('class')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'class' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BookOpen size={12} /> 單班
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'all' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Globe size={12} /> 全校總覽
            </button>
          </div>
          <button
            onClick={() => { setNewDate(today); setNewClassId(activeClass?.id ?? state.classes[0]?.id ?? ''); setShowAddDialog(true); }}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus size={14} /> 新增事件
          </button>
        </div>
      </div>

      {/* 全校模式：班別圖例 */}
      {viewMode === 'all' && (
        <div className="flex flex-wrap gap-2 mb-4">
          {state.classes.map((cls, idx) => (
            <div key={cls.id} className="flex items-center gap-1.5 bg-white border border-gray-100 rounded-full px-3 py-1 shadow-sm">
              <div className={`w-2.5 h-2.5 rounded-full ${CLASS_BG_COLORS[idx % CLASS_BG_COLORS.length]}`} />
              <span className="text-xs font-medium text-gray-700">{cls.name}</span>
              <span className="text-[10px] text-gray-400">{cls.subject}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-4">
        {/* 月曆主體 */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {/* 月份導航 */}
            <div className="bg-[#1e3a5f] px-4 py-3 flex items-center justify-between">
              <button onClick={prevMonth} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <ChevronLeft size={18} />
              </button>
              <span className="text-white font-bold text-base">
                {year} 年 {month + 1} 月
              </span>
              <button onClick={nextMonth} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <ChevronRight size={18} />
              </button>
            </div>

            {/* 星期標題 */}
            <div className="grid grid-cols-7 bg-gray-50">
              {WEEKDAYS.map((d, i) => (
                <div key={d} className={`text-center text-xs font-semibold py-2 ${
                  i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500'
                }`}>{d}</div>
              ))}
            </div>

            {/* 日期格 */}
            <div className="grid grid-cols-7 border-t border-gray-100">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-24 border-b border-r border-gray-50" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const events = getEventsForDate(dateStr);
                const isToday = dateStr === today;
                const isSelected = dateStr === selectedDate;
                const dayOfWeek = (firstDay + i) % 7;

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                    className={`h-24 border-b border-r border-gray-50 p-1.5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50 ring-1 ring-inset ring-blue-200' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                      isToday ? 'bg-blue-600 text-white' :
                      dayOfWeek === 0 ? 'text-red-400' :
                      dayOfWeek === 6 ? 'text-blue-400' : 'text-gray-700'
                    }`}>
                      {day}
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      {events.slice(0, 3).map(e => {
                        // 全校模式：用班別顏色；單班模式：用事件類型顏色
                        if (viewMode === 'all' && e.classColor !== undefined) {
                          const colorClass = CLASS_LIGHT_COLORS[e.classColor];
                          return (
                            <div key={e.id}
                              className={`text-[9px] px-1 py-0.5 rounded truncate font-medium ${colorClass}`}>
                              <span className="opacity-60">{e.className} · </span>{e.title}
                            </div>
                          );
                        }
                        const style = EVENT_TYPE_COLORS[e.type] || EVENT_TYPE_COLORS.custom;
                        return (
                          <div key={e.id}
                            className={`text-[9px] px-1 py-0.5 rounded truncate ${style.bg} ${style.text} font-medium`}>
                            {e.title}
                          </div>
                        );
                      })}
                      {events.length > 3 && (
                        <div className="text-[9px] text-gray-400 pl-1">+{events.length - 3} 更多</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 圖例 */}
          {viewMode === 'class' && (
            <div className="flex items-center gap-4 mt-3 flex-wrap">
              {Object.entries(EVENT_LABELS).map(([type, label]) => (
                <div key={type} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className={`w-2 h-2 rounded-full ${EVENT_TYPE_COLORS[type].dot}`} />
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 右側面板 */}
        <div className="w-60 shrink-0 space-y-3">
          {/* 選定日期事件 */}
          {selectedDate ? (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-[#1e3a5f] px-3 py-2.5">
                <div className="text-white text-sm font-semibold">
                  {new Date(selectedDate + 'T00:00:00').toLocaleDateString('zh-HK', {
                    month: 'long', day: 'numeric', weekday: 'short'
                  })}
                </div>
                <div className="text-blue-300 text-xs">{selectedEvents.length} 個事件</div>
              </div>
              <div className="p-2 space-y-1.5 max-h-64 overflow-y-auto">
                {selectedEvents.length === 0 ? (
                  <div className="text-center py-6 text-gray-400">
                    <p className="text-xs">今日無事件</p>
                    <button
                      onClick={() => { setNewDate(selectedDate); setShowAddDialog(true); }}
                      className="mt-2 text-xs text-blue-500 hover:underline"
                    >
                      新增事件
                    </button>
                  </div>
                ) : selectedEvents.map(e => {
                  const isCustom = !e.id.startsWith('assignment-') && !e.id.startsWith('quiz-');
                  const style = EVENT_TYPE_COLORS[e.type] || EVENT_TYPE_COLORS.custom;
                  return (
                    <div key={e.id} className={`flex items-start gap-2 p-2 rounded-lg ${style.bg}`}>
                      {viewMode === 'all' && e.classColor !== undefined && (
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${CLASS_BG_COLORS[e.classColor]}`} />
                      )}
                      {viewMode === 'class' && (
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${style.dot}`} />
                      )}
                      <div className="flex-1 min-w-0">
                        {viewMode === 'all' && e.className && (
                          <div className="text-[10px] text-gray-400 mb-0.5">{e.className}</div>
                        )}
                        <div className={`text-xs font-semibold ${style.text} truncate`}>{e.title}</div>
                        <div className="text-[10px] text-gray-400">{EVENT_LABELS[e.type]}</div>
                      </div>
                      {isCustom && (
                        <button onClick={() => deleteEvent(e.id)} className="text-gray-300 hover:text-red-400 shrink-0">
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="p-2 border-t border-gray-50">
                <button
                  onClick={() => { setNewDate(selectedDate); setNewClassId(activeClass?.id ?? state.classes[0]?.id ?? ''); setShowAddDialog(true); }}
                  className="w-full py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100 flex items-center justify-center gap-1"
                >
                  <Plus size={11} /> 新增事件
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center text-gray-400">
              <Calendar size={28} className="mx-auto mb-2 opacity-20" />
              <p className="text-xs">點擊日期查看事件</p>
            </div>
          )}

          {/* 即將到來的事件 */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-3 py-2 border-b border-gray-50 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-600">即將到來</span>
              {viewMode === 'all' && <span className="text-[10px] text-gray-400">全校</span>}
            </div>
            <div className="p-2 space-y-1 max-h-56 overflow-y-auto">
              {activeEvents
                .filter(e => e.date >= today)
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 10)
                .map(e => {
                  const style = EVENT_TYPE_COLORS[e.type] || EVENT_TYPE_COLORS.custom;
                  return (
                    <div key={e.id} className="flex items-center gap-2 py-1 group">
                      {viewMode === 'all' && e.classColor !== undefined ? (
                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${CLASS_BG_COLORS[e.classColor]}`} />
                      ) : (
                        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-gray-700 truncate">
                          {viewMode === 'all' && e.className && (
                            <span className="text-gray-400 mr-1">[{e.className}]</span>
                          )}
                          {e.title}
                        </div>
                        <div className="text-[10px] text-gray-400">{e.date} · {EVENT_LABELS[e.type]}</div>
                      </div>
                    </div>
                  );
                })}
              {activeEvents.filter(e => e.date >= today).length === 0 && (
                <div className="text-center py-4 text-xs text-gray-400">暫無即將到來的事件</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 新增事件對話框 */}
      {showAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-80 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">新增日曆事件</h3>
              <button onClick={() => setShowAddDialog(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">事件標題 *</label>
                <input value={newTitle} onChange={e => setNewTitle(e.target.value)}
                  placeholder="例：學校假期、補課"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">日期</label>
                <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {/* 全校模式：選擇班別 */}
              {viewMode === 'all' && state.classes.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">所屬班別</label>
                  <select value={newClassId} onChange={e => setNewClassId(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {state.classes.map(cls => (
                      <option key={cls.id} value={cls.id}>{cls.name} — {cls.subject}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">類型</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['holiday', 'custom', 'topic'] as const).map(t => (
                    <button key={t} onClick={() => setNewType(t)}
                      className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        newType === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {EVENT_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={addEvent}
                className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors">
                確認新增
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
