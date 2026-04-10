// 課室雲 ClassCloud — 主頁面（一頁式儀表板）
// Design: EdTech Modern — 三欄固定式佈局
// Left: 班級導航 | Center: 主要工作區 | Right: 工具欄
import { useState } from 'react';
import { AppProvider, useApp } from '@/contexts/AppContext';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import RightPanel from '@/components/RightPanel';
import OverviewView from '@/components/views/OverviewView';
import StudentsView from '@/components/views/StudentsView';
import AssignmentsView from '@/components/views/AssignmentsView';
import QuizzesView from '@/components/views/QuizzesView';
import TopicsView from '@/components/views/TopicsView';
import SeatingView from '@/components/views/SeatingView';
import PointsView from '@/components/views/PointsView';
import NotesView from '@/components/views/NotesView';
import BoardView from '@/components/views/BoardView';
import AnalyticsView from '@/components/views/AnalyticsView';
import CalendarView from '@/components/views/CalendarView';
import GroupingPanel from '@/components/GroupingPanel';
import { Users } from 'lucide-react';

function MainContent() {
  const { state } = useApp();
  const [showGrouping, setShowGrouping] = useState(false);

  const renderView = () => {
    switch (state.activeView) {
      case 'overview': return <OverviewView />;
      case 'students': return <StudentsView />;
      case 'assignments': return <AssignmentsView />;
      case 'quizzes': return <QuizzesView />;
      case 'topics': return <TopicsView />;
      case 'seating': return <SeatingView />;
      case 'points': return <PointsView />;
      case 'notes': return <NotesView />;
      case 'board': return <BoardView />;
      case 'analytics': return <AnalyticsView />;
      case 'calendar': return <CalendarView />;
      default: return <OverviewView />;
    }
  };

  // 不顯示智慧分組浮動按鈕的頁面
  const hideGroupingBtn = ['seating', 'calendar', 'analytics', 'board'].includes(state.activeView);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* 左側導航 */}
      <Sidebar />

      {/* 主要內容區 */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* 頂部通知欄 */}
        <TopBar />

        {/* 工作區 */}
        <div className="flex-1 flex overflow-hidden relative">
          {renderView()}

          {/* 智慧分組浮動按鈕 */}
          {!hideGroupingBtn && (
            <button
              onClick={() => setShowGrouping(true)}
              className="absolute bottom-5 right-5 flex items-center gap-2 bg-[#1e3a5f] hover:bg-[#16304f] text-white px-4 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all text-sm font-semibold z-10"
            >
              <Users size={16} />
              智慧分組
            </button>
          )}
        </div>
      </div>

      {/* 右側工具欄 */}
      <RightPanel />

      {/* 智慧分組彈窗 */}
      {showGrouping && <GroupingPanel onClose={() => setShowGrouping(false)} />}
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
