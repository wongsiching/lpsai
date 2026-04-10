import { trpc } from "@/lib/trpc";
import { useCallback } from "react";

export function useTeacherAuth() {
  const { data: teacher, isLoading, refetch } = trpc.teacher.me.useQuery(undefined, {
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = trpc.teacher.login.useMutation();
  const logoutMutation = trpc.teacher.logout.useMutation();
  const utils = trpc.useUtils();

  const login = useCallback(async (username: string, password: string) => {
    const result = await loginMutation.mutateAsync({ username, password });
    await utils.teacher.me.invalidate();
    return result;
  }, [loginMutation, utils]);

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
    await utils.teacher.me.invalidate();
    // Also clear all cached data
    await utils.invalidate();
  }, [logoutMutation, utils]);

  return {
    teacher,
    isLoading,
    isAuthenticated: !!teacher,
    isAdmin: teacher?.role === "admin",
    login,
    logout,
    loginError: loginMutation.error?.message,
    isLoggingIn: loginMutation.isPending,
    refetch,
  };
}
