// 快樂教室 — 全局狀態管理
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { AppState, AppAction, Class, Student, Assignment, Quiz, Topic } from '@/lib/types';
import { defaultAppState } from '@/lib/sampleData';
import { nanoid } from 'nanoid';

function computeTrafficLight(student: Student, assignments: Assignment[]): Student['trafficLight'] {
  const classAssignments = assignments.filter(a => a.classId === student.classId);
  let missed = 0;
  for (const a of classAssignments) {
    if (a.submissions[student.id] === 'missing') missed++;
  }
  if (missed >= 3) return 'red';
  if (missed >= 1) return 'yellow';
  if (student.scoreHistory.length >= 2) {
    const recent = student.scoreHistory.slice(-2);
    if (recent[1] > recent[0] + 5) return 'green';
  }
  return missed === 0 ? 'green' : 'yellow';
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload;

    case 'ADD_CLASS':
      return { ...state, classes: [...state.classes, action.payload] };

    case 'UPDATE_CLASS':
      return {
        ...state,
        classes: state.classes.map(c => c.id === action.payload.id ? action.payload : c),
      };

    case 'DELETE_CLASS':
      return {
        ...state,
        classes: state.classes.filter(c => c.id !== action.payload),
        activeClassId: state.activeClassId === action.payload ? null : state.activeClassId,
      };

    case 'ADD_STUDENT': {
      const { classId, student } = action.payload;
      return {
        ...state,
        classes: state.classes.map(c =>
          c.id === classId ? { ...c, students: [...c.students, student] } : c
        ),
      };
    }

    case 'UPDATE_STUDENT': {
      const { classId, student } = action.payload;
      return {
        ...state,
        classes: state.classes.map(c =>
          c.id === classId
            ? { ...c, students: c.students.map(s => s.id === student.id ? student : s) }
            : c
        ),
      };
    }

    case 'DELETE_STUDENT': {
      const { classId, studentId } = action.payload;
      return {
        ...state,
        classes: state.classes.map(c =>
          c.id === classId
            ? { ...c, students: c.students.filter(s => s.id !== studentId) }
            : c
        ),
      };
    }

    case 'ADD_ASSIGNMENT':
      return { ...state, assignments: [...state.assignments, action.payload] };

    case 'UPDATE_ASSIGNMENT':
      return {
        ...state,
        assignments: state.assignments.map(a => a.id === action.payload.id ? action.payload : a),
      };

    case 'DELETE_ASSIGNMENT':
      return { ...state, assignments: state.assignments.filter(a => a.id !== action.payload) };

    case 'TOGGLE_SUBMISSION': {
      const { assignmentId, studentId, status } = action.payload;
      return {
        ...state,
        assignments: state.assignments.map(a =>
          a.id === assignmentId
            ? { ...a, submissions: { ...a.submissions, [studentId]: status } }
            : a
        ),
      };
    }

    case 'CHECK_ALL_SUBMITTED': {
      const { assignmentId, studentIds } = action.payload;
      return {
        ...state,
        assignments: state.assignments.map(a => {
          if (a.id !== assignmentId) return a;
          const newSubs = { ...a.submissions };
          studentIds.forEach(id => { newSubs[id] = 'submitted'; });
          return { ...a, submissions: newSubs };
        }),
      };
    }

    case 'ADD_QUIZ':
      return { ...state, quizzes: [...state.quizzes, action.payload] };

    case 'UPDATE_QUIZ':
      return {
        ...state,
        quizzes: state.quizzes.map(q => q.id === action.payload.id ? action.payload : q),
      };

    case 'DELETE_QUIZ':
      return { ...state, quizzes: state.quizzes.filter(q => q.id !== action.payload) };

    case 'ADD_TOPIC':
      return { ...state, topics: [...state.topics, action.payload] };

    case 'UPDATE_TOPIC':
      return {
        ...state,
        topics: state.topics.map(t => t.id === action.payload.id ? action.payload : t),
      };

    case 'DELETE_TOPIC':
      return { ...state, topics: state.topics.filter(t => t.id !== action.payload) };

    case 'SET_ACTIVE_CLASS':
      return { ...state, activeClassId: action.payload };

    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };

    case 'ADD_TEMPLATE':
      return { ...state, templates: [...state.templates, action.payload] };

    case 'ADD_QUICK_LINK':
      return { ...state, quickLinks: [...state.quickLinks, action.payload] };

    case 'DELETE_QUICK_LINK':
      return { ...state, quickLinks: state.quickLinks.filter(l => l.id !== action.payload) };

    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  activeClass: Class | null;
  activeStudents: Student[];
  activeAssignments: Assignment[];
  activeQuizzes: Quiz[];
  activeTopics: Topic[];
  todayTasks: { type: string; title: string; classId: string; className: string; urgent: boolean }[];
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'happy-classroom-state';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, defaultAppState, (initial) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const activeClass = state.classes.find(c => c.id === state.activeClassId) ?? null;
  const activeStudents = activeClass?.students ?? [];
  const activeAssignments = state.assignments.filter(a => a.classId === state.activeClassId);
  const activeQuizzes = state.quizzes.filter(q => q.classId === state.activeClassId);
  const activeTopics = state.topics.filter(t => t.classId === state.activeClassId);

  // 計算今日任務
  const today = new Date().toISOString().split('T')[0];
  const todayTasks: AppContextType['todayTasks'] = [];

  state.assignments.forEach(a => {
    const cls = state.classes.find(c => c.id === a.classId);
    if (!cls) return;
    const missingCount = Object.values(a.submissions).filter(s => s === 'missing').length;
    if (a.dueDate === today) {
      todayTasks.push({
        type: 'assignment',
        title: `${cls.name} — ${a.title} 今日截止`,
        classId: a.classId,
        className: cls.name,
        urgent: missingCount > 0,
      });
    }
  });

  state.quizzes.forEach(q => {
    const cls = state.classes.find(c => c.id === q.classId);
    if (!cls) return;
    if (q.date === today) {
      todayTasks.push({
        type: 'quiz',
        title: `${cls.name} — ${q.title} 今日測驗`,
        classId: q.classId,
        className: cls.name,
        urgent: true,
      });
    }
  });

  return (
    <AppContext.Provider value={{
      state, dispatch, activeClass, activeStudents,
      activeAssignments, activeQuizzes, activeTopics, todayTasks,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
