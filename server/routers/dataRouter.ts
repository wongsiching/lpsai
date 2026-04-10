import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { verifyTeacherCookie } from "./teacherAuth";
import {
  getClassById,
  getAssignmentsByClass, createAssignment, updateAssignment, deleteAssignment,
  getQuizzesByClass, createQuiz, updateQuiz, deleteQuiz,
  getTopicsByClass, createTopic, updateTopic, deleteTopic,
  getNotesByTeacherAndClass, createNote, updateNote, deleteNote,
  getBoardItemsByTeacherAndClass, createBoardItem, updateBoardItem, deleteBoardItem,
  getSeatingPlansByClass, createSeatingPlan, updateSeatingPlan, deleteSeatingPlan,
  getCalendarEventsByTeacher, createCalendarEvent, deleteCalendarEvent,
  getTemplatesByTeacher, createTemplate, deleteTemplate,
} from "../db";
import { nanoid } from "nanoid";

async function requireTeacher(ctx: any) {
  const session = await verifyTeacherCookie(ctx.req);
  if (!session) throw new TRPCError({ code: "UNAUTHORIZED", message: "請先登入" });
  return session;
}

async function requireClassOwner(ctx: any, classId: string) {
  const session = await requireTeacher(ctx);
  const cls = await getClassById(classId);
  if (!cls || cls.teacherId !== session.teacherId) throw new TRPCError({ code: "FORBIDDEN" });
  return session;
}

export const dataRouter = router({
  // ── Assignments ─────────────────────────────────────────────────────────────
  assignments: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      return getAssignmentsByClass(input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      dueDate: z.string(),
      submissions: z.record(z.string(), z.enum(["submitted", "missing", "late"])).default({}),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createAssignment({ id, ...input, description: input.description ?? "", submissions: input.submissions });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string().optional(),
      description: z.string().optional(),
      dueDate: z.string().optional(),
      submissions: z.record(z.string(), z.enum(["submitted", "missing", "late"])).optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateAssignment(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteAssignment(input.id);
      return { success: true };
    }),
  }),

  // ── Quizzes ─────────────────────────────────────────────────────────────────
  quizzes: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      return getQuizzesByClass(input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      title: z.string().min(1).max(255),
      date: z.string(),
      maxScore: z.number().int().min(1).default(100),
      scores: z.record(z.string(), z.number()).default({}),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createQuiz({ id, ...input });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string().optional(),
      date: z.string().optional(),
      maxScore: z.number().optional(),
      scores: z.record(z.string(), z.number()).optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateQuiz(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteQuiz(input.id);
      return { success: true };
    }),
  }),

  // ── Topics ──────────────────────────────────────────────────────────────────
  topics: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      return getTopicsByClass(input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      title: z.string().min(1).max(255),
      description: z.string().optional(),
      status: z.enum(["not_started", "in_progress", "completed"]).default("not_started"),
      priority: z.enum(["high", "medium", "low"]).default("medium"),
      targetDate: z.string().default(""),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createTopic({ id, ...input, description: input.description ?? "" });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string().optional(),
      description: z.string().optional(),
      status: z.enum(["not_started", "in_progress", "completed"]).optional(),
      priority: z.enum(["high", "medium", "low"]).optional(),
      targetDate: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateTopic(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteTopic(input.id);
      return { success: true };
    }),
  }),

  // ── Notes ───────────────────────────────────────────────────────────────────
  notes: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      const session = await requireClassOwner(ctx, input.classId);
      return getNotesByTeacherAndClass(session.teacherId, input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      title: z.string().min(1).max(255),
      content: z.string().default(""),
      date: z.string(),
    })).mutation(async ({ input, ctx }) => {
      const session = await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createNote({ id, teacherId: session.teacherId, ...input });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string().optional(),
      content: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateNote(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteNote(input.id);
      return { success: true };
    }),
  }),

  // ── Board Items ─────────────────────────────────────────────────────────────
  board: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      const session = await requireClassOwner(ctx, input.classId);
      return getBoardItemsByTeacherAndClass(session.teacherId, input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      title: z.string().min(1).max(255),
      steps: z.array(z.object({ id: z.string(), text: z.string(), duration: z.number(), completed: z.boolean() })).default([]),
      date: z.string(),
    })).mutation(async ({ input, ctx }) => {
      const session = await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createBoardItem({ id, teacherId: session.teacherId, ...input });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      title: z.string().optional(),
      steps: z.array(z.object({ id: z.string(), text: z.string(), duration: z.number(), completed: z.boolean() })).optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateBoardItem(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteBoardItem(input.id);
      return { success: true };
    }),
  }),

  // ── Seating Plans ───────────────────────────────────────────────────────────
  seating: router({
    list: publicProcedure.input(z.object({ classId: z.string() })).query(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      return getSeatingPlansByClass(input.classId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string(),
      name: z.string().min(1).max(128),
      rows: z.number().int().min(1),
      cols: z.number().int().min(1),
      seats: z.array(z.object({ row: z.number(), col: z.number(), studentId: z.string().nullable() })).default([]),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const id = nanoid(12);
      await createSeatingPlan({ id, ...input });
      return { id };
    }),
    update: publicProcedure.input(z.object({
      id: z.string(),
      classId: z.string(),
      name: z.string().optional(),
      rows: z.number().optional(),
      cols: z.number().optional(),
      seats: z.array(z.object({ row: z.number(), col: z.number(), studentId: z.string().nullable() })).optional(),
    })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      const { id, classId, ...data } = input;
      await updateSeatingPlan(id, data);
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.string(), classId: z.string() })).mutation(async ({ input, ctx }) => {
      await requireClassOwner(ctx, input.classId);
      await deleteSeatingPlan(input.id);
      return { success: true };
    }),
  }),

  // ── Calendar Events ─────────────────────────────────────────────────────────
  calendar: router({
    list: publicProcedure.query(async ({ ctx }) => {
      const session = await requireTeacher(ctx);
      return getCalendarEventsByTeacher(session.teacherId);
    }),
    create: publicProcedure.input(z.object({
      classId: z.string().default(""),
      title: z.string().min(1).max(255),
      date: z.string(),
      type: z.enum(["assignment", "quiz", "holiday", "event", "reminder"]).default("event"),
      color: z.string().default("#3b82f6"),
    })).mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const id = nanoid(12);
      await createCalendarEvent({ id, teacherId: session.teacherId, ...input });
      return { id };
    }),
    delete: publicProcedure.input(z.object({ id: z.string() })).mutation(async ({ input, ctx }) => {
      await requireTeacher(ctx);
      await deleteCalendarEvent(input.id);
      return { success: true };
    }),
  }),

  // ── Templates ───────────────────────────────────────────────────────────────
  templates: router({
    list: publicProcedure.query(async ({ ctx }) => {
      const session = await requireTeacher(ctx);
      return getTemplatesByTeacher(session.teacherId);
    }),
    create: publicProcedure.input(z.object({
      name: z.string().min(1).max(128),
      description: z.string().default(""),
      defaultDueDays: z.number().int().min(0).default(3),
    })).mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const id = nanoid(12);
      await createTemplate({ id, teacherId: session.teacherId, ...input });
      return { id };
    }),
    delete: publicProcedure.input(z.object({ id: z.string() })).mutation(async ({ input, ctx }) => {
      await requireTeacher(ctx);
      await deleteTemplate(input.id);
      return { success: true };
    }),
  }),
});
