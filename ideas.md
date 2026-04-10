# 快樂教室 — 設計構思

## 方案一：現代教育科技風 (EdTech Modern)
<response>
<text>
**Design Movement**: 現代教育科技 × 清晰功能主義
**Core Principles**:
- 資訊密度高但不雜亂，每個區域有明確的視覺層次
- 以「任務導向」為核心，老師一眼就能找到需要的功能
- 色彩有意義：綠/黃/紅用於狀態，藍色系用於主要操作

**Color Philosophy**:
主色：深靛藍 #1e3a5f（信任、專業）
輔色：珊瑚橙 #ff6b47（活力、注意力）
背景：淺灰 #f5f7fa（清爽、不刺眼）
強調：翠綠 #22c55e / 琥珀 #f59e0b / 紅 #ef4444（紅綠燈）

**Layout Paradigm**: 三欄固定式儀表板
- 左欄（240px）：班級導航 + 快捷連結
- 中央（flex-grow）：主要工作區
- 右欄（280px）：工具欄（計時器、抽籤、音效）

**Signature Elements**:
- 卡片式模組，帶細微陰影和左側色條
- 紅綠燈狀態指示器（圓點 + 背景色）
- 頂部通知橫幅（今日任務概覽）

**Interaction Philosophy**: 鍵盤優先，減少點擊次數
**Animation**: 卡片進場 fadeInUp，抽籤轉盤動畫，計時器進度條
**Typography**: Noto Sans TC（中文）+ DM Sans（英文數字）
</text>
<probability>0.08</probability>
</response>

## 方案二：黑板粉筆風 (Chalkboard Aesthetic)
<response>
<text>
**Design Movement**: 懷舊黑板美學 × 現代扁平設計融合
**Core Principles**:
- 深色背景模擬黑板質感，白色文字如粉筆書寫
- 手寫感字體與幾何圖形結合
- 溫暖的教室氛圍，減少數位疏離感

**Color Philosophy**:
主色：黑板綠 #2d4a3e
輔色：粉筆白 #f0ede6
強調：黃色粉筆 #ffd700、彩色粉筆系列

**Layout Paradigm**: 非對稱網格，模擬黑板分區
**Signature Elements**: 粉筆線條邊框、手寫風格標題
**Interaction Philosophy**: 觸感回饋，點擊有「粉筆聲」音效
**Animation**: 文字書寫動畫，擦除過渡效果
**Typography**: Caveat（手寫）+ Noto Sans TC
</text>
<probability>0.06</probability>
</response>

## 方案三：清新日系教育風 (Japanese Minimal Education)
<response>
<text>
**Design Movement**: 日系極簡 × 功能美學
**Core Principles**:
- 大量留白，每個元素都有呼吸空間
- 柔和色調，減少視覺疲勞（老師長時間使用）
- 精緻的細節：細線條、微妙的色彩過渡

**Color Philosophy**:
主色：溫暖米白 #faf8f5
輔色：深炭灰 #2c2c2c
強調：珊瑚粉 #e8735a、薄荷綠 #7ec8a4、天藍 #5ba4cf

**Layout Paradigm**: 卡片瀑布流 + 固定側邊欄
**Signature Elements**: 細邊框卡片、圓形頭像、進度條
**Interaction Philosophy**: 輕柔過渡，無突兀跳轉
**Animation**: 柔和 ease-in-out，200ms 微動畫
**Typography**: Noto Serif TC（標題）+ Noto Sans TC（內文）
</text>
<probability>0.09</probability>
</response>

---

## 選定方案：方案一 — 現代教育科技風

選擇理由：
1. 三欄固定式佈局完美對應用戶需求的「左側班級導航 / 中央學生名單 / 右側工具欄」
2. 高資訊密度適合教師在課堂中快速操作
3. 色彩系統有明確語義，紅綠燈狀態一目了然
4. 鍵盤優先設計符合「情境音效快捷鍵」等功能需求
