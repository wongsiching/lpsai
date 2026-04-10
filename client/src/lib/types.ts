// 快樂教室 — 核心數據類型定義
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
}

export interface Class {
  id: string;
  name: string; // 如：1A、2B
  subject: string; // 科目
  students: Student[];
  color: string; // 班別顏色標識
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

export interface AppState {
  classes: Class[];
  assignments: Assignment[];
  quizzes: Quiz[];
  topics: Topic[];
  templates: AssignmentTemplate[];
  quickLinks: QuickLink[];
  activeClassId: string | null;
  activeView: 'overview' | 'students' | 'assignments' | 'quizzes' | 'topics';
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
  | { type: 'ADD_QUICK_LINK'; payload: QuickLink }
  | { type: 'DELETE_QUICK_LINK'; payload: string }
  | { type: 'LOAD_STATE'; payload: AppState };
