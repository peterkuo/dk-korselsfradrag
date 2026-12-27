# dk-korselsfradrag 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes dk-korselsfradrag`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。
- App 交付內容修改後先核對 `origin/main`（首發前核對本機 `main`），預覽前執行 `node tools/prepare-preview.mjs`，再跑 `node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict` 與 `node ../webapp-kit/tools/stability-smoke.mjs .`。

## 本專案特有需求

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="DK"`（Denmark）。
- **法規口徑**：依據丹麥 Skattestyrelsen（`skat.dk`）Kørselsfradrag（Befordringsfradrag / TastSelv Rubrik 51）2025–2026 年度規則：
  - 0–24 km 每日往返門檻免計（0 kr.）。
  - 2025 年標準費率：25–120 km 為 2.23 kr./km，超過 120 km 為 1.12 kr./km（符合 Yderkommuner／småøer 條件者 >120 km 維持全額 2.23 kr./km）。
  - 2026 年調高費率：25–120 km 為 3.17 kr./km，超過 120 km 為 1.59 kr./km（符合 Yderkommuner／småøer 條件者為 3.51 kr./km）；並註記原 Skatterådet 基準 2.28 / 1.14 kr.。
  - 過橋費（Brofradrag，汽車／機車）：Storebælt 110 kr./單趟（往返 220 kr./日）、Øresund 50 kr./單趟（往返 100 kr./日）。
- **Beta 語系策略（R127）**：`v001 · Beta` 採雙語 `[da, en]`（首選不支援回退 `en`），`#language` 收進「？」頂端，轉正式版前必補齊全 18 語 UI。
- **跨年度提醒（R130）**：`calc.js` 導出 `LAW_META`，跨過 `reviewDue`（`2026-12-31`）時自動顯示低調黃色提醒條並保持試算開放；結果區與「？」內皆具免責三要素。
- **分享歸類（R053）**：屬個人敏感稅務試算工具，`#share` 收進「？」彈窗頂端；`#moreApps` 置於「？」彈窗底部（R110）。
