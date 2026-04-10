import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  teachers, InsertTeacher, Teacher,
  classes, InsertClass, Class,
  students, InsertStudent, Student,
  assignments, InsertAssignment, Assignment,
  quizzes, InsertQuiz, Quiz,
  topics, InsertTopic, Topic,
  notes, InsertNote, Note,
  boardItems, InsertBoardItem, BoardItem,
  seatingPlans, InsertSeatingPlan, SeatingPlan,
  calendarEvents, InsertCalendarEvent, CalendarEvent,
  templates, InsertTemplate, Template,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ── Manus OAuth users ─────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ── Teachers ──────────────────────────────────────────────────────────────────
export async function getTeacherByUsername(username: string): Promise<Teacher | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(teachers).where(eq(teachers.username, username)).limit(1);
  return result[0];
}

export async function getTeacherById(id: number): Promise<Teacher | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(teachers).where(eq(teachers.id, id)).limit(1);
  return result[0];
}

export async function getAllTeachers(): Promise<Teacher[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(teachers);
}

export async function createTeacher(data: InsertTeacher): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(teachers).values(data);
}

export async function updateTeacher(id: number, data: Partial<InsertTeacher>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(teachers).set(data).where(eq(teachers.id, id));
}

export async function deleteTeacher(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(teachers).where(eq(teachers.id, id));
}

export async function countAdmins(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(teachers).where(eq(teachers.role, 'admin'));
  return result.length;
}

// ── Classes ───────────────────────────────────────────────────────────────────
export async function getClassesByTeacher(teacherId: number): Promise<Class[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classes).where(eq(classes.teacherId, teacherId));
}

export async function getClassById(id: string): Promise<Class | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
  return result[0];
}

export async function createClass(data: InsertClass): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(classes).values(data);
}

export async function updateClass(id: string, data: Partial<InsertClass>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(classes).set(data).where(eq(classes.id, id));
}

export async function deleteClass(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(classes).where(eq(classes.id, id));
}

// ── Students ──────────────────────────────────────────────────────────────────
export async function getStudentsByClass(classId: string): Promise<Student[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(students).where(eq(students.classId, classId));
}

export async function createStudent(data: InsertStudent): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(students).values(data);
}

export async function updateStudent(id: string, data: Partial<InsertStudent>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(students).set(data).where(eq(students.id, id));
}

export async function deleteStudent(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(students).where(eq(students.id, id));
}

// ── Assignments ───────────────────────────────────────────────────────────────
export async function getAssignmentsByClass(classId: string): Promise<Assignment[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(assignments).where(eq(assignments.classId, classId));
}

export async function createAssignment(data: InsertAssignment): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(assignments).values(data);
}

export async function updateAssignment(id: string, data: Partial<InsertAssignment>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(assignments).set(data).where(eq(assignments.id, id));
}

export async function deleteAssignment(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(assignments).where(eq(assignments.id, id));
}

// ── Quizzes ───────────────────────────────────────────────────────────────────
export async function getQuizzesByClass(classId: string): Promise<Quiz[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(quizzes).where(eq(quizzes.classId, classId));
}

export async function createQuiz(data: InsertQuiz): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(quizzes).values(data);
}

export async function updateQuiz(id: string, data: Partial<InsertQuiz>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(quizzes).set(data).where(eq(quizzes.id, id));
}

export async function deleteQuiz(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(quizzes).where(eq(quizzes.id, id));
}

// ── Topics ────────────────────────────────────────────────────────────────────
export async function getTopicsByClass(classId: string): Promise<Topic[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(topics).where(eq(topics.classId, classId));
}

export async function createTopic(data: InsertTopic): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(topics).values(data);
}

export async function updateTopic(id: string, data: Partial<InsertTopic>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(topics).set(data).where(eq(topics.id, id));
}

export async function deleteTopic(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(topics).where(eq(topics.id, id));
}

// ── Notes ─────────────────────────────────────────────────────────────────────
export async function getNotesByTeacherAndClass(teacherId: number, classId: string): Promise<Note[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notes).where(and(eq(notes.teacherId, teacherId), eq(notes.classId, classId)));
}

export async function createNote(data: InsertNote): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(notes).values(data);
}

export async function updateNote(id: string, data: Partial<InsertNote>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notes).set(data).where(eq(notes.id, id));
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(notes).where(eq(notes.id, id));
}

// ── Board Items ───────────────────────────────────────────────────────────────
export async function getBoardItemsByTeacherAndClass(teacherId: number, classId: string): Promise<BoardItem[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(boardItems).where(and(eq(boardItems.teacherId, teacherId), eq(boardItems.classId, classId)));
}

export async function createBoardItem(data: InsertBoardItem): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(boardItems).values(data);
}

export async function updateBoardItem(id: string, data: Partial<InsertBoardItem>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(boardItems).set(data).where(eq(boardItems.id, id));
}

export async function deleteBoardItem(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(boardItems).where(eq(boardItems.id, id));
}

// ── Seating Plans ─────────────────────────────────────────────────────────────
export async function getSeatingPlansByClass(classId: string): Promise<SeatingPlan[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(seatingPlans).where(eq(seatingPlans.classId, classId));
}

export async function createSeatingPlan(data: InsertSeatingPlan): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(seatingPlans).values(data);
}

export async function updateSeatingPlan(id: string, data: Partial<InsertSeatingPlan>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(seatingPlans).set(data).where(eq(seatingPlans.id, id));
}

export async function deleteSeatingPlan(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(seatingPlans).where(eq(seatingPlans.id, id));
}

// ── Calendar Events ───────────────────────────────────────────────────────────
export async function getCalendarEventsByTeacher(teacherId: number): Promise<CalendarEvent[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(calendarEvents).where(eq(calendarEvents.teacherId, teacherId));
}

export async function createCalendarEvent(data: InsertCalendarEvent): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(calendarEvents).values(data);
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(calendarEvents).where(eq(calendarEvents.id, id));
}

// ── Templates ─────────────────────────────────────────────────────────────────
export async function getTemplatesByTeacher(teacherId: number): Promise<Template[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(templates).where(eq(templates.teacherId, teacherId));
}

export async function createTemplate(data: InsertTemplate): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(templates).values(data);
}

export async function deleteTemplate(id: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(templates).where(eq(templates.id, id));
}
