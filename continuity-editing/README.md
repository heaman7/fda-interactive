# 連戲剪接互動課（第 1 堂）

教連戲剪接（continuity editing）嘅互動網頁。場景係原創嘅邁阿密深夜霓虹餐廳（Continuity Diner），用 Canvas 2D 即時畫，TED-Ed 式紙紋同靜態顆粒。

![預覽](preview.jpg)

## 點睇

- **網上**：https://heaman7.github.io/fda-interactive/continuity-editing/
- **離線**：直接用瀏覽器開 `index.html`（字型用 Google Fonts，離線會用後備字型）

## 內容

Montage 字源 → 1 數 cut → 背景 → 2 拆一場戲 → 3 接動作 → 4 180 度法則 → 5 30 度法則 → 6 搵錯遊戲 → 是日堂課（假打一拳、3 部機一齊拍）。頂部有聲音、動畫、老師筆記開關。

## 修改內容

改 `src/` 入面嘅檔案之後，喺 repo 最上層行：

```
python3 continuity-editing/src/build.py
```

就會重新砌出 `index.html`。

| 檔案 | 用途 |
| --- | --- |
| `src/head.html` | `<head>`：標題、字型 |
| `src/page.css` | 版面同顏色 |
| `src/page.html` | 文字內容同各段結構 |
| `src/core.js` | 工具、畫布、迴圈、聲音 |
| `src/scene.js` | 偽 3D 餐廳 renderer：貼圖、角色、室內、室外、質感 |
| `src/story.js` | 20 秒短片、推門、坐低等場景狀態，是日堂課 A／B 嘅鏡頭 |
| `src/sections.js` | 各段互動 |

## 出處

由 artifact `FmWxXy8QDjDHy76qyKg8tx`（version `1795145651-6c20`）搬過嚟，內容冇改。`src/` 係由嗰個單檔拆返出嚟，`build.py` 砌返出嚟同原檔逐個 byte 一樣。

角色、場景同對白全部原創。
