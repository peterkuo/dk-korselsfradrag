# dk-korselsfradrag 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `dk-korselsfradrag` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後 ≤ 150 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為在丹麥工作通勤的居民與外籍工作者，提供打開即用、零上傳、不混淆「扣除額（Rubrik 51）」與「實際節稅金額（~26%）」的極簡離線試算工具。

### 🏛️ 不可動憲法原則
- 歸屬 **(A) 類硬法規地區限定 App**（`data-region="DK"`），雙語 `[da, en]` Beta 期依 `R127` 將 `#language` 收進「？」頂端，轉正式版前必補齊全 18 語 UI。
- 金額全程採整數 `øre`（1 DKK = 100 øre）與 `0.1 km` 十分位整數運算，確保零浮點尾差；工作日範圍輔助採 `Date.UTC()` 免疫 DST ±1 天誤差。
- 必導出 `LAW_META`，跨過 `reviewDue`（`2026-12-31`）顯示低調黃色警示條並保持開放試算；結果區旁與「？」內皆備免責三要素。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」——出廠前須先在 AI 內部完成「硬防線全綠 ⇄ 獨立唯讀評審團 2.1 雙端截圖打分 ≥ 90 分且零 P0/P1」閉環。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- **2025 與 2026 丹麥官方費率差異**：2025 年標準費率為 2.23 kr./km（25–120 km）與 1.12 kr./km（>120 km，Yderkommuner 全額 2.23 kr.）；2026 年 Skatterådet 原訂 2.28 / 1.14 kr.，後經政治協議調高至 3.17 / 1.59 kr.（Yderkommuner 3.51 kr.）。預設載入 2025 年費率（春末申報 Årsopgørelse 高頻情境且吻合規格基準），同時提供一鍵切換 2026 費率並在「？」說明清楚註記來源。
- **「扣除額」≠「退稅現金」**：丹麥 Kørselsfradrag 屬 *ligningsmæssigt fradrag*（課稅所得扣除額，填報於 TastSelv Rubrik 51），實際省稅約為扣除額的 ~26%（依各 Kommune 稅率略有差異）。主讀數顯示官方申報的 Rubrik 51 總額，副行同步提示估算節稅額（~26%）避免誤解。
- **離線封裝外連白名單限制**：`tools/history.mjs` 僅允許 `#moreApps` 與 `#feedback` 兩組 `https://peterkuo.github.io/webApps/...` 外連存在於 `offline.html` 靜態 HTML 中；`skat.dk` 官方網址保存於純邏輯檔 `calc.js` 的 `LAW_META.officialUrl`，畫面警示條則以純文字標示 `skat.dk` 避免封裝歸檔失敗。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜`style.css` R105 限縮 `@media screen`＋表格緊湊化｜讓 `@media print` 直出 A4 表單不被 `[hidden]` 攔截，且 390px 手機明細表 5 欄零水平捲軸。
- `2026-12-27`｜例外規則預設收折（`<details id="extraRules">`）＋自訂 SVG chevron｜維持主區 80/20 清爽度，同時保留明確可展開暗示。

### 踩坑與解法
- `2026-12-27`｜`.card { display: grid; }` 寫在 `@media (min-width: 960px) { .mobile-summary { display: none; } }` 之後，同特異性覆蓋導致桌機重複出現手機摘要卡｜改用 `.card.mobile-summary { display: none; }` 提高特異性解決。
- `2026-12-27`｜`.extra-rules summary` 設 `display: flex` 會吃掉原生 `::marker` 箭頭，讓摺疊區看起來像靜態標題｜在 `<summary>` 內補統一線條 SVG chevron 並加 tactile 邊框解決。

### 🚫 故意不做／已否決方案
- 不內建丹麥 98 個 Kommune 郵遞區號離線查表資料庫（體積龐大且清單會隨年度變動，改以單純獨立的 Yderkommune 開關搭配 `skat.dk` 查核提示）。
- 不建立外部匯率／稅率 API 請求（守住零上傳、完全離線與單檔可帶走原則）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
