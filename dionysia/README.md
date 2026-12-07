# 去酒神節睇戲

戲劇史互動網頁：公元前 429 年左右《伊底帕斯王》首演嗰年嘅雅典酒神節。先睇 3 分鐘動畫（Remotion Player，內嵌喺頁入面），再玩三個互動。

![預覽](preview.jpg)

## 點睇

- 網上：https://heaman7.github.io/fda-interactive/dionysia/
- 離線：用瀏覽器開 `index.html`。要上網先載到 React（cdnjs 18.3.1）同 Google Fonts。

## 內容

1. 動畫（有字幕）：火把迎神、大巡遊、千人酒神頌、《伊底帕斯王》、羊人劇、評分、結局
2. 劇場地圖：撳號碼睇酒神劇場每部分
3. 三個演員，八個角色：幫每個角色揀演員，避開同場衝突
4. 評判抽籤模擬器：十位評判抽五份計分
5. 諗吓：四條討論題

## 大小

`index.html` 約 6.1 MB（gzip 後約 4.3 MB）：入面 base64 咗動畫聲軌（約 3.6 MB AAC）、畫面 PNG（約 1.4 MB）同字型（約 0.3 MB）。

## 點改

單一檔案，冇原始碼分拆。動畫嘅 Remotion 原始碼唔喺 repo。

## 出處

由 Claude artifact「去酒神節睇戲」搬過嚟：https://claude.ai/artifact/6JxWNTTMkSfCAeNvuWdjmZ ，version `1791865703-c6fa`，內容冇改。搬入 repo 之後以呢度為準。

資料出處見頁底。動畫用 Remotion 製作，角色同畫面原創。
