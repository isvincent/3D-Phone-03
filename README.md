# 手機結構 · 拆解研究所

此 ZIP 為 GitHub Pages 的靜態發佈成品，首頁為 index.html。

## 發佈到 GitHub Pages

1. 解壓 ZIP，將內容上傳到儲存庫 main 分支的根目錄。如果根目錄已有 index.html，請使用這份 ZIP 的 index.html 更新它。
2. 保留 assets/ 與 icons/ 的資料夾結構，並一併上傳 manifest.webmanifest、sw.js、.nojekyll 和本 README。
3. 在 Settings → Pages → Build and deployment 中，選擇 Deploy from a branch，設定 main 與 /(root)，按 Save。
4. 等 GitHub Pages 發佈成功後，開啟同一個網站網址。

[GitHub Pages 設定說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 操作

- 桌面拖曳旋轉、滾輪縮放。手機單指旋轉、雙指縮放。按準星回到全景。
- 點選七組零件、播放拆組或進入實驗室。點選音效按鈕即可啟用示範聲音。
- 首次連網開啟，等頁尾顯示「可離線使用」。PWA 可透過支援安裝的瀏覽器加入主畫面。

## 成品結構

- index.html 為首頁
- assets/ 放置已建置的 JavaScript、CSS 和字型
- icons/ 放置 PWA 圖示
- manifest.webmanifest 與 sw.js 提供安裝及離線功能
- .nojekyll 供 GitHub Pages 直接發佈靜態檔案
