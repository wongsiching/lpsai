import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { teacherAuthRouter } from "./routers/teacherAuth";
import { classRouter } from "./routers/classRouter";
import { dataRouter } from "./routers/dataRouter";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  // Teacher auth (username + password login)
  teacher: teacherAuthRouter,
  // Class and student management
  class: classRouter,
  // All data (assignments, quizzes, topics, notes, board, seating, calendar, templates)
  data: dataRouter,
});

export type AppRouter = typeof appRouter;
