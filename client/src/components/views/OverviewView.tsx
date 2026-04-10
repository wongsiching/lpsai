// 快樂教室 — 教師總覽儀表板
// Design: 卡片式模組，數據洞察，紅綠燈警示
import { useApp } from '@/contexts/AppContext';
import { BarChart3, Users, ClipboardList, FileText, BookMarked, TrendingUp, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

export default function OverviewView() {
  const { state, dispatch, activeClass, activeStudents, activeAssignments, activeQuizzes, activeTopics } = useApp();

  if (!activeClass) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <BarChart3 size={48} className="mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">請先選擇班別</p>
          <p className="text-sm mt-1">從左側選單選擇或新增班別</p>
        </div>
      </div>
    );
  }

  const redStudents = activeStudents.filter(s => s.trafficLight === 'red');
  const yellowStudents = activeStudents.filter(s => s.trafficLight === 'yellow');
  const greenStudents = activeStudents.filter(s => s.trafficLight === 'green');

  const pendingAssignments = activeAssignments.filter(a => {
    const due = new Date(a.dueDate);
    const now = new Date();
    return due >= now;
  });

  const overdueAssignments = activeAssignments.filter(a => {
    const due = new Date(a.dueDate);
    const now = new Date();
    return due < now;
  });

  const inProgressTopics = activeTopics.filter(t => t.status === 'in-progress');

  const avgSubmissionRate = activeAssignments.length > 0
    ? Math.round(
        activeAssignments.reduce((acc, a) => {
          const submitted = Object.values(a.submissions).filter(s => s === 'submitted').length;
          const total = activeStudents.length;
          return acc + (total > 0 ? submitted / total : 0);
        }, 0) / activeAssignments.length * 100
      )
    : 0;

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* 班別標題 */}
      <div className="mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: activeClass.color }}>
            {activeClass.name[0]}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{activeClass.name} — 教師總覽</h1>
            <p className="text-sm text-gray-500">{activeClass.subject} · {activeStudents.length} 位學生</p>
          </div>
        </div>
      </div>

      {/* 統計卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard
          icon={<Users size={18} />}
          label="學生人數"
          value={activeStudents.length}
          color="blue"
          onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'students' })}
        />
        <StatCard
          icon={<ClipboardList size={18} />}
          label="功課項目"
          value={activeAssignments.length}
          sub={`${pendingAssignments.length} 個待收`}
          color="orange"
          onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'assignments' })}
        />
        <StatCard
          icon={<FileText size={18} />}
          label="測驗項目"
          value={activeQuizzes.length}
          color="purple"
          onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'quizzes' })}
        />
        <StatCard
          icon={<BookMarked size={18} />}
          label="教學進度"
          value={activeTopics.length}
          sub={`${inProgressTopics.length} 個進行中`}
          color="teal"
          onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'topics' })}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 紅綠燈警示 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-gray-500" />
            <h2 className="font-semibold text-gray-700 text-sm">學生狀態概覽</h2>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <TrafficCard color="green" count={greenStudents.length} label="表現良好" />
            <TrafficCard color="yellow" count={yellowStudents.length} label="需要關注" />
            <TrafficCard color="red" count={redStudents.length} label="需要跟進" />
          </div>
          {redStudents.length > 0 && (
            <div className="bg-red-50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <AlertTriangle size={13} className="text-red-500" />
                <span className="text-xs font-semibold text-red-600">需要跟進的學生</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {redStudents.map(s => (
                  <button
                    key={s.id}
                    onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'students' })}
                    className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full hover:bg-red-200 transition-colors"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 功課提交率 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList size={16} className="text-gray-500" />
            <h2 className="font-semibold text-gray-700 text-sm">功課提交概覽</h2>
          </div>
          <div className="flex items-center gap-4 mb-3">
            <div className="text-3xl font-bold text-blue-600">{avgSubmissionRate}%</div>
            <div className="text-sm text-gray-500">平均提交率</div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
            <div
              className="h-2 rounded-full transition-all"
              style={{
                width: `${avgSubmissionRate}%`,
                backgroundColor: avgSubmissionRate >= 80 ? '#22c55e' : avgSubmissionRate >= 60 ? '#f59e0b' : '#ef4444'
              }}
            />
          </div>
          {overdueAssignments.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
              <Clock size={12} />
              <span>{overdueAssignments.length} 個功課已逾期</span>
            </div>
          )}
          {overdueAssignments.length === 0 && (
            <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
              <CheckCircle size={12} />
              <span>所有功課均在截止日期內</span>
            </div>
          )}
        </div>

        {/* 進行中的教學進度 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <BookMarked size={16} className="text-gray-500" />
            <h2 className="font-semibold text-gray-700 text-sm">當前教學進度</h2>
          </div>
          {inProgressTopics.length === 0 ? (
            <div className="text-sm text-gray-400 text-center py-4">暫無進行中的課題</div>
          ) : (
            <div className="space-y-2">
              {inProgressTopics.slice(0, 3).map(topic => (
                <div key={topic.id} className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-gray-700">{topic.title}</div>
                    <div className="text-xs text-gray-400">目標：{topic.targetDate}</div>
                  </div>
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
                    topic.priority === 'high' ? 'bg-red-100 text-red-600' :
                    topic.priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {topic.priority === 'high' ? '高' : topic.priority === 'medium' ? '中' : '低'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 最近測驗成績 */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText size={16} className="text-gray-500" />
            <h2 className="font-semibold text-gray-700 text-sm">最近測驗成績</h2>
          </div>
          {activeQuizzes.length === 0 ? (
            <div className="text-sm text-gray-400 text-center py-4">暫無測驗記錄</div>
          ) : (
            <div className="space-y-2">
              {activeQuizzes.slice(-3).reverse().map(quiz => {
                const scores = Object.values(quiz.scores);
                const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
                const pct = Math.round(avg / quiz.maxScore * 100);
                return (
                  <div key={quiz.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-700">{quiz.title}</div>
                      <div className="text-xs text-gray-400">{quiz.date}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-700">{avg}/{quiz.maxScore}</div>
                      <div className={`text-xs ${pct >= 70 ? 'text-green-500' : pct >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                        {pct}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, onClick }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  color: 'blue' | 'orange' | 'purple' | 'teal';
  onClick?: () => void;
}) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
    teal: 'bg-teal-50 text-teal-600',
  };
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-left hover:shadow-md transition-shadow w-full"
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${colorMap[color]}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </button>
  );
}

function TrafficCard({ color, count, label }: { color: 'green' | 'yellow' | 'red'; count: number; label: string }) {
  const styles = {
    green: { bg: 'bg-green-50', dot: 'bg-green-500', text: 'text-green-700', num: 'text-green-600' },
    yellow: { bg: 'bg-amber-50', dot: 'bg-amber-400', text: 'text-amber-700', num: 'text-amber-600' },
    red: { bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-700', num: 'text-red-600' },
  };
  const s = styles[color];
  return (
    <div className={`${s.bg} rounded-lg p-3 text-center`}>
      <div className={`w-3 h-3 rounded-full ${s.dot} mx-auto mb-1`} />
      <div className={`text-xl font-bold ${s.num}`}>{count}</div>
      <div className={`text-[10px] ${s.text}`}>{label}</div>
    </div>
  );
}
