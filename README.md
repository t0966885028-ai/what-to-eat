# 今天吃什麼？｜大學生隨機轉盤 🍱

給大學生設計的純靜態「今天吃什麼？」抽獎轉盤網頁！介面簡約可愛、支援手機瀏覽（RWD），不需要架設後端或資料庫，所有餐廳清單都會自動儲存在你的瀏覽器 `localStorage`，打開就能馬上玩。

## 功能特色

- **可愛向量抽獎轉盤**：採用純 SVG 繪製，在手機高解析度螢幕也清晰不模糊，搭配指針輕彈動畫與柔和撥動音效（右上角可隨時切換靜音）。
- **一鍵開始抽選**：點擊顯眼的「開始抽選」按鈕或轉盤中央 `GO!` 即可旋轉，停下後跳出可愛結果彈窗與紙花慶祝，並提供「再轉一次」。
- **內建大學生常見餐點**：預設收錄「學餐、拉麵、便當、鍋貼、義大利麵、超商、滷肉飯、韓式料理」。
- **自訂餐廳清單 + 圖示選擇**：支援新增、刪除選項（含空白與重複名稱防呆）、快速選取食物 Emoji，以及一鍵「恢復預設清單」。
- **自動儲存與最近紀錄**：餐廳名單、音效設定與最近 6 次抽獎結果皆自動保存於 `localStorage`，重新整理頁面也不會消失。
- **響應式設計（RWD）**：電腦版左右雙欄，手機版自動改為上下單欄，打開就能直接轉。
- **無障礙與動態偏好**：支援 `Escape` 關閉彈窗、鍵盤聚焦外框，並遵循 `prefers-reduced-motion` 降低動畫強度。

## 技術架構

- **Vite 6** + **React 18** + **TypeScript 5**
- **Lucide React**（簡約圖示）
- **Web Audio API**（無外部音檔的輕量音效）
- **GitHub Actions + GitHub Pages**（自動化靜態部署）

## 專案結構

```text
what-to-eat/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自動部署設定
├── src/
│   ├── components/
│   │   ├── RestaurantPanel.tsx # 新增／刪除餐廳與歷史紀錄面板
│   │   ├── ResultModal.tsx     # 抽中結果慶祝彈窗
│   │   └── Wheel.tsx           # SVG 隨機轉盤與指針動畫
│   ├── data/
│   │   └── defaults.ts         # 預設大學生餐點、色票與提示語
│   ├── hooks/
│   │   ├── useLocalStorage.ts  # 安全的 localStorage 封裝
│   │   └── useRestaurants.ts   # 清單與紀錄狀態管理
│   ├── styles/
│   │   └── index.css           # 整體可愛配色與 RWD 樣式
│   ├── types/
│   │   └── restaurant.ts       # TypeScript 型別定義
│   ├── utils/
│   │   ├── sound.ts            # 撥動與中獎提示音效
│   │   └── wheel.ts            # 扇形路徑與旋轉角度計算
│   ├── App.tsx                 # 主畫面與抽選流程整合
│   ├── main.tsx                # React 進入點
│   └── vite-env.d.ts           # Vite 型別宣告
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## 本機開發與啟動步驟

### 1. 確認已安裝 Node.js

需要安裝 **Node.js 18 以上版本**（建議 Node.js 20 LTS）。

可在終端機輸入以下指令確認：

```bash
node -v
npm -v
```

> 若尚未安裝 Node.js，可前往 [Node.js 官網](https://nodejs.org/) 下載 LTS 版本，或於 Windows PowerShell 執行：
> ```powershell
> winget install OpenJS.NodeJS.LTS
> ```

> **Windows 開發小提醒**：
> - 若專案放在 **Google 雲端硬碟（`G:\我的雲端硬碟\`）** 虛擬磁碟內，`npm install` 可能會因同步鎖定大量 `node_modules` 小檔案而出現 `EBADF` / `EPERM` 錯誤。建議開發時先將整個專案資料夾複製到本機磁碟（例如 `C:\Projects\what-to-eat`）再執行 `npm install` 與 `npm run dev`。
> - 若 PowerShell 出現「因為這個系統上已停用指令碼執行」而無法執行 `npm`，改用 `npm.cmd`（例如 `npm.cmd install`、`npm.cmd run dev`）即可。

### 2. 安裝套件

```bash
cd "C:\Projects\what-to-eat"
npm install
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

啟動後在瀏覽器開啟終端機顯示的網址（通常是 `http://localhost:5173`）即可預覽與操作。

### 4. 型別檢查與正式打包

```bash
# 型別檢查
npm run typecheck

# 打包純靜態檔案到 dist/
npm run build

# 本機預覽打包後的 dist/ 結果
npm run preview
```

## 自動部署到 GitHub Pages

本專案已內建 `.github/workflows/deploy.yml`，且 `vite.config.ts` 已設定 `base: './'`，可直接部署到任意 Repository 名稱的子路徑。

### 步驟一：建立 GitHub Repository 並推送程式碼

1. 登入 GitHub，點擊右上角 **New repository**（例如命名為 `what-to-eat`），設為 **Public**（免費方案 GitHub Pages 建議使用 Public）。
2. 在專案資料夾初始化 Git 並推送至 `main` 分支：

```bash
git init
git add .
git commit -m "feat: 初始化今天吃什麼隨機轉盤網頁"
git branch -M main
git remote add origin https://github.com/<你的GitHub帳號>/<你的Repo名稱>.git
git push -u origin main
```

### 步驟二：啟用 GitHub Pages

1. 打開你的 GitHub Repository 頁面。
2. 前往 **Settings** → 左側選單 **Pages**。
3. 在 **Build and deployment** → **Source** 下拉選單選擇 **GitHub Actions**。

### 步驟三：等待自動部署完成

1. 前往 Repository 的 **Actions** 分頁，確認 **Deploy to GitHub Pages** 工作流程亮起綠燈 ✅（也可以點選 **Run workflow** 手動觸發）。
2. 部署完成後，在 **Settings → Pages** 或 Actions 的 `deploy` 步驟即可看到公開網址：
   ```text
   https://<你的GitHub帳號>.github.io/<你的Repo名稱>/
   ```
3. 之後只要修改程式碼並 `git push` 到 `main`，網站就會自動重新打包並更新！

## 如何自訂預設餐廳？

如果你想把學校附近常吃的愛店設成預設選項，只要打開 [`src/data/defaults.ts`](src/data/defaults.ts)，編輯 `DEFAULT_RESTAURANTS` 陣列即可。

> **小提醒**：因為瀏覽器會記住 `localStorage` 中舊的清單，修改預設值後若想在畫面上看到新版清單，請點擊頁面中的「恢復預設」（連點兩次確認）。

## 常見問題

- **部署後畫面空白或樣式跑掉？**
  確認 `vite.config.ts` 保留 `base: './'`，且 Settings → Pages 的 Source 選擇的是 **GitHub Actions** 而非 Deploy from a branch。
- **換一台裝置或用無痕模式，清單不見了？**
  由於本專案為純靜態網頁，資料儲存在各瀏覽器的 `localStorage` 中，不同裝置或無痕視窗彼此獨立。
- **轉盤沒有聲音？**
  請確認右上角按鈕顯示為「音效開」，且手機未開啟靜音模式；部分瀏覽器需先點擊按鈕互動後才會啟用 Web Audio。
