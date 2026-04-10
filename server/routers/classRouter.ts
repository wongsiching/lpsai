import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { verifyTeacherCookie } from "./teacherAuth";
import {
  getClassesByTeacher, getClassById, createClass, updateClass, deleteClass,
  getStudentsByClass, createStudent, updateStudent, deleteStudent,
} from "../db";
import { nanoid } from "nanoid";

// Helper to get current teacher from cookie
async function requireTeacher(ctx: any) {
  const session = await verifyTeacherCookie(ctx.req);
  if (!session) throw new TRPCError({ code: "UNAUTHORIZED", message: "請先登入" });
  return session;
}

export const classRouter = router({
  // List classes for current teacher
  list: publicProcedure.query(async ({ ctx }) => {
    const session = await requireTeacher(ctx);
    return getClassesByTeacher(session.teacherId);
  }),

  // Create class
  create: publicProcedure
    .input(z.object({
      name: z.string().min(1).max(64),
      subject: z.string().max(64).default(""),
      color: z.string().default("#3b82f6"),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const id = nanoid(12);
      await createClass({ id, teacherId: session.teacherId, ...input, totalPoints: 0 });
      return { id };
    }),

  // Update class
  update: publicProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().min(1).max(64).optional(),
      subject: z.string().max(64).optional(),
      color: z.string().optional(),
      totalPoints: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.id);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const { id, ...data } = input;
      await updateClass(id, data);
      return { success: true };
    }),

  // Delete class
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.id);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await deleteClass(input.id);
      return { success: true };
    }),

  // List students in a class
  listStudents: publicProcedure
    .input(z.object({ classId: z.string() }))
    .query(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.classId);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return getStudentsByClass(input.classId);
    }),

  // Add single student
  addStudent: publicProcedure
    .input(z.object({
      classId: z.string(),
      name: z.string().min(1).max(64),
      number: z.number().int().min(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.classId);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const id = nanoid(12);
      await createStudent({
        id,
        classId: input.classId,
        name: input.name,
        number: input.number,
        trafficLight: "none",
        points: 0,
        scoreHistory: [],
        notes: "",
      });
      return { id };
    }),

  // Bulk add students
  bulkAddStudents: publicProcedure
    .input(z.object({
      classId: z.string(),
      students: z.array(z.object({
        name: z.string().min(1).max(64),
        number: z.number().int().min(1),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.classId);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const ids: string[] = [];
      for (const s of input.students) {
        const id = nanoid(12);
        await createStudent({
          id,
          classId: input.classId,
          name: s.name,
          number: s.number,
          trafficLight: "none",
          points: 0,
          scoreHistory: [],
          notes: "",
        });
        ids.push(id);
      }
      return { count: ids.length };
    }),

  // Update student
  updateStudent: publicProcedure
    .input(z.object({
      id: z.string(),
      classId: z.string(),
      name: z.string().min(1).max(64).optional(),
      number: z.number().int().optional(),
      trafficLight: z.enum(["green", "yellow", "red", "none"]).optional(),
      points: z.number().optional(),
      scoreHistory: z.array(z.number()).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.classId);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const { id, classId, ...data } = input;
      await updateStudent(id, data);
      return { success: true };
    }),

  // Delete student
  deleteStudent: publicProcedure
    .input(z.object({ id: z.string(), classId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const session = await requireTeacher(ctx);
      const cls = await getClassById(input.classId);
      if (!cls || cls.teacherId !== session.teacherId) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await deleteStudent(input.id);
      return { success: true };
    }),
});
