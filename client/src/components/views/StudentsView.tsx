// 快樂教室 — 學生名單與評分系統
// Design: 紅綠燈狀態、家長報告生成、學生管理
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Student } from '@/lib/types';
import {
  Plus, Trash2, Edit3, Copy, Users, X, ChevronDown,
  MessageSquare, AlertTriangle, CheckCircle, Minus
} from 'lucide-react';
import { toast } from 'sonner';

type TrafficLight = Student['trafficLight'];

const TL_CONFIG = {
  green: { label: '良好', bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-500', border: 'border-green-200' },
  yellow: { label: '關注', bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-400', border: 'border-amber-200' },
  red: { label: '跟進', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', border: 'border-red-200' },
  none: { label: '未評', bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-300', border: 'border-gray-200' },
};

function generateParentReport(student: Student, className: string): string {
  const tl = student.trafficLight;
  const name = student.name;
  const missed = student.consecutiveMissed;

  if (tl === 'red') {
    return `家長您好，${name}同學近期在${className}班的表現需要特別關注。他/她已連續${missed}次未能按時完成功課，成績亦有下滑趨勢。懇請家長多加督促，如有需要請與老師聯絡，共同協助${name}同學改善學習情況。謝謝。`;
  } else if (tl === 'yellow') {
    return `家長您好，${name}同學本週在${className}班的表現有些不穩定，偶有未能按時完成功課的情況。請家長留意並適當鼓勵，相信${name}同學能夠保持更好的學習狀態。如有疑問，歡迎聯絡老師。謝謝。`;
  } else {
    return `家長您好，${name}同學近期在${className}班的表現非常出色，功課準時完成，態度積極認真。請繼續鼓勵${name}同學保持良好的學習習慣。謝謝您的支持！`;
  }
}

interface StudentCardProps {
  student: Student;
  classId: string;
  className: string;
  onEdit: (s: Student) => void;
}

function StudentCard({ student, classId, className, onEdit }: StudentCardProps) {
  const { dispatch } = useApp();
  const [showReport, setShowReport] = useState(false);
  const tl = TL_CONFIG[student.trafficLight];
  const report = generateParentReport(student, className);

  const cycleTL = () => {
    const order: TrafficLight[] = ['none', 'green', 'yellow', 'red'];
    const next = order[(order.indexOf(student.trafficLight) + 1) % order.length];
    dispatch({ type: 'UPDATE_STUDENT', payload: { classId, student: { ...student, trafficLight: next } } });
  };

  const copyReport = () => {
    navigator.clipboard.writeText(report).then(() => toast.success('家長報告已複製到剪貼板'));
  };

  return (
    <div className={`bg-white rounded-xl border ${tl.border} shadow-sm hover:shadow-md transition-all group`}>
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
            {student.number}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-800 text-sm truncate">{student.name}</div>
          </div>
          <button
            onClick={cycleTL}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${tl.bg} ${tl.text} hover:opacity-80 transition-opacity shrink-0`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${tl.dot}`} />
            {tl.label}
          </button>
        </div>

        {student.consecutiveMissed > 0 && (
          <div className="flex items-center gap-1 text-[10px] text-red-500 mb-1">
            <AlertTriangle size={10} />
            連續 {student.consecutiveMissed} 次未交
          </div>
        )}

        {student.notes && (
          <div className="text-[10px] text-gray-400 truncate mb-1">{student.notes}</div>
        )}

        <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(student)}
            className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
          >
            <Edit3 size={10} /> 編輯
          </button>
          <button
            onClick={() => setShowReport(!showReport)}
            className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-green-600 px-2 py-1 rounded hover:bg-green-50 transition-colors"
          >
            <MessageSquare size={10} /> 家長報告
          </button>
          <button
            onClick={() => {
              if (confirm(`確定刪除學生 ${student.name}？`)) {
                dispatch({ type: 'DELETE_STUDENT', payload: { classId, studentId: student.id } });
                toast.success(`${student.name} 已刪除`);
              }
            }}
            className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors ml-auto"
          >
            <Trash2 size={10} /> 刪除
          </button>
        </div>

        {showReport && (
          <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-100">
            <div className="text-[10px] text-blue-600 font-semibold mb-1">家長報告（可複製到 WhatsApp）</div>
            <p className="text-[10px] text-gray-600 leading-relaxed">{report}</p>
            <button
              onClick={copyReport}
              className="mt-2 flex items-center gap-1 text-[10px] bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors"
            >
              <Copy size={10} /> 複製
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface EditStudentDialogProps {
  student: Student | null;
  classId: string;
  onClose: () => void;
}

function EditStudentDialog({ student, classId, onClose }: EditStudentDialogProps) {
  const { dispatch } = useApp();
  const [name, setName] = useState(student?.name ?? '');
  const [number, setNumber] = useState(student?.number ?? 1);
  const [notes, setNotes] = useState(student?.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (student) {
      dispatch({ type: 'UPDATE_STUDENT', payload: { classId, student: { ...student, name: name.trim(), number, notes } } });
      toast.success('學生資料已更新');
    } else {
      const newStudent: Student = {
        id: nanoid(), name: name.trim(), classId, number, trafficLight: 'none',
        consecutiveMissed: 0, notes, scoreHistory: [], tags: [],
      };
      dispatch({ type: 'ADD_STUDENT', payload: { classId, student: newStudent } });
      toast.success(`${name} 已加入班別`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-80 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 text-lg">{student ? '編輯學生' : '新增學生'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">學生姓名 *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="輸入姓名"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">學號</label>
            <input type="number" value={number} onChange={e => setNumber(Number(e.target.value))} min={1}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">備注</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="備注（選填）" rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">取消</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700">
              {student ? '儲存' : '新增'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StudentsView() {
  const { activeClass, activeStudents, state } = useApp();
  const [editStudent, setEditStudent] = useState<Student | null | 'new'>('new' as any);
  const [showEdit, setShowEdit] = useState(false);
  const [filter, setFilter] = useState<TrafficLight | 'all'>('all');
  const [search, setSearch] = useState('');

  if (!activeClass) return null;

  const filtered = activeStudents
    .filter(s => filter === 'all' || s.trafficLight === filter)
    .filter(s => s.name.includes(search) || String(s.number).includes(search))
    .sort((a, b) => a.number - b.number);

  const redCount = activeStudents.filter(s => s.trafficLight === 'red').length;
  const yellowCount = activeStudents.filter(s => s.trafficLight === 'yellow').length;
  const greenCount = activeStudents.filter(s => s.trafficLight === 'green').length;

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">學生名單</h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeStudents.length} 位學生</p>
        </div>
        <button
          onClick={() => { setEditStudent(null); setShowEdit(true); }}
          className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={15} /> 新增學生
        </button>
      </div>

      {/* 篩選器 */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜尋學生..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
        />
        {(['all', 'green', 'yellow', 'red', 'none'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? `全部 (${activeStudents.length})` :
             f === 'green' ? `🟢 良好 (${greenCount})` :
             f === 'yellow' ? `🟡 關注 (${yellowCount})` :
             f === 'red' ? `🔴 跟進 (${redCount})` : '⚪ 未評'}
          </button>
        ))}
      </div>

      {/* 學生卡片網格 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {filtered.map(student => (
          <StudentCard
            key={student.id}
            student={student}
            classId={activeClass.id}
            className={activeClass.name}
            onEdit={s => { setEditStudent(s); setShowEdit(true); }}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">
            <Users size={32} className="mx-auto mb-2 opacity-30" />
            <p>沒有符合條件的學生</p>
          </div>
        )}
      </div>

      {showEdit && (
        <EditStudentDialog
          student={editStudent as Student | null}
          classId={activeClass.id}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}
