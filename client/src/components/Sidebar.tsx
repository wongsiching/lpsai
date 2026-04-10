// 課室雲 ClassCloud — 左側班級導航欄
// Design: 深靛藍背景，班級色條標識，快捷連結區域
// Features: 班別新增/編輯/刪除、視圖切換、資源傳送門
import { useState, useRef, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Class, QuickLink } from '@/lib/types';
import {
  Plus, Trash2, ExternalLink, Link2, BookOpen,
  Gamepad2, HelpCircle, Youtube, ChevronDown, ChevronRight,
  Users, BarChart3, ClipboardList, FileText, BookMarked, X,
  Pencil, Check, GraduationCap, Grid3x3, Star, NotebookPen,
  Layout, BarChart2, Calendar
} from 'lucide-react';
import { toast } from 'sonner';

const CLASS_COLORS = ['#3b82f6', '#f97316', '#22c55e', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444'];

const ICON_MAP: Record<string, React.ReactNode> = {
  GraduationCap: <GraduationCap size={14} />,
  Gamepad2: <Gamepad2 size={14} />,
  HelpCircle: <HelpCircle size={14} />,
  Youtube: <Youtube size={14} />,
  BookOpen: <BookOpen size={14} />,
  Link2: <Link2 size={14} />,
};

// ── 新增班別對話框 ──────────────────────────────────────
interface AddClassDialogProps {
  onClose: () => void;
  onAdd: (cls: Class) => void;
}

function AddClassDialog({ onClose, onAdd }: AddClassDialogProps) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [color, setColor] = useState(CLASS_COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ id: nanoid(), name: name.trim(), subject: subject.trim() || '未分類', students: [], color, totalPoints: 0 });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-80 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 text-lg">新增班別</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">班別名稱 *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="例：1A、2B"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">科目</label>
            <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="例：中文、英文、數學"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">班別顏色</label>
            <div className="flex gap-2 flex-wrap">
              {CLASS_COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{ backgroundColor: c, borderColor: color === c ? '#1e3a5f' : 'transparent' }} />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">取消</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700">新增</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 班別名稱行內編輯 ──────────────────────────────────────
interface ClassItemProps {
  cls: Class;
  isActive: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onRename: (newName: string, newSubject: string) => void;
}

function ClassItem({ cls, isActive, onSelect, onDelete, onRename }: ClassItemProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(cls.name);
  const [editSubject, setEditSubject] = useState(cls.subject);
  const nameRef = useRef<HTMLInputElement>(null);
  const redCount = cls.students.filter(s => s.trafficLight === 'red').length;

  useEffect(() => {
    if (editing) nameRef.current?.focus();
  }, [editing]);

  const startEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditName(cls.name);
    setEditSubject(cls.subject);
    setEditing(true);
  };

  const commitEdit = () => {
    if (editName.trim()) {
      onRename(editName.trim(), editSubject.trim() || cls.subject);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') setEditing(false);
  };

  if (editing) {
    return (
      <div className="px-2 py-2 rounded-lg bg-white/15 space-y-1" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-1">
          <div className="w-2 h-5 rounded-full shrink-0" style={{ backgroundColor: cls.color }} />
          <input
            ref={nameRef}
            value={editName}
            onChange={e => setEditName(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-white/20 border border-white/30 rounded px-2 py-0.5 text-xs text-white placeholder-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-400"
            placeholder="班別名稱"
          />
          <button onClick={commitEdit} className="text-green-400 hover:text-green-300 shrink-0">
            <Check size={13} />
          </button>
          <button onClick={() => setEditing(false)} className="text-white/40 hover:text-white/70 shrink-0">
            <X size={13} />
          </button>
        </div>
        <input
          value={editSubject}
          onChange={e => setEditSubject(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full bg-white/10 border border-white/20 rounded px-2 py-0.5 text-[10px] text-blue-200 placeholder-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          placeholder="科目（選填）"
        />
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all ${
        isActive ? 'bg-white/15 shadow-sm' : 'hover:bg-white/8'
      }`}
    >
      <div className="w-2 h-6 rounded-full shrink-0" style={{ backgroundColor: cls.color }} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold leading-tight truncate">{cls.name}</div>
        <div className="text-[10px] text-blue-300 leading-tight">{cls.subject} · {cls.students.length}人</div>
      </div>
      {redCount > 0 && (
        <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold shrink-0">{redCount}</span>
      )}
      {/* 編輯按鈕：hover 時顯示 */}
      <button
        onClick={startEdit}
        className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-blue-300 transition-all shrink-0"
        title="重新命名"
      >
        <Pencil size={11} />
      </button>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all shrink-0"
        title="刪除班別"
      >
        <Trash2 size={11} />
      </button>
    </div>
  );
}

// ── 主組件 ──────────────────────────────────────────────
export default function Sidebar() {
  const { state, dispatch, activeClass } = useApp();
  const [showAddClass, setShowAddClass] = useState(false);
  const [showLinks, setShowLinks] = useState(true);
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkName, setNewLinkName] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  const handleAddClass = (cls: Class) => {
    dispatch({ type: 'ADD_CLASS', payload: cls });
    dispatch({ type: 'SET_ACTIVE_CLASS', payload: cls.id });
    toast.success(`班別 ${cls.name} 已新增`);
  };

  const handleDeleteClass = (e: React.MouseEvent, classId: string, className: string) => {
    e.stopPropagation();
    if (confirm(`確定刪除班別「${className}」？此操作無法復原。`)) {
      dispatch({ type: 'DELETE_CLASS', payload: classId });
      toast.success(`班別 ${className} 已刪除`);
    }
  };

  const handleRenameClass = (cls: Class, newName: string, newSubject: string) => {
    dispatch({ type: 'UPDATE_CLASS', payload: { ...cls, name: newName, subject: newSubject } });
    toast.success(`班別已更新為「${newName}」`);
  };

  const handleAddLink = () => {
    if (!newLinkName.trim() || !newLinkUrl.trim()) return;
    const link: QuickLink = {
      id: nanoid(),
      name: newLinkName.trim(),
      url: newLinkUrl.startsWith('http') ? newLinkUrl.trim() : `https://${newLinkUrl.trim()}`,
      icon: 'Link2',
      category: 'custom',
    };
    dispatch({ type: 'ADD_QUICK_LINK', payload: link });
    setNewLinkName('');
    setNewLinkUrl('');
    setShowAddLink(false);
    toast.success('連結已新增');
  };

  const viewGroups = [
    {
      label: '班級管理',
      items: [
        { id: 'overview', label: '教師總覽', icon: <BarChart3 size={14} /> },
        { id: 'students', label: '學生名單', icon: <Users size={14} /> },
        { id: 'seating', label: '座位表', icon: <Grid3x3 size={14} /> },
        { id: 'points', label: '積分系統', icon: <Star size={14} /> },
      ],
    },
    {
      label: '功課 & 測驗',
      items: [
        { id: 'assignments', label: '功課管理', icon: <ClipboardList size={14} /> },
        { id: 'quizzes', label: '測驗管理', icon: <FileText size={14} /> },
        { id: 'analytics', label: '成績分析', icon: <BarChart2 size={14} /> },
      ],
    },
    {
      label: '課堂工具',
      items: [
        { id: 'board', label: '今日流程', icon: <Layout size={14} /> },
        { id: 'notes', label: '課堂筆記', icon: <NotebookPen size={14} /> },
        { id: 'topics', label: '教學進度', icon: <BookMarked size={14} /> },
        { id: 'calendar', label: '課程日曆', icon: <Calendar size={14} /> },
      ],
    },
  ] as const;

  return (
    <>
      <aside className="w-60 bg-[#1e3a5f] text-white flex flex-col h-screen overflow-hidden shrink-0">
        {/* Logo */}
        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#ff6b47] rounded-lg flex items-center justify-center text-white font-bold text-base">☁</div>
            <div>
              <div className="font-bold text-sm leading-tight">課室雲</div>
              <div className="text-[10px] text-blue-200 leading-tight">ClassCloud</div>
            </div>
          </div>
        </div>

        {/* 班別列表 */}
        <div className="px-3 pt-4 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-blue-300 uppercase tracking-wider">我的班別</span>
            <button
              onClick={() => setShowAddClass(true)}
              className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              title="新增班別"
            >
              <Plus size={12} />
            </button>
          </div>
          <div className="space-y-1">
            {state.classes.map(cls => (
              <ClassItem
                key={cls.id}
                cls={cls}
                isActive={cls.id === state.activeClassId}
                onSelect={() => dispatch({ type: 'SET_ACTIVE_CLASS', payload: cls.id })}
                onDelete={e => handleDeleteClass(e, cls.id, cls.name)}
                onRename={(newName, newSubject) => handleRenameClass(cls, newName, newSubject)}
              />
            ))}
            {state.classes.length === 0 && (
              <div className="text-[11px] text-blue-400 text-center py-3 opacity-70">
                點擊 + 新增第一個班別
              </div>
            )}
          </div>
        </div>

        {/* 視圖切換 */}
        {activeClass && (
          <div className="px-3 py-2 border-t border-white/10 overflow-y-auto">
            {viewGroups.map(group => (
              <div key={group.label} className="mb-3">
                <div className="text-[9px] font-semibold text-blue-400 uppercase tracking-wider mb-1 px-1">{group.label}</div>
                <div className="space-y-0.5">
                  {group.items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: item.id as any })}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all text-left ${
                        state.activeView === item.id
                          ? 'bg-[#ff6b47] text-white font-medium'
                          : 'text-blue-100 hover:bg-white/10'
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 快捷連結 */}
        <div className="px-3 py-2 border-t border-white/10 flex-1 overflow-y-auto">
          <button
            onClick={() => setShowLinks(!showLinks)}
            className="flex items-center justify-between w-full mb-2"
          >
            <span className="text-[10px] font-semibold text-blue-300 uppercase tracking-wider">資源傳送門</span>
            {showLinks ? <ChevronDown size={12} className="text-blue-300" /> : <ChevronRight size={12} className="text-blue-300" />}
          </button>
          {showLinks && (
            <div className="space-y-0.5">
              {state.quickLinks.map(link => (
                <div key={link.id} className="group flex items-center gap-2">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-blue-100 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-blue-300">{ICON_MAP[link.icon] ?? <Link2 size={14} />}</span>
                    <span className="truncate">{link.name}</span>
                    <ExternalLink size={10} className="ml-auto shrink-0 opacity-0 group-hover:opacity-60" />
                  </a>
                  <button
                    onClick={() => dispatch({ type: 'DELETE_QUICK_LINK', payload: link.id })}
                    className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all shrink-0 pr-1"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
              {showAddLink ? (
                <div className="mt-2 space-y-1">
                  <input
                    value={newLinkName}
                    onChange={e => setNewLinkName(e.target.value)}
                    placeholder="名稱"
                    className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-white placeholder-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                  <input
                    value={newLinkUrl}
                    onChange={e => setNewLinkUrl(e.target.value)}
                    placeholder="網址"
                    className="w-full bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-white placeholder-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    onKeyDown={e => e.key === 'Enter' && handleAddLink()}
                  />
                  <div className="flex gap-1">
                    <button onClick={handleAddLink} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white rounded px-2 py-1 text-xs">確認</button>
                    <button onClick={() => setShowAddLink(false)} className="flex-1 bg-white/10 hover:bg-white/20 text-white rounded px-2 py-1 text-xs">取消</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddLink(true)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-blue-300 hover:bg-white/10 transition-colors mt-1"
                >
                  <Plus size={12} /> 新增連結
                </button>
              )}
            </div>
          )}
        </div>

        {/* 底部 */}
        <div className="px-4 py-3 border-t border-white/10">
          <div className="text-[10px] text-blue-400 text-center">課室雲 ClassCloud v1.0</div>
        </div>
      </aside>

      {showAddClass && (
        <AddClassDialog onClose={() => setShowAddClass(false)} onAdd={handleAddClass} />
      )}
    </>
  );
}
