import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  getTeacherByUsername,
  getTeacherById,
  getAllTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  countAdmins,
} from "../db";

const TEACHER_COOKIE = "cc_teacher_session";
const JWT_SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "classcloud-secret-key-change-in-production"
);

// Helper: sign teacher JWT
async function signTeacherJwt(teacherId: number, role: string): Promise<string> {
  return new SignJWT({ teacherId, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET_KEY);
}

// Helper: verify teacher JWT from cookie
export async function verifyTeacherCookie(req: any): Promise<{ teacherId: number; role: string } | null> {
  try {
    const cookieHeader = req.headers?.cookie || "";
    const match = cookieHeader.match(new RegExp(`${TEACHER_COOKIE}=([^;]+)`));
    if (!match) return null;
    const token = decodeURIComponent(match[1]);
    const { payload } = await jwtVerify(token, JWT_SECRET_KEY);
    return { teacherId: payload.teacherId as number, role: payload.role as string };
  } catch {
    return null;
  }
}

export const teacherAuthRouter = router({
  // Check if any admin exists (for first-time setup)
  hasAdmin: publicProcedure.query(async () => {
    const count = await countAdmins();
    return { hasAdmin: count > 0 };
  }),

  // Get current teacher session
  me: publicProcedure.query(async ({ ctx }) => {
    const session = await verifyTeacherCookie(ctx.req);
    if (!session) return null;
    const teacher = await getTeacherById(session.teacherId);
    if (!teacher || !teacher.isActive) return null;
    const { passwordHash, ...safe } = teacher;
    return safe;
  }),

  // Login
  login: publicProcedure
    .input(z.object({ username: z.string().min(1), password: z.string().min(1) }))
    .mutation(async ({ input, ctx }) => {
      const teacher = await getTeacherByUsername(input.username);
      if (!teacher || !teacher.isActive) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "帳號或密碼錯誤" });
      }
      const valid = await bcrypt.compare(input.password, teacher.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "帳號或密碼錯誤" });
      }
      // Update lastSignedIn
      await updateTeacher(teacher.id, { lastSignedIn: new Date() });

      const token = await signTeacherJwt(teacher.id, teacher.role);
      const isSecure = ctx.req.protocol === "https" || ctx.req.headers["x-forwarded-proto"] === "https";

      ctx.res.cookie(TEACHER_COOKIE, token, {
        httpOnly: true,
        secure: isSecure,
        sameSite: isSecure ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/",
      });

      const { passwordHash, ...safe } = teacher;
      return { success: true, teacher: safe };
    }),

  // Logout
  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(TEACHER_COOKIE, { path: "/" });
    return { success: true };
  }),

  // Setup first admin (only works when no admin exists)
  setupAdmin: publicProcedure
    .input(z.object({
      username: z.string().min(3).max(32),
      displayName: z.string().min(1).max(64),
      password: z.string().min(6),
    }))
    .mutation(async ({ input }) => {
      const count = await countAdmins();
      if (count > 0) {
        throw new TRPCError({ code: "FORBIDDEN", message: "管理員帳號已存在" });
      }
      const existing = await getTeacherByUsername(input.username);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "用戶名已被使用" });
      }
      const passwordHash = await bcrypt.hash(input.password, 12);
      await createTeacher({
        username: input.username,
        displayName: input.displayName,
        passwordHash,
        role: "admin",
        isActive: true,
      });
      return { success: true };
    }),

  // Admin: list all teachers
  listTeachers: publicProcedure.query(async ({ ctx }) => {
    const session = await verifyTeacherCookie(ctx.req);
    if (!session || session.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "需要管理員權限" });
    }
    const all = await getAllTeachers();
    return all.map(({ passwordHash, ...safe }) => safe);
  }),

  // Admin: create teacher
  createTeacher: publicProcedure
    .input(z.object({
      username: z.string().min(3).max(32),
      displayName: z.string().min(1).max(64),
      password: z.string().min(6),
      role: z.enum(["admin", "teacher"]).default("teacher"),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await verifyTeacherCookie(ctx.req);
      if (!session || session.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "需要管理員權限" });
      }
      const existing = await getTeacherByUsername(input.username);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "用戶名已被使用" });
      }
      const passwordHash = await bcrypt.hash(input.password, 12);
      await createTeacher({
        username: input.username,
        displayName: input.displayName,
        passwordHash,
        role: input.role,
        isActive: true,
      });
      return { success: true };
    }),

  // Admin: update teacher (reset password, change role, toggle active)
  updateTeacher: publicProcedure
    .input(z.object({
      id: z.number(),
      displayName: z.string().min(1).max(64).optional(),
      password: z.string().min(6).optional(),
      role: z.enum(["admin", "teacher"]).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await verifyTeacherCookie(ctx.req);
      if (!session || session.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "需要管理員權限" });
      }
      const updates: Record<string, unknown> = {};
      if (input.displayName) updates.displayName = input.displayName;
      if (input.password) updates.passwordHash = await bcrypt.hash(input.password, 12);
      if (input.role !== undefined) updates.role = input.role;
      if (input.isActive !== undefined) updates.isActive = input.isActive;
      await updateTeacher(input.id, updates as any);
      return { success: true };
    }),

  // Teacher: change own password
  changePassword: publicProcedure
    .input(z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const session = await verifyTeacherCookie(ctx.req);
      if (!session) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "請先登入" });
      }
      const teacher = await getTeacherById(session.teacherId);
      if (!teacher) throw new TRPCError({ code: "NOT_FOUND" });
      const valid = await bcrypt.compare(input.currentPassword, teacher.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "現有密碼不正確" });
      }
      const passwordHash = await bcrypt.hash(input.newPassword, 12);
      await updateTeacher(teacher.id, { passwordHash });
      return { success: true };
    }),

  // Admin: delete teacher
  deleteTeacher: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const session = await verifyTeacherCookie(ctx.req);
      if (!session || session.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "需要管理員權限" });
      }
      if (session.teacherId === input.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "不能刪除自己的帳號" });
      }
      await deleteTeacher(input.id);
      return { success: true };
    }),
});
