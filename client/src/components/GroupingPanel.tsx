// 快樂教室 — 智慧分組模組
// Design: 隨機分組、S型分組（按成績平均分配）、師徒制分組（強弱搭配）
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import type { Student } from '@/lib/types';
import { Users, Shuffle, BarChart3, Heart, X, RefreshCw } from 'lucide-react';

type GroupMode = 'random' | 's-type' | 'mentor';

interface Group {
  id: number;
  students: Student[];
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getAvgScore(student: Student): number {
  if (student.scoreHistory.length === 0) return 50;
  return student.scoreHistory.reduce((a, b) => a + b, 0) / student.scoreHistory.length;
}

function createGroups(students: Student[], groupCount: number, mode: GroupMode): Group[] {
  if (students.length === 0) return [];

  if (mode === 'random') {
    const shuffled = shuffleArray(students);
    const groups: Group[] = Array.from({ length: groupCount }, (_, i) => ({ id: i + 1, students: [] }));
    shuffled.forEach((s, i) => groups[i % groupCount].students.push(s));
    return groups;
  }

  if (mode === 's-type') {
    // S型：按成績排序後蛇形分配
    const sorted = [...students].sort((a, b) => getAvgScore(b) - getAvgScore(a));
    const groups: Group[] = Array.from({ length: groupCount }, (_, i) => ({ id: i + 1, students: [] }));
    sorted.forEach((s, i) => {
      const row = Math.floor(i / groupCount);
      const col = row % 2 === 0 ? i % groupCount : groupCount - 1 - (i % groupCount);
      groups[col].students.push(s);
    });
    return groups;
  }

  if (mode === 'mentor') {
    // 師徒制：最強的配最弱的
    const sorted = [...students].sort((a, b) => getAvgScore(b) - getAvgScore(a));
    const groups: Group[] = Array.from({ length: groupCount }, (_, i) => ({ id: i + 1, students: [] }));
    const half = Math.ceil(sorted.length / 2);
    const strong = sorted.slice(0, half);
    const weak = sorted.slice(half).reverse();
    strong.forEach((s, i) => groups[i % groupCount].students.push(s));
    weak.forEach((s, i) => groups[i % groupCount].students.push(s));
    return groups;
  }

  return [];
}

const GROUP_COLORS = [
  'bg-blue-50 border-blue-200',
  'bg-orange-50 border-orange-200',
  'bg-green-50 border-green-200',
  'bg-purple-50 border-purple-200',
  'bg-pink-50 border-pink-200',
  'bg-teal-50 border-teal-200',
];

interface GroupingPanelProps {
  onClose: () => void;
}

export default function GroupingPanel({ onClose }: GroupingPanelProps) {
  const { activeStudents, activeClass } = useApp();
  const [groupCount, setGroupCount] = useState(4);
  const [mode, setMode] = useState<GroupMode>('random');
  const [groups, setGroups] = useState<Group[]>([]);
  const [generated, setGenerated] = useState(false);

  const generate = () => {
    const result = createGroups(activeStudents, groupCount, mode);
    setGroups(result);
    setGenerated(true);
  };

  const modeConfig = {
    random: { label: '完全隨機', icon: <Shuffle size={14} />, desc: '隨機分配所有學生' },
    's-type': { label: 'S型分組', icon: <BarChart3 size={14} />, desc: '按成績蛇形分配，確保各組平均' },
    mentor: { label: '師徒制', icon: <Heart size={14} />, desc: '強弱搭配，以強帶弱' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* 標題 */}
        <div className="bg-[#1e3a5f] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Users size={18} />
            <h2 className="font-bold text-lg">智慧分組</h2>
            {activeClass && <span className="text-blue-300 text-sm">— {activeClass.name}</span>}
          </div>
          <button onClick={onClose} className="text-blue-300 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* 設定 */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">分組數量</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setGroupCount(c => Math.max(2, c - 1))}
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600"
                >-</button>
                <span className="text-2xl font-bold text-gray-800 w-8 text-center">{groupCount}</span>
                <button
                  onClick={() => setGroupCount(c => Math.min(10, c + 1))}
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600"
                >+</button>
                <span className="text-sm text-gray-400 ml-1">組（每組約 {Math.ceil(activeStudents.length / groupCount)} 人）</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-2">分組模式</label>
              <div className="space-y-1.5">
                {(Object.keys(modeConfig) as GroupMode[]).map(m => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors text-left ${
                      mode === m ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {modeConfig[m].icon}
                    <div>
                      <div className="font-medium text-xs">{modeConfig[m].label}</div>
                      <div className="text-[10px] text-gray-400">{modeConfig[m].desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 生成按鈕 */}
          <button
            onClick={generate}
            className="w-full py-3 bg-[#ff6b47] hover:bg-[#e55a38] text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 mb-5"
          >
            {generated ? <><RefreshCw size={16} /> 重新分組</> : <><Shuffle size={16} /> 開始分組</>}
          </button>

          {/* 分組結果 */}
          {generated && groups.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {groups.map((group, i) => (
                <div key={group.id} className={`rounded-xl border p-3 ${GROUP_COLORS[i % GROUP_COLORS.length]}`}>
                  <div className="font-bold text-sm text-gray-700 mb-2">第 {group.id} 組</div>
                  <div className="space-y-1">
                    {group.students.map(s => (
                      <div key={s.id} className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-white text-gray-600 text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm">
                          {s.number}
                        </div>
                        <span className="text-sm text-gray-700">{s.name}</span>
                        {mode === 'mentor' && (
                          <span className={`ml-auto text-[9px] px-1 py-0.5 rounded-full ${
                            getAvgScore(s) >= 75 ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                          }`}>
                            {getAvgScore(s) >= 75 ? '師' : '徒'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
