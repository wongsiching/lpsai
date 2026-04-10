// 快樂教室 — 測驗管理模組
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Quiz } from '@/lib/types';
import { Plus, Trash2, FileText, ChevronDown, ChevronUp, X, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

interface AddQuizDialogProps {
  classId: string;
  students: { id: string; name: string; number: number }[];
  onClose: () => void;
}

function AddQuizDialog({ classId, students, onClose }: AddQuizDialogProps) {
  const { dispatch } = useApp();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [maxScore, setMaxScore] = useState(100);
  const [notes, setNotes] = useState('');
  const [scores, setScores] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const quiz: Quiz = {
      id: nanoid(),
      classId,
      title: title.trim(),
      date,
      maxScore,
      scores: Object.fromEntries(
        students.map(s => [s.id, Number(scores[s.id] ?? 0)])
      ),
      notes,
    };
    dispatch({ type: 'ADD_QUIZ', payload: quiz });
    toast.success(`測驗「${title}」已新增`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-[480px] p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 text-lg">新增測驗</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">測驗名稱 *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="例：第一次默書"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">日期</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">滿分</label>
            <input type="number" value={maxScore} onChange={e => setMaxScore(Number(e.target.value))} min={1}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* 成績輸入 */}
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-2">學生成績（選填）</label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {students.sort((a, b) => a.number - b.number).map(s => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-5 text-right shrink-0">{s.number}</span>
                  <span className="text-xs text-gray-700 flex-1 truncate">{s.name}</span>
                  <input
                    type="number"
                    value={scores[s.id] ?? ''}
                    onChange={e => setScores(prev => ({ ...prev, [s.id]: e.target.value }))}
                    placeholder="0"
                    min={0}
                    max={maxScore}
                    className="w-14 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">備注</label>
            <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="測驗備注（選填）"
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

interface QuizCardProps {
  quiz: Quiz;
  students: { id: string; name: string; number: number }[];
}

function QuizCard({ quiz, students }: QuizCardProps) {
  const { dispatch } = useApp();
  const [expanded, setExpanded] = useState(false);

  const scores = students.map(s => quiz.scores[s.id] ?? 0);
  const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0;
  const max = Math.max(...scores, 0);
  const min = Math.min(...scores, 0);
  const pct = Math.round(avg / quiz.maxScore * 100);

  const getScoreColor = (score: number) => {
    const p = score / quiz.maxScore;
    if (p >= 0.8) return 'text-green-600 bg-green-50';
    if (p >= 0.6) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
            <FileText size={16} className="text-purple-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-800 text-sm">{quiz.title}</h3>
              <button
                onClick={() => { if (confirm('確定刪除此測驗？')) dispatch({ type: 'DELETE_QUIZ', payload: quiz.id }); }}
                className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
              >
                <Trash2 size={13} />
              </button>
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{quiz.date} · 滿分 {quiz.maxScore}</div>
            {quiz.notes && <div className="text-xs text-gray-400 mt-0.5">{quiz.notes}</div>}
          </div>
        </div>

        {/* 統計 */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="text-center bg-blue-50 rounded-lg py-2">
            <div className="text-lg font-bold text-blue-600">{avg}</div>
            <div className="text-[10px] text-blue-400">平均分</div>
          </div>
          <div className="text-center bg-green-50 rounded-lg py-2">
            <div className="text-lg font-bold text-green-600">{max}</div>
            <div className="text-[10px] text-green-400">最高分</div>
          </div>
          <div className="text-center bg-red-50 rounded-lg py-2">
            <div className="text-lg font-bold text-red-600">{min}</div>
            <div className="text-[10px] text-red-400">最低分</div>
          </div>
        </div>

        <div className="mt-2">
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div className="h-1.5 rounded-full" style={{
              width: `${pct}%`,
              backgroundColor: pct >= 70 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
            }} />
          </div>
          <div className="text-xs text-gray-400 text-right mt-0.5">平均 {pct}%</div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs bg-gray-50 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors mt-2 w-full justify-center"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? '收起成績' : '查看個別成績'}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {students.sort((a, b) => a.number - b.number).map(s => {
              const score = quiz.scores[s.id] ?? 0;
              return (
                <div key={s.id} className={`flex items-center justify-between px-3 py-2 rounded-lg ${getScoreColor(score)}`}>
                  <span className="text-xs font-medium truncate">{s.name}</span>
                  <span className="text-xs font-bold ml-2 shrink-0">{score}/{quiz.maxScore}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function QuizzesView() {
  const { activeClass, activeStudents, activeQuizzes } = useApp();
  const [showAdd, setShowAdd] = useState(false);

  if (!activeClass) return null;

  const sorted = [...activeQuizzes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">測驗管理</h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeQuizzes.length} 個測驗</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={15} /> 新增測驗
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BarChart3 size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-base font-medium">暫無測驗記錄</p>
          <p className="text-sm mt-1">點擊「新增測驗」開始記錄</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(quiz => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              students={activeStudents.map(s => ({ id: s.id, name: s.name, number: s.number }))}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <AddQuizDialog
          classId={activeClass.id}
          students={activeStudents.map(s => ({ id: s.id, name: s.name, number: s.number }))}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
