# dk-korselsfradrag 接手紀錄

## 基本識別與發布狀態

- **Slug**：`dk-korselsfradrag`
- **顯示名稱**：DK Kørselsfradrag Calc（丹麥通勤里程扣除額試算）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="DK"`（Denmark）
- **版本**：`v001 · Beta`（`version.js`：`const RELEASE = 'v001';`）
- **評審團 2.1 最終分數**：**94 / 100（PASS 放行，零 P0 / P1）**（第二輪實看 `1280×800` 與 `390×844` 雙端實機截圖判定通過；隨後順修 3 項 P2 精修並全套重跑硬防線全綠）
- **發布狀態**：已完成乾淨本機 `git commit`、登記 Local `catalog.mjs`、釋放鎖；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## 實測與硬防線紀錄

- `node tools/prepare-preview.mjs`：已生成 `v001` 與同步 `offline.html`
- `node --test tools/verify.mjs`：**19 / 19 PASS**（含 `LAW_META`、24/25/76/120/150 km 邊界、yderkommune、Storebælt 過橋費、`Date.UTC` 工作日、CSV BOM 防公式注入、`da`/`en` 回退、18 語 `directory-names.json`、SW 與離線白名單）
- `node ../webapp-kit/tools/stability-lint.mjs . --strict`：**0 error(s), 0 warn(s)**
- `node ../webapp-kit/tools/stability-smoke.mjs .`：**8 / 8 gates PASS**
- 實機截圖實測：
  - 桌機 `1280×800`：左右雙欄一屏收盡（`shRatio = 1`），`headerHeight = 44px`，無水平溢位。
  - 手機 `390×844`：單行頂列（`headerHeight = 49px` ≤ 56px），`Calculator` / `Breakdown & Print` 雙語意分頁（`shRatio = 1.04` / `1.0`），`.table-wrap` 0px 水平溢出，`#language` 與 `#share` 收進「？」彈窗頂端，`#moreApps` 在「？」彈窗底部。

## 18 語系公開清單一句話簡介草稿（R040）

- **en**：Calculate your Danish Skat commuter deduction (Befordringsfradrag / Rubrik 51) with 2025–2026 rates, yderkommuner, and bridge crossings offline. (Denmark)
- **zh-TW**：離線試算丹麥 Skat 通勤里程扣除額（Befordringsfradrag / Rubrik 51），支援 2025–2026 費率、偏遠地區與過橋費。（適用丹麥）
- **zh-CN**：离线试算丹麦 Skat 通勤里程扣除额（Befordringsfradrag / Rubrik 51），支持 2025–2026 费率、偏远地区与过桥费。（适用丹麦）
- **ja**：デンマークの通勤所得控除（Befordringsfradrag / Rubrik 51）を 2025–2026 年率・離島特例・橋通行料込みでオフライン試算。（デンマーク向け）
- **ko**：덴마크 Skat 출퇴근 소득공제(Befordringsfradrag / Rubrik 51)를 2025–2026년 요율·외곽 지역·교량 통행료까지 오프라인으로 계산합니다. (덴마크 전용)
- **es**：Calcula sin conexión la deducción danesa por desplazamiento laboral (Befordringsfradrag / Rubrik 51) con tarifas 2025–2026, yderkommuner y puentes. (Dinamarca)
- **pt**：Calcule offline a dedução dinamarquesa de deslocamento (Befordringsfradrag / Rubrik 51) com taxas 2025–2026, yderkommuner e pontes. (Dinamarca)
- **fr**：Calculez hors ligne votre déduction danoise de trajet domicile-travail (Befordringsfradrag / Rubrik 51) selon les barèmes 2025–2026. (Danemark)
- **de**：Berechnen Sie die dänische Pendlerpauschale (Befordringsfradrag / Rubrik 51) offline mit Sätzen 2025–2026, Yderkommuner und Brücken. (Dänemark)
- **it**：Calcola offline la detrazione danese per pendolari (Befordringsfradrag / Rubrik 51) con tariffe 2025–2026, yderkommuner e ponti. (Danimarca)
- **ru**：Офлайн-расчёт датского налогового вычета за дорогу на работу (Befordringsfradrag / Rubrik 51) по ставкам 2025–2026 гг. (Дания)
- **tr**：Danimarka Skat işe gidiş geliş vergi indirimini (Befordringsfradrag / Rubrik 51) 2025–2026 tarifeleriyle çevrimdışı hesaplayın. (Danimarka)
- **ar**：احسب خصم تنقلات العمل الضريبي في الدنمارك (Befordringsfradrag / Rubrik 51) دون اتصال بأسعار 2025–2026 ورسوم الجسور. (الدنمارك)
- **hi**：डेनमार्क के Skat आवागमन कर कटौती (Befordringsfradrag / Rubrik 51) की 2025–2026 दरों, दूरस्थ क्षेत्रों और पुल टोल सहित ऑफ़लाइन गणना करें। (डेनमार्क)
- **bn**：ডেনমার্কের Skat যাতায়াত কর ছাড় (Befordringsfradrag / Rubrik 51) ২০২৫–২০২৬ হার ও সেতু টোলসহ অফলাইনে হিসাব করুন। (ডেনমার্ক)
- **id**：Hitung potongan pajak komuter Denmark (Befordringsfradrag / Rubrik 51) secara luring dengan tarif 2025–2026 dan tarif jembatan. (Denmark)
- **vi**：Tính ngoại tuyến khoản khấu trừ đi lại Skat Đan Mạch (Befordringsfradrag / Rubrik 51) theo mức 2025–2026, vùng xa và phí cầu. (Đan Mạch)
- **th**：คำนวณค่าลดหย่อนภาษีเดินทางไปทำงานของเดนมาร์ก (Befordringsfradrag / Rubrik 51) แบบออฟไลน์ตามอัตราปี 2025–2026 (เดนมาร์ก)

## 後續待辦（轉正式版前）

1. 由「GH 發布員」統一建倉、推送 `main`、啟用 GitHub Pages 並執行 `directory-queue` 投遞。
2. 摘除 `Beta` 轉正前：補齊 `locales.js` 其餘 16 語系 UI，並依 `PERSONA-QA.md` 進行實機測試與歷史版本驗證。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T20:07:08.517Z
- **GitHub 儲存庫**：https://github.com/peterkuo/dk-korselsfradrag（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/dk-korselsfradrag/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs dk-korselsfradrag --sync --queue` 投遞至 `webApps` 待合批收錄。
