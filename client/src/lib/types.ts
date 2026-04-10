// 課室雲 ClassCloud — 核心數據類型定義
// Design: EdTech Modern — 深靛藍主色 + 珊瑚橙輔色，三欄固定式儀表板

export type TrafficLight = 'green' | 'yellow' | 'red' | 'none';

export interface Student {
  id: string;
  name: string;
  classId: string;
  number: number; // 學號
  trafficLight: TrafficLight;
  consecutiveMissed: number; // 連續未交功課次數
  notes: string;
  score?: number; // 最近成績
  scoreHistory: number[];
  tags: string[]; // 如：優異、需關注
  points: number; // 積分系統
}

export interface Class {
  id: string;
  name: string; // 如：1A、2B
  subject: string; // 科目
  students: Student[];
  color: string; // 班別顏色標識
  totalPoints: number; // 班別總積分
}

export interface Assignment {
  id: string;
  classId: string;
  title: string;
  description: string;
  dueDate: string; // ISO date string
  createdAt: string;
  submissions: { [studentId: string]: 'submitted' | 'missing' | 'late' };
  templateId?: string;
}

export interface Quiz {
  id: string;
  classId: string;
  title: string;
  date: string;
  maxScore: number;
  scores: { [studentId: string]: number };
  notes: string;
}

export interface Topic {
  id: string;
  classId: string;
  title: string;
  description: string;
  status: 'not-started' | 'in-progress' | 'completed';
  priority: 'high' | 'medium' | 'low';
  targetDate: string;
  createdAt: string;
}

export interface AssignmentTemplate {
  id: string;
  name: string;
  description: string;
  defaultDueDays: number; // 預設幾天後截止
  category: string; // 如：默書、課後練習、閱讀
}

export interface QuickLink {
  id: string;
  name: string;
  url: string;
  icon: string;
  category: 'edu' | 'platform' | 'tool' | 'custom';
}

export interface TimerPhase {
  label: string;
  duration: number; // seconds
}

// ── 新增：座位表 ──────────────────────────────────────
export interface SeatPosition {
  row: number;
  col: number;
  studentId: string | null;
}

export interface SeatingPlan {
  id: string;
  classId: string;
  name: string;
  rows: number;
  cols: number;
  seats: SeatPosition[];
  createdAt: string;
}

// ── 新增：課堂筆記 ────────────────────────────────────
export interface LessonNote {
  id: string;
  classId: string;
  date: string; // ISO date
  title: string;
  content: string; // markdown-like text
  followUps: string[]; // 待跟進事項
  createdAt: string;
  updatedAt: string;
}

// ── 新增：公告板/今日任務 ─────────────────────────────
export interface DailyTask {
  id: string;
  classId: string;
  date: string; // ISO date
  items: DailyTaskItem[];
}

export interface DailyTaskItem {
  id: string;
  label: string;
  done: boolean;
  duration?: number; // minutes
}

// ── 新增：積分記錄 ────────────────────────────────────
export interface PointEvent {
  id: string;
  classId: string;
  studentId: string | null; // null = 全班
  delta: number; // +/- points
  reason: string;
  createdAt: string;
}

// ── 新增：課程日曆事件 ────────────────────────────────
export interface CalendarEvent {
  id: string;
  classId: string | null; // null = 全校
  title: string;
  date: string; // ISO date
  type: 'assignment' | 'quiz' | 'topic' | 'holiday' | 'custom';
  color?: string;
}

export interface AppState {
  classes: Class[];
  assignments: Assignment[];
  quizzes: Quiz[];
  topics: Topic[];
  templates: AssignmentTemplate[];
  quickLinks: QuickLink[];
  activeClassId: string | null;
  activeView: 'overview' | 'students' | 'assignments' | 'quizzes' | 'topics'
    | 'seating' | 'notes' | 'board' | 'points' | 'analytics' | 'calendar';
  // 新增
  seatingPlans: SeatingPlan[];
  lessonNotes: LessonNote[];
  dailyTasks: DailyTask[];
  pointEvents: PointEvent[];
  calendarEvents: CalendarEvent[];
}

export type AppAction =
  | { type: 'ADD_CLASS'; payload: Class }
  | { type: 'UPDATE_CLASS'; payload: Class }
  | { type: 'DELETE_CLASS'; payload: string }
  | { type: 'ADD_STUDENT'; payload: { classId: string; student: Student } }
  | { type: 'UPDATE_STUDENT'; payload: { classId: string; student: Student } }
  | { type: 'DELETE_STUDENT'; payload: { classId: string; studentId: string } }
  | { type: 'ADD_ASSIGNMENT'; payload: Assignment }
  | { type: 'UPDATE_ASSIGNMENT'; payload: Assignment }
  | { type: 'DELETE_ASSIGNMENT'; payload: string }
  | { type: 'TOGGLE_SUBMISSION'; payload: { assignmentId: string; studentId: string; status: 'submitted' | 'missing' | 'late' } }
  | { type: 'CHECK_ALL_SUBMITTED'; payload: { assignmentId: string; studentIds: string[] } }
  | { type: 'ADD_QUIZ'; payload: Quiz }
  | { type: 'UPDATE_QUIZ'; payload: Quiz }
  | { type: 'DELETE_QUIZ'; payload: string }
  | { type: 'ADD_TOPIC'; payload: Topic }
  | { type: 'UPDATE_TOPIC'; payload: Topic }
  | { type: 'DELETE_TOPIC'; payload: string }
  | { type: 'SET_ACTIVE_CLASS'; payload: string | null }
  | { type: 'SET_ACTIVE_VIEW'; payload: AppState['activeView'] }
  | { type: 'ADD_TEMPLATE'; payload: AssignmentTemplate }
  | { type: 'DELETE_TEMPLATE'; payload: string }
  | { type: 'ADD_QUICK_LINK'; payload: QuickLink }
  | { type: 'DELETE_QUICK_LINK'; payload: string }
  // 新增 actions
  | { type: 'SAVE_SEATING_PLAN'; payload: SeatingPlan }
  | { type: 'DELETE_SEATING_PLAN'; payload: string }
  | { type: 'SAVE_LESSON_NOTE'; payload: LessonNote }
  | { type: 'DELETE_LESSON_NOTE'; payload: string }
  | { type: 'SAVE_DAILY_TASKS'; payload: DailyTask }
  | { type: 'TOGGLE_DAILY_TASK'; payload: { classId: string; date: string; taskId: string } }
  | { type: 'ADD_POINT_EVENT'; payload: PointEvent }
  | { type: 'ADD_CALENDAR_EVENT'; payload: CalendarEvent }
  | { type: 'DELETE_CALENDAR_EVENT'; payload: string }
  | { type: 'LOAD_STATE'; payload: AppState };
