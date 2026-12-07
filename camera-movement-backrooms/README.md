# Backrooms 鏡頭運動課

教鏡頭運動嘅互動網頁，場景係原創嘅 Backrooms 風格黃色迷宮（Level 0），用 three.js 即時砌 3D 畫面。同 `camera-movement-west/` 係同一課嘅另一個版本。

![預覽](preview.jpg)

## 內容

- 開場：估吓 Zoom、Dolly 定 Stabilizer？
- 前傳：鏡頭點樣開始郁
- Part A 理論：運鏡類型、視差、動機、郁定剪
- Part B 實作：導演要求
- Part C 腳架：三腳架拆件、較水平、平衡
- Part D 路軌：路軌同軌道車拆件、鋪軌、三軸 gimbal
- Part E 堂課：堂課要求

右上角有「投影模式」、「動畫」、「音樂」、「音效」、「景深」掣。

## 點睇

- 網上：https://heaman7.github.io/fda-interactive/camera-movement-backrooms/
- 離線：用瀏覽器開 `index.html`。要上網先載到 three.js（cdnjs r128）同 Google Fonts。

## 點改

單一檔案，冇原始碼分拆，直接改 `index.html`。3D 場景、音樂同音效（Web Audio 即時合成）全部喺檔案入面。

## 出處

由 Claude artifact「Backrooms 鏡頭運動課」搬過嚟：https://claude.ai/artifact/NxZHSDadj1gawWhP3GqpFm ，version `1793082386-83a6`，內容冇改。搬入 repo 之後以呢度為準。
