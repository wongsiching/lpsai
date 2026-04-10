# 課室雲 ClassCloud — Railway 部署指南

## 前置條件

- GitHub 帳號（已有 `lpsai` repo）
- Railway 帳號（railway.app）
- 已安裝 Node.js 22+

---

## 部署步驟

### 1. 在 Railway 建立新項目

1. 登入 [railway.app](https://railway.app)
2. 點擊 **New Project**
3. 選擇 **Deploy from GitHub repo**
4. 選擇 `wongsiching/lpsai`
5. Railway 會自動偵測 Node.js 項目並開始部署

### 2. 加入 MySQL 數據庫

1. 在項目頁面點擊 **+ New**
2. 選擇 **Database → Add MySQL**
3. Railway 會自動建立 MySQL 服務並注入 `DATABASE_URL`

### 3. 設定環境變數

在 Railway 項目的 **Variables** 頁面加入以下變數：

| 變數名 | 說明 | 範例值 |
|--------|------|--------|
| `DATABASE_URL` | Railway 自動提供，無需手動設定 | `mysql://...` |
| `JWT_SECRET` | JWT 簽名密鑰（隨機長字串） | `abc123...` |
| `NODE_ENV` | 環境 | `production` |

**生成 JWT_SECRET 的方法：**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. 執行數據庫遷移

部署成功後，在 Railway 的 **Shell** 功能執行：
```bash
pnpm db:push
```

### 5. 建立第一個管理員帳戶

部署完成後，訪問你的 Railway 域名（如 `lpsai.up.railway.app`）：

1. 系統會自動跳轉到 `/setup` 頁面（首次使用）
2. 填入管理員帳號、顯示名稱和密碼
3. 完成後即可登入

### 6. 綁定自定義域名

1. 在 Railway 項目的 **Settings → Domains** 頁面
2. 點擊 **Add Custom Domain**
3. 輸入你的域名（如 `classcloud.yourdomain.com`）
4. 按照指示在你的 DNS 提供商加入 CNAME 記錄

---

## 本地開發

```bash
# 安裝依賴
pnpm install

# 設定環境變數（複製並修改）
cp .env.example .env

# 推送數據庫 schema
pnpm db:push

# 啟動開發伺服器
pnpm dev
```

---

## 技術架構

| 層次 | 技術 |
|------|------|
| 前端 | React 19 + Tailwind CSS 4 + Vite |
| 後端 | Node.js + Express + tRPC |
| 數據庫 | MySQL（Railway 提供）+ Drizzle ORM |
| 認證 | JWT（自定義教師帳戶系統）|
| 部署 | Railway（支援自動 CI/CD）|
