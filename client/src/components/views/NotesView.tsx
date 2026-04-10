// 課室雲 ClassCloud — 課堂筆記 / 備課板
// Design: 日期導航、筆記編輯、待跟進事項
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { LessonNote } from '@/lib/types';
import {
  BookOpen, Plus, Trash2, Save, X, ChevronLeft, ChevronRight,
  CheckSquare, Square, Edit3, Calendar
} from 'lucide-react';
import { toast } from 'sonner';

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('zh-HK', { month: 'long', day: 'numeric', weekday: 'short' });
}

export default function NotesView() {
  const { activeClass, activeLessonNotes, dispatch } = useApp();
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    activeLessonNotes[0]?.id ?? null
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editFollowUps, setEditFollowUps] = useState<string[]>([]);
  const [newFollowUp, setNewFollowUp] = useState('');

  if (!activeClass) return null;

  const selectedNote = activeLessonNotes.find(n => n.id === selectedNoteId) ?? null;

  const startNew = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditTitle(`${today} 課堂筆記`);
    setEditContent('');
    setEditFollowUps([]);
    setSelectedNoteId(null);
    setIsEditing(true);
  };

  const startEdit = (note: LessonNote) => {
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditFollowUps([...note.followUps]);
    setSelectedNoteId(note.id);
    setIsEditing(true);
  };

  const saveNote = () => {
    if (!editTitle.trim()) { toast.error('請輸入標題'); return; }
    const now = new Date().toISOString();
    const note: LessonNote = {
      id: selectedNoteId ?? nanoid(),
      classId: activeClass.id,
      date: new Date().toISOString().split('T')[0],
      title: editTitle.trim(),
      content: editContent,
      followUps: editFollowUps.filter(f => f.trim()),
      createdAt: selectedNote?.createdAt ?? now,
      updatedAt: now,
    };
    dispatch({ type: 'SAVE_LESSON_NOTE', payload: note });
    setSelectedNoteId(note.id);
    setIsEditing(false);
    toast.success('筆記已儲存');
  };

  const deleteNote = (id: string) => {
    if (!confirm('確定刪除此筆記？')) return;
    dispatch({ type: 'DELETE_LESSON_NOTE', payload: id });
    setSelectedNoteId(activeLessonNotes.find(n => n.id !== id)?.id ?? null);
    setIsEditing(false);
    toast.success('筆記已刪除');
  };

  const addFollowUp = () => {
    if (!newFollowUp.trim()) return;
    setEditFollowUps(prev => [...prev, newFollowUp.trim()]);
    setNewFollowUp('');
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* 左側：筆記列表 */}
      <div className="w-56 border-r border-gray-100 flex flex-col bg-gray-50">
        <div className="p-3 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
              <BookOpen size={14} className="text-blue-600" /> 課堂筆記
            </h3>
            <button onClick={startNew}
              className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors">
              <Plus size={12} />
            </button>
          </div>
          <p className="text-[10px] text-gray-400">{activeClass.name} · {activeLessonNotes.length} 篇</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {activeLessonNotes.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <BookOpen size={24} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">尚無筆記</p>
              <button onClick={startNew} className="mt-2 text-xs text-blue-500 hover:underline">新增第一篇</button>
            </div>
          )}
          {activeLessonNotes.map(note => (
            <button
              key={note.id}
              onClick={() => { setSelectedNoteId(note.id); setIsEditing(false); }}
              className={`w-full text-left p-2.5 rounded-xl transition-all ${
                selectedNoteId === note.id && !isEditing
                  ? 'bg-white border border-blue-200 shadow-sm'
                  : 'hover:bg-white hover:border hover:border-gray-100'
              }`}
            >
              <div className="text-xs font-semibold text-gray-700 truncate">{note.title}</div>
              <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                <Calendar size={9} /> {formatDate(note.date)}
              </div>
              {note.followUps.length > 0 && (
                <div className="text-[9px] text-amber-500 mt-0.5">
                  {note.followUps.length} 項待跟進
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 右側：筆記內容 / 編輯 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {isEditing ? (
          /* 編輯模式 */
          <div className="flex-1 flex flex-col overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">{selectedNoteId ? '編輯筆記' : '新增筆記'}</h3>
              <div className="flex gap-2">
                <button onClick={() => setIsEditing(false)}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                  <X size={13} /> 取消
                </button>
                <button onClick={saveNote}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                  <Save size={13} /> 儲存
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">標題</label>
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例：2026-04-10 第三課教學筆記" />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">課堂內容 / 備注</label>
                <textarea
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  rows={8}
                  placeholder={`今日教學重點...\n\n下節課安排：\n- \n- \n\n學生表現：`}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-2">待跟進事項</label>
                <div className="space-y-1.5 mb-2">
                  {editFollowUps.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-1.5">
                      <CheckSquare size={12} className="text-amber-500 shrink-0" />
                      <span className="flex-1 text-sm text-gray-700">{f}</span>
                      <button onClick={() => setEditFollowUps(prev => prev.filter((_, idx) => idx !== i))}
                        className="text-gray-300 hover:text-red-400"><X size={12} /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newFollowUp}
                    onChange={e => setNewFollowUp(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addFollowUp()}
                    placeholder="新增待跟進事項..."
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button onClick={addFollowUp}
                    className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-sm hover:bg-amber-600">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : selectedNote ? (
          /* 查看模式 */
          <div className="flex-1 overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{selectedNote.title}</h3>
                <div className="text-sm text-gray-400 flex items-center gap-1 mt-0.5">
                  <Calendar size={12} /> {formatDate(selectedNote.date)}
                  <span className="mx-1">·</span>
                  更新於 {new Date(selectedNote.updatedAt).toLocaleTimeString('zh-HK', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(selectedNote)}
                  className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                  <Edit3 size={13} /> 編輯
                </button>
                <button onClick={() => deleteNote(selectedNote.id)}
                  className="flex items-center gap-1 px-3 py-1.5 border border-red-100 rounded-lg text-sm text-red-500 hover:bg-red-50">
                  <Trash2 size={13} /> 刪除
                </button>
              </div>
            </div>

            {/* 筆記內容 */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 shadow-sm">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                {selectedNote.content || <span className="text-gray-300 italic">（無內容）</span>}
              </pre>
            </div>

            {/* 待跟進事項 */}
            {selectedNote.followUps.length > 0 && (
              <div className="bg-amber-50 rounded-xl border border-amber-100 p-4">
                <div className="text-sm font-semibold text-amber-700 mb-2 flex items-center gap-1.5">
                  <CheckSquare size={14} /> 待跟進事項 ({selectedNote.followUps.length})
                </div>
                <div className="space-y-1.5">
                  {selectedNote.followUps.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-amber-800">
                      <Square size={12} className="text-amber-400 shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* 空狀態 */
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <BookOpen size={48} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">選擇左側筆記或新增一篇</p>
              <button onClick={startNew}
                className="mt-3 flex items-center gap-1.5 mx-auto px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                <Plus size={14} /> 新增筆記
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
