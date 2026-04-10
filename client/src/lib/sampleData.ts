// 課室雲 ClassCloud — 示例數據
import { nanoid } from 'nanoid';
import type {
  AppState, Class, Student, Assignment, Quiz, Topic,
  AssignmentTemplate, QuickLink, SeatingPlan, LessonNote,
  DailyTask, PointEvent, CalendarEvent
} from './types';

const makeStudent = (name: string, classId: string, number: number, tl: Student['trafficLight'] = 'none', missed = 0): Student => ({
  id: nanoid(),
  name,
  classId,
  number,
  trafficLight: tl,
  consecutiveMissed: missed,
  notes: '',
  scoreHistory: [Math.floor(Math.random() * 30) + 65, Math.floor(Math.random() * 30) + 65, Math.floor(Math.random() * 30) + 65],
  tags: [],
  points: Math.floor(Math.random() * 20),
});

const class1A_id = nanoid();
const class2B_id = nanoid();
const class3C_id = nanoid();

const students1A: Student[] = [
  makeStudent('陳大文', class1A_id, 1, 'green'),
  makeStudent('李小明', class1A_id, 2, 'green'),
  makeStudent('王美華', class1A_id, 3, 'yellow', 1),
  makeStudent('張志偉', class1A_id, 4, 'red', 3),
  makeStudent('劉嘉欣', class1A_id, 5, 'green'),
  makeStudent('黃建國', class1A_id, 6, 'yellow', 2),
  makeStudent('林曉彤', class1A_id, 7, 'green'),
  makeStudent('吳俊傑', class1A_id, 8, 'none'),
  makeStudent('鄭雅婷', class1A_id, 9, 'green'),
  makeStudent('何志強', class1A_id, 10, 'red', 4),
  makeStudent('梁詩雅', class1A_id, 11, 'green'),
  makeStudent('蔡明輝', class1A_id, 12, 'yellow', 1),
];

const students2B: Student[] = [
  makeStudent('周子軒', class2B_id, 1, 'green'),
  makeStudent('鄧嘉怡', class2B_id, 2, 'none'),
  makeStudent('許志豪', class2B_id, 3, 'yellow', 1),
  makeStudent('謝美琪', class2B_id, 4, 'green'),
  makeStudent('羅偉文', class2B_id, 5, 'red', 3),
  makeStudent('馮淑儀', class2B_id, 6, 'green'),
  makeStudent('葉家豪', class2B_id, 7, 'green'),
  makeStudent('曾詩敏', class2B_id, 8, 'yellow', 2),
  makeStudent('潘志明', class2B_id, 9, 'none'),
  makeStudent('江美玲', class2B_id, 10, 'green'),
];

const students3C: Student[] = [
  makeStudent('方俊賢', class3C_id, 1, 'green'),
  makeStudent('石慧敏', class3C_id, 2, 'green'),
  makeStudent('廖建明', class3C_id, 3, 'yellow', 1),
  makeStudent('唐雅雯', class3C_id, 4, 'none'),
  makeStudent('蘇志強', class3C_id, 5, 'red', 3),
  makeStudent('盧嘉琪', class3C_id, 6, 'green'),
  makeStudent('韓偉傑', class3C_id, 7, 'green'),
  makeStudent('尹美華', class3C_id, 8, 'yellow', 2),
];

export const sampleClasses: Class[] = [
  { id: class1A_id, name: '1A', subject: '中文', students: students1A, color: '#3b82f6', totalPoints: 0 },
  { id: class2B_id, name: '2B', subject: '英文', students: students2B, color: '#f97316', totalPoints: 0 },
  { id: class3C_id, name: '3C', subject: '數學', students: students3C, color: '#22c55e', totalPoints: 0 },
];

const now = new Date();
const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
const nextWeek = new Date(now); nextWeek.setDate(now.getDate() + 7);
const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);

export const sampleAssignments: Assignment[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    title: '第三課課後練習',
    description: '完成課本第45-48頁練習題',
    dueDate: tomorrow.toISOString().split('T')[0],
    createdAt: now.toISOString(),
    submissions: Object.fromEntries(students1A.map(s => [s.id, Math.random() > 0.3 ? 'submitted' : 'missing'])),
  },
  {
    id: nanoid(),
    classId: class1A_id,
    title: '每週單字默書',
    description: '第5-8課生字各抄寫三次',
    dueDate: nextWeek.toISOString().split('T')[0],
    createdAt: now.toISOString(),
    submissions: Object.fromEntries(students1A.map(s => [s.id, 'missing'])),
  },
  {
    id: nanoid(),
    classId: class2B_id,
    title: 'Reading Comprehension',
    description: 'Unit 4 Reading Exercise A & B',
    dueDate: yesterday.toISOString().split('T')[0],
    createdAt: now.toISOString(),
    submissions: Object.fromEntries(students2B.map(s => [s.id, Math.random() > 0.2 ? 'submitted' : 'missing'])),
  },
];

export const sampleQuizzes: Quiz[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    title: '第一次默書',
    date: yesterday.toISOString().split('T')[0],
    maxScore: 20,
    scores: Object.fromEntries(students1A.map(s => [s.id, Math.floor(Math.random() * 10) + 10])),
    notes: '整體表現良好',
  },
  {
    id: nanoid(),
    classId: class2B_id,
    title: 'Vocabulary Quiz 1',
    date: now.toISOString().split('T')[0],
    maxScore: 30,
    scores: Object.fromEntries(students2B.map(s => [s.id, Math.floor(Math.random() * 15) + 15])),
    notes: '',
  },
];

export const sampleTopics: Topic[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    title: '第三課：春天的故事',
    description: '閱讀理解、生字教學、寫作練習',
    status: 'in-progress',
    priority: 'high',
    targetDate: nextWeek.toISOString().split('T')[0],
    createdAt: now.toISOString(),
  },
  {
    id: nanoid(),
    classId: class1A_id,
    title: '第四課：海洋世界',
    description: '預習詞語、課文朗讀',
    status: 'not-started',
    priority: 'medium',
    targetDate: new Date(now.getTime() + 14 * 86400000).toISOString().split('T')[0],
    createdAt: now.toISOString(),
  },
  {
    id: nanoid(),
    classId: class2B_id,
    title: 'Unit 4: The Environment',
    description: 'Vocabulary, Reading, Grammar: Present Perfect',
    status: 'in-progress',
    priority: 'high',
    targetDate: nextWeek.toISOString().split('T')[0],
    createdAt: now.toISOString(),
  },
];

export const sampleTemplates: AssignmentTemplate[] = [
  { id: nanoid(), name: '每週單字默書', description: '本週生字默寫練習', defaultDueDays: 7, category: '默書' },
  { id: nanoid(), name: '課後練習', description: '課本對應章節練習題', defaultDueDays: 3, category: '練習' },
  { id: nanoid(), name: '閱讀理解', description: '閱讀篇章並回答問題', defaultDueDays: 5, category: '閱讀' },
  { id: nanoid(), name: '作文練習', description: '按題目撰寫短文（300字）', defaultDueDays: 7, category: '寫作' },
  { id: nanoid(), name: '聆聽練習', description: '完成聆聽理解練習卷', defaultDueDays: 3, category: '聆聽' },
];

export const sampleQuickLinks: QuickLink[] = [
  { id: nanoid(), name: '教育局', url: 'https://www.edb.gov.hk', icon: 'GraduationCap', category: 'edu' },
  { id: nanoid(), name: 'Kahoot', url: 'https://kahoot.com', icon: 'Gamepad2', category: 'platform' },
  { id: nanoid(), name: 'Blooket', url: 'https://blooket.com', icon: 'Gamepad2', category: 'platform' },
  { id: nanoid(), name: 'Quizizz', url: 'https://quizizz.com', icon: 'HelpCircle', category: 'platform' },
  { id: nanoid(), name: 'YouTube', url: 'https://youtube.com', icon: 'Youtube', category: 'platform' },
  { id: nanoid(), name: 'Google Classroom', url: 'https://classroom.google.com', icon: 'BookOpen', category: 'edu' },
];

// 示例課堂筆記
export const sampleLessonNotes: LessonNote[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    date: yesterday.toISOString().split('T')[0],
    title: '第三課教學筆記',
    content: '今日完成第三課生字教學，學生整體掌握良好。需要跟進張志偉和何志強的默書練習。\n\n下節課安排：\n- 複習生字\n- 課文朗讀練習\n- 分組討論活動',
    followUps: ['跟進張志偉默書', '聯絡何志強家長'],
    createdAt: yesterday.toISOString(),
    updatedAt: yesterday.toISOString(),
  },
];

// 示例今日任務
export const sampleDailyTasks: DailyTask[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    date: now.toISOString().split('T')[0],
    items: [
      { id: nanoid(), label: '默書（10分鐘）', done: false, duration: 10 },
      { id: nanoid(), label: '講解第三課', done: false, duration: 20 },
      { id: nanoid(), label: '分組討論', done: false, duration: 15 },
      { id: nanoid(), label: '小測', done: false, duration: 10 },
    ],
  },
];

// 示例積分記錄
export const samplePointEvents: PointEvent[] = [];

// 示例日曆事件
export const sampleCalendarEvents: CalendarEvent[] = [
  {
    id: nanoid(),
    classId: class1A_id,
    title: '第三課課後練習截止',
    date: tomorrow.toISOString().split('T')[0],
    type: 'assignment',
  },
  {
    id: nanoid(),
    classId: class2B_id,
    title: 'Vocabulary Quiz 1',
    date: now.toISOString().split('T')[0],
    type: 'quiz',
  },
  {
    id: nanoid(),
    classId: null,
    title: '學校假期',
    date: new Date(now.getTime() + 10 * 86400000).toISOString().split('T')[0],
    type: 'holiday',
    color: '#22c55e',
  },
];

export const defaultAppState: AppState = {
  classes: sampleClasses,
  assignments: sampleAssignments,
  quizzes: sampleQuizzes,
  topics: sampleTopics,
  templates: sampleTemplates,
  quickLinks: sampleQuickLinks,
  activeClassId: class1A_id,
  activeView: 'overview',
  seatingPlans: [],
  lessonNotes: sampleLessonNotes,
  dailyTasks: sampleDailyTasks,
  pointEvents: samplePointEvents,
  calendarEvents: sampleCalendarEvents,
};
