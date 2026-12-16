// 每個型別上方標一種用途：
// 【輸入】頁面送給後端（api.ts 函式的參數）
// 【輸出】後端回給頁面（api.ts 函式的回傳值）
// 【零件】不直接收送，用來組成別的型別
// 【選項】只是一組可用的值
// 【本機】只存在瀏覽器，不送後端

// 【選項】案件狀態標籤能顯示的狀態｜OrderStatusTag、OrderCard 用
// 內容：OrderStatus 的 6 個＋頁面自己算出來的「待補款」（「已補款待確認」2026/12/14 隨「通知已補款」拿掉）
export type OrderStatusTagStatus =
  | 'awaiting-quote'
  | 'awaiting-payment'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'terminated'
  | 'awaiting-top-up'

// 【選項】階段編號｜五點分段 1～5，三點分段 1／4／5
export type StageNo = 1 | 2 | 3 | 4 | 5

// 【輸出】聊天室的一則訊息｜ChatRoom 用（api 函式還沒寫，目前直接吃 mock）
export type Message = {
  message_id: string
  order_id: string
  sender_id: string // 傳訊者的 USER.id；等於目前登入者就是「自己的訊息」
  content: string
  image_url: string | null
  created_at: string // ISO 時間字串
}

// 【選項】資料庫 ORDER.status 實際存的 6 個狀態
export type OrderStatus =
  'awaiting-quote' | 'awaiting-payment' | 'in-progress' | 'completed' | 'cancelled' | 'terminated'

// 【零件】約稿管理卡片和案件頁「都要」的訂單欄位｜組成 OrderListItem、OrderDetail
export type Order = {
  order_id: string
  creator_id: string // 創作者帳號 ID（＝USER.id），FK → CREATOR_PROFILE.user_id
  commissioner_id: string // 委託人的 USER.id
  item_title_snapshot: string // 契約快照：送出申請時的項目標題
  status: OrderStatus
  quote_amount: number | null // 委託總額（創作者報價）；待報價時還沒有，是 null
  revision_count_snapshot: number // 契約快照：包含幾次修改
  stage_plan_snapshot: '三點分段' | '五點分段' // 契約快照：分段方案
  created_at: string // 委託申請建立時間，約稿管理依這個排序（features.md 3.7）
  completed_at: string | null // 已完成的時間，還沒完成時是 null
  terminated_at: string | null // 終止的時間，沒被終止時是 null
  rating_for_creator: number | null // 委託人給創作者的評分 1～5；還沒評是 null。個人專頁的合作評分取它的平均（features.md 2.7）
}

// 【輸出】訂單的一個階段（含是否已確認）｜OrderSidePanel 用（api 函式還沒寫，目前直接吃 mock）
export type OrderStage = {
  stage_id: string
  order_id: string
  stage_no: StageNo
  deadline: string // 'YYYY-MM-DD'
  confirm_status: '未確認' | '已確認' // 欄位表 2026/11/11 定案（data-model.md 第 6 節 #14）
  submitted_at: string | null
}

export type OrderStageImage = {
  stage_id: string
  seq_no: number
  draft_url: string
  final_url: string
}

// 【零件】一方的暱稱和頭像｜組成 OrderListItem、OrderDetail、ApplyInfo
export type OrderPartySummary = {
  id: string // USER.id
  nickname: string // USER.nickname
  avatar_url: string | null // USER.avatar_url，null ＝ 用預設圖
}

// 【輸出】fetchOrders() 回傳｜約稿管理頁的一張卡片
// 內容：Order＋雙方暱稱頭像＋付款期限＋目前階段
export type OrderListItem = Order & {
  creator: OrderPartySummary // 雙方都帶，頁面依頁籤挑「對方」
  commissioner: OrderPartySummary
  payment_due_at: string | null // PAYMENT.due_at：產生 ATM 虛擬帳號後才有，之前是 null
  current_stage: { stage_no: StageNo; deadline: string } | null // 第一個未確認的階段；製作中以外是 null
}

// 【零件】「只有案件頁要」的訂單欄位｜組成 OrderDetail；假資料存在 MOCK_ORDER_APPLICATIONS
// 內容：申請表填的內容（圖片已是網址）＋說明與訂金快照＋開工／完工日
export type OrderApplication = {
  canvas_orientation: '直式' | '橫式'
  custom_size: string | null // 選填，沒填是 null
  age_rating: '全年齡' | 'R-18'
  spec_note: string | null
  license_level: '個人' | '商業'
  budget: number | null
  expected_date: string | null // 'YYYY-MM-DD'
  reference_images: string[]
  item_description_snapshot: string
  deposit_percent_snapshot: '30%' | '50%' | '無需先支付'
  work_start_date: string | null
  work_end_date: string | null
  cancel_reason: string | null
}

// 【輸出】fetchOrderDetail() 回傳｜案件頁
// 內容：Order＋OrderApplication＋雙方暱稱頭像＋各階段截稿日
export type OrderDetail = Order &
  OrderApplication & {
    creator: OrderPartySummary & { is_open: boolean } // is_open：Amilu 燈，後端算好（data-model.md 5.1）；案件頁小卡的「接案中」標籤用
    commissioner: OrderPartySummary
    stages: (Pick<OrderStage, 'stage_no' | 'deadline' | 'confirm_status' | 'submitted_at'> & {
      images: string[]
    })[]
  }

// 【零件】申請頁的一個可委託項目｜組成 ApplyInfo；CommissionItemSelect 用
export type ApplyItem = {
  item_id: string
  title: string
  description: string
  price: number // 新台幣整數，畫面上才格式化
  commercial_allowed: boolean // false ＝ 授權範圍只能選「個人」（features.md 4.1）
  stage_plan_pref: '三點分段' | '五點分段'
  cover_url: string // COMMISSION_ITEM_IMAGE 的 seq_no 1；沒有圖是空字串
}

// 【輸出】fetchApplyInfo() 回傳｜申請頁打開時
// 內容：創作者資料＋他的所有可委託項目
export type ApplyInfo = {
  creator: OrderPartySummary & {
    is_open: boolean // Amilu 燈，後端算好（data-model.md 5.1）
    deposit_percent: '30%' | '50%' | '無需先支付' // CREATOR_PROFILE.deposit_percent
    revision_count: number // CREATOR_PROFILE.revision_count
  }
  items: ApplyItem[] // 這位創作者的所有項目，給「更換項目」用；包含網址帶來的那筆
}

// 【輸入】createOrder() 的參數｜申請頁按「送出」
// 內容：使用者填的表單＋選的項目＋圖片檔（快照由後端自己用 item_id 查）
export type NewOrder = {
  item_id: string
  canvas_orientation: '直式' | '橫式'
  custom_size: string | null // 選填，沒填是 null
  age_rating: '全年齡' | 'R-18'
  spec_note: string | null
  license_level: '個人' | '商業'
  budget: number | null
  expected_date: string | null // 'YYYY-MM-DD'
  reference_images: File[]
}

// 【輸出】createOrder() 回傳｜成功給新案件編號，失敗給錯誤文字
export type CreateOrderResult = { ok: true; order_id: string } | { ok: false; message: string }

// 【輸入】submitQuote() 的參數｜案件頁創作者按「確認並送出」
// 內容：最終報價＋開始日期＋每個階段的交稿日；截稿日＝最後一階段的 deadline，不另送（api.md）
export type NewQuote = {
  quote_amount: number // 大於 0 的整數
  work_start_date: string // 'YYYY-MM-DD'
  stages: { stage_no: StageNo; deadline: string }[] // 五點 1～5、三點 1／4／5
}

// 【輸出】submitQuote() 回傳｜成功不用帶東西（頁面本來就知道是哪筆），失敗給錯誤文字
export type SubmitQuoteResult = { ok: true } | { ok: false; message: string }

// 【輸出】cancelOrder() 回傳｜同 SubmitQuoteResult：成功不帶東西，失敗給錯誤文字
export type CancelOrderResult = { ok: true } | { ok: false; message: string }

// 【本機】申請頁草稿，存在 IndexedDB｜applyDraft.ts、OrderApplyPage 用
// 內容：和表單欄位一樣，但數字和日期還是字串（還沒驗證）
export type ApplyDraft = {
  item_id: string
  canvas_orientation: '直式' | '橫式'
  custom_size: string
  age_rating: '全年齡' | 'R-18'
  spec_note: string
  license_level: '個人' | '商業'
  budget: string
  expected_date: string // 'YYYY-MM-DD'，沒填是空字串
  reference_images: File[]
}

// 【選項】付款方案（ORDER.payment_plan）｜付款資訊頁二選一；訂金快照「無需先支付」時只能一次付清
export type PaymentPlan = '先付訂金' | '一次付清'

// 【選項】付款狀態（PAYMENT.status）｜order-lifecycle 第四節的全部 6 個；請前往完成付款頁只會遇到「待託管」，其他留給補款、補付、撥款
export type PaymentStatus = '待託管' | '已託管' | '已撥款' | '已退款' | '已逾期' | '已取消'

// 【輸出】fetchPayment() 回傳（GET /orders/{id}/payment）｜請前往完成付款頁
// 內容：送出方案時產生的 ATM 虛擬帳號與應付金額；還沒送出方案時是 null
export type PaymentInfo = {
  payment_plan: PaymentPlan
  amount: number // 這次要匯的金額：先付訂金＝訂金、一次付清＝最終報價
  bank_code: string
  bank_name: string
  virtual_account: string
  due_at: string // 付款期限，ISO 字串（送出方案當下＋3 天）
  status: PaymentStatus
}

// 【選項】一次頁的種類（ORDER_NOTICE_SEEN.notice_type）｜委託成立頁、付款逾期取消通知頁
export type NoticeOnceType = '委託成立' | '付款逾期取消'

// 【零件】一列看過紀錄（ORDER_NOTICE_SEEN）｜沒有這列＝還沒看過；假資料存在 mock 陣列，一次頁顯示時新增
export type UserSeenType = {
  user_id: string
  order_id: string
  notice_type: NoticeOnceType
  seen_at: string
}

// 【輸出】submitPaymentPlan() 回傳｜失敗給錯誤文字
export type SubmitPaymentPlanResult =
  { ok: true; order_id: string } | { ok: false; message: string }

// 【輸出】submitSimulatePayment() 回傳｜失敗給錯誤文字
export type SubmitSimulatePaymentResult = { ok: true } | { ok: false; message: string }
