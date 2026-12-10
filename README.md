# EM's To Do

以星期一為起點、每週一個 sprint 的單人 PWA 待辦清單。介面使用 Material Design 3 token 與 Base UI primitives，支援桌機、平板、手機、鍵盤、觸控與滑鼠。

## 功能

- Kanban View：`To Do`、`In Progress`、`Done`。
- 星期 View：`Inbox`、Monday 到 Sunday，以 4×2 日格充分使用桌面寬度，窄螢幕可水平捲動。
- List View：列出所有 sprint 與 Backlog 項目，依分類分表，八個欄位皆可升冪／降冪排序。
- Backlog：只顯示尚未排入 sprint、沒有預計工作日期的項目，依分類整理；可直接拖進目前 sprint 的任意狀態與順序。
- 垂直 sprint pager：只有項目看板上下連續滾動，週與週之間保留 16px gap；慢滑時逐週停靠，高速滑動會保留原生慣性並跨越多週，放開後再用 scroll snap 對齊；日期列、View 控制與工具列固定在 viewport。
- 右側固定月份行事曆：瀏覽器決定下一個 snap target 時，同一根週選取 bar 就會以 `translateY` 同步移動；整週完成時顯示冰藍狀態色。
- 整張卡片拖曳：拖曳期間 sprint pager 會鎖在目前週；每個插入位置都有即時空位預覽，放開後直接落位、不播放回彈動畫。也能拖到小日曆日期安排工作日；日曆下方的垃圾桶只在拖曳時出現。
- 卡片原位編輯：標題、描述、分類、時數、預計日期與 Deadline 直接轉為 input/select，不開啟放大 dialog；緊急程度直接點最右側旗子調整，Kanban 不重複顯示狀態，排程歷史與完成日期也不佔卡片空間。空描述不佔版面，從標題按 `Enter` 進入描述、按 `Cmd`/`Ctrl` + `Enter` 一次儲存文字欄位。
- 描述內的 `http://` 或 `https://` 網址可直接開啟。
- 分類可由右鍵或長按選單修改顏色。
- 搜尋結果會自動捲到第一筆符合項目，並降低其他卡片的不透明度。
- optimistic update、逐卡同步 shimmer/spinner、離線排隊與錯誤回復。
- 單一密碼登入，沒有註冊流程。

## 資料模型

每個項目一定屬於一個分類；新資料庫會建立「未分類」。項目包含：

- 標題與 description。
- 建立日期、更新日期。
- 所屬 sprint 與目前預計工作日期；未指定日期時表示排在整個 sprint。
- 初始預計工作日期與最後預計工作日期。
- 分類、緊急程度、預計花費時間（小時，可有小數）。
- Deadline。
- 狀態與完成日期。
- 排序值與 optimistic concurrency version。

排程規則：

- `sprintStart` 永遠是星期一。
- 建立在 sprint 層級時，初始與最後預計工作日期先使用該週星期一。
- 第一次從該 sprint 拉到其中一天時，初始預計工作日期會細化為該日。
- 之後移到其他 sprint 或其他日期時，保留初始預計工作日期，只更新最後預計工作日期。
- 初始與最後預計工作日期都能直接手動修正。
- 第一次進入 `Done` 時由後端寫入完成日期；離開 `Done` 時清除。完成日期也能手動修正。

## 鍵盤操作

| 快捷鍵             | 行為                                         |
| ------------------ | -------------------------------------------- |
| `N`                | 開始新增項目並顯示數字目標                   |
| `/`                | 搜尋項目                                     |
| `1`                | Kanban View                                  |
| `2`                | 星期 View                                    |
| `3`                | List View                                    |
| `T`                | 回到今天所在的 sprint                        |
| `[` / `]`          | 上一個／下一個 sprint，保留 scroll-snap 動畫 |
| 方向鍵             | 依畫面幾何位置選擇項目                       |
| `Cmd`/`Ctrl` + `/` | 快捷鍵列表                                   |
| `Esc`              | 關閉 dialog、側欄、數字目標或快速新增        |

按 `N` 後，數字優先用來選擇新增目標：

- Kanban View：`1` To Do、`2` In Progress、`3` Done、`4` 到 `9` 為前六個分類。
- 星期 View：`0` Inbox、`1` Monday、`2` Tuesday，依序到 `7` Sunday。

快速新增欄位依序為標題、預計時數、Deadline。範例：

```text
N → 1 → Study Physics → Tab → 1.5 → Tab → 20260830 → Enter
```

若要同時加入描述，在標題欄按 `Enter` 會展開並聚焦描述欄；完成後按 `Cmd`/`Ctrl` + `Enter` 建立項目。描述留白時不會顯示空白列。

## 架構

```text
apps/
  web/                 React、React Router、TanStack Query、Base UI、dnd-kit、Lucide、Vite PWA
    src/
      features/        依 auth、categories、workspace 功能分區
        */components/  功能專屬元件與就近的 CSS Modules
        */hooks/       功能專屬互動與 mutation hooks
        */services/    API 呼叫、query options 與 query keys
        */models/      純前端 domain model 與排序／排程邏輯
        */types/       功能內部型別
      shared/
        components/    Button、Field、Dialog、Toast 等共用元件
        hooks/         跨功能 hooks
        services/      API client 與 TanStack Query client
        utils/         日期、連結文字等純函式
      layouts/         Route 與應用層 layout
      styles/          只保留 Material 3 tokens 與全域 base/reset
    public/             Vite PWA 圖示與靜態資源
  api/                 Fastify、node:sqlite、cookie session、scrypt 密碼雜湊
packages/
  shared/              共用 Zod contracts、TypeScript types、sprint 日期與排程規則
```

TanStack Query 擁有所有 server state。任務與分類 mutation 使用 optimistic cache update；成功、失敗與離線暫停狀態都由 mutation state 映射回個別卡片。前端 route 只負責 sprint URL 與 view shell，排程規則集中在 shared package 與 workspace model。功能元件不依賴大型全域 class namespace；每個畫面區塊使用同資料夾的 CSS Module，共用色彩、字體、間距、形狀與 motion 仍由 Material 3 token 統一控制。

## 本機開發

需要 Node.js 24+ 與 pnpm 11。

```bash
pnpm install
APP_PASSWORD=your-password pnpm dev
```

- Web：http://localhost:5173
- API：http://localhost:3000
- 非 production 且未設定 `APP_PASSWORD` 時，開發密碼為 `em-to-do`。
- 預設 SQLite 路徑為 `data/em-to-do.sqlite`。

首次啟動只把經過 scrypt 加鹽雜湊的密碼寫入 `app_settings`。之後修改 `APP_PASSWORD` 不會覆寫現有資料庫的密碼；要重建開發環境可刪除未上線的開發資料庫或 Docker volume。

目前專案尚未進 production，資料表以最新 baseline 直接建立，不提供舊開發資料庫的 schema 相容遷移。

## Docker Compose

```bash
cp .env.example .env
# 編輯 .env 的 APP_PASSWORD
docker compose up --build -d
```

開啟 http://localhost:3000。SQLite 儲存在 `em-to-do-data` named volume。

### 升級前備份

API 以 WAL 模式開啟 SQLite，尚未 checkpoint 的寫入只在 `-wal` 檔裡；服務執行中直接複製 volume 內的 `.sqlite` 檔可能得到不一致的資料。容器正常關閉時會把 WAL 併回主檔並刪除 `-shm`/`-wal`，所以也不要假設這三個檔案一定存在。

改用容器內的 `VACUUM INTO` 取得一致快照，不必停止服務，也不需要讀取 Docker volume 目錄的權限：

```bash
mkdir -p backups
docker compose exec -T em-to-do node - <<'EOF'
const { rmSync } = require("node:fs");
const { DatabaseSync } = require("node:sqlite");
const snapshot = "/tmp/em-to-do-snapshot.sqlite";
rmSync(snapshot, { force: true });
const db = new DatabaseSync("/app/data/em-to-do.sqlite");
db.exec("PRAGMA busy_timeout = 5000");
db.exec(`VACUUM INTO '${snapshot}'`);
const check = new DatabaseSync(snapshot).prepare("PRAGMA integrity_check").get();
if (check.integrity_check !== "ok") throw new Error(`integrity_check: ${check.integrity_check}`);
console.log("snapshot ok");
EOF
docker compose cp em-to-do:/tmp/em-to-do-snapshot.sqlite "backups/em-to-do-pre-$(date -u +%Y%m%dT%H%M%SZ).sqlite"
docker compose exec -T em-to-do rm /tmp/em-to-do-snapshot.sqlite
```

確認輸出 `snapshot ok` 且備份檔已寫入後，再更新程式並重建容器：

```bash
git pull --ff-only
docker compose build
docker compose up -d
```

先 build 再 `up -d`，舊容器在 build 期間會繼續服務。

## PWA 與離線行為

- Production build 會產生 manifest、service worker、一般圖示與 maskable 圖示。
- App shell 預快取；API 維持 Network Only，避免 service worker 回傳過期寫入結果。
- 最近成功取得的 session、分類與 sprint 任務會保存於 TanStack Query localStorage persister，冷啟動離線時仍可顯示。
- 離線 mutation 會暫停並在卡片顯示「待同步」；恢復網路後繼續執行。

## 驗證

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
docker compose config
```

### 首頁瀏覽統計

網址與部署設定公開，預設不啟用。設定 `VITE_ANALYTICS_DOMAIN` 為正式站主機名、
`VITE_ANALYTICS_ENDPOINT` 為 HTTPS 收集端點，並重建前端。啟用 Umami 時使用
`https://你的統計站/api/send` 並設定 `VITE_UMAMI_WEBSITE_ID`。自訂收集器可留空網站 ID，
接收 `{hostname, url, title}` 的 JSON POST，再轉發給 GA4 或其他分析服務。GA4 的
Measurement Protocol 金鑰應保留在收集器，不能放在前端環境變數裡。

只在正式主機名的根路徑送出一次固定頁名的瀏覽事件。應用程式不會執行第三方追蹤
腳本，也不會傳送帳號、內容、動態路徑、網址參數、referrer 或 Cookie。有設 CSP 的部署
需在 `connect-src` 允許該 HTTPS 收集端點。
