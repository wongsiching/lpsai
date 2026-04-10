// 課室雲 ClassCloud — 測驗成績分析圖
// Design: 成績分佈、趨勢線、個人對比
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts';
import { BarChart2, Users } from 'lucide-react';

function gradeLabel(score: number, max: number): string {
  const pct = (score / max) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

const GRADE_COLORS: Record<string, string> = {
  'A+': '#22c55e', A: '#4ade80', B: '#60a5fa', C: '#fbbf24', D: '#f97316', F: '#ef4444',
};

export default function AnalyticsView() {
  const { activeClass, activeStudents, activeQuizzes } = useApp();
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(
    activeQuizzes[0]?.id ?? null
  );
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [tab, setTab] = useState<'distribution' | 'trend' | 'student'>('distribution');

  if (!activeClass) return null;

  const selectedQuiz = activeQuizzes.find(q => q.id === selectedQuizId);

  // 成績分佈數據
  const distributionData = selectedQuiz ? (() => {
    const buckets: Record<string, number> = {
      'A+(90+)': 0, 'A(80-89)': 0, 'B(70-79)': 0,
      'C(60-69)': 0, 'D(50-59)': 0, 'F(<50)': 0
    };
    Object.values(selectedQuiz.scores).forEach(score => {
      const pct = (score / selectedQuiz.maxScore) * 100;
      if (pct >= 90) buckets['A+(90+)']++;
      else if (pct >= 80) buckets['A(80-89)']++;
      else if (pct >= 70) buckets['B(70-79)']++;
      else if (pct >= 60) buckets['C(60-69)']++;
      else if (pct >= 50) buckets['D(50-59)']++;
      else buckets['F(<50)']++;
    });
    return Object.entries(buckets).map(([grade, count]) => ({ grade, count }));
  })() : [];

  // 統計數字
  const stats = selectedQuiz ? (() => {
    const scores = Object.values(selectedQuiz.scores);
    if (scores.length === 0) return null;
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const max = Math.max(...scores);
    const min = Math.min(...scores);
    const passing = scores.filter(s => (s / selectedQuiz.maxScore) * 100 >= 50).length;
    return { avg: avg.toFixed(1), max, min, passing, total: scores.length };
  })() : null;

  // 趨勢數據（所有測驗的班級平均）
  const trendData = activeQuizzes.map(q => {
    const scores = Object.values(q.scores);
    const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    return {
      name: q.title.length > 6 ? q.title.slice(0, 6) + '…' : q.title,
      班平均: parseFloat(((avg / q.maxScore) * 100).toFixed(1)),
    };
  });

  // 個人成績趨勢
  const selectedStudent = activeStudents.find(s => s.id === selectedStudentId);
  const studentTrendData = selectedStudent ? activeQuizzes.map(q => {
    const score = q.scores[selectedStudent.id];
    const classScores = Object.values(q.scores);
    const classAvg = classScores.length > 0
      ? classScores.reduce((a, b) => a + b, 0) / classScores.length
      : 0;
    return {
      name: q.title.length > 6 ? q.title.slice(0, 6) + '…' : q.title,
      個人: score !== undefined ? parseFloat(((score / q.maxScore) * 100).toFixed(1)) : null,
      班平均: parseFloat(((classAvg / q.maxScore) * 100).toFixed(1)),
    };
  }) : [];

  // 學生排名（選定測驗）
  const studentRanking = selectedQuiz ? [...activeStudents]
    .filter(s => selectedQuiz.scores[s.id] !== undefined)
    .sort((a, b) => (selectedQuiz.scores[b.id] || 0) - (selectedQuiz.scores[a.id] || 0))
    .map((s, idx) => ({
      student: s,
      score: selectedQuiz.scores[s.id] || 0,
      rank: idx + 1,
      grade: gradeLabel(selectedQuiz.scores[s.id] || 0, selectedQuiz.maxScore),
    }))
    : [];

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 標題 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-600" /> 成績分析
          </h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeQuizzes.length} 次測驗</p>
        </div>
        <div className="flex gap-2">
          {(['distribution', 'trend', 'student'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                tab === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {t === 'distribution' ? '成績分佈' : t === 'trend' ? '班級趨勢' : '個人分析'}
            </button>
          ))}
        </div>
      </div>

      {activeQuizzes.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-gray-400">
          <div className="text-center">
            <BarChart2 size={48} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">尚無測驗記錄</p>
            <p className="text-xs mt-1">請先在「測驗管理」新增測驗並輸入成績</p>
          </div>
        </div>
      ) : (
        <>
          {tab === 'distribution' && (
            <div className="space-y-4">
              {/* 測驗選擇 */}
              <div className="flex gap-2 flex-wrap">
                {activeQuizzes.map(q => (
                  <button key={q.id} onClick={() => setSelectedQuizId(q.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      selectedQuizId === q.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {q.title}
                  </button>
                ))}
              </div>

              {selectedQuiz && stats && (
                <>
                  {/* 統計卡片 */}
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: '班級平均', value: stats.avg, sub: `/ ${selectedQuiz.maxScore}`, color: 'text-blue-600', bg: 'bg-blue-50' },
                      { label: '最高分', value: `${stats.max}`, sub: gradeLabel(stats.max, selectedQuiz.maxScore), color: 'text-green-600', bg: 'bg-green-50' },
                      { label: '最低分', value: `${stats.min}`, sub: gradeLabel(stats.min, selectedQuiz.maxScore), color: 'text-red-500', bg: 'bg-red-50' },
                      { label: '及格率', value: `${((stats.passing / stats.total) * 100).toFixed(0)}%`, sub: `${stats.passing}/${stats.total}人`, color: 'text-amber-600', bg: 'bg-amber-50' },
                    ].map(card => (
                      <div key={card.label} className={`${card.bg} rounded-xl p-3 text-center`}>
                        <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{card.label}</div>
                        <div className="text-[10px] text-gray-400">{card.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* 成績分佈柱狀圖 */}
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                    <div className="text-sm font-semibold text-gray-700 mb-3">成績分佈</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={distributionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                        <Tooltip formatter={(v) => [`${v} 人`, '人數']} />
                        <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* 學生成績列表 */}
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-[#1e3a5f] px-4 py-2.5 flex items-center gap-2">
                      <Users size={14} className="text-blue-300" />
                      <span className="text-white text-sm font-semibold">個人成績</span>
                    </div>
                    <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
                      {studentRanking.map(({ student, score, rank, grade }) => (
                        <div key={student.id} className="flex items-center gap-3 px-4 py-2.5">
                          <div className="w-6 text-xs text-gray-400 font-bold text-center">{rank}</div>
                          <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                            {student.number}
                          </div>
                          <div className="flex-1 text-sm text-gray-700">{student.name}</div>
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${(score / selectedQuiz.maxScore) * 100}%`,
                                backgroundColor: GRADE_COLORS[grade] || '#94a3b8',
                              }}
                            />
                          </div>
                          <div className="w-8 text-right text-sm font-bold text-gray-700">{score}</div>
                          <div className={`w-8 text-center text-xs font-bold rounded px-1`}
                            style={{ color: GRADE_COLORS[grade] || '#94a3b8' }}>
                            {grade}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'trend' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="text-sm font-semibold text-gray-700 mb-3">班級平均趨勢（百分比）</div>
                {trendData.length < 2 ? (
                  <div className="text-center py-8 text-gray-400 text-sm">需要至少 2 次測驗才能顯示趨勢</div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={trendData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                      <Tooltip formatter={(v) => [`${v}%`, '班平均']} />
                      <Line type="monotone" dataKey="班平均" stroke="#3b82f6" strokeWidth={2.5}
                        dot={{ fill: '#3b82f6', r: 5 }} activeDot={{ r: 7 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* 各測驗統計表 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="bg-[#1e3a5f] px-4 py-2.5">
                  <span className="text-white text-sm font-semibold">各次測驗統計</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-xs text-gray-500">
                        <th className="px-4 py-2 text-left">測驗</th>
                        <th className="px-4 py-2 text-center">滿分</th>
                        <th className="px-4 py-2 text-center">平均</th>
                        <th className="px-4 py-2 text-center">最高</th>
                        <th className="px-4 py-2 text-center">最低</th>
                        <th className="px-4 py-2 text-center">及格率</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeQuizzes.map(q => {
                        const scores = Object.values(q.scores);
                        if (scores.length === 0) return null;
                        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
                        const passing = scores.filter(s => (s / q.maxScore) * 100 >= 50).length;
                        return (
                          <tr key={q.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2.5 font-medium text-gray-700">{q.title}</td>
                            <td className="px-4 py-2.5 text-center text-gray-500">{q.maxScore}</td>
                            <td className="px-4 py-2.5 text-center font-bold text-blue-600">{avg.toFixed(1)}</td>
                            <td className="px-4 py-2.5 text-center text-green-600">{Math.max(...scores)}</td>
                            <td className="px-4 py-2.5 text-center text-red-500">{Math.min(...scores)}</td>
                            <td className="px-4 py-2.5 text-center text-amber-600">
                              {((passing / scores.length) * 100).toFixed(0)}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'student' && (
            <div className="space-y-4">
              {/* 學生選擇 */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3">
                <div className="text-xs font-semibold text-gray-500 mb-2">選擇學生</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeStudents.sort((a, b) => a.number - b.number).map(s => (
                    <button key={s.id} onClick={() => setSelectedStudentId(s.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                        selectedStudentId === s.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {s.number}. {s.name}
                    </button>
                  ))}
                </div>
              </div>

              {selectedStudent && (
                <>
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                    <div className="text-sm font-semibold text-gray-700 mb-3">
                      {selectedStudent.name} — 個人成績趨勢 vs 班平均
                    </div>
                    {studentTrendData.length < 2 ? (
                      <div className="text-center py-8 text-gray-400 text-sm">需要至少 2 次測驗才能顯示趨勢</div>
                    ) : (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={studentTrendData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                          <Tooltip formatter={(v, name) => [`${v}%`, name as string]} />
                          <Legend />
                          <Line type="monotone" dataKey="個人" stroke="#f97316" strokeWidth={2.5}
                            dot={{ fill: '#f97316', r: 5 }} connectNulls />
                          <Line type="monotone" dataKey="班平均" stroke="#94a3b8" strokeWidth={1.5}
                            strokeDasharray="5 5" dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  {/* 個人成績詳情 */}
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-[#1e3a5f] px-4 py-2.5">
                      <span className="text-white text-sm font-semibold">{selectedStudent.name} 各次成績</span>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {activeQuizzes.map(q => {
                        const score = q.scores[selectedStudent.id];
                        if (score === undefined) return null;
                        const grade = gradeLabel(score, q.maxScore);
                        const classScores = Object.values(q.scores);
                        const classAvg = classScores.reduce((a, b) => a + b, 0) / classScores.length;
                        const diff = score - classAvg;
                        return (
                          <div key={q.id} className="flex items-center gap-3 px-4 py-2.5">
                            <div className="flex-1 text-sm text-gray-700">{q.title}</div>
                            <div className="text-xs text-gray-400">{q.date}</div>
                            <div className="text-sm font-bold text-gray-700">{score}/{q.maxScore}</div>
                            <div className="text-xs font-bold" style={{ color: GRADE_COLORS[grade] }}>{grade}</div>
                            <div className={`text-xs font-medium ${diff >= 0 ? 'text-green-500' : 'text-red-400'}`}>
                              {diff >= 0 ? '+' : ''}{diff.toFixed(1)} vs 班平均
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {!selectedStudent && (
                <div className="flex items-center justify-center h-48 text-gray-400">
                  <div className="text-center">
                    <Users size={32} className="mx-auto mb-2 opacity-20" />
                    <p className="text-sm">請選擇一位學生查看個人分析</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
