# 開發進度

> 主軸寫在這裡，對話被洗掉也不會丟。開新的 Claude session 時先說：「先讀 `docs/progress.md`」。
> 做完一步就把 ⬜ 改成 ✅。規則類的決定寫進 `spec/`（見 CLAUDE.md），這裡只記進度。
> 元件階段與圖片呈現的進度已結束（2026/11/10），舊內容用 `git log -- docs/progress.md` 查。

狀態：⬜ 未做　🔄 進行中　✅ 完成

---

## 目前在做

**委託討論牆**（2026/12/16 開始）：第 0 輪資料層完成（2026/12/22），下一輪是第 1 輪案件頁換版面，見下方「委託討論牆」。
**案件頁「待乙方報價」**（2026/12/7 開始）：第 0、1 輪完成（2026/12/9）；第 2、3 輪（左欄、右欄唯讀＋按鈕＋樣式）完成；第 4 輪創作者填報價程式完成（2026/12/10），剩瀏覽器確認；第 5 輪送出報價完成；第 6 輪取消委託完成（2026/12/11）；第 7 輪甲方付款進行中（③ 付款資訊頁完成並經瀏覽器確認 2026/12/12；④ 請前往完成付款頁、委託成立頁 2026/12/14 完成並經瀏覽器確認；⑤ 付款逾期取消 2026/12/15 完成並經瀏覽器確認），見下方「案件頁」。
**委託申請頁**：第 0～9 輪程式完成（第 7 輪送出、第 8 輪草稿暫存還有項目待瀏覽器確認；第 9 輪 ACC-06 手機驗證 2026/12/7 完成並經瀏覽器確認），見下方「委託申請頁」。
拼裝頁面：個人資料設定頁完成儲存、大頭照、刪除帳號（2026/11/18）；登入、註冊都已接假資料（2026/12/1）。
個人專頁上傳燈箱：新增、編輯、刪除都能存（2026/11/26，假資料），見下方「個人專頁」；剩**瀏覽器確認**第 1～4 件，和 header 送出後重抓。
開通創作者模式：第 1～5 輪完成並經瀏覽器確認（2026/11/30），含手機驗證頁，見下方「開通創作者模式」。
下一步：作品展示燈箱、委託商店燈箱（見下方「預定」）；首頁作品牆還欠**瀏覽器確認**篩選與混排、Amilu 燈過濾。

- 分支（2026/12/7 改）：回到 `timmi` 開發（`timmi-nb` 已併回），最新 commit 見 `git log`。以下是 12/5 改用 `timmi-nb` 時的紀錄：
  - 為什麼改：兩台電腦之前都直接在 `timmi` 上改，一台的進度沒 push，另一台看不到，兩邊就對不上（另一台 12/4 做的草稿暫存沒推上來，這台 12/5 重做一次）。
  - 之後怎麼合：回到 `timmi` 時，讓 `timmi-nb` **直接蓋過** `timmi`，`dev` 也一樣，不做 merge。另一台電腦上 `timmi` 沒推上來的改動一律不要，草稿暫存以 `timmi-nb` 的為準。
  - 這幾個分支只有彥廷一個人在用，直接覆蓋不會影響別人。
  - 另一台電腦換成這邊的進度前，先備份沒推的改動（`git stash -u` 或 `git branch backup-xxx`），再 `git fetch` → `git reset --hard origin/<分支>` → `npm install`（這輪新增了 `idb-keyval`）。
- 分工：Opus（主對話）討論結構、寫交辦單；Sonnet 子代理 `implementer`（`~/.claude/agents/implementer.md`，2026/11/13 建立）照交辦單實作，回報後由主對話看 diff、跑 type-check。
  - implementer 規則：先讀 CLAUDE.md、structure.md；只用 semantic token；改完跑 type-check；不 commit、不 push；回報改了哪些檔、type-check 結果、自己做的決定。
  - 已載入可用（重開 Claude Code 後才會出現在子代理清單）。我要自己寫的部分仍走引導模式，只有明說「幫我做」才交給 implementer。

---

## 開始前

- ✅ 頁尾 `AppFooter`（2026/11/10）
- ✅ 圖片呈現收尾：瀏覽器測試完成，規則已寫進 features.md 2.5、2.6，changelog 已記
- 🔄 頁面外框
  - ✅ `DefaultLayout`（header＋頁面內容＋footer）＋巢狀路由；`explore/routes.ts`、`HomePage.vue`（目前只有標題）
  - ✅ `AppHeader`（Figma 484:98 登入前、569:3299 登入後），`DefaultLayout` 已換上；登入狀態先寫死 false
  - ⬜ 瀏覽器確認三種寬度；375px 手機會不會擠爆（Figma 手機版只畫 767 寬）
- ✅ 頁面與網址清單：寫進 structure.md 3.5（2026/11/10）
- ✅ 假的登入狀態：`features/account/store.ts`（`useAuthStore`）讀 `mocks/user.ts`；playground「登入身份（假）」切換；`DefaultLayout` 讀 store；已刪 `stores/counter.ts`
  - ✅ 瀏覽器確認：登入切換後 header 跟著換（2026/11/10）

## 第一頁：首頁作品牆

- ✅ 篩選列：`ContentTypeSelect`（作品分類，新元件）＋兩顆 `CategorySelect`（作品類型／用途）
- ✅ 自訂標籤列：`mocks/tag.ts`（14 個，寫死）＋ Embla 拖曳；共用 class `.grab-area`
- ✅ 欄位表核對（2026/11/11）：CREATOR_PROFILE 改用 `user_id` 當主鍵等，FigJam 待同步（data-model.md 第 6 節 #14）
- 🔄 瀑布流
  - ✅ 作品圖 16 張轉 webp：`src/assets/work/work-01～16.webp`（舊專案 Amilu.js 的 works 順序）
  - ✅ `explore/types.ts` 加 `Work`、`WorkImage`（欄位：work_id、user_id、title、content、category_id、purpose_id、created_at；封面取 WORK_IMAGE seq_no 1）
  - ✅ `mocks/work.ts`（16 筆＋16 張封面）
  - ✅ 定下 `explore/api.ts` 回傳假資料的寫法（之後每個功能照抄）
  - ✅ `explore/composables/useGalleryColumns.ts`：讀 `--gallery-columns` 欄數＋第 i 張放第 i % N 欄（2026/11/11 選定自己分欄，不用 CSS columns／Masonry 外掛：載入更多時舊卡片不跳）
  - ✅ `HomePage` 兩層 `v-for` 排 `WorkCard`＋樣式（2026/11/12）；⬜ 瀏覽器看三種寬度；⬜ 桌機欄數 Figma 484:98 畫 4 欄、design-spec 寫 5 欄，待定
  - ✅ 捲到底多顯示（2026/11/16，fddc605）：`allCards` 全部＋`visibleCount` 切片，IntersectionObserver 盯哨兵、每次加 8 張；`WorkCard` 圖片 `loading="lazy"`＋`aspect-ratio: auto 1 / 1` 佔位（沒佔位時圖片高度 0，哨兵一直在畫面裡會連續載到全部）
  - ⬜ 分頁 API、圖片寬高、未登入限制：open-questions.md 第 14 題
  - ⬜ 之後升級：放最矮的那欄（需要圖片高度，WORK_IMAGE 沒有寬高欄位，要另想辦法）
- 🔄 「已選擇」列（Figma 490:490）：✅ `explore/constants.ts` 放作品分類清單；✅ `selectedTags`＋addTag／removeTag；✅ 名稱、selectedTagList、hasSelection 等 computed；✅ 模板；✅ 樣式（2026/11/12）；⬜ 瀏覽器確認
- 🔄 篩選接上作品牆（2026/11/13）
  - ✅ 規則定案寫進 features.md 2.4＋changelog：多標籤全部符合（AND）；類型、用途、標籤三者之間也全部符合；選了類型／用途時，該欄位空的作品不顯示
  - ✅ `explore/types.ts` 加 `WorkTag`（work_id、tag_id，對應 WORK_TAG）
  - ✅ `mocks/work.ts` 加 `MOCK_WORK_TAGS`：每件至少 3 個標籤；只選 #厚塗 → 01、02、05、09，加 #水彩風 → 01、05
  - ✅ `explore/api.ts`：`fetchWorks(filter: WorkFilter)`（category、purpose、tag_ids） 在假資料上篩；參數名稱 api.md 沒寫（`GET /works` 只寫「支援分類／用途／標籤篩選」），註明要跟後端確認，不自己定成正式規格
  - ✅ `HomePage`：`loadWorks()`＋`watch(..., { deep: true })`；三個篩選值＋`selectedTags` 一變就重抓（`selectedTags` 用 push 改，watch 要能偵測陣列內容變化）；圖片只抓一次
  - ✅ 作品分類選「開放委託」時改由下面的可委託卡片處理
  - ⬜ 瀏覽器確認：上面三組結果＋類型「角色立繪」＋用途「個人收藏」→ 01、16
- 🔄 可委託項目卡片混進牆上（2026/11/13）
  - ✅ 對照欄位表：COMMISSION_ITEM、COMMISSION_ITEM_IMAGE 與現有型別一致；缺 COMMISSION_ITEM_TAG、CREATOR_PROFILE（light_status）
  - ✅ 混排順序定案：兩種卡片依 `created_at` 從新到舊，寫進 features.md 2.1＋changelog
  - ✅ `explore/types.ts` 加 `CommissionItemTag`、`GalleryCard`（前端用的統一卡片形狀：id、type、image_url、title、author_id、created_at）
  - ✅ `mocks/commissionItem.ts` 加 `MOCK_COMMISSION_ITEM_TAGS`（每個 3 個；ci_001、ci_003 有 #厚塗）
  - ✅ `explore/api.ts` 加 `fetchCommissionItems(filter)`（篩選規則同作品）、`fetchCommissionImages()`；對應 `GET /commission-items`，參數待跟後端確認
  - ✅ `useGalleryColumns` 改泛型 `<T>`（只排位置不讀欄位）
  - ✅ `HomePage.loadWorks`：依作品分類決定抓哪幾種 → 轉成 `GalleryCard`（封面在這裡找好）→ 合併排序；模板傳 `type` 給 `WorkCard`
  - ⬜ 瀏覽器確認：「開放委託」→ ci_003、ci_002、ci_001 且有「可委託」標示；「一般貼文」→ 16 張作品無標示；只選 #厚塗 → w_001、002、005、009＋ci_001、ci_003
  - ⬜ Amilu 燈：`CREATOR_PROFILE` 假資料（user_id、light_status），燈「暫停」的創作者項目不回傳（features.md 2.1、api.md「依 Amilu 燈自動過濾」）；假資料要多幾位創作者，至少一位暫停
  - ⬜ 卡片點擊行為（作品開燈箱／可委託項目開委託商店燈箱）


## 登入／註冊頁（2026/11/14）

- ✅ 帳號頁外框 `layouts/AuthLayout.vue`（只有左上 Logo，點了回首頁）＋ `account/routes.ts`（`/login`、`/register`）
- ✅ `LoginPage`（Figma 977:14307）：左表單、右裝飾圖 `assets/account/login-cover.webp`，手機隱藏圖；「註冊」鈕 push `/register`
- ✅ `RegisterPage`（Figma 502:672）：Email、ID＋暱稱並排、密碼、確認密碼、同意條款、Google
- ✅ header「登入」鈕 push `/login`（不用 RouterLink 包 Button：`<a>` 裡放 `<button>` 不合法）
- ✅ `FormInput`：新增 `placeholder` prop；密碼欄自動有眼睛切換顯示；input `line-height: normal`（行高 1.5 會切掉 g、y 下緣）
- ℹ️ 字級、間距、`min-width: 375px` 是彥廷刻意調整，和 Figma 不同屬正常，之後統一做視覺微調
- ✅ 前端欄位檢查：必填、兩次密碼一致、勾同意條款（2dd7f7a）
- ✅ 登入送出（2026/11/16）：`account/api.ts` 的 `login()` 比對 `mocks/user.ts`（email＋密碼，假資料密碼放明碼），成功 `auth.loginAs` 回首頁、失敗顯示「Email 或密碼錯誤」；測試帳號密碼都是 `demo1234`
- ✅ 註冊送出（2026/12/1）：`account/api.ts` 的 `register()`（假 `POST /auth/register`，api.md 2.1）查 ID／email 重複回 `'id_taken'`／`'email_taken'`，成功 push 進 `MOCK_USERS` 回 `null`；頁面重複時錯誤掛在該欄，成功 `auth.loginAs` 回首頁；⬜ 瀏覽器確認
- ℹ️ 重新整理會變回未登入：登入狀態只存在 Pinia，等後端給 token 再處理
- ⬜ `/register/google` Google 補填資料頁（features.md 1.1、ACC-03、ACC-04）

## 個人資料設定頁（2026/11/16 開始）

- ✅ 第 1 輪：`/me/profile`（`features/profile/routes.ts`、`ProfileSettingsPage.vue`，Figma 547:3017）；個人選單「個人資料設定」用 `to` 換頁並關選單；帳號 ID、email 唯讀，暱稱、簡介複製成草稿
- ✅ 照 Figma 先不放左側選單；features 可唯讀 import `useAuthStore`（structure.md 2.2、3.5）
- ✅ `FormInput` 新增 `requirement`（必填／選填小字）；表單提示小字改 `text-note`、與標籤對齊基線
- ✅ 登入記憶：`useAuthStore` 把帳號 ID 存 localStorage，重新整理會還原（後端好了改存 token）
- ✅ 第 2 輪 儲存變更（2026/11/17，瀏覽器確認完成）：暱稱必填檢查 → `profile/api.ts` 的 `updateProfile`（假 `PATCH /me/profile`）→ `auth.updateCurrentUser` 寫回登入者＋草稿換成存好的值 → `SavedToast` 2 秒（absolute 疊在頁面上方置中）
  - 結構例外補充：其他功能可以呼叫 `updateCurrentUser()` 寫回登入者（structure.md 2.2）
  - ℹ️ 重新整理會變回 `mocks/user.ts` 原值（假資料只在記憶體），等後端；先不用 localStorage 假裝存檔
- 🔄 第 3 輪 大頭照（2026/11/17，瀏覽器確認完成）
  - ✅ `AvatarUpload`：`image-url` 顯示照片、`select` 事件、右側「更換大頭貼」（有圖才出現）；外層改 div（按鈕不能包按鈕）
  - ✅ 選檔＋格式／5MB 檢查＋預覽（`createObjectURL`）；按「儲存變更」才和暱稱、簡介一起送（`ProfileChanges.avatar` 送檔案、`ProfileResult.avatar_url` 回網址）
  - ✅ header 頭像讀登入者：`UserMenu` 傳 `avatar-url` 給 `UserMenuButton`，存好後跟著換
  - ⬜ 正方形檢查：spec 已定（features.md 3.1），程式先不做；做法是 `createImageBitmap` 量長寬
  - ℹ️ 預覽網址沒有 `revokeObjectURL`，換圖多次會多佔記憶體，demo 先不處理
- ✅ 第 4 輪 刪除帳號燈箱（2026/11/18，瀏覽器確認完成）：`DeleteProfileLightbox` 兩層（Figma 545:2014 確認、545:2096 無法刪除）；按「確認刪除」才呼叫 `deleteAccount`（假 `DELETE /me`），有進行中案件或帳號鎖定就換無法刪除層；能刪就登出回首頁
  - 共用元件：`Lightbox` 加 `size="sm"`（寬 560、高度跟內容）；`Button` 加 `variant="danger"`（實心橘）
  - spec：features.md 3.1、acceptance CTR-02 改兩層流程；structure.md 2.2 例外補 `logOut()`（只限刪除帳號後）
  - ⬜ 「前往約稿管理」還沒接（`/me/orders` 已有，下一步接 `router.push('/me/orders')`）；假資料不會真的改 `account_status`
- ✅ 路由守衛（2026/12/1）：🔒 路由貼 `meta.requiresAuth`，`router/index.ts` 的 `beforeEach` 沒登入導到 `/login?redirect=原網址`，登入頁登入後導回；個人選單「登出」接上（登出→關選單→回首頁）；✅ 瀏覽器確認

## 約稿管理（2026/11/18 開始）

- ✅ 共用準備：`OptionButton` 搬到 `shared/` 並改成 generic（v-model 可綁精確字串型別）；新增 `shared/components/TabBar.vue`（token `--color-tab-active`）；`public/icons/store.svg`（第 4 輪未開通空狀態用）
- ✅ 第 1 輪 頁面骨架：`/me/orders`（`order/routes.ts`、`OrderManagementPage.vue`，Figma 559:2525）；個人選單「約稿管理」接上（`UserMenu` 第二組補 `@click`）；主頁籤記在網址 `?tab=commissioned|received`（computed get／set ＋ `router.replace`），子頁籤 `phase` 用 ref
- ✅ 第 2 輪 列表資料：`order/api.ts` 的 `fetchOrders(role, phase)`（假 `GET /orders`）依角色篩、依狀態分進行中／歷史、`created_at` 新到舊；`watch([tab, phase], …, { immediate: true })` 重拿
  - `Order` 補 `created_at`、`quote_amount` 改可 null（待報價沒有金額）；mocks 補到 8 筆（o_001～o_008，im_temp_id 兩種身分都有）
  - spec：features.md 3.7 寫進行中＝待報價／待付款／製作中，歷史＝三種終態
- ✅ 第 3 輪 卡片細節（程式完成，待瀏覽器確認）：對方暱稱／頭像、金額、時間列後半段（`timeInfoOf`）、右側按鈕或灰字（`actionOf`）
  - 新型別 `OrderListItem`（ORDER ＋ 雙方 USER 摘要 ＋ `payment_due_at` ＋ `current_stage`），mock `MOCK_ORDER_LIST`；api.md 寫進列表回應草案，**待和淳確認**
  - features.md 3.7 補案件卡右側規則表（Figma 只畫已委託｜進行中）；按鈕先不接換頁（報價、付款、討論牆頁還沒做）
  - ℹ️ 時間列連接符號用 `|`（彥廷決定，Figma 是 `・`）；子頁籤文字目前「已結案」，spec／Figma 是「歷史」，待彥廷決定
- ✅ 第 4 輪 空狀態（2026/11/19，程式完成，待瀏覽器確認）：列表區三選一 ①已接案＋未開通（隱藏子頁籤）②沒有案件 ③列表
  - 新共用元件 `shared/components/EmptyState.vue`（Figma 559:3152，圖示＋標題＋說明＋`#action`）
  - `order/api.ts` 的 `fetchIsCreator()` 讀 `store_approved`（之後改 `GET /me`），頁面 `onMounted` 問一次
  - ⬜ 「前往開通」等 `/me/activate` 做好再接；沒有案件的空狀態暫用商店圖示（Figma 沒畫）

## 接案設定（2026/11/19）

- ✅ 共用準備：`FormInput` 加 `maxlength`／`inputmode`／`labelHidden`；`SavedToast` 改成自己固定在視口上方中央（`position: fixed`），個人資料頁拿掉自己的定位
- ✅ 型別與假資料：`profile/types.ts`（`CreatorSettings`、`DepositPercent`、`LightStatus`，欄位照 FigJam CREATOR_PROFILE 表）；`mocks/creatorProfile.ts` 補齊 8 欄
- ✅ 第 1 輪 頁面骨架：`/me/settings`（`CreatorSettingsPage.vue`，Figma 1053:14412）；個人選單「接案設定」接上；`fetchCreatorSettings()`（假 `GET /me/creator-settings`），沒開通顯示 `EmptyState`
- ✅ 第 2 輪 表單與草稿：6 個草稿 ref、`resetDrafts()`（拿到設定後、取消變更）、`isDirty` 決定儲存鈕能不能按
- ✅ 第 3 輪 儲存（程式完成，待瀏覽器確認）：4 格檢查＋紅字；`updateCreatorSettings()`（假 `PATCH /me/creator-settings`），燈有改才呼叫 `updateAmiluLight()`（假 `PATCH /me/creator-settings/amilu-light`）；存好寫回、顯示提示 2 秒
  - ✅ 訂金選項畫面改「不收訂金（一次付清）」、說明改照 spec（資料值仍是 `無需先支付`）；Figma 待同步（data-model.md 6 第 15 項）
  - ⬜ `deposit_percent` 資料值要不要一起改名，待和淳確認
  - ⬜ 「前往開通」等 `/me/activate`

## 個人專頁（2026/11/20 開始，`/users/:userId`，Figma 569:3298，features.md 2.7）

- ✅ 第 1 塊 頁面＋路由：`explore/pages/UserProfilePage.vue`、`explore/routes.ts` 加 `users/:userId`；個人選單「個人專頁」接上（`UserMenu`、`userMenuItems`）
- ✅ 第 2 塊 資料：`fetchAuthorProfile(userId)`（假 `GET /users/{id}`）回 `ProfileAuthor`；`mocks/follow.ts`（FOLLOW，followers／following 即時計數）；`mocks/order.ts` 補 `rating_for_creator`、o_009／o_010
- ✅ 第 3 塊 上方個人資訊（待瀏覽器確認）：大頭照、暱稱＋接案狀態、@id、合作評分（半顆星用 clip-path）、簡介、追蹤數；載入中／查無此用戶兩種狀態
  - 合作評分規則寫進 features.md 2.7＋changelog
- 🔄 第 4 塊 頁籤（作品牆／可委託項目）：`TabBar` 已放上、點擊可切換
  - ⬜ 決定 `tab` 用網址版（現在，computed get/set）還是 `ref('works')` 簡單版
  - ⬜ 頁籤值 `commissions` 和 structure.md 3.5 的 `?tab=items` 統一
  - ✅ 下方依 `tab` 顯示作品牆／可委託項目（2026/11/22）
  - ⬜ 「＋ 上傳作品」按鈕：只有看自己的頁才出現（比對登入者 id 和 `userId`）
- 🟡 第 5 塊 卡片牆（2026/11/22，待瀏覽器確認）
  - ✅ `fetchProfileWorks`／`fetchProfileCommissionItems` 回 `ProfileCard`（封面、類型・用途；可委託項目多接「NT$ 1,500 起」）；`ProfileWorkCard` 用 grid 排（`minmax(0, 1fr)` 才會截斷長標題）
  - ✅ 0 件時各自顯示 EmptyState；找不到人／載入中不顯示頁籤與卡片
  - ✅ 作品卡開作品燈箱、可委託卡開委託商店燈箱並展開被點的那筆
  - ✅ 委託商店燈箱左側圖片打開時停在被點項目的第一張（`startIndex` → `LightboxLayout` → `ImageScrollList`，spec 2.6「預設定位」）
  - ✅ 委託商店燈箱左右連動（2026/11/23，spec 2.6）：右側點列 → 左側捲到該項目第一張；左側捲動 → 右側換選取（`scrollTargetId` 和 `selectedItemId` 分開，避免左側被拉回）。已知小漏洞：startIndex 沒變時（例如手動捲走後再點同一個項目）左側不會捲
  - ✅ 卡片右下「⋯」選單（2026/11/23，spec 2.7）：`CardMoreMenu`／`CardMoreMenuItem`（樣式照 UploadMenu）；只在自己的頁顯示；刪除先跳 `DeleteConfirmLightbox`
    - ✅ 「確認刪除」：`onConfirmDelete` 依 tab 刪作品或項目，再重抓兩面牆（第 4 件）
    - ✅ 「編輯」：`editingId`＋`closeUpload`，燈箱收到 `work-id`／`item-id` 就是編輯模式，打開時 `fetchWorkForEdit`／`fetchCommissionItemForEdit` 填回表單
  - 🔄 上傳燈箱（features.md 3.2、3.3；2026/11/25 彥廷兼做後端，API 缺口直接定進 api.md 5.9）
    - ✅ `UploadWorkLightbox`、`CommissionItemLightbox`（含 `ClassificationFields`、`TagInput`）；header 上傳選單、頭像選單、個人頁「上傳作品 +」（看 tab 開哪個）都接上
    - ✅ 第 1 件 一般作品新增能存：`NewWork`＋`createWork`（假 POST /works）；燈箱 `onSubmit`＋`isSubmitting`（try/finally）；頁面 `onUploaded` 關燈箱＋重抓兩面牆；⬜ 瀏覽器確認
    - ✅ 第 2 件 委託項目新增能存：`NewCommissionItem`＋`createCommissionItem`（假 POST /commission-items）；price 用 `Number()`、商用用 `=== 'true'` 轉；⬜ 瀏覽器確認（價格 800 → 卡片「NT$ 800 起」）
    - ✅ 第 3 件 編輯能存（2026/11/26）：`WorkChanges`／`CommissionItemChanges`＋`updateWork`／`updateCommissionItem`（假 PATCH，整份覆蓋）；圖片送 `kept_image_urls`（舊圖，照畫面順序）＋新的 `images`，seq_no 舊圖在前重編；兩個燈箱共用 `base` 物件；⬜ 瀏覽器確認
    - ✅ 第 4 件 刪除（2026/11/26）：`deleteWork`／`deleteCommissionItem` 放 `explore/api.ts`（呼叫的頁面在 explore），假 DELETE 真刪主表＋圖片列＋標籤列；`ORDER.item_id` 設空留 TODO（mock 訂單沒有這欄）；⬜ 瀏覽器確認
    - ⬜ header 送出後要重抓（AppHeader TODO）；未開通者導去開通流程（等開通頁）
- ⬜ 追蹤清單燈箱（features.md 2.8）、follow 按鈕（看別人的頁才有）

## 開通創作者模式（2026/11/27 開始，`/me/activate`，Figma 581:5741，features.md 3.4）

- ✅ 第 1 輪 頁面骨架：`profile/pages/ActivationPage.vue`＋路由 `me/activate`；麵包屑、`InfoBox`、`ActivationSteps`、底部「還有 N 個步驟未完成」＋「確認開通」（`remainingCount` 算，未完成就反灰）；版心同接案設定頁
- ✅ 第 2 輪 接 API：`CreatorOnboarding`＋`fetchCreatorOnboarding()`（假 `GET /me/creator-onboarding`，回應形狀定進 api.md 2.3）；Step1 讀 `phone_verified`、Step2 看有沒有 `CREATOR_PROFILE`、Step3 看有沒有自己的可委託項目；手機號碼遮成 `0912-***-678`；⬜ 瀏覽器確認（切 im_temp_id／painter_01／a_very_long… 三個身份）
- ✅ 第 3 輪 三顆步驟按鈕（2026/11/30）：`handleStepAction` 依 key 分流；Step3 開 `CommissionItemLightbox`，存好重抓（`loadOnboarding` 抽出來給 onMounted 和燈箱共用）；Step2 帶 `?from=activate` 去接案設定，存好 push 回來；Step1 去 `/verify-phone?from=activate`
  - ✅ 前置（2026/11/29）：接案設定頁沒開通也能填
  - ✅ 入口：個人選單「開通創作者模式」、約稿管理空狀態「前往開通」
  - ✅ 手機驗證頁 `account/pages/VerifyPhonePage.vue`（照 Figma 套 Default，`accountDefaultRoutes`）：`sendPhoneCode`／`confirmPhoneCode`（模擬碼存在 api.ts 最外層變數）、倒數 60 秒、成功 `updateCurrentUser` 寫回號碼與 `phone_verified`；spec 1.2、api.md 2.1、structure.md 3.5 已改
- ✅ 第 4 輪 確認開通（2026/11/30）：`confirmCreatorOnboarding()` 重用 `fetchCreatorOnboarding` 重新檢查三步驟，通過才把 `store_approved` 設 true；api.md 2.3 定出回應（200／409）
- ✅ 第 5 輪（2026/11/30）：`useAuthStore` 加 `isCreator`（loginAs 時讀）＋`markCreator()`（structure.md 2.2 例外）；開通成功頁 `ActivationDonePage.vue`（`/me/activate/done`，沒開通導回開通頁）；header 上傳「委託項目」未開通導去開通；已開通藏起選單開通按鈕、進 `/me/activate` 導到接案設定
  - ✅ 瀏覽器確認（2026/11/30）：用 `a_very_long_account_id_for_test` 從選單走完三步驟 → 確認開通 → 成功頁兩顆按鈕；`im_temp_id` 選單沒有開通按鈕、上傳委託項目開燈箱
  - ℹ️ 開通成功頁勾勾顏色用 `--color-icon-secondary`（Figma 是更淺的灰，沒有對應 token）；重新整理後 isCreator 回到假資料原值，等後端
  - ℹ️ 接案設定頁的「前往開通」已不存在（11/29 改成沒開通也能填），不用接
- 待改 spec：structure.md 3.5 寫這頁有「左側選單」，Figma 與接案設定頁都沒有，先照 Figma

## 委託申請頁（2026/12/2 開始，`/orders/new?item=:itemId` 🔒，Figma 593:6219，features.md 4.1）

Figma 畫面：甲方填寫 Desktop `593:6219`／Tablet `603:7426`／Mobile `605:8294`；項目展開 `593:6592`／`603:7701`／`605:8550`；第一次送出的手機驗證 `593:6800`。乙方報價在右邊一欄（`596:6687` 起），之後再做。

**已決定（2026/12/2）**

1. ✅ 自訂尺寸、年齡分級**要做**（照 features.md 4.1，Figma 第①區沒畫）。✅ FigJam 的 ORDER 已有 `canvas_orientation`、`custom_size`、`age_rating`、`spec_note`、`license_level`、`budget`、`expected_date`，不用新增欄位（2026/12/3 確認）
3. ✅ 第 1 輪 版面（2026/12/2）：路由 `orders/new`＋`order/pages/OrderApplyPage.vue`；五區卡片、右欄摘要（手機排在表單上面）、現成元件都放好，欄位綁頁面 ref；資料是假字，頁面裡標了各輪 TODO。`ImageUploadGrid` 加 `optional`（顯示選填）、`cover`（第一張要不要標封面）兩個選填 prop，燈箱照舊；✅ 瀏覽器確認
4. ✅ 第 2 輪 接資料（2026/12/2）：`order/api.ts` 的 `fetchApplyInfo`（假資料）、`ApplyInfo`／`ApplyItem` 型別；`CommissionItemSelect` 改成 `items`＋v-model；①④區和右欄讀真資料，換項目會跟著變，載入中／查無項目都有畫面；type-check 通過、✅ 瀏覽器確認。⑤總覽（`overviewRows`）還是假字，等總覽那輪換成 computed
5. ✅ 第 3 輪 `FormInput`（2026/12/3）：`type="unit"`（左側 NT$）、`type="date"`（原生日期欄＋月曆圖示，點整個框開選單）；預算有填要是大於 0 的整數；✅ 瀏覽器確認
   - 欄位小標集中到新元件 `shared/components/FieldLabel.vue`（一律 `text-small`＋必填／選填），`FormInput`、`FormTextarea`、`FormSelect`、`ImageUploadGrid` 和接案設定頁、個人資料頁、委託項目燈箱都改用它
6. ✅ 第 4 輪 不可商用鎖「個人」（2026/12/3）：`OptionButton` 加 `disabled`；換到不可商用的項目時，已選的「商業」改回「個人」；✅ 瀏覽器確認
7. ✅ 第 5 輪 ⑤總覽（2026/12/3）：`overviewRows` 改成 computed，「修改」捲回該區（區塊 id `apply-step-1`～`5`）；選填沒填的不顯示，說明沒填顯示「未填說明」、超過 20 字截斷；✅ 瀏覽器確認
8. ✅ 第 6 輪 右欄填寫進度（2026/12/3）：`updateCurrentStep` 聽 `scroll`，區塊頂端到視窗高度一半就算捲到，往回捲會變回灰色；平板以上右欄 `position: sticky`；手機右欄在表單上面，捲下去看不到進度，先不處理；✅ 瀏覽器確認
9. 🔄 第 7 輪 送出申請＋接入口（2026/12/3，程式完成、type-check 通過，⬜ 待瀏覽器確認）：`order/types.ts` 的 `NewOrder`／`CreateOrderResult`；`order/api.ts` 的 `createOrder`（假 `POST /orders`，api.md 2.4）；頁面 `canSubmit`、`onSubmit`（`confirm` → 送出 → `/me/orders`，失敗在按鈕下方顯示原因）；`CommissionShopLightbox` 的 `goApply` 帶選中的項目，沒選就帶第一個
   - 假資料只存約稿管理用得到的欄位；規格、參考圖等做委託詳情頁時再補。重新整理後新案件會消失
   - 委託詳情頁還沒有路由，送出後先去約稿管理；做好後改用回傳的 `order_id` 跳過去
10. 🔄 第 8 輪 草稿暫存（2026/12/5，程式完成、type-check 通過；規則見 features.md 4.1「草稿」）：裝 `idb-keyval`，草稿存 IndexedDB，參考圖的 `File` 也存得進去，重新整理不會消失
    - `order/types.ts` 的 `ApplyDraft`：存「表單現在的樣子」（預算、尺寸都是原本打的字串），和送出用的 `NewOrder` 分開；不含同意條款
    - `order/applyDraft.ts`：`saveApplyDraft`／`loadApplyDraft`／`clearApplyDraft`，key 是 `amilu:apply-draft:<user id>`，一個帳號一筆
    - 頁面：①～④欄位或項目改變，停止輸入 0.5 秒後存（`draftTimer`）；`canSaveDraft` 開關讓 `onMounted` 讀完草稿才開始存，避免空白表單蓋掉舊草稿
    - 打開申請頁：草稿是同一個項目 → `fillFormFromDraft` 填回（參考圖重新產生 blob 網址）；是別的項目 → `confirm`，確定刪草稿留在新項目、取消回到草稿那個項目（網址換回、重抓 `fetchApplyInfo`、填回）
    - 送出成功後先取消計時器再刪草稿；送出失敗草稿保留
    - ✅ 瀏覽器確認：自動存檔、同一個項目重新整理後填回
    - ⬜ 瀏覽器確認：換項目時的 confirm 兩條路（同一位創作者、不同創作者各一次）、送出後草稿被刪掉
11. ✅ 第 9 輪 ACC-06 手機驗證（2026/12/7，type-check 通過、✅ 瀏覽器確認：取消留在表單、按返回回 ⑤、驗證完重勾後送出；規則見 features.md 1.2、4.1，驗證完**不自動送出**）
    - 驗證頁從委託進來時，麵包屑改成「首頁／委託申請頁／手機驗證」
    - 組草稿抽成 `buildDraft()`，自動存檔和去驗證前立刻存共用
    - `createOrder` 加檢查：`phone_verified` 是 false 就回失敗（模擬後端 403）
    - `onSubmit`：沒驗證 → `confirm` 換成說明版文字 → 確定後 `clearTimeout(draftTimer)`、立刻 `await saveApplyDraft` → 去 `/verify-phone?from=order&item=項目ID`
    - `VerifyPhonePage`：`backTo` 加 `from=order` → 回 `/orders/new?item=項目ID`（目前只認 `activate`，其他回首頁）；`from=order` 時上方加 `InfoBox`
    - 回到申請頁：草稿照第 8 輪填回，捲到 ⑤ 確認區；同意條款要重勾，不自動送出（所以不需要 `&submit=1`，草稿格式不變）
    - 送出成功後清掉草稿（第 8 輪已做）
2. ✅ 第 0 輪 搬元件：`ImageUploadGrid`、`UserInfoBar`、`OpenStatusTag` 搬到 `shared/components/`，`UploadImage` 型別搬到 `shared/types/upload.ts`；type-check 通過

**元件盤點（2026/12/1，對照 Figma 圖層）**

- ✅ 直接用：`StepNumber`（步驟編號）、`OptionButton`（畫布方向、授權層級）、`FormTextarea`（補充說明，要確認有沒有「38 / 500 字」計數）、`FormCheckbox`（同意條款）、`Button`（我要委託）、`order/ApplyStepItem`（右欄填寫進度）
- 🔧 要先改：
  - ✅ `order/CommissionItemSelect`：改成頁面傳入這位創作者的項目，v-model 回傳選中的 item_id（第 2 輪）
  - ✅ `FormInput`：NT$ 單位欄（我的預算）、日期欄＋月曆圖示（預期收稿日期）（第 3 輪）
- 🆕 頁面裡直接寫（只有這頁用）：「唯讀」小標籤、授權條款摘要框、項目資訊三列（可參考 `order/AmountRow`）、第⑤區總覽列（區塊名＋摘要＋「修改」）、右欄委託項目摘要

**頁面流程**

1. 進入：委託商店燈箱點「我要委託」→ `/orders/new?item=項目ID`（`goApply`，第 7 輪接上）；沒登入由路由守衛先導去登入
2. 載入：從網址拿項目 ID → 拿項目、創作者設定（訂金比例、分段方案、修改次數）、同一創作者的其他項目（給「更換項目」）
3. 填寫中連動：換項目 → ①④區和右欄跟著換；項目不可商用 → ③只能選個人；⑤總覽由①～④即時算，「修改」捲回該區；捲動時右欄進度亮起
4. 按「我要委託」：檢查（必填只有授權層級、同意條款）→ 瀏覽器 `confirm` → 自己的項目擋下（ACC-07）→ 沒手機驗證先去 `/verify-phone`，驗證完**直接送出不用重填**（ACC-06）→ 建立訂單「待乙方報價」並複製契約快照（標題、說明、圖片、訂金比例、修改次數、分段方案）→ 前往委託詳情頁
5. 最難是 ACC-06：離開去驗證時要暫存填好的內容，建議放最後一輪

## 案件頁「待乙方報價」（2026/12/7 開始，`/orders/:orderId` 🔒，features.md 4.2）

Figma：甲方 `595:6510`、乙方填報價 `596:6687`、乙方三點分段 `596:6944`、乙方已報價 `596:7131`（Tablet `603:8118` 起、Mobile `606:8484` 起）。甲方收到報價 `596:7362` 是付款流程，之後再做。

現成元件：`ScheduleCard`（三種樣子都有，訂金已無條件捨去）、`StageDeadlineRow`、`AmountRow`、`OrderStatusTag`、`OrderFloatingButton`、`shared/UserInfoBar`。

1. ✅ 第 0 輪 spec（2026/12/7）：features.md 4.2 補畫面與規則；api.md 定 `GET /orders/{id}`、`POST /orders/{id}/quote`；Figma 待同步記 data-model.md 第 6 節 #18
   - 決定：創作者報價加同意勾選（Figma 沒畫）；日期全部必填、開始日期不早於今天、依序不倒退；最終報價大於 0 的整數；排程方式顯示「三點分段製程」
2. ✅ 第 1 輪 路由、型別、假資料（2026/12/9 完成）
   1. ✅ 型別（2026/12/7）：`OrderApplication`（案件頁比卡片多的欄位）、`OrderDetail`（＝`Order`＋`OrderApplication`＋雙方＋階段，`fetchOrderDetail` 回傳）；`types.ts` 每個型別上方改標【輸入】【輸出】【零件】【選項】【本機】
      - 決定維持拆開：`GET /orders` 不回申請內容，併進 `Order` 會讓列表型別和 API 對不上；假資料分兩處存只是暫時，接後端時 mock 整個刪掉
   2. ✅（2026/12/8）`mocks/order.ts` 最下面加 `MOCK_ORDER_APPLICATIONS: Record<string, OrderApplication>`，填 `o_004`（Figma 595:6510：直式、全年齡、個人、預算 2000、期望 2026-11-30、訂金快照 `'30%'`、參考圖 `gameArt`／`characterArt`、開工完工日 null）；另補 `o_011`（創作者 `moon_sketch` 接案中、甲方 `im_temp_id`，橫式、商業、預算 3500），因為 `o_004` 的創作者 `painter_01` 沒開通也沒項目，申請流程做不出這筆，只能拿來測「暫不接案」
   3. ✅ `api.ts` 加 `fetchOrderDetail(orderId)`：從 `MOCK_ORDER_LIST` 找訂單、從 `MOCK_ORDER_APPLICATIONS` 找另一半；任一沒有、或登入者不是雙方之一 → `null`；回傳 `{ ...order, ...application, stages: [] }`；`creator` 另外帶 `is_open`（Amilu 燈，手動開放＋有項目＋已開通，data-model.md 5.1，`OrderDetail.creator` 型別同步加欄位）
   4. ✅ `createOrder` push 之後補寫 `MOCK_ORDER_APPLICATIONS[orderId]`：圖片 `URL.createObjectURL`、說明快照取 `item.description`、訂金快照取創作者 `deposit_percent`、開工完工日 null
   5. ✅ 路由 `orders/:orderId`（name `order-detail`，requiresAuth）＋`OrderDetailPage.vue` 骨架：載入中、找不到、標題與狀態、`viewerRole`（甲方／乙方）
   6. ✅（2026/12/9，彥廷自己改）申請頁送出成功改跳 `/orders/${result.order_id}`（`OrderApplyPage.vue` `onSubmit`）
   7. ✅（2026/12/9）type-check 通過、瀏覽器五項確認：`im_temp_id`、`painter_01` 看得到 `/orders/o_004`，`moon_sketch` 看不到；`/orders/abc` 顯示找不到；新送出一筆申請會跳到它的案件頁
3. 🔄 第 2 輪 左欄（雙方相同、唯讀）（2026/12/8，程式完成、type-check 通過，⬜ 待瀏覽器確認）：標題＋狀態標籤、規格表、同意紀錄、補充說明、參考圖，樣式照 Figma 595:6510
   - `FormCheckbox` 加 `disabled`（反灰、不能點）；同意紀錄用 `:model-value="true" disabled`
   - 參考圖縮圖點開 `ImagePreview`；`ImagePreview` 補了用法註解
   - ⬜ 手機／平板版還沒做；✅ 誤 import 的 `StepStatusTag` 已刪（2026/12/9）
4. ✅ 第 3 輪 右欄唯讀（2026/12/9 完成，版面經彥廷瀏覽器確認）：對方小卡、`ScheduleCard` 唯讀（甲方「確認中」）、按鈕；`ScheduleCard` 補「不收訂金」
   - ✅ 對方小卡（2026/12/8，⬜ 待瀏覽器確認）：`otherUser` computed、`UserInfoBar`、Follow／查看專頁；對方是創作者才顯示 `OpenStatusTag`
   - ✅ 小卡「查看專頁」接 `/users/${otherUser.id}`（2026/12/9，type-check 通過、彥廷瀏覽器確認）；⬜ `Button size="sm"` 字級可能和 Figma（14px）不同
   - ⬜ 第 4 輪做報價表單時決定：乙方填一半點「查看專頁」要不要擋（`onBeforeRouteLeave` confirm／新分頁開／不處理）；決定後寫進 features.md 4.2＋changelog
   - ✅ `ScheduleCard` 唯讀版接上（2026/12/9，type-check 通過）：`quote_amount`、`work_start_date ?? ''`、`deadlines`（computed，`order.stages` 清單轉成 `{ stage_no: deadline }`）、`stage_plan_snapshot`、`depositPercent`（computed，`'30%'`→30、`'50%'`→50、`'無需先支付'`→0）；⬜ 瀏覽器確認
   - ✅ 第 4 輪已加回 `:editable`：`viewerRole === '乙方' && order.status === 'awaiting-quote'`
   - ✅ 操作按鈕（甲方「等待對方確認中」反灰＋「取消委託申請」，`v-if="viewerRole === '甲方'"`）；「取消委託申請」還沒接燈箱（4.8）；樣式 `.layout`／`.info-column`（右欄 300／420 照申請頁，Figma 未對）／`.action-buttons` 補好
   - ⬜ 按鈕目前是兩組 `v-if`（甲方、乙方待報價）；做到「待甲方付款」再多一組時，改成 computed（身份＋狀態算出清單、模板 v-for）
5. 🔄 第 4 輪 創作者填報價（2026/12/9，彥廷引導模式自己寫，程式完成、type-check 通過，⬜ 待瀏覽器確認）
   - 草稿 `quote`／`startDate`／`deadlinesDraft`，`onMounted` 從訂單抄初始值；`ScheduleCard` 改 `v-model`
   - `quoteError`（必填、大於 0、整數）、`stageNos`、`dateError`（全部必填、依序不倒退、開始不早於今天，`todayString()` 用本地時間）
   - 同意勾選 `agreed`＋`FormCheckbox`，位置定為排程卡下方、送出正上方（spec 4.2＋changelog 12/9）
   - `canSubmit` ＝ 兩個錯誤都是 `''` 且已勾；乙方按鈕「確認並送出」（`:disabled="!canSubmit"`，還沒接點擊）＋「取消委託」（還沒接 4.8 燈箱）
   - ✅ 紅字顯示：排程卡下方兩個 `<p class="text-note submit-error">`（`quoteError`、`dateError`），樣式 `.submit-error` 紅字
   - ✅（2026/12/10）紅字改放進 `ScheduleCard` 的插槽，外層 `<div class="error-content">` 加 `v-if`：乙方 && 待報價 && (報價有錯 || 日期有錯)；甲方看不到、沒錯時不留空白
   - ℹ️ 一進頁面還沒填就會出現紅字（欄位都空）；按鈕反灰時紅字是唯一提示，先這樣
   - ✅ 日曆擋過去的日期：`StageDeadlineRow` 加選填 prop `minDate`（接 `<input type="date" :min>`），`ScheduleCard` 加選填 `minDate` 往下傳，頁面傳 `:minDate="todayString()"`；原生框藏起來只能用日曆選，所以 `min` 擋得住；`dateError` 仍保留當第二道檢查
   - ✅（2026/12/10）每個階段的日曆 `min` 對齊前一列：`ScheduleCard` 的 `previousDate(index)`，`:min-date="previousDate(index) || minDate"`；前一列沒選時 `:disabled` 鎖住（`StageDeadlineRow` 加 `disabled` prop），只能由上往下選
   - ✅（2026/12/10）頁面傳 prop 統一成 `:min-date`
   - ✅（2026/12/10）focus 外框定案：新增 token `--color-input-focus`（＝orange-30），全站文字輸入框統一（FormInput、FormTextarea、SearchBar、ChatRoom、報價框）；spec design-spec＋changelog 已記。報價框 placeholder 用 `--color-placeholder`
   - ⬜ 瀏覽器確認（`moon_sketch` 進 `/orders/o_011`，約稿管理還沒有入口要直接打網址）：日期與報價全對＋勾同意 → 按鈕亮；報價 0／1500.5、日期倒退 → 反灰＋紅字；日曆選不到今天以前；`im_temp_id` 看同一頁沒有勾選、沒有紅字
   - ✅（2026/12/10）版面與樣式：手機版對方小卡排最上（`.info-column` 手機 `display: contents`＋小卡 `order: -1`）；平板以上左欄白底 `align-self: stretch` 撐到底；`UserInfoBar` 在這頁用 `:deep` 調大（手機 60px 頭像）；紅字改用 `ScheduleCard` 插槽放進卡片底部
   - ✅（2026/12/10）題外：footer 字級各升一級（`text-small`／`text-note`），拿掉自訂 8px
6. 🔄 第 5 輪 送出報價（2026/12/10，彥廷引導模式自己寫，type-check 通過）
   - ✅ 型別：`NewQuote`（【輸入】`quote_amount`、`work_start_date`、`stages[]`；截稿日＝最後一階段，不另送）、`SubmitQuoteResult`（`{ ok: true }｜{ ok: false; message }`）
   - ✅ 假資料 `mocks/order.ts` 加 `MOCK_ORDER_DETAIL_STAGES`（用 order_id 存階段交稿日，一開始空的）
   - ✅ `api.ts` 加 `submitQuote(orderId, data)`：沒登入／找不到／不是創作者／狀態不是待報價 → 回失敗訊息；通過就改 `quote_amount`、`status = 'awaiting-payment'`、開始與截稿日、存階段
   - ✅ `fetchOrderDetail` 的 `stages` 改讀 `MOCK_ORDER_DETAIL_STAGES[orderId] ?? []`
   - ✅ 頁面 `buildQuote()`（`stageNos.map` 把 `deadlinesDraft` 物件轉成陣列）、`submitError`、`onSubmit()`（`canSubmit` 防線 → `confirm` → `submitQuote` → 失敗存訊息／成功重讀訂單）
   - ✅（2026/12/11）「確認並送出」接 `@click="onSubmit()"`；`submitError` 顯示在乙方按鈕下方（`v-if`＋`.submit-error`），type-check 通過
   - ⬜ 送出後畫面：狀態變「待甲方付款」，乙方要看到唯讀排程卡＋「等待對方確認中」（反灰）＋「取消委託」（features.md 4.2 最後一點）；目前兩組按鈕的 `v-if` 都只看 `awaiting-quote`，送出後乙方會沒有按鈕，要補一組或改成 computed（見第 3 輪那條 ⬜）
   - ✅（2026/12/11 彥廷確認）瀏覽器確認（`moon_sketch` 進 `/orders/o_011`）：送出 → confirm → 卡片變唯讀、日期與金額還在；重新整理後回到待報價（假資料不保存，正常）
7. ✅ 第 6 輪 取消委託（features.md 4.8，2026/12/11 開始，彥廷引導模式自己寫）
   - ✅ 第 5 輪補：乙方「待甲方付款」按鈕組（反灰「等待對方確認中」＋「取消委託」）、三組按鈕上方加流程註解
   - ✅ spec：api.md 補 `POST /orders/{id}/cancel` 請求（`cancel_reason` 去頭尾空白 1～250 字）與失敗碼；changelog 12/11
   - ✅ 型別與 api：`OrderApplication` 加 `cancel_reason`、`CancelOrderResult`、`cancelOrder(orderId, reason)`（雙方都能取消、狀態限待報價／待付款），type-check 通過
   - ✅ 燈箱元件 `CancelOrderLightbox`（emit `submit` 帶原因，不自己呼叫 API）；`FormTextarea` 加 `placeholder` prop、全站改不能拉伸（min-height 160）；playground 有預覽
   - ✅ 案件頁三顆取消按鈕共用一個燈箱，`onCancel(reason)`：成功跳通知頁，失敗關燈箱＋顯示訊息＋重讀訂單；不另跳 confirm（spec 沒有）
   - ✅ 取消通知頁 `OrderCancelledPage`＋路由 `order-cancelled`：訂單不是 `cancelled` 就 `replace` 回案件頁，`isReady` 確認後才顯示（2026/12/11 瀏覽器確認）
8. 🔄 第 7 輪 甲方付款（features.md 4.3，2026/12/11 開始，彥廷引導模式自己寫）
   - ✅ ① 案件頁甲方按鈕依狀態拆兩組（待乙方報價／待甲方付款「前往付款」＋「取消委託申請」）
   - ✅ ② spec：`confirm-quote` 併入 `payment/plan`；無訂金只給一次付清；「前往付款」已送方案就到 transfer 頁；Figma 596:7362 待同步（data-model #19）
   - ✅ ③-1 資料層（2026/12/11，type-check 通過）：型別 `PaymentPlan`、`PaymentInfo`、`SubmitPaymentPlanResult`；`MOCK_PAYMENTS`（一開始是空的，`submitPaymentPlan` 寫入，重新整理消失）；`submitPaymentPlan`（擋：沒登入／找不到／不是委託人／狀態不對／已建立過／無訂金卻選先付訂金；先付訂金＝報價×比例無條件捨去，一次付清＝報價；期限＋3 天，同時寫 `payment_due_at`）；`fetchPayment`（只有委託人拿得到）
   - ✅ ③-2 付款資訊頁（2026/12/12 瀏覽器確認）：路由 `order-payment`（`/orders/:orderId/payment`）＋`OrderPaymentPage` 骨架；onMounted 擋人（沒登入／找不到／不是委託人／不是待付款／`fetchPayment` 有資料＝已送出過）一律 `replace` 回案件頁，通過才 `isReady`；已送出過那條目前併在同一個 if，④ 做好後拆出來改導 `/payment/transfer`
   - ✅ 約稿管理卡片按鈕接 `@click`：一律先進案件頁（之前整站沒有入口能點進案件頁，只能打網址，一重新整理假資料就還原）
   - ℹ️ o_006 沒有 `MOCK_ORDER_APPLICATIONS`，`fetchOrderDetail` 回 null，其實進不去付款頁（之前記成進得去是誤判）；④ 要測已送出狀態時再決定要不要補
   - ✅ ③-3 付款資訊頁畫面（2026/12/12，彥廷引導模式自己寫，type-check 通過、瀏覽器確認）
     - 麵包屑一律顯示、InfoBox、付款人資訊（讀 `auth.currentUser`：暱稱、手機、email；能進這頁的一定是委託人＝登入者）
     - 金額全由 computed 算：`quote`（`?? 0`）、`depositPercent`、`depositNumber`（公式同 `submitPaymentPlan`）、`restNumber`、`payAmountText`（跟著選的方案變，沒選顯示 —）
     - 方案卡 `value` 用 `PaymentPlan` 字串（`先付訂金`／`一次付清`）；無訂金只放一張唯讀卡，onMounted 寫入 order 後直接設 `plan = '一次付清'`
     - 付款方式 `OptionButton`（只有 ATM，預設選好）＋付款步驟 `<ol>`；勾同意＋`canSubmit`；`onSubmit` → `submitPaymentPlan` → 失敗按鈕下方紅字、成功 `replace` 回案件頁（④ 做好改去 transfer 頁）
     - 樣式沿用委託申請頁數值，付款頁 Figma 還沒對過；方案卡手機上下排、平板以上並排
     - 瀏覽器確認：兩張卡可選、總額跟著變、沒勾同意按鈕反灰；送出後再按「前往付款」被導回案件頁（已送出過的擋人有效）；o_013 唯讀單張卡
   - ✅ `PaymentPlanCard` 唯讀（`disabled?`）：沒有單選圈、不算已選（`isSelected` 含 `!disabled`）、不能點、沒 hover、灰底；note 未選灰字、選了橘字
   - ✅ 假資料 `o_013`：`im_temp_id` 委託、待甲方付款、無需先支付、報價 1200、三點分段（日期已填），測唯讀卡用，不用先切身份報價
   - ℹ️ 測試注意：`/dev/components` 站內沒有連結，切身份一定要重新載入，假訂單資料會還原；跨身份流程改用一開始就在目標狀態的假資料
   - ⬜ `_tokens.scss` 的 `--color-accent-muted` 改成 neutral-500（原 base-500），也影響 LoginPage、RegisterPage、StepNumber、DividerWithText，待瀏覽器確認這四處顏色
   - 🔄 ④ 請前往完成付款頁（2026/12/14 開始，彥廷引導模式自己寫）
     - ✅ spec（2026/12/14）：拿掉付款／補款／補付三處「通知已○○」與 `PAYMENT.status` 已通知待確認；委託成立頁、逾期取消頁改為一次頁（甲乙各看一次）；新表 `ORDER_NOTICE_SEEN`（data-model #20 FigJam 待同步）；api.md `actions` 只剩 `simulate_paid`、新增 `seen_notices`／`POST notices/{type}/seen`；changelog 12/14
     - ✅ 程式跟著清：`PaymentStatus` 列全部 6 個、`top-up-pending-confirm` 從 types／statusLabel／playground 拿掉
     - ✅ 資料層（2026/12/14，type-check 通過）：型別 `PaymentStatus`、`NoticeOnceType`、`UserSeenType`、`SubmitSimulatePaymentResult`；mock `MOCK_PAGE_SEEN`；api `submitSimulatePayment`、`userHaveSeen`（只讀）、`addHaveSeen`（一次頁打開時寫）
     - ✅ 路由 `order-transfer`（`/orders/:orderId/payment/transfer`）；付款資訊頁已送出過方案、送出成功都 `replace` 到 transfer 頁；`OrderTransferPage` onMounted 擋人（登入 → 案件／委託人／待付款 → 沒方案送去付款資訊頁）（2026/12/14，type-check 通過）
     - ✅ transfer 頁畫面（Claude 建，2026/12/14）：五項資料、`formatDateTime`（換當地時區）、Button `variant="demo"`＋token `--color-button-demo`；按鈕：前往約稿管理（push）、模擬入帳 → `submitSimulatePayment` → 失敗紅字、成功 replace 到委託成立頁
     - ✅ 委託成立頁 `OrderEstablishedPage`（Claude 建）＋路由 `order-established`（`/orders/:orderId/established`，structure.md 已補）：擋人（當事人＋製作中）→ `addHaveSeen('委託成立')` → 顯示；文案分甲乙
     - ✅ 瀏覽器確認 transfer 頁與委託成立頁（2026/12/14）
     - ✅（2026/12/15）確認逾期取消共用 `/cancelled`（照 structure.md 3.5），刪掉 12/15 新增的 `/failed` 路由與 `OrderfailedPage`
     - ✅（2026/12/15）mock `o_014`：`im_temp_id` 委託、`moon_sketch` 接、已取消、`cancel_reason: null`（＝逾期）、三點分段、日期已填
     - ✅（2026/12/15，type-check 通過）`OrderCancelledPage` 分手動／逾期兩版：`isExpired`（`cancel_reason` 空＝逾期）＋`<template v-if>`／`v-else` 換標題與說明（文案寫進 features.md 4.3＋changelog 12/15）；逾期版 `addHaveSeen('付款逾期取消')`
     - ✅（2026/12/15，type-check 通過）案件頁 onMounted 轉一次頁：已取消＋`cancel_reason` 空＋沒看過 → `/cancelled`；製作中＋沒看過「委託成立」→ `/established`；都用 `replace`＋`return`
     - ℹ️ 製作中的假訂單（o_001、o_002、o_007）都沒有 `MOCK_ORDER_APPLICATIONS`，`fetchOrderDetail` 回 null，轉委託成立頁這條目前測不到；切身份會重新載入、假資料還原，也沒辦法「甲方模擬入帳後換乙方點進來」
     - ✅（2026/12/15）約稿管理已取消卡片加次要「查看結案」（features.md 3.7＋changelog）；瀏覽器確認逾期流程四項正常（轉通知頁、看過不再轉、上一頁不回轉、手動取消仍原版）
     - ℹ️ 製作中＝同一個案件頁顯示委託討論牆，詳情收進左側「委託項目檢視」，不另開路由；製作中的暫時佔位按鈕不做，下一輪直接做討論牆（12/14 決定）
     - 🔄 引導改提問模式（彥廷 12/14 要求）：✅ 已取消看 `cancel_reason` 是不是 null 分辨逾期（寫進 data-model 4.4）；下一階段：資料層（型別、mock、api）
     - ⬜ A 型別 B api C 路由 D 付款資訊頁改導向 E transfer 頁擋人 F 畫面 G 三顆按鈕 H 案件頁等待按鈕 I 瀏覽器確認（步驟見引導面板「目前引導」）
   - ✅ ⑤ 付款逾期通知（共用 OrderCancelledPage，2026/12/15）
9. ⬜ 之後：平板／手機版（手機「委託資訊展開」）、聊天室浮動按鈕

## 委託討論牆（2026/12/16 開始，同 `/orders/:orderId`，features.md 4.4）

製作中＝同一個案件頁換成討論牆版面（12/14 決定）。元件大多已做好：`OrderSidePanel`、`DiscussionTitleBar`、`DiscussionPostContent`、`DiscussionEmptyState`、`StageProgress`、`UploadStageInfo`。

輪次規劃：0 資料層 → 1 案件頁換版面（左欄 `OrderSidePanel`＋右欄、切換「委託討論牆／委託項目檢視」）→ 2 貼文列表（操作列、空狀態、點圖預覽）→ 3 委託人確認該階段 → 4 創作者上傳燈箱。之後：只付訂金（確認收稿、前往補款、等待補款卡）、終止合作、結案畫面。

1. ✅ 第 0 輪 資料層（2026/12/16～12/22，彥廷提問引導自己寫）
   - 起因：製作中的假訂單 o_001、o_002、o_007 沒有 `MOCK_ORDER_APPLICATIONS`，`fetchOrderDetail` 回 null；`OrderDetail.stages` 只有 `stage_no`、`deadline`，缺確認狀態、上傳時間、圖片
   - ℹ️ 階段的一生：報價時一次建好 3／5 列（未確認、`submitted_at` null、沒圖）→ 上傳＝那列更新 `submitted_at`＋圖片（不新增列）→ 委託人確認＝那列改已確認，下一列變目前階段
   - ℹ️ 資料路線：① mock 表（變數本身就是表）→ ② `fetchOrderDetail` 用 `order_id` 湊成一包 → ③ 頁面 computed 算衍生值 → ④ 元件只畫
   - ✅ A 設計結論：
     - 目前階段不存，`find` 第一個未確認的列（後端依 `stage_no` 排好回傳；`sort` 會改原陣列）；全部已確認＝已完成；已終止看 `status`
     - 有沒有上傳看 `submitted_at`，牆上只畫有上傳的階段
     - 圖片另一張表 `ORDER_STAGE_IMAGE`（一個欄位只能放一個值；1～5 張、兩個網址）；回傳時圖片掛在各階段底下 `images`
     - 製作中牆上只用 `draft_url`；`final_url` 不回傳，下載等結案輪
   - ✅ B 型別（type-check 有 14 個預期錯誤，C、D 補完會消）：`OrderStage` 加 `submitted_at: string | null`；新增 `OrderStageImage`（`stage_id`、`seq_no`、`draft_url`、`final_url`）；`OrderDetail.stages` 改 `(Pick<OrderStage, 'stage_no' | 'deadline' | 'confirm_status' | 'submitted_at'> & { images: string[] })[]`
   - ✅ C 假資料（2026/12/22）
     - ✅ 合併成 `MOCK_ORDER_STAGES`（三個 `MOCK_STAGES_*` 用 `...` 展開；零件留著給 playground）；補了 o_007（`o_007_01`～`05`）、o_013、o_014 的列，全部列補 `submitted_at`
     - ✅ `MOCK_ORDER_LIST` 的 `current_stage` 改由 `toCurrentStage(order)` 從階段表算：不是製作中 → null；`find` 同訂單第一個未確認，找不到 → null。`CURRENT_STAGE` 已刪（算出結果與原手打值相同）
     - ✅ 假資料（Claude 直接填）：o_001、o_002、o_007 的 `MOCK_ORDER_APPLICATIONS`；稿件圖片表 `MOCK_ORDER_STAGE_IMAGES`（o_002、o_003、o_007 已上傳的階段）；o_002 精稿＝已上傳未確認，o_001 全未上傳（測空狀態）
     - ✅ 刪 `MOCK_ORDER_DETAIL_STAGES`，`submitQuote` 用 `map` 補滿 6 格後 `push` 進 `MOCK_ORDER_STAGES`
   - ✅ D `fetchOrderDetail`：`filter` 出這筆訂單的階段，每列 `map` 加 `images`（圖片表 `filter` 同 `stage_id` → 只留 `draft_url`）；type-check 0 錯誤（2026/12/22）。✅ api.md 已補 stages 欄位（changelog 12/22）
   - ℹ️ 12/16 彥廷反映脈絡跟不上：題目在「表、變數、型別、回傳形狀」之間跳太多層。12/22 起每步先畫流向圖（個人 skill `/map`），效果較好
   - ℹ️ 12/22 收尾：下次開始的方式（彥廷要求）
     - 先提示目前在處理哪一部分：第 0 輪資料層已完成（`fetchOrderDetail` 能回傳各階段＋圖片），接下來是**第 1 輪「案件頁換成討論牆版面」**（元件層）
     - 再用問的，讓彥廷自己說下一步：① 這一輪做完畫面要多出什麼？② 那個畫面要的資料，型別在哪、從哪個 api 函式拿？③ 資料拿得到嗎（拿不到→資料層，拿得到→頁面／元件）
     - 每次結束時，彥廷用自己的話在這裡寫兩三行「今天做了什麼、下一步是什麼」

## 預定

- ✅ header 上傳圖示打開上傳選單（`UploadMenu`，2026/11/16）：一般貼文／委託項目，和頭像選單共用 `UPLOAD_ITEMS`；點選項目前只關選單，等上傳頁路由

- 🟡 作品展示燈箱（features.md 2.5，`WorkLightbox`）：已接首頁卡片，待瀏覽器確認；還沒做「我要委託」、點頭像看完整專頁
- 🟡 委託商店燈箱（features.md 2.6，`CommissionShopLightbox`）：已接首頁可委託卡片與作品燈箱的「查看可委託項目」，待瀏覽器確認；「我要委託」已接申請頁（2026/12/3）
- 燈箱共用：外框 `shared/components/Lightbox.vue`（黑底、✕、Esc、背景不捲動）、左右版型 `explore/components/LightboxLayout.vue`；手機版上圖下文是前端自訂（Figma 只有桌機）
- 燈箱圖片捲動方向（2026/11/16 彥廷決定）：手機**橫向**左右滑、對齊左緣；平板以上垂直、捲軸放左側。spec 2.5 與 changelog 已同步
- mock 補了 `USER.bio`、`mocks/creatorProfile.ts`（`light_status`、`store_approved`）、w_001／w_003 多張圖

---

## 做到再處理

- 「忘記密碼？」：spec 沒有這個流程、也沒有網址，目前是純文字，要跟後端確認做不做
- 「服務條款與隱私權政策」連結：條款頁還沒有，註冊頁目前只有底線
- 個人中心外框（左側選單＋右邊內容）：Figma 547:3017 沒畫，`/me/profile` 先不放；做第二個個人中心頁（接案設定）時決定
- 申請委託的參考圖（`ImageUploadSlot`）要補「點圖開預覽」
- 頁尾與 header 的連結（瞭解網站、上傳、頁尾導覽、社群）：目前都沒接，等頁面路由。header Logo 已接（2026/11/16）：回首頁；已在首頁時 `DefaultLayout` 改 `RouterView` 的 key 重建首頁（登入狀態保留）
- 搜尋列和 Figma 的小差異：提示字（程式「輸入搜尋關鍵字」／Figma「輸入關鍵字搜尋」）、放大鏡和字的間距（程式 4／Figma 14）
- 欄位表試算表還有 3 處 `CREATOR_PROFILE.creator_id` 沒改成 `user_id`（COMMISSION_ITEM、ORDER 的外來鍵欄，ORDER.creator_id 那列）
- 首頁自訂標籤列要顯示哪些標籤（熱門前 N 個／固定清單／跟著牆上作品）：spec 2.4 沒寫、api.md 沒有對應 API，目前寫死在 `mocks/tag.ts`，要跟後端討論
- features.md 4.4 的「確認收稿」「前往補款」Figma 貼文裡沒有，做討論牆時確認放哪
