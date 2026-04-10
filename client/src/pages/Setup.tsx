import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Cloud, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useLocation } from "wouter";

export default function Setup() {
  const [, setLocation] = useLocation();
  const { data: hasAdminData, isLoading } = trpc.teacher.hasAdmin.useQuery();
  const setupMutation = trpc.teacher.setupAdmin.useMutation();
  const utils = trpc.useUtils();

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isLoading && hasAdminData?.hasAdmin) {
      setLocation("/login");
    }
  }, [hasAdminData, isLoading, setLocation]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("兩次輸入的密碼不一致");
      return;
    }
    if (password.length < 6) {
      setError("密碼至少需要 6 個字元");
      return;
    }
    try {
      await setupMutation.mutateAsync({ username, displayName, password });
      await utils.teacher.hasAdmin.invalidate();
      setSuccess(true);
      setTimeout(() => setLocation("/login"), 2000);
    } catch (err: any) {
      setError(err.message || "設定失敗，請重試");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e]">
        <div className="text-white text-lg">載入中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-4">
            <Cloud size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">課室雲</h1>
          <p className="text-blue-200 mt-1">ClassCloud · 初始設定</p>
        </div>

        <Card className="shadow-2xl border-0">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 justify-center mb-2">
              <ShieldCheck size={20} className="text-[#1e3a5f]" />
              <CardTitle className="text-xl text-gray-800">建立管理員帳戶</CardTitle>
            </div>
            <CardDescription className="text-center">
              這是首次設定，請建立管理員帳戶。<br />
              管理員可以新增和管理所有教師帳戶。
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="text-center py-6">
                <div className="text-green-600 text-lg font-semibold mb-2">✓ 設定成功！</div>
                <p className="text-gray-500">正在跳轉到登入頁面...</p>
              </div>
            ) : (
              <form onSubmit={handleSetup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">顯示名稱（姓名）</Label>
                  <Input
                    id="displayName"
                    type="text"
                    placeholder="例如：陳大文"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">登入帳號</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="例如：admin 或 teacher01"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    pattern="[a-zA-Z0-9_-]+"
                    title="只能使用英文字母、數字、底線和連字號"
                  />
                  <p className="text-xs text-gray-400">只能使用英文字母、數字、底線（_）和連字號（-）</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">密碼</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="至少 6 個字元"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="pr-9"
                      required
                      minLength={6}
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

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">確認密碼</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="再次輸入密碼"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full bg-[#1e3a5f] hover:bg-[#16304f] text-white"
                  disabled={setupMutation.isPending}
                >
                  {setupMutation.isPending ? "建立中..." : "建立管理員帳戶"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
