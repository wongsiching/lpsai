// 課室雲 ClassCloud — 學生名單與評分系統
// Design: 紅綠燈狀態、家長報告生成、批量新增學生
import { useState, useRef } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Student } from '@/lib/types';
import {
  Plus, Trash2, Edit3, Copy, Users, X,
  MessageSquare, AlertTriangle, Upload, Info,
  CheckCircle2, AlertCircle, HelpCircle, ClipboardPaste
} from 'lucide-react';
import { toast } from 'sonner';

type TrafficLight = Student['trafficLight'];

const TL_CONFIG = {
  green:  { label: '良好', bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500',  border: 'border-green-200'  },
  yellow: { label: '關注', bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-400',  border: 'border-amber-200'  },
  red:    { label: '跟進', bg: 'bg-red-100',    text: 'text-red-700',    dot: 'bg-red-500',    border: 'border-red-200'    },
  none:   { label: '未評', bg: 'bg-gray-100',   text: 'text-gray-500',   dot: 'bg-gray-300',   border: 'border-gray-200'   },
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

// ── 紅綠燈說明面板 ─────────────────────────────────────
function TrafficLightInfo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-[480px] max-h-[90vh] overflow-y-auto">
        <div className="bg-[#1e3a5f] px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <HelpCircle size={18} /> 學生狀態（紅綠燈）說明
          </h3>
          <button onClick={onClose} className="text-blue-300 hover:text-white"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-5">
          <p className="text-sm text-gray-600 leading-relaxed">
            系統會根據學生的<strong>功課提交記錄</strong>及<strong>成績趨勢</strong>自動計算狀態，老師亦可手動點擊調整。
          </p>

          {/* 自動計算規則 */}
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">自動計算規則</div>
            <div className="space-y-3">
              <div className="flex gap-3 p-3 bg-red-50 rounded-xl border border-red-100">
                <div className="w-4 h-4 rounded-full bg-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-red-700 text-sm">🔴 紅燈 — 需要跟進</div>
                  <div className="text-xs text-red-600 mt-1 space-y-0.5">
                    <div>• 在此班別中，累計有 <strong>3 次或以上</strong>功課標記為「未交」</div>
                    <div>• 系統自動觸發，建議老師聯絡家長</div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                <div className="w-4 h-4 rounded-full bg-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-700 text-sm">🟡 黃燈 — 需要關注</div>
                  <div className="text-xs text-amber-600 mt-1 space-y-0.5">
                    <div>• 累計有 <strong>1–2 次</strong>功課標記為「未交」</div>
                    <div>• 提醒老師留意，但未至需要緊急跟進</div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-3 bg-green-50 rounded-xl border border-green-100">
                <div className="w-4 h-4 rounded-full bg-green-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-green-700 text-sm">🟢 綠燈 — 表現良好</div>
                  <div className="text-xs text-green-600 mt-1 space-y-0.5">
                    <div>• 所有功課均已提交，且無缺交記錄</div>
                    <div>• 若最近兩次測驗成績上升超過 5 分，亦會顯示綠燈</div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-4 h-4 rounded-full bg-gray-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-gray-600 text-sm">⚪ 未評 — 尚無記錄</div>
                  <div className="text-xs text-gray-500 mt-1">
                    • 新加入的學生，或尚未有任何功課記錄
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 手動調整 */}
          <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
            <div className="text-xs font-bold text-blue-700 mb-1">手動調整</div>
            <div className="text-xs text-blue-600">
              點擊學生卡片上的狀態標籤，可手動循環切換狀態（未評 → 良好 → 關注 → 跟進）。手動調整後，下次功課更新時系統會重新自動計算。
            </div>
          </div>

          <button onClick={onClose} className="w-full bg-[#1e3a5f] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#16304f] transition-colors">
            明白了
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 批量新增學生對話框 ─────────────────────────────────
interface BulkAddDialogProps {
  classId: string;
  existingCount: number;
  onClose: () => void;
}

function BulkAddDialog({ classId, existingCount, onClose }: BulkAddDialogProps) {
  const { dispatch } = useApp();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<{ number: number; name: string }[]>([]);
  const [parsed, setParsed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 解析輸入文字
  const parseInput = (raw: string) => {
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    const results: { number: number; name: string }[] = [];
    let autoNumber = existingCount + 1;

    for (const line of lines) {
      // 支援格式：
      // 1. "1\t陳大文" 或 "1 陳大文"（學號 + 姓名，Tab 或空格分隔）
      // 2. "陳大文"（只有姓名，自動編號）
      // 3. "1,陳大文" 或 "1、陳大文"（逗號/頓號分隔）
      const tabMatch = line.match(/^(\d+)[\t,，、\s]+(.+)$/);
      if (tabMatch) {
        results.push({ number: parseInt(tabMatch[1]), name: tabMatch[2].trim() });
      } else if (/^\d+$/.test(line)) {
        // 純數字行跳過
        continue;
      } else {
        results.push({ number: autoNumber++, name: line });
      }
    }
    return results;
  };

  const handleParse = () => {
    if (!text.trim()) return;
    const result = parseInput(text);
    setPreview(result);
    setParsed(true);
  };

  const handleConfirm = () => {
    if (preview.length === 0) return;
    preview.forEach(p => {
      const student: Student = {
        id: nanoid(),
        name: p.name,
        classId,
        number: p.number,
        trafficLight: 'none',
        consecutiveMissed: 0,
        notes: '',
        scoreHistory: [],
        tags: [],
        points: 0,
      };
      dispatch({ type: 'ADD_STUDENT', payload: { classId, student } });
    });
    toast.success(`成功新增 ${preview.length} 位學生！`);
    onClose();
  };

  const EXAMPLE = `1\t陳大文
2\t李小明
3\t王美玲
黃志豪
張詩雅`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="bg-[#1e3a5f] px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <Upload size={18} /> 批量新增學生
          </h3>
          <button onClick={onClose} className="text-blue-300 hover:text-white"><X size={18} /></button>
        </div>

        <div className="p-6">
          {!parsed ? (
            <>
              {/* 格式說明 */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4">
                <div className="text-xs font-bold text-blue-700 mb-2 flex items-center gap-1">
                  <Info size={12} /> 支援以下格式（每行一位學生）
                </div>
                <div className="text-xs text-blue-600 space-y-1">
                  <div><code className="bg-blue-100 px-1 rounded">1  陳大文</code> — 學號 + 空格/Tab + 姓名</div>
                  <div><code className="bg-blue-100 px-1 rounded">1,陳大文</code> 或 <code className="bg-blue-100 px-1 rounded">1、陳大文</code> — 逗號/頓號分隔</div>
                  <div><code className="bg-blue-100 px-1 rounded">陳大文</code> — 只有姓名（自動編號）</div>
                  <div className="text-blue-500 mt-1">💡 可直接從 Excel 複製整列貼上（Tab 分隔）</div>
                </div>
              </div>

              <div className="mb-1 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-600">貼上學生名單</label>
                <button
                  onClick={() => setText(EXAMPLE)}
                  className="text-xs text-blue-500 hover:text-blue-700 underline"
                >
                  插入示例
                </button>
              </div>
              <textarea
                ref={textareaRef}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={`在此貼上學生名單...\n例：\n1\t陳大文\n2\t李小明\n3\t王美玲`}
                rows={10}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                autoFocus
              />
              <div className="flex gap-2 mt-3">
                <button onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">取消</button>
                <button
                  onClick={handleParse}
                  disabled={!text.trim()}
                  className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <ClipboardPaste size={15} /> 預覽解析結果
                </button>
              </div>
            </>
          ) : (
            <>
              {/* 預覽 */}
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-gray-700">
                  解析結果：共 <span className="text-blue-600">{preview.length}</span> 位學生
                </div>
                <button onClick={() => setParsed(false)} className="text-xs text-gray-400 hover:text-gray-600 underline">重新輸入</button>
              </div>
              <div className="max-h-64 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
                {preview.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0">
                      {p.number}
                    </div>
                    <span className="text-sm text-gray-700">{p.name}</span>
                    <CheckCircle2 size={14} className="ml-auto text-green-500 shrink-0" />
                  </div>
                ))}
              </div>
              {preview.length === 0 && (
                <div className="text-center py-6 text-gray-400">
                  <AlertCircle size={24} className="mx-auto mb-2" />
                  <p className="text-sm">無法解析，請檢查格式</p>
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={() => setParsed(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">返回修改</button>
                <button
                  onClick={handleConfirm}
                  disabled={preview.length === 0}
                  className="flex-1 bg-[#ff6b47] text-white rounded-lg py-2 text-sm font-bold hover:bg-[#e55a38] disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <Users size={15} /> 確認新增 {preview.length} 人
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 學生卡片 ──────────────────────────────────────────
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
            title="點擊切換狀態"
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

        <div className="flex items-center gap-1 mt-2">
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

// ── 編輯學生對話框 ─────────────────────────────────────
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
        consecutiveMissed: 0, notes, scoreHistory: [], tags: [], points: 0,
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

// ── 主組件 ────────────────────────────────────────────
export default function StudentsView() {
  const { activeClass, activeStudents } = useApp();
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [showTLInfo, setShowTLInfo] = useState(false);
  const [filter, setFilter] = useState<TrafficLight | 'all'>('all');
  const [search, setSearch] = useState('');

  if (!activeClass) return null;

  const filtered = activeStudents
    .filter(s => filter === 'all' || s.trafficLight === filter)
    .filter(s => s.name.includes(search) || String(s.number).includes(search))
    .sort((a, b) => a.number - b.number);

  const redCount    = activeStudents.filter(s => s.trafficLight === 'red').length;
  const yellowCount = activeStudents.filter(s => s.trafficLight === 'yellow').length;
  const greenCount  = activeStudents.filter(s => s.trafficLight === 'green').length;

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 標題列 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-800">學生名單</h2>
            <button
              onClick={() => setShowTLInfo(true)}
              className="text-gray-400 hover:text-blue-600 transition-colors"
              title="了解紅綠燈狀態"
            >
              <HelpCircle size={16} />
            </button>
          </div>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeStudents.length} 位學生</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowBulkAdd(true)}
            className="flex items-center gap-1 border border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors"
          >
            <Upload size={13} /> <span className="hidden sm:inline">批量</span>新增
          </button>
          <button
            onClick={() => { setEditStudent(null); setShowEdit(true); }}
            className="flex items-center gap-1 bg-blue-600 text-white px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus size={13} /> 新增
          </button>
        </div>
      </div>

      {/* 篩選器 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜尋學生..."
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-40"
        />
        <div className="flex flex-wrap gap-2">
        {(['all', 'green', 'yellow', 'red', 'none'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f === 'all'    ? `全部 (${activeStudents.length})` :
             f === 'green'  ? `🟢 良好 (${greenCount})` :
             f === 'yellow' ? `🟡 關注 (${yellowCount})` :
             f === 'red'    ? `🔴 跟進 (${redCount})` : '⚪ 未評'}
          </button>
        ))}
        </div>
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
            <p className="text-sm">
              {activeStudents.length === 0
                ? '尚未新增學生，點擊「批量新增」或「新增學生」開始'
                : '沒有符合條件的學生'}
            </p>
          </div>
        )}
      </div>

      {/* 對話框 */}
      {showEdit && (
        <EditStudentDialog
          student={editStudent}
          classId={activeClass.id}
          onClose={() => setShowEdit(false)}
        />
      )}
      {showBulkAdd && (
        <BulkAddDialog
          classId={activeClass.id}
          existingCount={activeStudents.length}
          onClose={() => setShowBulkAdd(false)}
        />
      )}
      {showTLInfo && <TrafficLightInfo onClose={() => setShowTLInfo(false)} />}
    </div>
  );
}
