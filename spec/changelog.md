# Amilu 修改紀錄

> 規則改過什麼、什麼時候改的。新的在上面。
> 2026/11/9 把舊紀錄濃縮成摘要，完整原文用 `git show 4109e43:spec/changelog.md` 查。2026/10/7 以前的紀錄來自 --Amilu repo 的 `討論紀錄/amilu_討論總結.md`。

## 2026/12/26

- 委託討論牆（features.md 4.4、acceptance ORD-08）：補上窄螢幕的規則。1024px 以下頁面只顯示討論牆，案件資訊、委託項目檢視、申請終止合作收進燈箱一次顯示，不用選單切換。理由：在燈箱裡切換，換的卻是燈箱後面的內容，使用者看不到變化。「委託項目檢視」不重複顯示項目標題。
- 案件頁（features.md 4.2）：補充規格說明沒填時顯示「委託人並未提供文字敘述」，不再整列隱藏。理由：讓對方確定是沒填，不是沒載入。
- 契約快照（features.md 3.3、4.4，order-lifecycle 五，data-model.md 2.3、3.3、4.1、第 6 節 #21，api.md 4.1，acceptance ORD-24）：項目範例圖片不再快照，拿掉表 `ORDER_ITEM_SNAPSHOT_IMAGE`。理由：Figma「委託項目檢視」沒有這個內容，快照了也沒有畫面會用到；標題、說明仍快照。

## 2026/12/22

- API（api.md 2.4）：`GET /orders/{id}` 的 `stages[]` 補上委託討論牆要的欄位：`confirm_status`、`submitted_at`、`images[]`（只帶 `draft_url`，製作中不回傳 `final_url`），依 `stage_no` 排序。

## 2026/12/15

- 約稿管理（features.md 3.7）：已取消的卡片從灰字「委託已取消」改成次要按鈕「查看結案」，進唯讀案件頁。理由：逾期通知是「第一次點進案件時」出現，沒有入口就看不到；按鈕文字和已完成、已終止統一，終態一律叫「查看結案」（「委託」聽起來像還沒結束）。
- 付款（features.md 4.3）：付款逾期取消通知頁確定和手動取消共用 `/cancelled`（不另開頁），補上文案（甲乙共用一版）。

## 2026/12/14

- 網址（structure.md 3.5）：新增委託成立頁 `/orders/:orderId/established`。
- 視覺（design-spec.md 色彩表）：新增 demo 專用按鈕（灰色虛線框，`Button variant="demo"`），token `--color-button-demo`（neutral/500），用在請前往完成付款頁「模擬入帳」。
- 付款（features.md 4.3、4.4，order-lifecycle 三、四，acceptance）：拿掉「通知已付款」「通知已補款」「通知已補付」三處按鈕與 `PAYMENT.status`「已通知待確認」。理由：ATM 虛擬帳號由銀行自動回報入帳；有通知按鈕時，沒匯款先按通知會讓付款卡在中間狀態、逃過逾期取消。「已補款待確認」狀態跟著消失。
- 付款（features.md 4.3）：原「沒有付款成功頁」改成**委託成立頁**（一次頁）：甲乙各自第一次點進案件時看到一次，文案分兩版；付款逾期取消通知頁也改為一次頁。
- 資料（data-model.md 4.4）：已取消的訂單，`cancel_reason` 空值＝付款逾期由系統取消，有值＝有人按取消。
- 資料（data-model.md 2.3、3.3、5.2、第 6 節 #20）：新增 `ORDER_NOTICE_SEEN`（`order_id`＋`user_id`＋`notice_type`，`seen_at`）記誰看過哪個一次頁；畫面狀態不放 ORDER。
- API（api.md 2.4、4.2）：`payment`／`topup`／`settlement-due` 的 `actions` 只剩 `simulate_paid`；補 `GET /orders/{id}/payment` 回應（含 `status`）與 `payment/actions` 失敗碼；`GET /orders/{id}` 多帶 `seen_notices`，新增 `POST /orders/{id}/notices/{notice_type}/seen`。

## 2026/12/11

- API（api.md 2.4、4.2）：`POST /orders/{id}/confirm-quote` 併入 `POST /orders/{id}/payment/plan`，付款資訊頁「確認送出」一次記同意時間、付款方案、產生虛擬帳號；補請求與失敗碼。
- 付款（features.md 4.3）：訂金快照「無需先支付」只顯示「一次付清」一張唯讀卡；案件頁「前往付款」已送出方案就直接到請前往完成付款頁（原寫「回到付款資訊頁」）；甲方「待甲方付款」排程卡顯示報價內容，Figma 596:7362 的「確認中」待同步（data-model.md 第 6 節 #19）。
- API（api.md 2.4）：補 `POST /orders/{id}/cancel` 的請求與失敗碼：只送 `cancel_reason`（去頭尾空白 1～250 字），雙方都能呼叫，狀態不是待報價／待付款回 409。

## 2026/12/10

- 視覺（design-spec.md 色彩表）：文字輸入框 focus 外框全站統一用 `accent/orange-30`，新增 token `--color-input-focus`（和錯誤框同色、語意不同）。

## 2026/12/9

- 報價（features.md 4.2）：創作者的同意勾選位置定為右欄排程卡下方、「確認並送出」正上方（Figma 沒畫，比照申請頁）。data-model.md 第 6 節 #18 同步改寫位置。

## 2026/12/8

- API（api.md 2.3）：`POST /me/creator-onboarding/confirm` 補上不變式：已開通（`store_approved`）一定已手機驗證。規則本身不變，只是寫明；起因是假資料 `painter_01` 曾寫成未驗證卻已開通。

## 2026/12/7

- 報價（features.md 4.2）：補齊案件頁「待乙方報價」畫面。創作者報價加同意勾選（Figma 沒畫）；日期全部必填、開始日期不早於今天、依序不倒退；最終報價為大於 0 的整數；訂金 ＝ 報價 × 訂金比例無條件捨去；排程方式顯示「三點分段製程」。Figma 待同步記在 data-model.md 第 6 節 #18。
- API（api.md 2.4）：定出 `GET /orders/{id}`（待報價、待付款用得到的部分）與 `POST /orders/{id}/quote` 的欄位與錯誤狀態碼。
- 手機驗證（features.md 1.2、4.1，acceptance.md ACC-06）：第一次委託驗證完**不再自動送出**，改成回到委託申請頁讓委託人再檢查一次、重新勾同意條款後自己送出。草稿格式不變（同意條款照舊不存）。沒驗證時的 `confirm` 文字說明會先去驗證、內容已存好；驗證頁從委託進來時加 `InfoBox` 提醒。

## 2026/12/5

- 委託申請頁草稿（features.md 4.1）：①～④停止輸入 0.5 秒後自動存草稿（不含同意條款），重新整理後填回；打開別的項目時用 `confirm` 問要不要放棄舊草稿；送出成功後刪除。
- 資料存哪裡（structure.md 3.1）：新增一類「含檔案的表單草稿」存 IndexedDB（`idb-keyval`）。localStorage、sessionStorage 存不了 `File`。

## 2026/12/3

- 表單欄位小標（design-spec.md 3）：全站統一用 `FieldLabel`，字級從 caption 改成 small；「必填」統一用 `--color-required`（接案設定頁、委託申請頁原本各用不同顏色）。
- 委託申請頁「我的預算」的 NT$ 放在輸入框左側（Figma 在右側），以程式為準。
- API（api.md 2.4、5.7）：定出 `POST /orders` 的請求欄位、成功回應與錯誤狀態碼；委託自己的項目由後端擋下，回 403。
- 委託申請頁入口（features.md 4.1）：燈箱沒點選項目時，帶入清單第一個項目。

## 2026/12/2

- API（api.md 2.4）：定出 `GET /commission-items/{id}/apply-info`：委託申請頁一次拿創作者設定（Amilu 燈、訂金比例、修改次數）＋這位創作者的所有項目；不含收款帳戶，找不到項目回 404。
- 分隔線顏色（design-spec.md 1.1）：卡片、燈箱、選單裡的分隔線統一用 `--color-border-light`（`base/200`），比 Figma 的 `neutral/300` 淡；頁尾、「或選擇」、頁籤底線不變。
- 字級（design-spec.md 3）：每個 `.text-*` class 新增 `-m` 版本，字重改 Medium。
- 元件位置（structure.md「兩個以上功能用才升 shared」）：委託申請頁也要用，`ImageUploadGrid`（原 profile）、`UserInfoBar`、`OpenStatusTag`（原 explore）搬到 `shared/components/`；`UploadImage` 型別從 `profile/types.ts` 搬到新建的 `shared/types/upload.ts`。
- 委託申請頁照 features.md 4.1 做「自訂尺寸」「年齡分級」兩欄（Figma 第①區沒畫，第⑤區總覽有，以 spec 為準）。

## 2026/12/1

- 路由守衛（structure.md 3.5）：沒登入打開 🔒 頁面導到 `/login?redirect=原網址`，登入後回原頁；用 `meta.requiresAuth` 標記、`beforeEach` 統一檢查。
- 登出（structure.md 2.2）：個人選單的「登出」也可以呼叫 `logOut()`；登出後回首頁。
- API（api.md 2.1）：定出 `POST /auth/register`：送 `{ id, nickname, email, password }`，成功回 201，帳號 ID 或 email 重複回 409 並標明是哪一欄。

## 2026/11/30

- 開通狀態（structure.md 2.2、features.md 3.4）：`useAuthStore` 新增唯讀 `isCreator`（登入時讀 `store_approved`）與寫入口 `markCreator()`（只限開通成功後），讓 header 能判斷。已開通的人不顯示個人選單的開通按鈕，進 `/me/activate` 導到接案設定頁。
- API（api.md 2.3）：定出 `POST /me/creator-onboarding/confirm`：不送 body，後端重新檢查三步驟；完成回 200 並把 `store_approved` 設為 true，沒完成回 409。
- 手機驗證（features.md 1.2、structure.md 3.5、api.md 2.1）：`/verify-phone` 改套 Default 外框（照 Figma 開通 Step1，有 header 與麵包屑），用 `?from=` 決定完成或返回後去哪。補上畫面規則：號碼預填可改、重新發送倒數 60 秒、送出驗證碼前「完成驗證」反灰、錯誤訊息。定出兩支 API 的請求與回應。

## 2026/11/28

- 接案設定（features.md 3.4、3.5，acceptance CTR-11）：還沒開通的使用者也能進接案設定頁填表單，不再只顯示「前往開通」。沒開通時藏起 Amilu 燈與開通狀態；第一次儲存建立 `CREATOR_PROFILE`；從開通清單進來的存好後回清單頁。開通 Step2 改成直接前往這一頁。

## 2026/11/27

- API（api.md 2.3）：定出 `GET /me/creator-onboarding` 的回應：`phone_verified`、`masked_phone`（後端遮罩，完整號碼不送前端）、`settings_done`（有 `CREATOR_PROFILE`）、`has_commission_item`（至少 1 筆可委託項目）。

## 2026/11/25

- API（api.md 2.3、5.2、新增 5.9）：新增 `PATCH /works/{id}`（編輯一般作品）。作品、可委託項目的新增與編輯定出送法：multipart，`tags`、`images` 用同名欄位重複送；編輯整份覆蓋，圖片用 `kept_image_urls` 指出留下的舊圖、`images` 送新圖，後端刪掉沒留的舊圖並重編 `seq_no`（舊圖在前、新圖在後）。
- 一般作品刪除（features.md 2.7、api.md 2.3）：定為真刪，新增 `DELETE /works/{id}`，圖片、標籤關聯一起刪（原本 2026/11/23 記為待確認）。

## 2026/11/24

- 分類與標籤（features.md 第 0 節）：建議標籤「二次元／動漫」改成「二次元」、「古風／國風」改成「古風」。
- 檔案結構（structure.md 2 依賴規則）：新增例外二。上傳燈箱（一般作品、委託項目）放 `features/profile/`，`features/explore/` 和 `layouts/` 可以 import 來打開，不直接呼叫 profile 的 api。兩種上傳分成兩個元件，共用的圖片上傳格、類型＋用途下拉、自訂標籤輸入另做小元件。

## 2026/11/23

- 創作者個人頁（features.md 2.7）：新增卡片「⋯」選單（自己的頁才有；編輯開上傳燈箱、刪除先跳確認燈箱）。一般作品的刪除方式與 API 待和後端確認。

- 委託商店燈箱（features.md 2.6）：左右互相連動。右側點選項目時，左側圖片捲到該項目的第一張（取代 2026/11/22「只在打開時定位一次」）；左側捲動停在哪張，右側就選取那張所屬的項目，左側不因此被拉回項目第一張。

## 2026/11/22

- 委託商店燈箱（features.md 2.6）：從首頁或個人頁的可委託項目卡片進來時，左側圖片打開就停在被點項目的第一張，圖片順序不變；只在打開時定位一次。個人頁卡片入口補註「同入口 2」。

## 2026/11/20

- 創作者個人頁（features.md 2.7）：新增合作評分規則（`rating_for_creator` 平均、半星門檻 0.3、整顆門檻 0.8、沒評分顯示「尚無評分」）。新增 `mocks/follow.ts` 給 followers／following 計數用。前端 `Order` 型別補 `rating_for_creator`，`mocks/order.ts` 補評分與兩筆只給評分用的案件（o_009、o_010）。

## 2026/11/19

- 接案設定（features.md 3.5）：訂金選項「無需先支付」畫面改顯示「不收訂金（一次付清）」，資料值不變；說明文字改照 spec（風險在 30%／50% 先付訂金的應補付，不在無需先支付）。Figma 原文字把風險寫在「無需先支付」底下，與 order-lifecycle 三矛盾。是否連資料值一起改名，待和淳確認。
- 接案設定（features.md 3.5）：Amilu 燈跟著「儲存設定」一起存，不是點了立即生效；`/me/settings` 先照 Figma 不放左側選單（structure.md 3.5）。
- `mocks/creatorProfile.ts` 補齊 CREATOR_PROFILE 欄位（`payout_bank_code`、`payout_account_no`、`payout_account_name`、`deposit_percent`、`revision_count`）。

## 2026/11/18

- 約稿管理案件卡右側按鈕／說明規則（features.md 3.7）；`GET /orders` 回應草案加帶雙方 USER 摘要、付款期限、目前階段（api.md，待後端確認）。
- 約稿管理子頁籤（features.md 3.7）：進行中＝待報價、待付款、製作中；歷史＝三種終態。前端 `Order` 型別補 `created_at`（排序用），`quote_amount` 待報價時為 null。
- 約稿管理（features.md 3.7）：沒有案件時沿用未開通空狀態版型，按鈕「去逛逛作品」回首頁；`/me/orders` 先照 Figma 不放左側選單（structure.md 3.5）。
- `OptionButton` 從 `features/profile/components/` 搬到 `shared/components/`：約稿管理子頁籤也要用。
- 結構例外（structure.md 2.2）補充：刪除帳號成功後，profile 可以呼叫 `useAuthStore` 的 `logOut()`。
- 刪除帳號燈箱改成兩層（features.md 3.1、acceptance CTR-02）：一律先顯示確認層，按「確認刪除」才檢查，不可刪除時換成無法刪除層（照 Figma 545:2014、545:2096），不列出案件清單。不可刪除的「未補款項」以帳號「鎖定」判斷；已完成、已取消、已終止不擋。

## 2026/11/17

- 大頭照需為正方形（features.md 3.1）：長寬不相等就不接受，格式限 JPG／PNG／WebP。
- 結構例外（structure.md 2.2）補充：其他功能可以呼叫 `useAuthStore` 的 `updateCurrentUser()`，把存好的個人資料寫回登入者；其餘仍只能讀。

## 2026/11/16

- 結構例外（structure.md 2.2）：其他功能可以 import `useAuthStore` 唯讀登入者，登入／登出仍只由 account 呼叫。
- `/me/profile` 先照 Figma 547:3017 不放左側選單（structure.md 3.5）；個人中心共用外框待做第二個個人中心頁時決定。
- 首頁作品牆捲到底多顯示（features.md 2.1）：一開始 8 張，捲到底每次加 8 張，顯示完就停；換篩選回到前 8 張。圖片延遲載入，載入前正方形佔位。分頁 API、未登入限制、圖片寬高欄位待決定（open-questions.md 第 14 題）。
- 燈箱圖片捲動方向（features.md 2.5、2.6 共用）：平板以上維持垂直、捲軸改放左側；手機改成橫向左右滑、對齊左緣（手機的燈箱是上圖下文，圖片區矮，橫向比較好看）。

## 2026/11/13

- 首頁篩選規則（features.md 2.4）：多個自訂標籤要全部符合（AND）；作品類型、用途、標籤三者之間也是全部符合。
- 首頁作品牆排序（features.md 2.1）：一般作品和可委託項目混排，依 `created_at` 從新到舊。

## 2026/11/12

- 功能資料夾新增選用檔 `constants.ts`（structure.md 2.1）：放元件和頁面都要用的固定選項。第一個是 `explore/constants.ts` 的作品分類清單（原本寫在 `ContentTypeSelect` 裡，首頁「已選擇」列也要用它的中文名稱）。

## 2026/11/11

- 首頁篩選列改成三顆下拉：新增「作品分類」（`ContentTypeSelect`，全部作品／可委託／一般貼文，預設全部作品），取代原本「再點一次取消」的切換寫法；features.md 2.2、2.3 同步。按鈕名稱維持「作品類型」，不改成「作品風格」（風格不做固定分類，見 features.md 第 0 節）。
- 新增自訂標籤假資料 `mocks/tag.ts`（14 個，Figma 484:98）。待確認：首頁標籤列要顯示哪些標籤（spec 2.4 沒寫、api.md 沒有對應 API）。
- 新增共用 class `.grab-area`（可拖曳區域的游標與禁止選字，design-spec.md 第 4 節），首頁標籤列與討論牆稿件照片列改用它。
- 資料表調整（欄位表試算表已改，FigJam 待同步，data-model.md 5.3、第 6 節 #14）：`CREATOR_PROFILE` 改用 `user_id` 當主鍵、拿掉 `creator_id` 編號；`ORDER.creator_id`、`COMMISSION_ITEM.creator_id` 改存創作者帳號 ID（FK → `CREATOR_PROFILE.user_id`）。`ORDER_STAGE.confirm_status` 合法值統一為「未確認／已確認」。`COMMISSION_ITEM` 的 `category_id`、`purpose_id` 確認為 nullable。

## 2026/11/10

- 新增 `features/account/store.ts`（`useAuthStore`，假登入狀態讀 `mocks/user.ts`），`DefaultLayout` 改讀 store；刪除範本 `stores/counter.ts`。
- structure.md 新增 3.5「頁面與網址」：18 個網址；燈箱沒有網址；同一筆訂單共用 `/orders/:orderId` 依狀態切換；個人中心每項各有網址、共用左側選單；帳號頁不套 header／footer，只有左上 Logo。features.md 3 開頭同步。
- 新增 `layouts/components/AppFooter.vue`（頁尾，Figma 641:302，桌機／平板／手機三版由斷點切換）和 `--color-footer-bg`、`--color-footer-text`。Logo 與社群圖示從 Figma 切出，放 `public/`。
- 待確認：頁尾導覽與社群連結的網址（目前都是 `#`）。
- 頁面左右留白與最大寬度全站統一用 `.container`（`--grid-margin`＋最寬 1440 置中，design-spec.md 第 4 節）：header、footer 內容、`DefaultLayout` 的內容區都掛它（footer 手機原本 44、header 平板原本 48）。
- 新增字級 class `.text-note`（讀既有的 `--fs-note` 10px，字重 500、行高 1.5），design-spec.md 第 3 節同步。
- header 手機版（< 768）改兩行：第一行 Logo＋右側按鈕，第二行搜尋欄撐滿；「瞭解網站」手機不顯示（footer 有「網站說明」）。Figma 沒畫 375 寬，767 寬會和 Figma 的單行不同。
- 新增 `DefaultLayout`（header＋頁面＋footer，巢狀路由）與 `AppHeader`（Figma 484:98／569:3299，`loggedIn` 切換登入前後）；首頁的分類下拉與標籤列屬於 explore，不放 header。
- 圖片呈現收尾（瀏覽器測試完成）：
  - features.md 2.5、2.6：燈箱圖片改寫成「垂直捲動、停下對齊頂端、整張顯示、不輪播」，取代原本的「多圖切換」。
  - 三種圖片呈現分工：燈箱用 `ImageScrollList`（explore，CSS scroll-snap＋OverlayScrollbars）；貼文照片列用 Embla 橫向拖拉；點貼文照片開 `ImagePreview`＋`ImageCarousel`（order，Embla 一次一張）。
  - 新增套件 `embla-carousel-vue`。`ImageCarousel` 放 order，因為目前只有討論牆的預覽用到（延後共用）。

## 2026/11/9

- 文件瘦身：`open-questions.md` 每題縮到 3 行內；`acceptance.md` 第 5 節的已定案表刪除（都已寫回各 spec）；本檔濃縮成摘要。
- `:src` 要接 `BASE_URL` 的規則，從 `open-questions.md` 第 4 題搬到 `structure.md` 2.2。
- features.md 4.4：貼文照片的預覽燈箱拿掉張數提示。
- open-questions.md 第 9～13 題決議：
  - 「待補款」「已補款待確認」由 `ORDER`＋`PAYMENT` 算出、不存；`OrderStatusTag` 刪掉「未完成」。
  - 內文字重維持 400，大頭照上傳維持圓角方塊，三點進度條節點平均分布，`TAG.name` 不含 #。
  - 頭像全部改成圓角方形：新增 `--radius-avatar`（25%），9 個元件套用，design-spec.md 第 4 節補規則。
  - `UserInfoBar` 的 `nickname` 改名 `name`；「申請終止合作」製作中永遠可以按，`OrderSidePanel` 拿掉 `canTerminate`。
- features.md 4.4：貼文操作列改照 Figma 617:582，拿掉「喜歡」，改成「提出意見申請」（打開聊天室，不存資料）＋「確認該階段審核」；已確認時兩顆灰色按鈕。`DiscussionPostContent` 新增 `action`（`confirm`／`confirmed`／`awaiting-payment`／`none`），取代 `isClosed`；acceptance.md ORD-09、NEG-04 同步。
- Figma 待同步項目記在 data-model.md 第 6 節 #13。
- 整理重複程式：新增 `shared/utils/formatAmount.ts`、`features/order/formatDate.ts`、`shared/composables/useDropdown.ts`（4 個下拉選單共用）；structure.md 新增 `shared/constants.ts`（全站固定值，如預設頭像路徑）。

## 2026/11/8

- features.md 4.4：貼文照片改為橫向拖拉（滑鼠也能拖）、放開吸附左緣、點圖開預覽。
- `DiscussionPostContent`：照片列改用 Embla＋`embla-carousel-wheel-gestures`（補觸控板）；照 Figma 617:582 補發文者列與照片樣式，新增 `--radius-post-image`。底部操作列未做，待確認。
- `ImageScrollList` 的捲軸改用 OverlayScrollbars 自己畫，新增 `--color-scrollbar-thumb`。

## 2026/11/6

- 新增 `RatingCard`（評分卡）、`DiscussionTitleBar`（討論牆標題列，含 RWD）、`DiscussionEmptyState`（討論牆空狀態）。星星圖示從 Figma 切成單顆另存。
- 階段一律顯示 `STAGE_LABEL`（草稿…），不寫 Figma 的「第一階段」：三點分段的 `stage_no` 是 1／4／5。

## 2026/11/5

- `SideMenuItem` 的 `status` 改成 `danger`／`disabled`，新增 `--color-danger`。
- 新增 `OrderSidePanel`（討論牆左欄）、`PaymentSummaryCard`（款項卡）、`SettlementPreview`（結算試算）、`UploadStageInfo`（本次上傳階段）；`order/types.ts` 新增 `Order`、`OrderStage`，`mocks/order.ts` 新增三筆訂單。
- `AmountRow`：左邊名稱可以換行，金額不換行。

## 2026/11/3

- 新增 `ActivationSteps`（開通清單卡）、`CommissionItemSelect`（委託項目選擇）、`ScheduleCard`（委託排程卡，訂金由報價即時算、只供顯示）。
- `StageDeadlineRow` 新增 `muted`；新增 `--color-border-expanded`、`--color-bg-list-selected`、`--color-border-strong`。
- 待確認：訂金設「無需先支付」時，排程卡的訂金列怎麼顯示。

## 2026/10/31

- `Button` 新增 `size="sm"`、`variant="outline"` 和對應 token。
- 開通清單：新增 `activationSteps.ts`、`StepStatusTag`、`ActivationStepsItem`（profile 模組）。

## 2026/10/30

- 新增 `CommissionItemOption`、`StageDeadlineRow`、`AmountRow`、`ApplyStepItem`；新增 `explore/types.ts` 的 `CommissionItem`、`mocks/commissionItem.ts`、`--color-step-todo`。
- 待確認：「不可商用」標籤要不要顯示（features.md 2.6 和 Figma 不一致，目前不顯示）。

## 2026/10/29

- `WorkCard` 新增可委託項目小標（`type="commission-item"`）。
- 新增 `ChatMessage`、`ChatRoom` 和聊天室 token；features.md 4.7：聊天室圖片限單張 5MB（JPG／PNG／WebP）。
- RWD：元件排版與桌機相同，只有字級與寬度跟著斷點變。

## 2026/10/28

- 新增 `WorkCard`、`ProfileWorkCard`、`CommissionRules`、`PaymentPlanCard`；卡片圓角沿用 `--radius-button`。
- 基礎元件補 hover 與焦點外框（`DropZone`、`AvatarUpload`、`ImageUploadSlot`、`FilterChip`）。
- `:src` 綁定的圖片改接 `BASE_URL`；新增 `--fs-badge`、`--color-selected-badge-bg`。
- features.md 5.2：通知對話預覽改成單行、超出顯示「…」。

## 2026/10/26

- 新增 `OrderCard`、`StageProgress`（支援三點分段）、`WorkInfo`、`CategoryCard`、`CategorySelect`。
- 新增 `shared/composables/useClickOutside.ts`（`FormSelect`、`CategorySelect` 共用）。
- `mocks/classification.ts` 加上分類圖片（WebP）；用途「VTuber 用途」改名「VTuber」。

## 2026/10/24

- 新增 `FormCheckbox`（shared）、`OptionButton`（profile）和對應 token。
- design-spec.md 間距規則改成兩層：頁面排版用 8 的倍數，元件內部照 Figma。
- 狀態標籤改用 `--color-status-*`，不借錯誤色；`OpenStatusTag` 搬到 explore。

## 2026/10/23

- 新增 `--color-required`、下拉選單 token、`mocks/classification.ts`。

## 2026/10/21

- 實作基礎元件下半部 15 個（13 個放 shared，`OrderStatusTag`、`StageTag` 放 order）；新增 `OrderFloatingButton`。
- 按鈕尺寸寫成 token；新增「已追蹤」、`--color-bg-inverse`、`--fs-note`。
- 階段名稱由 `stageLabel.ts` 對照；`dev/` 可以 import `features/`。

## 2026/10/20

- 按鈕顏色改照 Figma 505:480（主按鈕用漸層）；新增前端自訂色 `base/150`。
- structure.md 新增 `src/dev/`（元件測試頁）和 `src/layouts/`。

## 2026/10/19

- open-questions.md 第 1～8 題決議。
- 新增 `structure.md`、`open-questions.md`；取消 `app/` 層。

## 2026/10/17

- data-model.md 與 FigJam ER 逐表對齊。
- 定案：補款逾期依「完稿視同已確認」結算；已取消案件可評價；鎖帳號只擋送出新委託；項目說明與範例圖加進快照，項目可以真刪。

## 2026/10/15

- 新增 `acceptance.md`、`api.md` 草案。
- grill-me 定案 15 點：完稿窗口 7 天從最近一次上傳起算、+30 與 +7 兩條計時互斥、完稿上傳即視同確認、單段改三點分段（1／4／5）、終態鎖死、結算後有欠款一律鎖帳號、強制結算只看委託人有沒有確認、契約成立前雙方都可取消等。
- api 第一輪：圖片直傳、模擬金流用 `actions`、時間控制用可調天數＋debug actions、後端用 FastAPI、輪詢不做 WebSocket。

## 2026/10/12

- 拿掉 auto-confirm 與惡意棄單，改成最終截稿日 +30 天強制結算。
- 新增 `order-lifecycle.md`；訂金「無需先支付」時隱藏「先付訂金」方案。

## 2026/10/7

- 下拉導覽只剩作品類型／用途＋自訂標籤；作品燈箱改顯示作者自我介紹；年齡分級列入 MVP。
- Design spec：桌機基準 1440、全部 12 欄、只用源泉圓體；色票整併成 14 個 variable。

## 2026/10/1

- 分段方案改成每個委託項目各自設定（`stage_plan_pref` 移到 `COMMISSION_ITEM`）。
- Figma 新增 design spec 頁。

## 2026/9/29

- 上傳規則：階段稿 1～5 張、一般作品 1～20 張、委託項目 1～5 張，單張 5MB；新增 `ORDER_STAGE_IMAGE`。
- 可商用改成每個項目設定；拿掉創作者自訂 ToS；手機驗證＋接案設定＋至少 1 筆項目即開通。
- 付款、補款、結案、聊天室、通知中心畫面定案；追蹤列入 MVP。

## 2026/9/27

- 報價時乙方只能改金額與日期；付款用 ATM 虛擬帳號，期限 3 天。
- 討論牆只放稿件，修改要求走聊天室。

## 2026/9/24

- 訂金＝第一階段費用；契約成立前三段式流程（申請 → 報價 → 付款）。
- 委託申請頁五區 wireframe 定案。

## 2026/9/22

- 拿掉「風格」母類型；標籤全面非必填、全站共用命名；新增帳號 ID 與暱稱；首頁混合顯示作品與可委託項目。

## 2026/9/21

- 拿掉 6% 平台抽成。

## 2026/9/20

- 訂金新增「無需先支付」；新增惡意棄單機制（10/12 已拿掉）。

## 2026/9/16

- 終止合作結算簡化（不再對半分）；新增一次付清／先付訂金；手機驗證是交易前提。

## 2026/9/15

- grill-me 定案：階段金額拆分、授權鎖定、契約只同意一次、契約成立即全額託管、新增終止合作。

## 2026/9/14

- 定案階段數與非即時聊天室。
