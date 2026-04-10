import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useTeacherAuth } from "@/hooks/useTeacherAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Cloud, Plus, Trash2, Key, ArrowLeft, ShieldCheck, User } from "lucide-react";
import { useLocation } from "wouter";

export default function Admin() {
  const [, setLocation] = useLocation();
  const { teacher, isAdmin, logout } = useTeacherAuth();
  const { data: teachers, refetch } = trpc.teacher.listTeachers.useQuery(undefined, {
    enabled: isAdmin,
  });

  const createMutation = trpc.teacher.createTeacher.useMutation();
  const deleteMutation = trpc.teacher.deleteTeacher.useMutation();
  const resetPasswordMutation = trpc.teacher.updateTeacher.useMutation();

  const [showCreate, setShowCreate] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState<number | null>(null);
  const [newUsername, setNewUsername] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"teacher" | "admin">("teacher");
  const [newPasswordValue, setNewPasswordValue] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500 mb-4">你沒有管理員權限</p>
          <Button onClick={() => setLocation("/")} variant="outline">返回主頁</Button>
        </div>
      </div>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createMutation.mutateAsync({
        username: newUsername,
        displayName: newDisplayName,
        password: newPassword,
        role: newRole,
      });
      setSuccess(`已成功建立帳戶：${newDisplayName}`);
      setShowCreate(false);
      setNewUsername(""); setNewDisplayName(""); setNewPassword(""); setNewRole("teacher");
      refetch();
    } catch (err: any) {
      setError(err.message || "建立失敗");
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`確定要刪除「${name}」的帳戶嗎？此操作不可撤銷。`)) return;
    try {
      await deleteMutation.mutateAsync({ id });
      setSuccess(`已刪除帳戶：${name}`);
      refetch();
    } catch (err: any) {
      setError(err.message || "刪除失敗");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showResetPassword) return;
    try {
      await resetPasswordMutation.mutateAsync({ id: showResetPassword, password: newPasswordValue });
      setSuccess("密碼已重設");
      setShowResetPassword(null);
      setNewPasswordValue("");
    } catch (err: any) {
      setError(err.message || "重設失敗");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1e3a5f] text-white px-4 py-3 flex items-center gap-3">
        <button onClick={() => setLocation("/")} className="p-1 hover:bg-white/10 rounded-lg">
          <ArrowLeft size={20} />
        </button>
        <Cloud size={20} />
        <span className="font-bold">課室雲 ClassCloud</span>
        <span className="text-blue-200 text-sm">· 管理員後台</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-blue-200">{teacher?.displayName}</span>
          <Button size="sm" variant="outline" onClick={logout} className="text-white border-white/30 hover:bg-white/10 bg-transparent text-xs">
            登出
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldCheck size={24} className="text-[#1e3a5f]" />
              教師帳戶管理
            </h1>
            <p className="text-gray-500 text-sm mt-1">管理所有教師的登入帳戶</p>
          </div>
          <Button
            onClick={() => setShowCreate(true)}
            className="bg-[#1e3a5f] hover:bg-[#16304f] text-white"
          >
            <Plus size={16} className="mr-1" />
            新增教師
          </Button>
        </div>

        {success && (
          <Alert className="mb-4 border-green-200 bg-green-50">
            <AlertDescription className="text-green-700">{success}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Teacher list */}
        <div className="space-y-3">
          {teachers?.map(t => (
            <Card key={t.id} className="border border-gray-200">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1e3a5f]/10 flex items-center justify-center flex-shrink-0">
                  <User size={18} className="text-[#1e3a5f]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{t.displayName}</span>
                    <Badge variant={t.role === "admin" ? "default" : "secondary"} className="text-xs">
                      {t.role === "admin" ? "管理員" : "教師"}
                    </Badge>
                    {!t.isActive && <Badge variant="destructive" className="text-xs">已停用</Badge>}
                  </div>
                  <div className="text-sm text-gray-500">@{t.username}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    建立於 {new Date(t.createdAt).toLocaleDateString("zh-HK")}
                    {t.lastSignedIn && ` · 最後登入 ${new Date(t.lastSignedIn).toLocaleDateString("zh-HK")}`}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowResetPassword(t.id)}
                    className="text-xs"
                  >
                    <Key size={14} className="mr-1" />
                    重設密碼
                  </Button>
                  {t.id !== teacher?.id && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(t.id, t.displayName)}
                      className="text-xs text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {teachers?.length === 0 && (
            <div className="text-center py-12 text-gray-400">尚無教師帳戶</div>
          )}
        </div>
      </div>

      {/* Create Teacher Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增教師帳戶</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>顯示名稱</Label>
              <Input placeholder="例如：李老師" value={newDisplayName} onChange={e => setNewDisplayName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>登入帳號</Label>
              <Input placeholder="例如：teacher02" value={newUsername} onChange={e => setNewUsername(e.target.value)} required pattern="[a-zA-Z0-9_-]+" />
            </div>
            <div className="space-y-2">
              <Label>初始密碼</Label>
              <Input type="password" placeholder="至少 6 個字元" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
            </div>
            <div className="space-y-2">
              <Label>角色</Label>
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value as "teacher" | "admin")}
                className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm"
              >
                <option value="teacher">教師</option>
                <option value="admin">管理員</option>
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>取消</Button>
              <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#16304f] text-white" disabled={createMutation.isPending}>
                {createMutation.isPending ? "建立中..." : "建立帳戶"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={!!showResetPassword} onOpenChange={() => setShowResetPassword(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重設密碼</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label>新密碼</Label>
              <Input type="password" placeholder="至少 6 個字元" value={newPasswordValue} onChange={e => setNewPasswordValue(e.target.value)} required minLength={6} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowResetPassword(null)}>取消</Button>
              <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#16304f] text-white" disabled={resetPasswordMutation.isPending}>
                {resetPasswordMutation.isPending ? "重設中..." : "確認重設"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
