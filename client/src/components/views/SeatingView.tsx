// 課室雲 ClassCloud — 座位表生成器
// Design: 拖放式座位安排，支援隨機/S型/手動排列，可列印
import { useState, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { SeatingPlan, SeatPosition } from '@/lib/types';
import {
  Grid3x3, Shuffle, Save, Trash2, Plus, Minus, Printer,
  Users, RotateCcw, ChevronDown, X
} from 'lucide-react';
import { toast } from 'sonner';

const TL_DOT: Record<string, string> = {
  green: 'bg-green-400',
  yellow: 'bg-amber-400',
  red: 'bg-red-400',
  none: 'bg-gray-300',
};

export default function SeatingView() {
  const { activeClass, activeStudents, activeSeatingPlans, dispatch } = useApp();
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(6);
  const [seats, setSeats] = useState<SeatPosition[]>(() => generateEmptySeats(4, 6));
  const [planName, setPlanName] = useState('座位表 1');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ studentId: string | null; fromSeat?: { row: number; col: number } } | null>(null);
  const [unassigned, setUnassigned] = useState<string[]>(() => []);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  function generateEmptySeats(r: number, c: number): SeatPosition[] {
    const result: SeatPosition[] = [];
    for (let row = 0; row < r; row++) {
      for (let col = 0; col < c; col++) {
        result.push({ row, col, studentId: null });
      }
    }
    return result;
  }

  const initUnassigned = useCallback(() => {
    const assignedIds = new Set(seats.map(s => s.studentId).filter(Boolean));
    return activeStudents.filter(s => !assignedIds.has(s.id)).map(s => s.id);
  }, [seats, activeStudents]);

  // 隨機排列
  const randomize = () => {
    const studentIds = [...activeStudents.map(s => s.id)];
    // Fisher-Yates shuffle
    for (let i = studentIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [studentIds[i], studentIds[j]] = [studentIds[j], studentIds[i]];
    }
    const newSeats = generateEmptySeats(rows, cols);
    studentIds.forEach((id, idx) => {
      if (idx < newSeats.length) newSeats[idx].studentId = id;
    });
    setSeats(newSeats);
    setUnassigned(studentIds.slice(newSeats.length));
    toast.success('已隨機排列座位');
  };

  // S型分組（按成績高低交錯排列）
  const sTypeArrange = () => {
    const sorted = [...activeStudents].sort((a, b) => {
      const aScore = a.scoreHistory.length ? a.scoreHistory[a.scoreHistory.length - 1] : 50;
      const bScore = b.scoreHistory.length ? b.scoreHistory[b.scoreHistory.length - 1] : 50;
      return bScore - aScore;
    });
    // S型：蛇形排列（成績高低交錯）
    const arranged: string[] = [];
    const colCount = cols;
    for (let row = 0; row < rows; row++) {
      const rowStudents = sorted.splice(0, colCount);
      if (row % 2 === 0) arranged.push(...rowStudents.map(s => s.id));
      else arranged.push(...rowStudents.reverse().map(s => s.id));
    }
    const newSeats = generateEmptySeats(rows, cols);
    arranged.forEach((id, idx) => {
      if (idx < newSeats.length) newSeats[idx].studentId = id;
    });
    setSeats(newSeats);
    setUnassigned([]);
    toast.success('已按 S 型（成績）排列座位');
  };

  // 清空
  const clearAll = () => {
    setSeats(generateEmptySeats(rows, cols));
    setUnassigned([]);
  };

  // 調整行列
  const updateGrid = (newRows: number, newCols: number) => {
    const r = Math.max(1, Math.min(8, newRows));
    const c = Math.max(1, Math.min(10, newCols));
    setRows(r); setCols(c);
    setSeats(generateEmptySeats(r, c));
    setUnassigned([]);
  };

  // 儲存座位表
  const savePlan = () => {
    const plan: SeatingPlan = {
      id: selectedPlanId ?? nanoid(),
      classId: activeClass!.id,
      name: planName,
      rows, cols, seats,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'SAVE_SEATING_PLAN', payload: plan });
    setSelectedPlanId(plan.id);
    toast.success(`座位表「${planName}」已儲存`);
  };

  // 載入座位表
  const loadPlan = (plan: SeatingPlan) => {
    setRows(plan.rows); setCols(plan.cols);
    setSeats(plan.seats);
    setPlanName(plan.name);
    setSelectedPlanId(plan.id);
    setUnassigned([]);
    toast.success(`已載入「${plan.name}」`);
  };

  // 刪除座位表
  const deletePlan = (id: string) => {
    dispatch({ type: 'DELETE_SEATING_PLAN', payload: id });
    if (selectedPlanId === id) { setSelectedPlanId(null); clearAll(); }
    toast.success('座位表已刪除');
  };

  // 拖放處理
  const handleSeatDrop = (row: number, col: number) => {
    if (!dragging) return;
    const targetSeat = seats.find(s => s.row === row && s.col === col);
    if (!targetSeat) return;

    setSeats(prev => {
      const newSeats = prev.map(s => ({ ...s }));
      const target = newSeats.find(s => s.row === row && s.col === col)!;
      const existingId = target.studentId;

      if (dragging.fromSeat) {
        // 從座位拖到另一座位（互換）
        const from = newSeats.find(s => s.row === dragging.fromSeat!.row && s.col === dragging.fromSeat!.col)!;
        from.studentId = existingId;
        target.studentId = dragging.studentId;
      } else {
        // 從未分配區拖入
        target.studentId = dragging.studentId;
        if (existingId) {
          setUnassigned(prev => [...prev, existingId]);
        }
        setUnassigned(prev => prev.filter(id => id !== dragging.studentId));
      }
      return newSeats;
    });
    setDragging(null);
  };

  const handleRemoveFromSeat = (row: number, col: number) => {
    const seat = seats.find(s => s.row === row && s.col === col);
    if (!seat?.studentId) return;
    setUnassigned(prev => [...prev, seat.studentId!]);
    setSeats(prev => prev.map(s => s.row === row && s.col === col ? { ...s, studentId: null } : s));
  };

  if (!activeClass) return null;

  const unassignedStudents = activeStudents.filter(s =>
    !seats.some(seat => seat.studentId === s.id)
  );

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 標題列 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Grid3x3 size={18} className="text-blue-600" /> 座位表生成器
          </h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeStudents.length} 位學生</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowPrintPreview(true)}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            <Printer size={14} /> 列印
          </button>
          <button onClick={savePlan}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <Save size={14} /> 儲存
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        {/* 左側：控制面板 */}
        <div className="w-52 shrink-0 space-y-3">
          {/* 座位表名稱 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <label className="text-xs font-semibold text-gray-500 block mb-1.5">座位表名稱</label>
            <input value={planName} onChange={e => setPlanName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* 行列設定 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-2">座位格設定</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">行數（橫）</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateGrid(rows - 1, cols)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Minus size={10} /></button>
                  <span className="w-6 text-center text-sm font-bold">{rows}</span>
                  <button onClick={() => updateGrid(rows + 1, cols)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Plus size={10} /></button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">列數（直）</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateGrid(rows, cols - 1)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Minus size={10} /></button>
                  <span className="w-6 text-center text-sm font-bold">{cols}</span>
                  <button onClick={() => updateGrid(rows, cols + 1)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Plus size={10} /></button>
                </div>
              </div>
            </div>
          </div>

          {/* 排列方式 */}
          <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 mb-2">快速排列</div>
            <div className="space-y-1.5">
              <button onClick={randomize}
                className="w-full flex items-center gap-2 py-2 px-3 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors">
                <Shuffle size={12} /> 完全隨機
              </button>
              <button onClick={sTypeArrange}
                className="w-full flex items-center gap-2 py-2 px-3 rounded-lg bg-purple-50 text-purple-700 text-xs font-medium hover:bg-purple-100 transition-colors">
                <Grid3x3 size={12} /> S型（按成績）
              </button>
              <button onClick={clearAll}
                className="w-full flex items-center gap-2 py-2 px-3 rounded-lg bg-gray-50 text-gray-600 text-xs font-medium hover:bg-gray-100 transition-colors">
                <RotateCcw size={12} /> 清空座位
              </button>
            </div>
          </div>

          {/* 已儲存的座位表 */}
          {activeSeatingPlans.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
              <div className="text-xs font-semibold text-gray-500 mb-2">已儲存</div>
              <div className="space-y-1">
                {activeSeatingPlans.map(plan => (
                  <div key={plan.id} className={`flex items-center gap-1 p-1.5 rounded-lg cursor-pointer transition-colors ${
                    selectedPlanId === plan.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                  }`}>
                    <button onClick={() => loadPlan(plan)} className="flex-1 text-left text-xs text-gray-700 truncate">
                      {plan.name}
                    </button>
                    <button onClick={() => deletePlan(plan.id)} className="text-gray-300 hover:text-red-400 shrink-0">
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 未分配學生 */}
          {unassignedStudents.length > 0 && (
            <div className="bg-amber-50 rounded-xl border border-amber-100 p-3">
              <div className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                <Users size={11} /> 未分配 ({unassignedStudents.length})
              </div>
              <div className="space-y-1">
                {unassignedStudents.map(s => (
                  <div
                    key={s.id}
                    draggable
                    onDragStart={() => setDragging({ studentId: s.id })}
                    onDragEnd={() => setDragging(null)}
                    className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-lg border border-amber-100 text-xs text-gray-700 cursor-grab active:cursor-grabbing hover:border-blue-200 transition-colors"
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${TL_DOT[s.trafficLight]}`} />
                    <span className="text-[10px] text-gray-400 shrink-0">{s.number}</span>
                    <span className="truncate">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 右側：座位格 */}
        <div className="flex-1 overflow-x-auto">
          {/* 黑板方向提示 */}
          <div className="bg-gray-800 text-white text-center text-xs py-1.5 rounded-lg mb-3 tracking-widest">
            ▲ 黑板方向 ▲
          </div>

          <div className="inline-block">
            <div
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: rows }).map((_, row) =>
                Array.from({ length: cols }).map((_, col) => {
                  const seat = seats.find(s => s.row === row && s.col === col);
                  const student = seat?.studentId
                    ? activeStudents.find(s => s.id === seat.studentId)
                    : null;

                  return (
                    <div
                      key={`${row}-${col}`}
                      onDragOver={e => e.preventDefault()}
                      onDrop={() => handleSeatDrop(row, col)}
                      className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                        dragging ? 'border-dashed border-blue-300 bg-blue-50' : 'border-gray-100 bg-white'
                      } ${student ? 'shadow-sm' : ''}`}
                    >
                      {student ? (
                        <div
                          draggable
                          onDragStart={() => setDragging({ studentId: student.id, fromSeat: { row, col } })}
                          onDragEnd={() => setDragging(null)}
                          className="w-full h-full flex flex-col items-center justify-center cursor-grab active:cursor-grabbing group relative"
                        >
                          <div className={`w-2 h-2 rounded-full ${TL_DOT[student.trafficLight]} mb-0.5`} />
                          <div className="text-[9px] text-gray-400">{student.number}</div>
                          <div className="text-[10px] font-semibold text-gray-700 text-center leading-tight px-1 truncate w-full text-center">
                            {student.name.length > 3 ? student.name.slice(0, 3) : student.name}
                          </div>
                          <button
                            onClick={() => handleRemoveFromSeat(row, col)}
                            className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity"
                          >
                            <X size={9} />
                          </button>
                        </div>
                      ) : (
                        <div className="text-gray-200 text-[10px]">空</div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 text-[10px] text-gray-400">
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-400" /> 良好</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-400" /> 關注</div>
            <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400" /> 跟進</div>
            <div className="ml-4 text-gray-300">拖放學生到座位格 · 點擊 ✕ 移除</div>
          </div>
        </div>
      </div>

      {/* 列印預覽 */}
      {showPrintPreview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-bold text-gray-800">列印預覽 — {planName}</h3>
              <div className="flex gap-2">
                <button onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700">
                  <Printer size={14} /> 列印
                </button>
                <button onClick={() => setShowPrintPreview(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
              </div>
            </div>
            <div className="p-6">
              <div className="text-center font-bold text-lg mb-1">{activeClass.name} — {planName}</div>
              <div className="bg-gray-800 text-white text-center text-xs py-1 rounded mb-4">黑板</div>
              <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {Array.from({ length: rows }).map((_, row) =>
                  Array.from({ length: cols }).map((_, col) => {
                    const seat = seats.find(s => s.row === row && s.col === col);
                    const student = seat?.studentId ? activeStudents.find(s => s.id === seat.studentId) : null;
                    return (
                      <div key={`print-${row}-${col}`}
                        className="border border-gray-200 rounded-lg h-12 flex flex-col items-center justify-center">
                        {student ? (
                          <>
                            <div className="text-[9px] text-gray-400">{student.number}</div>
                            <div className="text-xs font-semibold text-gray-700 text-center leading-tight">
                              {student.name}
                            </div>
                          </>
                        ) : (
                          <div className="text-gray-200 text-[10px]">空</div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
