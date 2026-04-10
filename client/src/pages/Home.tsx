// 課室雲 ClassCloud — 主頁面（一頁式儀表板）
// Design: EdTech Modern — 響應式佈局
// Desktop: 三欄固定式（左側欄 + 主要工作區 + 右側工具欄）
// Mobile: 頂部標題欄 + 主要工作區 + 底部導航列 + 工具抽屜
import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useTeacherAuth } from '@/hooks/useTeacherAuth';
import { AppProvider, useApp } from '@/contexts/AppContext';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import RightPanel from '@/components/RightPanel';
import MobileHeader from '@/components/MobileHeader';
import MobileNav from '@/components/MobileNav';
import MobileToolDrawer from '@/components/MobileToolDrawer';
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
  const [showMobileTools, setShowMobileTools] = useState(false);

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
    <>
      {/* ── 桌面版佈局 (md+) ── */}
      <div className="hidden md:flex h-screen overflow-hidden bg-gray-50">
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
      </div>

      {/* ── 手機版佈局 (< md) ── */}
      <div className="md:hidden flex flex-col h-screen bg-gray-50">
        {/* 頂部標題欄（固定） */}
        <MobileHeader />

        {/* 主要工作區（頂部 56px + 底部 64px 留白） */}
        <div className="flex-1 overflow-hidden mt-14 mb-16">
          <div className="h-full overflow-y-auto">
            {renderView()}
          </div>
        </div>

        {/* 底部導航列 */}
        <MobileNav
          onTimerOpen={() => setShowMobileTools(true)}
          onGroupingOpen={() => setShowGrouping(true)}
        />

        {/* 工具抽屜 */}
        {showMobileTools && (
          <MobileToolDrawer onClose={() => setShowMobileTools(false)} />
        )}
      </div>

      {/* 智慧分組彈窗（桌面+手機共用） */}
      {showGrouping && <GroupingPanel onClose={() => setShowGrouping(false)} />}
    </>
  );
}

export default function Home() {
  const { teacher, isLoading } = useTeacherAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !teacher) {
      setLocation('/login');
    }
  }, [teacher, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-lg">載入中...</div>
      </div>
    );
  }

  if (!teacher) return null;

  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
