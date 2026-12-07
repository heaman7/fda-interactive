# fda-interactive

FDA S5 課堂互動教材。GitHub Pages：https://heaman7.github.io/fda-interactive/ 。用家係老師，用廣東話。

## 結構
- `index.html`：總目錄，人手維護。只有負責總目錄嘅 thread 先改。
- 新課一課一個資料夾 `<slug>/`（英文細階、連字號）：
  - `index.html`：單一檔案，可以離線開
  - `README.md`：內容、點改、出處，同由邊個 artifact、邊個 version 搬過嚟
  - `lesson.json`：{"title", "tag", "unit", "summary", "artifact", "version", "status"}
  - `preview.jpg`：1200×750
  - 有原始碼就放 `src/`，用 `python3 <slug>/src/build.py` 砌返 `index.html`（腳本按自己位置搵檔）
- 根目錄嘅舊單檔（`exposure.html` 等）同 `180-rule-v2/` 留喺原位。
- `audio/`、`img/`：收音課素材。呢個係 public repo，素材一定要有權公開。

## 新加一課
1. 開 `<slug>/`，放最新版 `index.html`（由 artifact 搬就用 Artifact 工具讀）。
2. 寫 `README.md`、`lesson.json`，截 `preview.jpg`。
3. 唔好郁其他資料夾同 `index.html`；要加總目錄卡就寫喺 PR。
4. 行檢查，開 draft PR。

## 唔好郁嘅網址
`sound_lesson.html`、`180-rule-v2/`（都有 QR）、`lens-distortation.html`（串錯都唔好改），同 `index.html` 列咗嘅所有檔案。要搬就喺舊位置留轉址頁（`<meta http-equiv="refresh">`）。

## 檢查
- `node tools/check.mjs [路徑…]`：Playwright Chromium（WebGL 頁加 `--use-angle=swiftshader`），喺 1280／700／400 闊檢查冇橫向捲軸、冇 console error，截圖去 `tools/out/`（唔 commit）。
- 沙盒連唔到 cdnjs 時，three.js 用 npm `three@0.128.0` route 入去；Google Fonts 連唔到可以接受。

## 慣例
- `lang="zh-HK"`；廣東話加英文電影術語。
- 冇外部程式庫，Google Fonts 同 cdnjs 嘅 three.js 除外。
- 單頁盡量細過 3 MB；大片（MP4）放資料夾，唔好 base64。
- 搬入 repo 之後以 repo 為準，artifact 唔再改。
- 角色、場景、對白原創；AI 生成素材要標明。
