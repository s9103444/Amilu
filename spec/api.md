# Amilu API 規格

> 這份寫「前端要呼叫哪些 API、對應哪個畫面、對應哪張資料表」。
> **現況：前端（彥廷）先列的草案，尚未跟後端（淳）對過規格**，所以不寫完整 request/response 欄位（那部分留到對規格時一起定），也不重複寫訂單狀態與金額規則，規則一律連到 [order-lifecycle.md](order-lifecycle.md)。
> 對完規格後，把本文件第 5 節「待確認事項」逐項勾掉、補上真正的請求／回應格式，再回 [README.md](README.md) 把這份狀態改成 ✅。

---

## 0. 怎麼讀這份文件

- 第 2 節依 [features.md](features.md) 的五大模組列出 API，每個模組一張表：`方法與路徑｜用途｜對應畫面｜對應資料表`。
- 路徑與欄位命名對齊 [data-model.md](data-model.md) 的英文表名／snake_case 欄位名（例如 `ORDER`→`/orders`），避免前後端對規格時文字對不上。
- 用詞對照 [README.md](README.md#用詞對照)：甲方／委託人＝`commissioner`，乙方／創作者＝`creator`。
- 第 3 節特別列出「即時計算、不落地存值」的欄位要靠哪些 API 取得（見 [data-model.md 5.1](data-model.md#51-哪些值刻意不存)）。
- 第 5 節是待確認事項，寫成可以直接拿去跟淳開會討論的議程格式。

---

## 1. 共用慣例（後端框架未定案，以下為暫定假設，待確認）

| 項目      | 暫定假設                                                                                                                                    | 狀態                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 後端框架  | **FastAPI**（理由見 [5.1](#51-後端框架與基礎慣例未定案)）                                                                                   | 已定案                                                                                        |
| Base path | `/api/v1/`                                                                                                                                  | 待確認（要不要做版本號）                                                                      |
| 格式      | Request／Response 皆為 JSON；**上傳圖片的 API 例外，為 `multipart/form-data`**（見 [5.2](#52-圖片上傳機制未定案)，已定案用方案 A 直傳後端） | 圖片上傳已定案，其餘待確認                                                                    |
| 認證方式  | 未定（session cookie／JWT 皆可能，建議搭配 FastAPI 用 `OAuth2PasswordBearer`＋JWT）                                                         | 待確認，見 [5.1](#51-後端框架與基礎慣例未定案)                                                |
| 錯誤格式  | 未定，暫定 `{ "error": { "code": "...", "message": "..." } }`                                                                               | 待確認                                                                                        |
| 分頁      | 未定，列表類 API 先假設 `page`＋`page_size`                                                                                                 | 待確認                                                                                        |
| 時間格式  | ISO 8601（`datetime`／`date` 對齊 FigJam ER 型別）                                                                                          | 可直接採用                                                                                    |
| 金額單位  | 新台幣整數（元），不處理小數                                                                                                                | 可直接採用（配合 [order-lifecycle.md 三](order-lifecycle.md#三金額與結算公式)無條件捨去規則） |

---

## 2. API 清單（依五大模組）

### 2.1 模組一｜帳號與身份

| 方法與路徑                           | 用途                                                                 | 對應畫面                                           | 對應資料表                |
| ------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------- | ------------------------- |
| `POST /auth/register`                | 帳密註冊（帳號 ID、暱稱、email、密碼）                               | [1.1 註冊與登入](features.md#11-註冊與登入)        | `USER`                    |
| `POST /auth/login`                   | 帳密登入                                                             | [1.1](features.md#11-註冊與登入)                   | `USER`                    |
| `POST /auth/google`                  | Google 快捷登入                                                      | [1.1](features.md#11-註冊與登入)                   | `USER`                    |
| `POST /auth/google/complete-profile` | Google 補填資料（帳號 ID、暱稱、大頭照、同意條款）                   | [1.1 Google 補填資料頁](features.md#11-註冊與登入) | `USER`                    |
| `POST /auth/logout`                  | 登出                                                                 | —                                                  | —                         |
| `POST /phone-verifications`          | 發送手機驗證碼                                                       | [1.2 手機驗證](features.md#12-手機驗證)            | `USER`                    |
| `POST /phone-verifications/confirm`  | 確認驗證碼                                                           | [1.2](features.md#12-手機驗證)                     | `USER`                    |
| `GET /me`                            | 取得目前使用者（含 `CREATOR_PROFILE.store_approved` 判斷是否創作者） | [1.3 身份](features.md#13-身份)                    | `USER`、`CREATOR_PROFILE` |

註冊的請求與回應（2026/12/1 定）：

| API                   | 送出                                | 回應                                                                                                                                                                         |
| --------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/register` | `{ id, nickname, email, password }` | 成功：201 `{ id }`；帳號 ID 已存在：409 `{ field: "id" }`；email 已存在：409 `{ field: "email" }`（兩個都重複時先回 `id`）。暱稱可重複（[acceptance ACC-01](acceptance.md)） |

手機驗證的請求與回應（2026/11/30 定）：

| API                                 | 送出                     | 回應                                                                                              |
| ----------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------- |
| `POST /phone-verifications`         | `{ phone_number }`       | `{ demo_code }`：demo 不寄簡訊，直接回傳驗證碼給畫面顯示；同一號碼 60 秒內重送回 429              |
| `POST /phone-verifications/confirm` | `{ phone_number, code }` | 成功：`{ phone_verified: true, masked_phone }`，並把號碼寫進 `USER.phone_number`；驗證碼錯誤：400 |

### 2.2 模組二｜探索與瀏覽

| 方法與路徑                                    | 用途                                                                       | 對應畫面                                                                                 | 對應資料表                                 |
| --------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------ |
| `GET /works`                                  | 作品牆（一般作品，支援分類／用途／標籤／關鍵字篩選＋分頁）                 | [2.1 首頁作品牆](features.md#21-首頁作品牆)、[2.2 搜尋與篩選](features.md#22-搜尋與篩選) | `WORK`                                     |
| `GET /commission-items`                       | 可委託項目列表（同上篩選，依 Amilu 燈自動過濾）                            | [2.1](features.md#21-首頁作品牆)、[2.2](features.md#22-搜尋與篩選)                       | `COMMISSION_ITEM`                          |
| `GET /works/{id}`                             | 作品詳情（作品展示燈箱）                                                   | [2.5 作品展示燈箱](features.md#25-作品展示燈箱)                                          | `WORK`、`WORK_IMAGE`                       |
| `GET /creators/{creator_id}/commission-items` | 單一創作者的委託商店內容                                                   | [2.6 委託商店燈箱](features.md#26-委託商店燈箱)                                          | `COMMISSION_ITEM`                          |
| `GET /commission-items/{id}`                  | 委託項目詳情                                                               | [2.6](features.md#26-委託商店燈箱)                                                       | `COMMISSION_ITEM`、`COMMISSION_ITEM_IMAGE` |
| `GET /users/{id}`                             | 創作者個人頁基本資料                                                       | [2.7 創作者個人頁](features.md#27-創作者個人頁)                                          | `USER`、`CREATOR_PROFILE`                  |
| `GET /users/{id}/works`                       | 個人頁「作品」分頁籤                                                       | [2.7](features.md#27-創作者個人頁)                                                       | `WORK`                                     |
| `GET /users/{id}/commission-items`            | 個人頁「可委託項目」分頁籤                                                 | [2.7](features.md#27-創作者個人頁)                                                       | `COMMISSION_ITEM`                          |
| `POST /follows`                               | 追蹤                                                                       | [2.8 追蹤](features.md#28-追蹤)                                                          | `FOLLOW`                                   |
| `DELETE /follows/{following_id}`              | 取消追蹤                                                                   | [2.8](features.md#28-追蹤)                                                               | `FOLLOW`                                   |
| `GET /users/{id}/followers`                   | 追蹤清單燈箱（followers 頁籤）                                             | [2.8](features.md#28-追蹤)                                                               | `FOLLOW`                                   |
| `GET /users/{id}/following`                   | 追蹤清單燈箱（following 頁籤）                                             | [2.8](features.md#28-追蹤)                                                               | `FOLLOW`                                   |
| `GET /categories`                             | 作品類型查找表                                                             | [0 共用規則](features.md#0-共用規則分類與標籤)                                           | `CATEGORY`                                 |
| `GET /purposes`                               | 用途查找表                                                                 | [0](features.md#0-共用規則分類與標籤)                                                    | `PURPOSE`                                  |
| `GET /tags?q=`                                | 自訂標籤自動完成建議（輸入時提示既有標籤，**非必要欄位**，不影響送出格式） | [0](features.md#0-共用規則分類與標籤)                                                    | `TAG`                                      |

> 標籤比對已定案（見 [5.8](#58-標籤比對去空白英文不分大小寫沿用既有標籤由前端查詢還是後端處理)）：`POST /works`、`POST /commission-items` 的標籤欄位直接送**文字陣列**（不是 `tag_id`），去空白、英文不分大小寫、沿用既有標籤或新建的比對邏輯全部由後端處理。

### 2.3 模組三｜個人中心

| 方法與路徑                                                          | 用途                                                                                | 對應畫面                                                                                | 對應資料表                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `GET /me/profile`                                                   | 個人資料讀取                                                                        | [3.1 個人資料設定](features.md#31-個人資料設定)                                         | `USER`                                                            |
| `PATCH /me/profile`                                                 | 修改大頭照／暱稱／簡介                                                              | [3.1](features.md#31-個人資料設定)                                                      | `USER`                                                            |
| `DELETE /me`                                                        | 刪除帳號（軟刪除，條件見畫面規則）                                                  | [3.1](features.md#31-個人資料設定)                                                      | `USER`                                                            |
| `POST /works`                                                       | 上傳一般作品                                                                        | [3.2 上傳一般作品](features.md#32-上傳一般作品)                                         | `WORK`、`WORK_IMAGE`、`WORK_TAG`                                  |
| `POST /commission-items`                                            | 上架可委託項目                                                                      | [3.3 上傳可委託項目](features.md#33-上傳可委託項目)                                     | `COMMISSION_ITEM`、`COMMISSION_ITEM_IMAGE`、`COMMISSION_ITEM_TAG` |
| `PATCH /works/{id}`                                                 | 編輯一般作品（2026/11/25 新增，送法見 [5.9](#59-作品可委託項目的上傳與編輯怎麼送)） | [2.7 卡片「⋯ → 編輯」](features.md#27-創作者個人頁)、[3.2](features.md#32-上傳一般作品) | `WORK`、`WORK_IMAGE`、`WORK_TAG`                                  |
| `DELETE /works/{id}`                                                | 刪除一般作品（2026/11/25 新增；真刪，`WORK_IMAGE`、`WORK_TAG` 一起刪）              | [2.7 卡片「⋯ → 刪除」](features.md#27-創作者個人頁)                                     | `WORK`、`WORK_IMAGE`、`WORK_TAG`                                  |
| `PATCH /commission-items/{id}`                                      | 編輯可委託項目（送法見 [5.9](#59-作品可委託項目的上傳與編輯怎麼送)）                | [3.3](features.md#33-上傳可委託項目)                                                    | `COMMISSION_ITEM`、`COMMISSION_ITEM_IMAGE`、`COMMISSION_ITEM_TAG` |
| `DELETE /commission-items/{id}`                                     | 刪除可委託項目（真刪；已有案件讀快照，`ORDER.item_id` 設為空）                      | [3.3](features.md#33-上傳可委託項目)                                                    | `COMMISSION_ITEM`                                                 |
| `GET /me/creator-onboarding`                                        | 開通創作者商店三步驟目前完成狀態                                                    | [3.4 開通創作者商店](features.md#34-開通創作者商店)                                     | `CREATOR_PROFILE`                                                 |
| `POST /me/creator-onboarding/confirm`                               | 確認開通（三步驟皆完成後）                                                          | [3.4](features.md#34-開通創作者商店)                                                    | `CREATOR_PROFILE`                                                 |
| `GET /me/creator-settings`                                          | 接案設定讀取                                                                        | [3.5 接案設定](features.md#35-接案設定)                                                 | `CREATOR_PROFILE`                                                 |
| `PATCH /me/creator-settings`                                        | 接案設定修改（收款帳戶、訂金比例、修改次數）                                        | [3.5](features.md#35-接案設定)                                                          | `CREATOR_PROFILE`                                                 |
| `PATCH /me/creator-settings/amilu-light`                            | Amilu 燈開關切換                                                                    | [3.6 Amilu 燈](features.md#36-amilu-燈)                                                 | `CREATOR_PROFILE`                                                 |
| `GET /orders?role={commissioner\|creator}&phase={ongoing\|history}` | 約稿管理列表（已委託／已接案，進行中／歷史）                                        | [3.7 約稿管理](features.md#37-約稿管理)                                                 | `ORDER`                                                           |

`GET /orders` 每一筆的回應（2026/11/18 前端草案，**待後端確認**）：除了 `ORDER` 欄位，順便帶回卡片要顯示、但不在 `ORDER` 表的資料，避免每張卡片再打一次 API。

| 欄位                      | 來源             | 說明                                                           |
| ------------------------- | ---------------- | -------------------------------------------------------------- |
| `creator`、`commissioner` | `USER`           | 雙方的 `id`、`nickname`、`avatar_url`；頁面依頁籤挑「對方」    |
| `payment_due_at`          | `PAYMENT.due_at` | 產生 ATM 虛擬帳號後才有，之前是 null                           |
| `current_stage`           | `ORDER_STAGE`    | 第一個未確認的階段 `{ stage_no, deadline }`；製作中以外是 null |

`GET /me/creator-onboarding` 的回應（2026/11/27 定）：三步驟各完成了沒，完成狀態不存，每次由資料推出來。

| 欄位                  | 來源                  | 說明                                                                                       |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| `phone_verified`      | `USER.phone_verified` | Step1；有號碼不代表驗證過                                                                  |
| `masked_phone`        | `USER.phone_number`   | 後端遮好才回傳（前 4 碼＋後 3 碼，例如 `0912-***-678`），完整號碼不送到前端；沒手機是 null |
| `settings_done`       | `CREATOR_PROFILE`     | Step2；有這個人的 `CREATOR_PROFILE` 就算完成                                               |
| `has_commission_item` | `COMMISSION_ITEM`     | Step3；至少 1 筆 `creator_id` 是他的可委託項目                                             |

`POST /me/creator-onboarding/confirm`（2026/11/30 定）：不用送 body。後端重新檢查三步驟（同 `GET /me/creator-onboarding` 的三個條件），前端反灰只是提示，不能當成檢查。

不變式（2026/12/8 補）：`CREATOR_PROFILE.store_approved = true` 的人，`USER.phone_verified` 一定是 true。唯一把 `store_approved` 設成 true 的入口就是這支 API，且它會檢查 Step1；所以手機沒驗證不可能已開通。假資料（`mocks/`）手寫時要遵守這條（`painter_01` 就曾違反）。

| 情況         | 回應                                                                                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 三步都完成   | 200 `{ store_approved: true }`；`CREATOR_PROFILE.store_approved` 設為 true，`light_status` 維持「開放」（[3.6](features.md#36-amilu-燈) 開通時預設開放） |
| 有步驟沒完成 | 409，不改任何資料                                                                                                                                        |

### 2.4 模組四｜委託流程與協作

| 方法與路徑                                                                                                                             | 用途                                                                                                                                            | 對應畫面                                                                 | 對應資料表                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `GET /commission-items/{id}/apply-info`                                                                                                | 委託申請頁打開時要的資料（創作者設定＋這位創作者的所有項目），回應見下方                                                                        | [4.1 委託申請頁](features.md#41-委託申請頁委託人填寫)                    | `COMMISSION_ITEM`、`COMMISSION_ITEM_IMAGE`、`CREATOR_PROFILE`、`USER` |
| `POST /orders`                                                                                                                         | 送出委託申請                                                                                                                                    | [4.1 委託申請頁](features.md#41-委託申請頁委託人填寫)                    | `ORDER`、`ORDER_REFERENCE_IMAGE`                                      |
| `POST /orders/{id}/quote`                                                                                                              | 創作者報價（金額、起訖日、各階段 deadline）                                                                                                     | [4.2 報價](features.md#42-報價創作者填寫)                                | `ORDER`                                                               |
| `GET /orders/{id}/payment`                                                                                                             | 取得付款資訊（虛擬帳號、銀行代碼、期限）                                                                                                        | [4.3](features.md#43-付款頁委託人)                                       | `PAYMENT`                                                             |
| `POST /orders/{id}/payment/plan`                                                                                                       | 甲方在付款資訊頁按「確認送出」：選定付款方案、記同意時間、產生虛擬帳號（2026/12/11 併入原 `confirm-quote`）                                     | [4.3](features.md#43-付款頁委託人)                                       | `PAYMENT`、`ORDER.payment_plan`                                       |
| `POST /orders/{id}/payment/actions`<br>body `{ "action": "simulate_paid" }`                                                            | 「模擬入帳」（demo，契約成立），見 [5.3](#53-模擬金流按鈕要不要獨立-api)                                                                        | [4.3](features.md#43-付款頁委託人)                                       | `PAYMENT`、`ORDER`                                                    |
| `GET /orders/{id}`                                                                                                                     | 訂單詳情（契約快照、目前階段、結算用欄位，見[第 3 節](#3-金額結算類特殊-api)）                                                                  | [4.4 委託討論牆](features.md#44-委託討論牆)                              | `ORDER`                                                               |
| `GET /orders/{id}/stages`                                                                                                              | 階段清單與各階段狀態、金額（即時計算）                                                                                                          | [4.4](features.md#44-委託討論牆)                                         | `ORDER_STAGE`、`ORDER_STAGE_IMAGE`                                    |
| `POST /orders/{id}/stages/{stage_no}/submissions`（`multipart/form-data`，1～5 張）                                                    | 創作者上傳／重傳本階段稿件；重傳時整個請求帶齊這次全部圖片，後端整組覆蓋（已定案，見 [5.2](#52-圖片上傳機制未定案)）                            | [4.4 上傳作品燈箱](features.md#44-委託討論牆)                            | `ORDER_STAGE_IMAGE`、`ORDER_STAGE.submitted_at`                       |
| `POST /orders/{id}/stages/{stage_no}/confirm`                                                                                          | 委託人確認該階段審核（階段 1～4）；`stage_no`＝5 時為「確認收稿」，只有一次付清案件可呼叫，提前定稿                                             | [4.4](features.md#44-委託討論牆)                                         | `ORDER_STAGE`                                                         |
| `GET /orders/{id}/topup`                                                                                                               | 補款資訊（金額即時計算、期限）                                                                                                                  | [4.4 補款頁](features.md#44-委託討論牆)                                  | `PAYMENT`                                                             |
| `POST /orders/{id}/topup/actions`<br>body `{ "action": "simulate_paid" }`                                                              | 「模擬入帳」（demo，補款入帳即定稿並結案），見 [5.3](#53-模擬金流按鈕要不要獨立-api)                                                            | [4.4](features.md#44-委託討論牆)                                         | `PAYMENT`、`ORDER`                                                    |
| `GET /orders/{id}/settlement-due`                                                                                                      | 終態案件的「應補付」金額與匯款資訊（即時計算；無應補付時回空）                                                                                  | [4.5 結案畫面](features.md#45-結案畫面)                                  | `PAYMENT`、`ORDER`                                                    |
| `POST /orders/{id}/settlement-due/actions`<br>body `{ "action": "simulate_paid" }`                                                     | 「模擬入帳」（demo，補付入帳後解鎖委託人帳號），見 [5.3](#53-模擬金流按鈕要不要獨立-api)                                                        | [4.5](features.md#45-結案畫面)                                           | `PAYMENT`、`USER.account_status`                                      |
| `POST /orders/{id}/debug/actions`<br>body `{ "action": "expire_payment" \| "expire_topup" \| "expire_topup_grace" \| "force_settle" }` | **demo-only**：手動把案件推進到逾期／強制結算後的狀態，測試與簡報用，上線前整組拔掉（已定案，見 [5.4](#54-系統排程觸發的動作與測試用時間控制)） | [acceptance.md E2E-05／06／07D](acceptance.md#1-主線情境)                | `PAYMENT`、`ORDER`                                                    |
| `GET /orders/{id}/messages`                                                                                                            | 聊天室訊息列表                                                                                                                                  | [4.7 聊天室](features.md#47-聊天室)                                      | `MESSAGE`                                                             |
| `POST /orders/{id}/messages`                                                                                                           | 傳送訊息（文字／圖片）；終態案件唯讀，不可呼叫                                                                                                  | [4.7](features.md#47-聊天室)                                             | `MESSAGE`                                                             |
| `POST /orders/{id}/cancel`                                                                                                             | 取消委託（契約成立前）                                                                                                                          | [4.8 取消委託燈箱](features.md#48-取消委託燈箱)                          | `ORDER.cancel_reason`                                                 |
| `GET /orders/{id}/termination-preview`                                                                                                 | 終止合作結算試算（三個固定欄位，即時計算）                                                                                                      | [4.9 終止合作燈箱](features.md#49-終止合作燈箱)                          | 見[第 3 節](#3-金額結算類特殊-api)                                    |
| `POST /orders/{id}/terminate`                                                                                                          | 申請終止合作（二次確認後送出，立即生效）                                                                                                        | [4.9](features.md#49-終止合作燈箱)                                       | `ORDER.terminated_by_id`／`terminated_at`                             |
| `POST /orders/{id}/ratings`                                                                                                            | 雙向評價（1～5 星）                                                                                                                             | [4.5 結案畫面](features.md#45-結案畫面)、[5.1 評價](features.md#51-評價) | `ORDER.rating_for_creator`／`rating_for_commissioner`                 |

`GET /commission-items/{id}/apply-info` 的回應（2026/12/2 定）：要登入。一次帶回整頁要的資料，在頁面上「更換項目」不用再打 API。找不到項目回 404。

| 欄位                                        | 來源                    | 說明                                                                                                                          |
| ------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `creator.id`、`nickname`、`avatar_url`      | `USER`                  | 項目的創作者                                                                                                                  |
| `creator.is_open`                           | 後端算                  | Amilu 燈（[data-model.md](data-model.md) 5.1），不存                                                                          |
| `creator.deposit_percent`、`revision_count` | `CREATOR_PROFILE`       | 訂金比例、修改次數；**不回傳收款帳戶**                                                                                        |
| `items[]`                                   | `COMMISSION_ITEM`       | 這位創作者的所有項目（包含 `{id}` 那筆）：`item_id`、`title`、`description`、`price`、`commercial_allowed`、`stage_plan_pref` |
| `items[].cover_url`                         | `COMMISSION_ITEM_IMAGE` | `seq_no` 1 的圖；沒有圖是空字串                                                                                               |

`GET /orders/{id}` 的回應（2026/12/7 前端草案）：要登入，只有這筆的委託人或創作者拿得到，其他人回 404（不透露案件存在）。先定「待乙方報價」「待甲方付款」畫面用得到的部分，討論牆、結案要的欄位做到時再補。

| 欄位                      | 來源                               | 說明                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ORDER` 的欄位            | `ORDER`                            | `order_id`、`status`、`creator_id`、`commissioner_id`、申請內容（`canvas_orientation`、`custom_size`、`age_rating`、`spec_note`、`license_level`、`budget`、`expected_date`）、契約快照（`item_title_snapshot`、`item_description_snapshot`、`deposit_percent_snapshot`、`revision_count_snapshot`、`stage_plan_snapshot`）、報價（`work_start_date`、`work_end_date`、`quote_amount`，待報價時是 null）、`created_at` |
| `creator`、`commissioner` | `USER`                             | 雙方的 `id`、`nickname`、`avatar_url`，頁面依登入者挑「對方」                                                                                                                                                                                                                                                                                                                                                          |
| `reference_images[]`      | `ORDER_REFERENCE_IMAGE`            | 依 `seq_no` 排序的圖片網址                                                                                                                                                                                                                                                                                                                                                                                             |
| `stages[]`                | `ORDER_STAGE`、`ORDER_STAGE_IMAGE` | 依 `stage_no` 排序；每個階段帶 `stage_no`、`deadline`、`confirm_status`、`submitted_at`（還沒上傳是 null）、`images[]`（該階段稿件的 `draft_url`，依 `seq_no` 排序，沒上傳是空陣列；製作中不回傳 `final_url`，結案下載另定）。待報價時是空陣列（2026/12/22 討論牆補）                                                                                                                                                  |

`POST /orders/{id}/quote` 的請求（2026/12/7 定）：要登入，只有這筆的創作者能呼叫，規則見 [features.md 4.2](features.md#42-報價創作者填寫)。

| 欄位              | 必填 | 說明                                                                                                                                                                          |
| ----------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quote_amount`    | ✓    | 大於 0 的整數                                                                                                                                                                 |
| `work_start_date` | ✓    | `YYYY-MM-DD`，不早於今天                                                                                                                                                      |
| `stages[]`        | ✓    | 每個階段一筆 `{ stage_no, deadline }`；`stage_no` 要剛好是這筆分段方案的全部（五點 1～5、三點 1／4／5）。最後一階段的 `deadline` 就是 `work_end_date`，後端自己寫，前端不另送 |

日期要依序不倒退（開始日期 ≤ 第一階段 ≤ … ≤ 最後一階段）。成功回 200，後端記 `creator_agreed_at`、建立 `ORDER_STAGE`、狀態改「待甲方付款」。失敗時不改任何資料，並帶回可以直接顯示的訊息：

| 狀態碼 | 情況                                   |
| ------ | -------------------------------------- |
| 401    | 沒登入                                 |
| 403    | 不是這筆的創作者                       |
| 404    | 找不到案件                             |
| 409    | 狀態不是「待乙方報價」（例如已被取消） |
| 422    | 金額或日期不合規則、階段不齊           |

`POST /orders/{id}/payment/plan` 的請求（2026/12/11 定）：要登入，只有這筆的委託人能呼叫，畫面見 [features.md 4.3](features.md#43-付款頁委託人)。原本的 `POST /orders/{id}/confirm-quote` 併進來，因為付款資訊頁只有一顆「確認送出」。

| 欄位           | 必填 | 說明                                                              |
| -------------- | ---- | ----------------------------------------------------------------- |
| `payment_plan` | ✓    | `先付訂金`／`一次付清`；訂金快照是「無需先支付」時只能 `一次付清` |

成功回 200，後端一次做完：記 `commissioner_agreed_at`、`ORDER.payment_plan`，建立一筆 `PAYMENT`（託管入款、待託管，金額：先付訂金＝訂金、一次付清＝最終報價），產生虛擬帳號，`due_at`＝現在＋3 天。之後的帳號、期限由 `GET /orders/{id}/payment` 取得。失敗時不改任何資料，並帶回可以直接顯示的訊息：

| 狀態碼 | 情況                                                     |
| ------ | -------------------------------------------------------- |
| 401    | 沒登入                                                   |
| 403    | 不是這筆的委託人                                         |
| 404    | 找不到案件                                               |
| 409    | 狀態不是「待甲方付款」，或已經送出過方案（已有虛擬帳號） |
| 422    | `payment_plan` 不合法（含無訂金卻選先付訂金）            |

`GET /orders/{id}/payment` 的回應（2026/12/14 補）：只有這筆的委託人拿得到，還沒送出方案時沒有資料。回 `payment_plan`、`amount`（這次要匯的金額）、`bank_code`、`bank_name`、`virtual_account`、`due_at`，以及 `status`（`PAYMENT.status`，這頁只會是 `待託管`：已託管的案件已進製作中，進不來）。

`POST /orders/{id}/payment/actions` 的請求（2026/12/14 定）：要登入，只有這筆的委託人能呼叫，畫面見 [features.md 4.3](features.md#43-付款頁委託人)。

| 欄位     | 必填 | 說明                                   |
| -------- | ---- | -------------------------------------- |
| `action` | ✓    | 只有 `simulate_paid`（模擬入帳，demo） |

成功回 200：`PAYMENT.status` 待託管 → 已託管，寫 `paid_at`；`ORDER.status` 待甲方付款 → 製作中（契約成立，進第一階段）。

失敗時不改任何資料，並帶回可以直接顯示的訊息：

| 狀態碼 | 情況                                           |
| ------ | ---------------------------------------------- |
| 401    | 沒登入                                         |
| 403    | 不是這筆的委託人                               |
| 404    | 找不到案件，或還沒送出付款方案（沒有虛擬帳號） |
| 409    | 狀態不是「待甲方付款」，或付款已託管           |
| 422    | `action` 不合法                                |

一次頁（委託成立頁、付款逾期取消通知頁，[features.md 4.3](features.md#43-付款頁委託人)）（2026/12/14 定）：

- `GET /orders/{id}` 回應多帶 `seen_notices`：目前登入者在這筆案件看過的一次頁，`notice_type` 陣列（例：`["委託成立"]`）。前端點進案件時依 `status` 與這個陣列決定先顯示哪一頁。
- `POST /orders/{id}/notices/{notice_type}/seen`：一次頁顯示時呼叫，新增一列 `ORDER_NOTICE_SEEN`（目前登入者）；已經有就不重複新增，一樣回 200。這筆的委託人或創作者才能呼叫（403），找不到案件 404，`notice_type` 不合法 422。

`POST /orders/{id}/cancel` 的請求（2026/12/11 定）：要登入，這筆的委託人或創作者都能呼叫，畫面見 [features.md 4.8](features.md#48-取消委託燈箱)。

| 欄位            | 必填 | 說明                                 |
| --------------- | ---- | ------------------------------------ |
| `cancel_reason` | ✓    | 去掉頭尾空白後 1～250 字，會告知對方 |

成功回 200，後端存 `cancel_reason`、狀態改「已取消」。失敗時不改任何資料，並帶回可以直接顯示的訊息：

| 狀態碼 | 情況                                                       |
| ------ | ---------------------------------------------------------- |
| 401    | 沒登入                                                     |
| 403    | 不是這筆的委託人或創作者                                   |
| 404    | 找不到案件                                                 |
| 409    | 狀態不是「待乙方報價」或「待甲方付款」（例如已被對方取消） |
| 422    | 原因空白或超過 250 字                                      |

`POST /orders` 的請求（2026/12/3 定）：要登入，`multipart/form-data`（[5.2](#52-圖片上傳機制未定案)）。契約快照（[4.1](#41-契約快照欄位)）和委託人是誰都由後端自己取得，前端不送。

| 欄位                       | 必填 | 說明                                       |
| -------------------------- | ---- | ------------------------------------------ |
| `item_id`                  | ✓    | 可委託項目                                 |
| `canvas_orientation`       | ✓    | `直式`／`橫式`                             |
| `age_rating`               | ✓    | `全年齡`／`R-18`                           |
| `license_level`            | ✓    | `個人`／`商業`                             |
| `custom_size`、`spec_note` |      | 沒填是 null                                |
| `budget`                   |      | 大於 0 的整數，沒填是 null                 |
| `expected_date`            |      | `YYYY-MM-DD`，沒填是 null                  |
| `reference_images`         |      | 0 到多個檔案，寫進 `ORDER_REFERENCE_IMAGE` |

成功回 201 與 `{ order_id }`，狀態是「待乙方報價」。失敗時不建立 `ORDER`，並帶回可以直接顯示給使用者的訊息：

| 狀態碼 | 情況                                                               |
| ------ | ------------------------------------------------------------------ |
| 401    | 沒登入                                                             |
| 403    | 帳號不是「正常」；委託自己的項目（ACC-07）；還沒手機驗證（ACC-06） |
| 404    | 找不到項目                                                         |
| 409    | 創作者暫不接案                                                     |
| 422    | 項目不可商用卻選「商業」                                           |

### 2.5 模組五｜通知與評價

| 方法與路徑                          | 用途                                   | 對應畫面                                            | 對應資料表     |
| ----------------------------------- | -------------------------------------- | --------------------------------------------------- | -------------- |
| `GET /notifications`                | 通知列表（專案通知／系統公告）         | [5.2 通知中心「通知」頁籤](features.md#52-通知中心) | `NOTIFICATION` |
| `POST /notifications/mark-all-read` | 全部標為已讀                           | [5.2](features.md#52-通知中心)                      | `NOTIFICATION` |
| `GET /notifications/unread-count`   | 未讀數（header 鈴鐺紅點、頁籤旁數字）  | [5.2](features.md#52-通知中心)                      | `NOTIFICATION` |
| `GET /conversations`                | 對話頁籤列表（各案件最新一則訊息預覽） | [5.2 通知中心「對話」頁籤](features.md#52-通知中心) | `MESSAGE`      |

---

## 3. 金額／結算類特殊 API

[data-model.md 5.1](data-model.md#51-哪些值刻意不存) 明確列出這些值刻意不存欄位、全部即時計算，所以前端**不能自己算，一定要靠 API 拿到後端算好的數字**：

| 值                                                             | 怎麼拿到                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 對應規則                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| 本階段金額                                                     | `GET /orders/{id}/stages` 回應裡每個階段帶 `amount` 欄位。**這只是顯示用的試算金額，不代表撥款**——撥款只發生在三個時點：第一階段確認（撥訂金）、完稿定稿（撥尾款）、終止合作結算，中間階段確認不觸發撥款（2026/10/15 定案，見 [order-lifecycle.md 三｜付款方案](order-lifecycle.md#三金額與結算公式)）。`POST /orders/{id}/stages/{stage_no}/confirm` 只有在 `stage_no`＝1（撥訂金）或＝5（確認收稿，撥尾款）時才會連帶產生 `PAYMENT` 已撥款紀錄，中間階段的 confirm 只改 `ORDER_STAGE` 確認狀態；一次付清案件的完稿窗口期滿，由後端排程自動定稿並撥款 | [order-lifecycle.md 三｜階段金額拆分、付款方案](order-lifecycle.md#三金額與結算公式)                          |
| 補款金額                                                       | `GET /orders/{id}/topup` 回應                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `quote_amount` − `PAYMENT` 已託管入款加總，[data-model.md 4.4](data-model.md#44-order-結案方式判斷不另設欄位) |
| 終止合作結算試算（委託人已付／創作者可得／委託人退款或應補付） | `GET /orders/{id}/termination-preview`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | [order-lifecycle.md 三｜終止合作結算](order-lifecycle.md#三金額與結算公式)                                    |
| 目前進行到哪一階段                                             | `GET /orders/{id}/stages` 查哪一筆未確認                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | [data-model.md 5.1](data-model.md#51-哪些值刻意不存)                                                          |
| 結案方式（已完成／已終止，是否雙輸）                           | `GET /orders/{id}` 回應需帶 `status`、`completed_at`、`terminated_by_id`、`terminated_at`，前端依此判斷                                                                                                                                                                                                                                                                                                                                                                                                                                                | [data-model.md 4.4](data-model.md#44-order-結案方式判斷不另設欄位)                                            |
| followers／following 數字                                      | `GET /users/{id}` 回應帶計數，或 `GET /users/{id}/followers`／`following` 回應帶 `total`                                                                                                                                                                                                                                                                                                                                                                                                                                                               | [data-model.md 5.1](data-model.md#51-哪些值刻意不存)                                                          |

---

## 4. 跨模組規則

### 4.1 契約快照欄位

`GET /orders/{id}` 要回傳的快照欄位與各自鎖定時間點，詳細規則見 [order-lifecycle.md 五](order-lifecycle.md#五契約快照與同意)：

| 欄位                                                                                                                                                                              | 鎖定時間點                                                                                                                                                                         | 送出委託申請後／契約成立後回應是否不同                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `item_title_snapshot`、`item_description_snapshot`、項目範例圖片快照（`ORDER_ITEM_SNAPSHOT_IMAGE`）、`deposit_percent_snapshot`、`revision_count_snapshot`、`stage_plan_snapshot` | 甲方**送出委託申請時**（2026/10/15 定案，這些欄位都在這個時間點一起鎖；說明與圖片為 2026/10/17 新增，不是契約成立時，見 [data-model.md 4.1](data-model.md#41-order-契約快照欄位)） | 申請時就鎖定，申請後與契約成立後回應相同                                                                              |
| 授權層級                                                                                                                                                                          | 送出委託申請時                                                                                                                                                                     | 同上                                                                                                                  |
| 報價金額、起訖日、各階段 `deadline`                                                                                                                                               | 乙方報價時填寫，甲方確認報價時鎖定                                                                                                                                                 | 報價前為空，確認後鎖定                                                                                                |
| `creator_agreed_at`／`commissioner_agreed_at`                                                                                                                                     | 乙方送出報價時／甲方在付款頁按「確認送出」時（2026/10/15 起，甲方不再記在送出申請時）                                                                                              | 申請後、報價後、付款前，`commissioner_agreed_at` 皆為空                                                               |
| 其餘契約快照（表單填寫內容、付款方式等，不含上面四個欄位）                                                                                                                        | 平台確認入帳（契約成立）時                                                                                                                                                         | 成立前後欄位內容不同，待確認是否要用同一個 API 回應區分「草稿版」與「鎖定版」，見 [5.1](#51-後端框架與基礎慣例未定案) |

### 4.2 權限規則（動作 → 允許呼叫者）

同一筆 `ORDER`，甲方（`commissioner_id`）與乙方（`creator_id`）能呼叫的動作不同：

| 動作                                                                                | 允許呼叫者                     |
| ----------------------------------------------------------------------------------- | ------------------------------ |
| `POST /orders`（送出申請）                                                          | 甲方（帳號被鎖時擋下）         |
| `POST /orders/{id}/quote`（報價）                                                   | 乙方                           |
| `POST /orders/{id}/payment/plan`（確認報價、選付款方案）                            | 甲方                           |
| `POST /orders/{id}/notices/{notice_type}/seen`（記錄看過一次頁）                    | 甲方或乙方皆可（各記各的）     |
| `POST /orders/{id}/stages/{stage_no}/submissions`（上傳稿件）                       | 乙方                           |
| `POST /orders/{id}/stages/{stage_no}/confirm`（確認階段；`stage_no`＝5 為確認收稿） | 甲方                           |
| `POST /orders/{id}/cancel`（取消委託）                                              | 甲方或乙方皆可（契約成立前）   |
| `POST /orders/{id}/terminate`（終止合作）                                           | 甲方或乙方皆可（契約成立後）   |
| `POST /orders/{id}/ratings`（評價）                                                 | 甲方或乙方皆可，雙向各自評對方 |
| `POST /orders/{id}/settlement-due/*`（補付應補付金額）                              | 甲方                           |

判斷方式已定案，見 [5.6](#56-同一帳號雙重身份時訂單類-api-怎麼判斷現在是哪一方)。

### 4.3 狀態機對應（API → 狀態轉移）

對照 [order-lifecycle.md 一｜ORDER.status](order-lifecycle.md#一委託狀態機)：

| API                                                                                                                                                                        | 觸發的狀態轉移                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `POST /orders`                                                                                                                                                             | 建立，進入「待乙方報價」                                                                       |
| `POST /orders/{id}/quote`                                                                                                                                                  | 「待乙方報價」→「待甲方付款」                                                                  |
| `POST /orders/{id}/payment/actions`（`action=simulate_paid`）                                                                                                              | 「待甲方付款」→「製作中」（契約成立）                                                          |
| `POST /orders/{id}/stages/5/confirm`（確認收稿，一次付清）／`POST /orders/{id}/topup/actions`（`action=simulate_paid`，只付訂金）／後端排程（一次付清，完稿 7 天窗口期滿） | 「製作中」→「已完成」                                                                          |
| `POST /orders/{id}/terminate`                                                                                                                                              | 「製作中」→「已終止」                                                                          |
| `POST /orders/{id}/cancel`                                                                                                                                                 | 「待乙方報價」或「待甲方付款」→「已取消」                                                      |
| 無對應 API（後端排程觸發；demo／測試用 `POST /orders/{id}/debug/actions` 代替）                                                                                            | 付款逾期自動取消、逾期強制結算、補款逾期結算，見 [5.4](#54-系統排程觸發的動作與測試用時間控制) |

---

## 5. 待確認事項

以下每項都是跟淳對規格前要先討論的議程，寫清楚情境、選項與影響範圍，方便直接拿去開會用。

### 5.1 後端框架與基礎慣例未定案

**狀態：框架已定案（FastAPI），錯誤格式／分頁／驗證方式仍待確認**

- **框架：FastAPI**（2026/10/15 定案），理由：
  1. **自動產生互動式 API 文件**（Swagger UI／ReDoc，直接從程式碼的型別標註與 Pydantic model 生成）。這正好解決這份 `api.md` 存在的問題——對規格時不用再手動一條條核對 request/response，FastAPI 生出來的文件就是即時、保證跟程式碼一致的規格，之後 api.md 可以只留「這支 API 做什麼、對應哪個畫面」，細節欄位直接看自動文件。
  2. 用 Python type hint 寫，概念上接近 TypeScript 的型別系統，對完全沒寫過後端但寫 TS 的人會比較好上手。
  3. 內建檔案上傳處理（`UploadFile`），正好對上 [5.2](#52-圖片上傳機制未定案) 已定案的「直傳後端」方案，不用額外找套件。
  4. 比 Django 輕量，這個專案明確「沒有營運後台」（[prd.md](prd.md#mvp-範圍)），用不到 Django admin 這類開箱即用但這裡不需要的功能；搭配 **SQLModel**（FastAPI 作者寫的套件，整合 SQLAlchemy＋Pydantic）可以直接對應 ER 圖的 20 張表，schema 只要寫一次。
- **還沒定案的部分**：錯誤格式、分頁、驗證方式，待跟淳對規格時一起定，暫定對齊 FastAPI 慣例：`HTTPException`＋統一的錯誤 response model、`page`＋`page_size` 查詢參數、`OAuth2PasswordBearer`＋JWT。
- **影響範圍**：幾乎所有 list／寫入類 API 的格式，建議第一次對規格會議就先定這三件事，其他 endpoint 才能照同一套慣例寫。

### 5.2 圖片上傳機制未定案

**狀態：已定案 — 方案 A（直傳後端）**

- 涉及的上傳情境：`USER.avatar_url`（單張）、`WORK_IMAGE`（1～20 張）、`COMMISSION_ITEM_IMAGE`（1～5 張）、`ORDER_STAGE_IMAGE`（每次 1～5 張）、`ORDER_REFERENCE_IMAGE`、聊天室 `MESSAGE.image_url`（單張），全部採用**方案 A：前端 `multipart/form-data` 直接丟後端存檔、回網址**，不做 presigned URL／雲端直傳。
- 實務上：有圖片的建立／更新 API（`POST /works`、`PATCH /works/{id}`、`POST /commission-items`、`PATCH /commission-items/{id}`、`PATCH /me/profile`、`POST /orders`、`POST /orders/{id}/messages`、`POST /orders/{id}/stages/{stage_no}/submissions`）body 都改成 `multipart/form-data`，圖片檔案與其他欄位一起送；後端存檔位置（本機磁碟或之後換物件儲存）是淳的實作細節，不影響這裡的 API 形狀。
- **`ORDER_STAGE_IMAGE` 整組覆蓋**（見 [data-model.md 4.3](data-model.md#43-order_stage_image-上傳規則)）：重傳時前端把這次要送的全部圖片（1～5 張）一次放進同一個 `POST /orders/{id}/stages/{stage_no}/submissions` 請求，後端收到後刪掉該 `stage_id` 底下所有舊列、整組重寫、`seq_no` 從 1 重編——不是逐張增量上傳，前端也不需要先呼叫刪除 API。
- **影響範圍**：第 1 節共用慣例已標註圖片類 API 是 `multipart/form-data` 的例外；對規格時跟淳確認檔案大小限制（各畫面已有的 5MB／張）在後端怎麼擋（框架層級或自己寫驗證）。

### 5.3 模擬金流按鈕要不要獨立 API

**狀態：已定案 — 用 action 參數合併**

- 「模擬入帳」這個 demo 用按鈕，用吃 `action` 參數的 API（已反映在第 2.4 節）：
  - `POST /orders/{id}/payment/actions`、`POST /orders/{id}/topup/actions`、`POST /orders/{id}/settlement-due/actions`，body `{ "action": "simulate_paid" }`
  - 2026/12/14 拿掉「通知已○○」按鈕後 `action` 只剩一個值，仍保留參數，不改路徑。
- **決定原因**：這次 demo 不打算真的串綠界代收轉付，所以不需要為了「之後好拔掉換 webhook」預先把每個按鈕切成獨立 endpoint；用 action 參數省事，之後如果真要做 v1.1 金流串接，屆時這塊 API 會整個重新設計，現在不用先做乾淨切分。

### 5.4 系統排程觸發的動作與測試用時間控制

**狀態：已定案 — 可調閾值 ＋ demo-only 手動觸發，組合使用**

> 這一項直接對應 [acceptance.md 第 5 節「還沒決定」#6](acceptance.md#5-待確認事項)：E2E-05、E2E-06、E2E-07 子情境 D 都標了「需時間控制」，acceptance.md 寫明「這點留給 api.md 決定」——這裡是決定內容，對規格時跟淳確認可行性，確定後回 `acceptance.md` 把 #6 從「還沒決定」移到「已定案」。

- **情境**：以下動作都是後端排程／cron 觸發，不是前端按按鈕（見 [order-lifecycle.md 二｜計時規則](order-lifecycle.md#二計時規則)），前端完全不呼叫 API 觸發，只被動收到通知後重新 `GET /orders/{id}`：
  - 付款期限 3 天到期未入帳 → 自動取消（E2E-07 子情境 D）
  - 完稿 7 天窗口期滿（起算點為最近一次完稿上傳時間，每次重傳重算，提前交稿也從上傳當下起算）：一次付清 → 自動完成（E2E-09）；只付訂金 → 進入 7 天等待期，等待期滿仍未補齊 → 依「完稿視同已確認」結算（E2E-05）
  - 乙方尚未上傳完稿、整筆委託最終截稿日 +30 天仍未了結 → 系統強制結算，只看委託人有沒有確認（E2E-06）
  - 任何結算後委託人應補付未付 → 鎖帳號（只擋 `POST /orders`，見 [order-lifecycle.md 三](order-lifecycle.md#結算後的鎖帳號與補付入口)）
- **可調閾值**：把 3／7／30 天抽成設定值（環境變數或設定檔），正式環境用正常天數，測試／demo 環境調小（例如 3 天→30 秒、30 天→5 分鐘）。要注意「完稿窗口 7 天接著等待期 7 天」這種連續計時，調小後測試仍要等兩段。
- **demo-only 手動觸發**：新增一組 debug 專用 API，風格對齊 [5.3](#53-模擬金流按鈕要不要獨立-api) 的 action 參數決定，不用再想獨立 endpoint 命名：
  `POST /orders/{id}/debug/actions`，body `{ "action": "expire_payment" | "expire_topup" | "expire_topup_grace" | "force_settle" }`，直接把指定 `ORDER` 推進到對應的逾期／結算後狀態（`expire_topup`＝完稿 7 天窗口期滿：一次付清自動完成、只付訂金進等待期；`expire_topup_grace`＝等待期滿結算）。只在非正式環境開放（例如用環境變數整組關掉這個 router），上線前拔掉或鎖權限。
- **分工**：可調閾值驗的是「到期後邏輯對不對」，手動觸發驗的是「結算金額對不對」且不用等任何時間，兩者互補，Playwright 測試視情境選一種用。
- **影響範圍**：`acceptance.md` E2E-05、E2E-06、E2E-07 子情境 D、E2E-09 這幾條測試可以直接用 `/debug/actions` 寫，不用真的等待（或搭配調小的閾值測「到期後」的那一刻）。

### 5.5 聊天室與通知更新機制：輪詢頻率，還是要做推播

**狀態：已定案 — 輪詢，依場景分頻率**

- **不做 WebSocket／SSE**：`MESSAGE`、`NOTIFICATION` 在 [features.md](features.md#47-聊天室) 都明確定義為「非即時」，這是產品本身的決定，不是技術妥協。真正的即時推播要處理持久連線、斷線重連、多分頁／多裝置同步、後端要維護連線狀態——這些成本對一個兩人、demo 規模、本來就設計成非即時的專案不成比例。輪詢足夠，且前後端都是目前已經在用的一般 REST API，不需要多學一套技術。
- **輪詢怎麼切，依場景給不同頻率**：
  | 場景                           | 打哪支 API                        | 頻率                             | 什麼時候跑／停                                                                              |
  | ------------------------------ | --------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------- |
  | header 通知鈴鐺未讀數          | `GET /notifications/unread-count` | 15～30 秒                        | 使用者登入後全站背景跑；分頁切到背景（`document.visibilitychange`）就停止或降頻，省後端資源 |
  | 通知中心「對話」頁籤           | `GET /conversations`              | 不常駐輪詢，打開頁籤時打一次即可 | 頁籤收起就停                                                                                |
  | 討論牆聊天室（浮動視窗展開時） | `GET /orders/{id}/messages`       | 5～8 秒                          | 只有視窗展開時才跑，收起就停；使用者正盯著看，可以比鈴鐺快一點                              |
- **實作方式**：Vue3 寫一個共用 composable（例如 `usePolling(fetchFn, intervalMs)`），在 `onMounted` 啟動 `setInterval`，在 `onUnmounted` 與 `visibilitychange` 切背景時清掉，三個場景共用同一套邏輯，不用各自重複寫計時器管理。
- **實作時留意**：demo 使用者數量是個位數，上面的頻率對後端負擔不是問題；`GET /notifications/unread-count` 這支輕量 API 若淳覺得沒差，也可以直接拿掉，前端改打 `GET /notifications` 自己算未讀數，不影響其他設計。

### 5.6 同一帳號雙重身份時，訂單類 API 怎麼判斷「現在是哪一方」

**狀態：已定案**

- **情境**：約稿管理「已委託」「已接案」兩個頁籤是同一個使用者，但一個是甲方視角一個是乙方視角；報價、確認階段、終止合作這些 API 的權限判斷都要分清楚呼叫者是 `ORDER.commissioner_id` 還是 `creator_id`。
- **定案**：後端直接用 token 裡的 `user_id` 比對該筆 `ORDER` 的兩個欄位、依結果決定能呼叫哪些動作（例如報價只能乙方呼叫、確認階段只能甲方呼叫），**前端不傳任何「視角」參數**，全部由後端依資料判斷，這樣前端沒有機會傳錯視角造成誤判。
- **影響範圍**：[4.2 權限規則](#42-權限規則動作-→-允許呼叫者)整張表就是這個判斷邏輯的具體動作清單，對規格時逐條跟淳確認錯誤回應格式（例如呼叫者不是允許的一方時回什麼錯誤碼）。

### 5.7 防自刷（同帳號不能委託自己）由後端擋，前端只是提示

**狀態：已定案（2026/12/3）**

- **情境**：[features.md 1.3](features.md#13-身份)「委託人與創作者是同一個帳號時，擋下送出委託」。
- **決定**：檢查放在後端（防止前端被跳過），擋下時回 403 與訊息，見 [2.4](#24-模組四委託流程與協作) 的 `POST /orders`。

### 5.8 標籤比對（去空白、英文不分大小寫、沿用既有標籤）由前端查詢還是後端處理

**狀態：已定案 — 後端處理**

- **情境**：上傳作品／委託項目時掛標籤，規則是「比對到既有標籤就沿用，不新增」（見 [features.md 0](features.md#0-共用規則分類與標籤)）。
- **定案**：`POST /works`、`POST /commission-items` 的標籤欄位送**文字陣列**，不送 `tag_id`；去空白、英文不分大小寫、沿用既有標籤或新建的正規化邏輯全部由後端處理（避免兩人同時建立同義字造成競態重複）。
- `GET /tags?q=` 保留，作為前端輸入時的自動完成建議，純粹方便使用者打字，不影響送出格式、也不是必要欄位。

### 5.9 作品、可委託項目的上傳與編輯怎麼送

**狀態：已定案（2026/11/25，前後端都由彥廷做）**

- **適用**：`POST /works`、`PATCH /works/{id}`、`POST /commission-items`、`PATCH /commission-items/{id}`，body 都是 `multipart/form-data`（見 [5.2](#52-圖片上傳機制未定案)）。
- **一般欄位**：欄位名稱沿用 `data-model.md`（`title`、`content`、`description`、`price`、`commercial_allowed`、`stage_plan_pref`、`category_id`、`purpose_id`）。類型、用途沒選時不送這個欄位，後端存 null。
- **標籤**：同名欄位 `tags` 重複送，每個值一個標籤文字（例：`tags=厚塗`、`tags=日系`）；比對、沿用由後端做（見 [5.8](#58-標籤比對去空白英文不分大小寫沿用既有標籤由前端查詢還是後端處理)）。
- **新增的圖片**：同名欄位 `images` 重複送，每個值一個檔案；送的順序就是 `seq_no`，第一張是封面。
- **編輯一律整份覆蓋**：PATCH 每次都把表單全部欄位送齊，後端整份蓋掉，不做「只送有改的欄位」。標籤同樣整組覆蓋：這次沒送到的標籤關聯就刪掉。
- **編輯時的圖片**：
  - 留下來的舊圖：同名欄位 `kept_image_urls` 重複送，每個值一個原本的圖片網址，照畫面上的順序。
  - 這次新加的圖：照新增時的 `images` 送。
  - 後端：刪掉不在 `kept_image_urls` 裡的舊圖列，`seq_no` 從 1 重編，順序是「留下的舊圖（照 `kept_image_urls` 順序）→ 新圖（照 `images` 順序）」。
  - 前端的圖片格沒有拖曳排序（只能刪、只能加在最後），所以畫面順序本來就是「舊圖在前、新圖在後」，和後端重編的規則一致。
  - 張數上限、至少 1 張的規則同新增（[features.md 3.2](features.md#32-上傳一般作品)、[3.3](features.md#33-上傳可委託項目)），後端用「留下的＋新加的」總數檢查。
- **編輯可委託項目不影響已送出申請的案件**：案件讀送出申請當下的快照（[order-lifecycle.md 五](order-lifecycle.md#五契約快照與同意)）。
- **為什麼這樣定**：舊圖只有網址、前端沒有原檔，沒辦法像階段稿件那樣整組重傳檔案；用網址指出「留哪些」最簡單，後端也不用另外開刪圖 API。
