import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useTeacherAuth } from "@/hooks/useTeacherAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Cloud, Lock, User, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";

export default function Login() {
  const [, setLocation] = useLocation();
  const { teacher, isLoading, login, loginError, isLoggingIn } = useTeacherAuth();
  const { data: hasAdminData } = trpc.teacher.hasAdmin.useQuery();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoading && teacher) {
      setLocation("/");
    }
  }, [teacher, isLoading, setLocation]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      setLocation("/");
    } catch (err: any) {
      setError(err.message || "登入失敗，請重試");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e]">
        <div className="text-white text-lg">載入中...</div>
      </div>
    );
  }

  // No admin yet — redirect to setup
  if (hasAdminData && !hasAdminData.hasAdmin) {
    setLocation("/setup");
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <Cloud size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">課室雲</h1>
          <p className="text-blue-200 mt-1">ClassCloud · 教師管理平台</p>
        </div>

        <Card className="shadow-2xl border-0">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-center text-gray-800">教師登入</CardTitle>
            <CardDescription className="text-center">請輸入你的帳號和密碼</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">帳號</Label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="輸入帳號"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="pl-9"
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">密碼</Label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="輸入密碼"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-9 pr-9"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {(error || loginError) && (
                <Alert variant="destructive">
                  <AlertDescription>{error || loginError}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? "登入中..." : "登入"}
              </Button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-4">
              忘記密碼？請聯絡系統管理員重設
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-blue-200/60 text-xs mt-6">
          課室雲 ClassCloud · 一站式課室管理平台
        </p>
      </div>
    </div>
  );
}
