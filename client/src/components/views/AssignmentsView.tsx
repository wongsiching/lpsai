// 快樂教室 — 功課管理模組
// Design: Check All 快捷鍵、範本庫、提交狀態追蹤
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Assignment } from '@/lib/types';
import {
  Plus, Trash2, CheckSquare, Square, CheckCheck, Clock, AlertCircle,
  ChevronDown, ChevronUp, X, BookOpen, Calendar, Users, Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface AddAssignmentDialogProps {
  classId: string;
  studentIds: string[];
  onClose: () => void;
}

function AddAssignmentDialog({ classId, studentIds, onClose }: AddAssignmentDialogProps) {
  const { dispatch, state } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [selectedTemplate, setSelectedTemplate] = useState('');

  const applyTemplate = (templateId: string) => {
    const t = state.templates.find(t => t.id === templateId);
    if (!t) return;
    setTitle(t.name);
    setDescription(t.description);
    const d = new Date(); d.setDate(d.getDate() + t.defaultDueDays);
    setDueDate(d.toISOString().split('T')[0]);
    setSelectedTemplate(templateId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const assignment: Assignment = {
      id: nanoid(),
      classId,
      title: title.trim(),
      description: description.trim(),
      dueDate,
      createdAt: new Date().toISOString(),
      submissions: Object.fromEntries(studentIds.map(id => [id, 'missing'])),
    };
    dispatch({ type: 'ADD_ASSIGNMENT', payload: assignment });
    toast.success(`功課「${title}」已新增`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-96 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 text-lg">新增功課</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>

        {/* 範本庫 */}
        {state.templates.length > 0 && (
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 block mb-2">
              <Zap size={13} className="inline mr-1 text-amber-500" />
              快速套用範本
            </label>
            <div className="flex flex-wrap gap-2">
              {state.templates.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t.id)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    selectedTemplate === t.id
                      ? 'bg-amber-100 border-amber-300 text-amber-700'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">功課名稱 *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="輸入功課名稱"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">說明</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="功課說明（選填）" rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">截止日期</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">取消</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700">新增</button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AssignmentCardProps {
  assignment: Assignment;
  students: { id: string; name: string; number: number }[];
}

function AssignmentCard({ assignment, students }: AssignmentCardProps) {
  const { dispatch } = useApp();
  const [expanded, setExpanded] = useState(false);

  const submitted = students.filter(s => assignment.submissions[s.id] === 'submitted');
  const missing = students.filter(s => assignment.submissions[s.id] === 'missing');
  const late = students.filter(s => assignment.submissions[s.id] === 'late');

  const submittedCount = submitted.length;
  const totalCount = students.length;
  const pct = totalCount > 0 ? Math.round(submittedCount / totalCount * 100) : 0;

  const dueDate = new Date(assignment.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isOverdue = dueDate < today;
  const isDueToday = dueDate.toDateString() === today.toDateString();

  const handleCheckAll = () => {
    dispatch({ type: 'CHECK_ALL_SUBMITTED', payload: { assignmentId: assignment.id, studentIds: students.map(s => s.id) } });
    toast.success('全班已標記為已交');
  };

  const toggleStudent = (studentId: string) => {
    const current = assignment.submissions[studentId];
    const next = current === 'submitted' ? 'missing' : 'submitted';
    dispatch({ type: 'TOGGLE_SUBMISSION', payload: { assignmentId: assignment.id, studentId, status: next } });
  };

  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden ${isOverdue ? 'border-red-100' : 'border-gray-100'}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isOverdue ? 'bg-red-100' : 'bg-blue-100'}`}>
            <BookOpen size={16} className={isOverdue ? 'text-red-500' : 'text-blue-600'} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-800 text-sm">{assignment.title}</h3>
              <div className="flex items-center gap-1 shrink-0">
                {isOverdue && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">已逾期</span>}
                {isDueToday && !isOverdue && <span className="text-[10px] bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded-full font-medium">今日截止</span>}
                <button
                  onClick={() => { if (confirm('確定刪除此功課？')) dispatch({ type: 'DELETE_ASSIGNMENT', payload: assignment.id }); }}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            {assignment.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{assignment.description}</p>}
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar size={11} />
                {assignment.dueDate}
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Users size={11} />
                {submittedCount}/{totalCount} 已交
              </div>
            </div>
          </div>
        </div>

        {/* 進度條 */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-gray-500">提交率</span>
            <span className={`font-semibold ${pct >= 80 ? 'text-green-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{pct}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div className="h-1.5 rounded-full transition-all" style={{
              width: `${pct}%`,
              backgroundColor: pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
            }} />
          </div>
        </div>

        {/* 操作按鈕 */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={handleCheckAll}
            className="flex items-center gap-1.5 text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors font-medium"
          >
            <CheckCheck size={13} /> 全班已交
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors ml-auto"
          >
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {expanded ? '收起' : '展開名單'}
          </button>
        </div>
      </div>

      {/* 展開的學生名單 */}
      {expanded && (
        <div className="border-t border-gray-100 p-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
            {students.sort((a, b) => a.number - b.number).map(student => {
              const status = assignment.submissions[student.id] ?? 'missing';
              return (
                <button
                  key={student.id}
                  onClick={() => toggleStudent(student.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-all border ${
                    status === 'submitted'
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : status === 'late'
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-red-50 border-red-100 text-red-500'
                  }`}
                >
                  {status === 'submitted' ? <CheckSquare size={11} /> : <Square size={11} />}
                  <span className="truncate">{student.name}</span>
                </button>
              );
            })}
          </div>
          {missing.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-red-500">
              <AlertCircle size={12} />
              未交：{missing.map(s => s.name).join('、')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AssignmentsView() {
  const { activeClass, activeStudents, activeAssignments } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  if (!activeClass) return null;

  const sorted = [...activeAssignments].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-gray-800">功課管理</h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeAssignments.length} 個功課項目</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 bg-blue-600 text-white px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={14} /> 新增功課
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-base font-medium">暫無功課記錄</p>
          <p className="text-sm mt-1">點擊「新增功課」開始管理</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(assignment => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              students={activeStudents.map(s => ({ id: s.id, name: s.name, number: s.number }))}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <AddAssignmentDialog
          classId={activeClass.id}
          studentIds={activeStudents.map(s => s.id)}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
