# 手機結構 · 拆解研究所

繁體中文互動 3D 手機拆解展間。使用 Three.js 建立模型、燈光與鏡頭，以 GSAP 播放拆組動畫，並透過 Tone.js 提供操作音效。手機採用虛構的 S-01 教學模型，零件配置、規格與監測訊號皆為示意。

## 本機啟動

請使用 Node.js 22.12 以上的 22.x 版本，或 Node.js 24 以上版本，並使用支援 WebGL 2 的瀏覽器。

```sh
npm ci
npm run dev
```

開啟終端機顯示的網址。要預覽正式版、測試安裝或離線功能，請執行下列指令。

```sh
npm run build
npm run preview
```

正式版輸出到 `dist/`，首頁為 `dist/index.html`。可透過本機 `localhost`、`127.0.0.1` 或 HTTPS 網站測試 PWA。

## 操作與版面

| 裝置 | 操作 |
| --- | --- |
| 桌面 | 拖曳旋轉，滾輪縮放。在 3D 視窗取得鍵盤焦點後，可用方向鍵旋轉及加減號縮放。 |
| 平板、手機 | 單指旋轉，雙指縮放。平板與窄螢幕會重新排列視窗、零件索引及檢視面板。 |
| 所有裝置 | 使用準星按鈕回到全景。點選模型、零件編號或索引切換說明，以滑桿或播放鍵拆組。 |

切換至「實驗室」可與 3D 研究員對話，或操作工作台上的診斷儀。啟動「模擬運作」可觀察零件動畫及訊號。開啟頁首音效後，揚聲器模擬可播放示範音。

## 安裝與離線使用

1. 連網開啟正式版，等頁尾顯示「可離線使用」。
2. 在支援安裝的 Chromium 瀏覽器中，選擇頁首的安裝圖示「安裝應用程式」，或使用瀏覽器選單。iPhone 和 iPad 可在 Safari 的分享選單選擇「加入主畫面」。
3. 快取完成後，可在離線時重開展間，繼續使用 3D 場景、零件說明及音效。頁尾會顯示「離線模式」。

正式建置時，Vite 會將 `pwa/sw.js` 與檔案清單組合成 `dist/sw.js`。快取版本隨建置內容變更，包含字型、圖示及首次使用音效時載入的程式。新版快取準備完成後，關閉舊版分頁和已安裝的應用程式，再開啟即可切換。

安裝選項依瀏覽器而異。 [MDN 安裝說明](https://developer.mozilla.org/docs/Web/Progressive_web_apps/Guides/Installing)

## 上傳並發佈到 GitHub Pages

1. 將下列原始碼檔案放入 GitHub 儲存庫的 `main` 分支根目錄。請一併保留隱藏的 `.github/` 資料夾與 `.gitignore`。
2. 在儲存庫進入 **Settings → Pages**，將 **Build and deployment → Source** 設為 **GitHub Actions**。
3. 推送至 `main` 後，工作流程會執行 `npm ci`、建置並發佈 `dist/`。也可在 **Actions → Deploy to GitHub Pages** 手動執行。
4. 建置與發佈成功後，從 **Settings → Pages** 開啟網站。GitHub 專案站通常使用 `https://使用者名稱.github.io/儲存庫名稱/`。

Vite 使用相對資源路徑。首頁、圖示、Service Worker 與離線快取皆可在儲存庫子路徑運作。 [GitHub Pages 官方設定說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 專案結構

```text
.
├── .github/workflows/deploy.yml  GitHub Pages 建置與發佈
├── .gitignore
├── index.html                    首頁與 PWA 資訊
├── package.json
├── package-lock.json
├── vite.config.js                相對路徑與離線快取產生器
├── README.md
├── public/
│   ├── manifest.webmanifest      安裝名稱、啟動路徑及圖示
│   └── icons/
│       ├── apple-touch-icon.png
│       ├── icon-192.png
│       ├── icon-512.png
│       └── maskable-512.png
├── pwa/
│   └── sw.js                     Service Worker 原始碼
└── src/
    ├── main.js                   零件、動畫、聲音與儀表操作
    ├── style.css                 桌面、平板、手機與安全區樣式
    ├── scene.js                  3D 鏡頭、手勢與場景控制
    ├── geometry.js               3D 幾何、材質與紋理工具
    ├── phone.js                  手機零件與拆解配置
    ├── lab.js                    實驗室、儀器與 3D 研究員
    ├── parts.js                  零件說明及導覽內容
    ├── icons.js                  介面圖示
    └── pwa.js                    安裝介面與離線狀態
```
