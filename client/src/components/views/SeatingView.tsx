// 課室雲 ClassCloud — 座位表生成器
// Design: 響應式佈局
// 桌面版：左側控制面板 + 右側座位格（拖放）
// 手機版：上方 Tab 切換（設定 / 座位格），點選分配學生
import { useState, useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { SeatingPlan, SeatPosition } from '@/lib/types';
import {
  Grid3x3, Shuffle, Save, Trash2, Plus, Minus, Printer,
  Users, RotateCcw, X, Settings, LayoutGrid, ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

const TL_DOT: Record<string, string> = {
  green: 'bg-green-400',
  yellow: 'bg-amber-400',
  red: 'bg-red-400',
  none: 'bg-gray-300',
};

function generateEmptySeats(r: number, c: number): SeatPosition[] {
  const result: SeatPosition[] = [];
  for (let row = 0; row < r; row++)
    for (let col = 0; col < c; col++)
      result.push({ row, col, studentId: null });
  return result;
}

export default function SeatingView() {
  const { activeClass, activeStudents, activeSeatingPlans, dispatch } = useApp();
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(6);
  const [seats, setSeats] = useState<SeatPosition[]>(() => generateEmptySeats(4, 6));
  const [planName, setPlanName] = useState('座位表 1');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ studentId: string | null; fromSeat?: { row: number; col: number } } | null>(null);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  // 手機版 Tab
  const [mobileTab, setMobileTab] = useState<'settings' | 'seats'>('seats');
  // 手機版點選分配：選中的學生
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const unassignedStudents = activeStudents.filter(s =>
    !seats.some(seat => seat.studentId === s.id)
  );

  // ── 快速排列 ──────────────────────────────────────────
  const randomize = () => {
    const ids = [...activeStudents.map(s => s.id)];
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const newSeats = generateEmptySeats(rows, cols);
    ids.forEach((id, idx) => { if (idx < newSeats.length) newSeats[idx].studentId = id; });
    setSeats(newSeats);
    setSelectedStudentId(null);
    toast.success('已隨機排列座位');
  };

  const sTypeArrange = () => {
    const sorted = [...activeStudents].sort((a, b) => {
      const aS = a.scoreHistory.length ? a.scoreHistory[a.scoreHistory.length - 1] : 50;
      const bS = b.scoreHistory.length ? b.scoreHistory[b.scoreHistory.length - 1] : 50;
      return bS - aS;
    });
    const arranged: string[] = [];
    for (let row = 0; row < rows; row++) {
      const rowStudents = sorted.splice(0, cols);
      if (row % 2 === 0) arranged.push(...rowStudents.map(s => s.id));
      else arranged.push(...rowStudents.reverse().map(s => s.id));
    }
    const newSeats = generateEmptySeats(rows, cols);
    arranged.forEach((id, idx) => { if (idx < newSeats.length) newSeats[idx].studentId = id; });
    setSeats(newSeats);
    setSelectedStudentId(null);
    toast.success('已按 S 型（成績）排列座位');
  };

  const clearAll = () => {
    setSeats(generateEmptySeats(rows, cols));
    setSelectedStudentId(null);
  };

  const updateGrid = (newRows: number, newCols: number) => {
    const r = Math.max(1, Math.min(8, newRows));
    const c = Math.max(1, Math.min(10, newCols));
    setRows(r); setCols(c);
    setSeats(generateEmptySeats(r, c));
    setSelectedStudentId(null);
  };

  // ── 儲存 / 載入 ──────────────────────────────────────
  const savePlan = () => {
    const plan: SeatingPlan = {
      id: selectedPlanId ?? nanoid(),
      classId: activeClass!.id,
      name: planName, rows, cols, seats,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'SAVE_SEATING_PLAN', payload: plan });
    setSelectedPlanId(plan.id);
    toast.success(`座位表「${planName}」已儲存`);
  };

  const loadPlan = (plan: SeatingPlan) => {
    setRows(plan.rows); setCols(plan.cols);
    setSeats(plan.seats); setPlanName(plan.name);
    setSelectedPlanId(plan.id);
    setSelectedStudentId(null);
    toast.success(`已載入「${plan.name}」`);
  };

  const deletePlan = (id: string) => {
    dispatch({ type: 'DELETE_SEATING_PLAN', payload: id });
    if (selectedPlanId === id) { setSelectedPlanId(null); clearAll(); }
    toast.success('座位表已刪除');
  };

  // ── 桌面版拖放 ────────────────────────────────────────
  const handleSeatDrop = (row: number, col: number) => {
    if (!dragging) return;
    setSeats(prev => {
      const newSeats = prev.map(s => ({ ...s }));
      const target = newSeats.find(s => s.row === row && s.col === col)!;
      const existingId = target.studentId;
      if (dragging.fromSeat) {
        const from = newSeats.find(s => s.row === dragging.fromSeat!.row && s.col === dragging.fromSeat!.col)!;
        from.studentId = existingId;
        target.studentId = dragging.studentId;
      } else {
        target.studentId = dragging.studentId;
      }
      return newSeats;
    });
    setDragging(null);
  };

  const handleRemoveFromSeat = (row: number, col: number) => {
    setSeats(prev => prev.map(s => s.row === row && s.col === col ? { ...s, studentId: null } : s));
  };

  // ── 手機版點選分配 ────────────────────────────────────
  const handleMobileSeatTap = (row: number, col: number) => {
    const seat = seats.find(s => s.row === row && s.col === col);
    if (!seat) return;

    if (selectedStudentId) {
      // 有選中學生 → 分配到此座位
      setSeats(prev => {
        const newSeats = prev.map(s => ({ ...s }));
        // 先移除此學生在其他座位的分配
        newSeats.forEach(s => { if (s.studentId === selectedStudentId) s.studentId = null; });
        const target = newSeats.find(s => s.row === row && s.col === col)!;
        // 如果座位已有人，把他移回未分配
        target.studentId = selectedStudentId;
        return newSeats;
      });
      setSelectedStudentId(null);
    } else if (seat.studentId) {
      // 沒有選中學生 → 選中此座位的學生（可以移動）
      setSelectedStudentId(seat.studentId);
    }
  };

  const handleMobileStudentTap = (studentId: string) => {
    if (selectedStudentId === studentId) {
      setSelectedStudentId(null); // 取消選擇
    } else {
      setSelectedStudentId(studentId);
      setMobileTab('seats'); // 切換到座位格 tab
    }
  };

  if (!activeClass) return null;

  // ── 控制面板內容（桌面+手機共用） ────────────────────
  const ControlPanel = () => (
    <div className="space-y-3">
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
          {[
            { label: '行數（橫）', val: rows, onDec: () => updateGrid(rows - 1, cols), onInc: () => updateGrid(rows + 1, cols) },
            { label: '列數（直）', val: cols, onDec: () => updateGrid(rows, cols - 1), onInc: () => updateGrid(rows, cols + 1) },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between">
              <span className="text-xs text-gray-600">{item.label}</span>
              <div className="flex items-center gap-2">
                <button onClick={item.onDec} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Minus size={12} /></button>
                <span className="w-6 text-center text-sm font-bold">{item.val}</span>
                <button onClick={item.onInc} className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Plus size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 快速排列 */}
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
    </div>
  );

  // ── 座位格內容（桌面+手機共用） ──────────────────────
  const SeatsGrid = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className={isMobile ? '' : 'flex-1 overflow-x-auto'}>
      <div className="bg-gray-800 text-white text-center text-xs py-1.5 rounded-lg mb-3 tracking-widest">
        ▲ 黑板方向 ▲
      </div>
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: rows }).map((_, row) =>
              Array.from({ length: cols }).map((_, col) => {
                const seat = seats.find(s => s.row === row && s.col === col);
                const student = seat?.studentId ? activeStudents.find(s => s.id === seat.studentId) : null;
                const isSelected = student && student.id === selectedStudentId;

                return (
                  <div
                    key={`${row}-${col}`}
                    // 桌面版：拖放
                    onDragOver={e => e.preventDefault()}
                    onDrop={() => handleSeatDrop(row, col)}
                    // 手機版：點選
                    onClick={() => isMobile && handleMobileSeatTap(row, col)}
                    className={`rounded-xl border-2 flex flex-col items-center justify-center transition-all
                      ${isMobile ? 'w-14 h-14 cursor-pointer' : 'w-16 h-16'}
                      ${isSelected ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-300' :
                        selectedStudentId && !student ? 'border-dashed border-blue-300 bg-blue-50/50' :
                        dragging ? 'border-dashed border-blue-300 bg-blue-50' :
                        student ? 'border-gray-200 bg-white shadow-sm' :
                        'border-gray-100 bg-white'}
                    `}
                  >
                    {student ? (
                      <div
                        // 桌面版拖放
                        draggable={!isMobile}
                        onDragStart={() => !isMobile && setDragging({ studentId: student.id, fromSeat: { row, col } })}
                        onDragEnd={() => !isMobile && setDragging(null)}
                        className={`w-full h-full flex flex-col items-center justify-center group relative ${!isMobile ? 'cursor-grab active:cursor-grabbing' : ''}`}
                      >
                        <div className={`w-2 h-2 rounded-full ${TL_DOT[student.trafficLight]} mb-0.5`} />
                        <div className="text-[9px] text-gray-400">{student.number}</div>
                        <div className="text-[10px] font-semibold text-gray-700 text-center leading-tight px-1 truncate w-full">
                          {student.name.length > 3 ? student.name.slice(0, 3) : student.name}
                        </div>
                        {!isMobile && (
                          <button
                            onClick={e => { e.stopPropagation(); handleRemoveFromSeat(row, col); }}
                            className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity"
                          >
                            <X size={9} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className={`text-[10px] ${selectedStudentId ? 'text-blue-300' : 'text-gray-200'}`}>
                        {selectedStudentId ? '點此' : '空'}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-gray-400">
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-400" /> 良好</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-400" /> 關注</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400" /> 跟進</div>
        {isMobile ? (
          <div className="text-blue-400">點選學生 → 點選座位格分配</div>
        ) : (
          <div className="text-gray-300">拖放學生到座位格 · 點擊 ✕ 移除</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5">
      {/* 標題列 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
            <Grid3x3 size={18} className="text-blue-600" /> 座位表生成器
          </h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeStudents.length} 位學生</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setShowPrintPreview(true)}
            className="flex items-center gap-1 border border-gray-200 text-gray-600 px-2.5 py-1.5 rounded-lg text-xs hover:bg-gray-50 transition-colors">
            <Printer size={13} /> 列印
          </button>
          <button onClick={savePlan}
            className="flex items-center gap-1 bg-blue-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
            <Save size={13} /> 儲存
          </button>
        </div>
      </div>

      {/* ── 桌面版佈局 ── */}
      <div className="hidden md:flex gap-4">
        <div className="w-52 shrink-0">
          <ControlPanel />
          {/* 未分配學生（桌面版拖放） */}
          {unassignedStudents.length > 0 && (
            <div className="mt-3 bg-amber-50 rounded-xl border border-amber-100 p-3">
              <div className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                <Users size={11} /> 未分配 ({unassignedStudents.length})
              </div>
              <div className="space-y-1">
                {unassignedStudents.map(s => (
                  <div key={s.id} draggable
                    onDragStart={() => setDragging({ studentId: s.id })}
                    onDragEnd={() => setDragging(null)}
                    className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-lg border border-amber-100 text-xs text-gray-700 cursor-grab active:cursor-grabbing hover:border-blue-200 transition-colors">
                    <div className={`w-1.5 h-1.5 rounded-full ${TL_DOT[s.trafficLight]}`} />
                    <span className="text-[10px] text-gray-400 shrink-0">{s.number}</span>
                    <span className="truncate">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <SeatsGrid isMobile={false} />
      </div>

      {/* ── 手機版佈局 ── */}
      <div className="md:hidden">
        {/* Tab 切換 */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
          <button onClick={() => setMobileTab('settings')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${
              mobileTab === 'settings' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
            }`}>
            <Settings size={14} /> 設定
          </button>
          <button onClick={() => setMobileTab('seats')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${
              mobileTab === 'seats' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'
            }`}>
            <LayoutGrid size={14} /> 座位格
            {unassignedStudents.length > 0 && (
              <span className="bg-amber-400 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {unassignedStudents.length}
              </span>
            )}
          </button>
        </div>

        {/* 設定 Tab */}
        {mobileTab === 'settings' && (
          <div>
            <ControlPanel />
            <button onClick={() => setMobileTab('seats')}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
              前往座位格 <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* 座位格 Tab */}
        {mobileTab === 'seats' && (
          <div>
            {/* 選中學生提示 */}
            {selectedStudentId ? (
              <div className="mb-3 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <span className="text-sm text-blue-700 font-medium flex-1">
                  已選：{activeStudents.find(s => s.id === selectedStudentId)?.name}
                  <span className="text-blue-500 font-normal"> — 點選空座位分配</span>
                </span>
                <button onClick={() => setSelectedStudentId(null)} className="text-blue-400 hover:text-blue-600">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="mb-3 text-xs text-gray-400 text-center">
                點選學生名字 → 再點選座位格進行分配
              </div>
            )}

            <SeatsGrid isMobile={true} />

            {/* 未分配學生列表（手機版點選） */}
            {unassignedStudents.length > 0 && (
              <div className="mt-4 bg-amber-50 rounded-xl border border-amber-100 p-3">
                <div className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                  <Users size={11} /> 未分配學生 ({unassignedStudents.length}) — 點選後再點座位格
                </div>
                <div className="flex flex-wrap gap-2">
                  {unassignedStudents.map(s => (
                    <button key={s.id}
                      onClick={() => handleMobileStudentTap(s.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        selectedStudentId === s.id
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md scale-105'
                          : 'bg-white border-amber-200 text-gray-700 hover:border-blue-300'
                      }`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${TL_DOT[s.trafficLight]}`} />
                      {s.number} {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 已分配學生（點選可移除） */}
            {seats.some(s => s.studentId) && (
              <div className="mt-3 bg-gray-50 rounded-xl border border-gray-100 p-3">
                <div className="text-xs font-semibold text-gray-500 mb-2">已分配學生 — 點選可移至未分配</div>
                <div className="flex flex-wrap gap-2">
                  {seats.filter(s => s.studentId).map(seat => {
                    const student = activeStudents.find(s => s.id === seat.studentId);
                    if (!student) return null;
                    return (
                      <button key={seat.studentId}
                        onClick={() => handleRemoveFromSeat(seat.row, seat.col)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-all ${
                          selectedStudentId === student.id
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-500'
                        }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${TL_DOT[student.trafficLight]}`} />
                        {student.name}
                        <X size={10} className="text-gray-300" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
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
                <button onClick={() => setShowPrintPreview(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={18} />
                </button>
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
                            <div className="text-xs font-semibold text-gray-700 text-center leading-tight">{student.name}</div>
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
