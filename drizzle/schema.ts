import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ── 教師帳戶（自定義密碼登入）────────────────────────────────────────────────
export const teachers = mysqlTable("teachers", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  displayName: text("displayName").notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["admin", "teacher"]).default("teacher").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn"),
});
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = typeof teachers.$inferInsert;

// ── 班級 ─────────────────────────────────────────────────────────────────────
export const classes = mysqlTable("classes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  teacherId: int("teacherId").notNull(),
  name: varchar("name", { length: 64 }).notNull(),
  subject: varchar("subject", { length: 64 }).default("").notNull(),
  color: varchar("color", { length: 32 }).default("#3b82f6").notNull(),
  totalPoints: int("totalPoints").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Class = typeof classes.$inferSelect;
export type InsertClass = typeof classes.$inferInsert;

// ── 學生 ─────────────────────────────────────────────────────────────────────
export const students = mysqlTable("students", {
  id: varchar("id", { length: 64 }).primaryKey(),
  classId: varchar("classId", { length: 64 }).notNull(),
  name: varchar("name", { length: 64 }).notNull(),
  number: int("number").notNull(),
  trafficLight: mysqlEnum("trafficLight", ["green", "yellow", "red", "none"]).default("none").notNull(),
  points: int("points").default(0).notNull(),
  scoreHistory: json("scoreHistory").$type<number[]>().default([]).notNull(),
  notes: text("notes").default("").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Student = typeof students.$inferSelect;
export type InsertStudent = typeof students.$inferInsert;

// ── 功課 ─────────────────────────────────────────────────────────────────────
export const assignments = mysqlTable("assignments", {
  id: varchar("id", { length: 64 }).primaryKey(),
  classId: varchar("classId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").default("").notNull(),
  dueDate: varchar("dueDate", { length: 16 }).notNull(),
  submissions: json("submissions").$type<Record<string, "submitted" | "missing" | "late">>().default({}).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = typeof assignments.$inferInsert;

// ── 測驗 ─────────────────────────────────────────────────────────────────────
export const quizzes = mysqlTable("quizzes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  classId: varchar("classId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  date: varchar("date", { length: 16 }).notNull(),
  maxScore: int("maxScore").default(100).notNull(),
  scores: json("scores").$type<Record<string, number>>().default({}).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = typeof quizzes.$inferInsert;

// ── 教學進度 ─────────────────────────────────────────────────────────────────
export const topics = mysqlTable("topics", {
  id: varchar("id", { length: 64 }).primaryKey(),
  classId: varchar("classId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").default("").notNull(),
  status: mysqlEnum("status", ["not_started", "in_progress", "completed"]).default("not_started").notNull(),
  priority: mysqlEnum("priority", ["high", "medium", "low"]).default("medium").notNull(),
  targetDate: varchar("targetDate", { length: 16 }).default("").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Topic = typeof topics.$inferSelect;
export type InsertTopic = typeof topics.$inferInsert;

// ── 課堂筆記 ─────────────────────────────────────────────────────────────────
export const notes = mysqlTable("notes", {
  id: varchar("id", { length: 64 }).primaryKey(),
  teacherId: int("teacherId").notNull(),
  classId: varchar("classId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").default("").notNull(),
  date: varchar("date", { length: 16 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Note = typeof notes.$inferSelect;
export type InsertNote = typeof notes.$inferInsert;

// ── 今日流程（公告板）────────────────────────────────────────────────────────
export const boardItems = mysqlTable("boardItems", {
  id: varchar("id", { length: 64 }).primaryKey(),
  teacherId: int("teacherId").notNull(),
  classId: varchar("classId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  steps: json("steps").$type<Array<{ id: string; text: string; duration: number; completed: boolean }>>().default([]).notNull(),
  date: varchar("date", { length: 16 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type BoardItem = typeof boardItems.$inferSelect;
export type InsertBoardItem = typeof boardItems.$inferInsert;

// ── 座位表 ───────────────────────────────────────────────────────────────────
export const seatingPlans = mysqlTable("seatingPlans", {
  id: varchar("id", { length: 64 }).primaryKey(),
  classId: varchar("classId", { length: 64 }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  rows: int("rows").notNull(),
  cols: int("cols").notNull(),
  seats: json("seats").$type<Array<{ row: number; col: number; studentId: string | null }>>().default([]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SeatingPlan = typeof seatingPlans.$inferSelect;
export type InsertSeatingPlan = typeof seatingPlans.$inferInsert;

// ── 課程日曆事件 ──────────────────────────────────────────────────────────────
export const calendarEvents = mysqlTable("calendarEvents", {
  id: varchar("id", { length: 64 }).primaryKey(),
  teacherId: int("teacherId").notNull(),
  classId: varchar("classId", { length: 64 }).default("").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  date: varchar("date", { length: 16 }).notNull(),
  type: mysqlEnum("type", ["assignment", "quiz", "holiday", "event", "reminder"]).default("event").notNull(),
  color: varchar("color", { length: 32 }).default("#3b82f6").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type InsertCalendarEvent = typeof calendarEvents.$inferInsert;

// ── 功課範本 ─────────────────────────────────────────────────────────────────
export const templates = mysqlTable("templates", {
  id: varchar("id", { length: 64 }).primaryKey(),
  teacherId: int("teacherId").notNull(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description").default("").notNull(),
  defaultDueDays: int("defaultDueDays").default(3).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Template = typeof templates.$inferSelect;
export type InsertTemplate = typeof templates.$inferInsert;