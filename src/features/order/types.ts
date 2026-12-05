// 案件狀態標籤用的狀態值。
// 前 6 個對應 ORDER.status（order-lifecycle.md）。「待補款」「已補款待確認」不存進 ORDER.status，
// 由頁面從 ORDER＋PAYMENT 算出來再傳（2026/11/9 決議，open-questions.md 第 9 題）。
export type OrderStatusTagStatus =
  | 'awaiting-quote'
  | 'awaiting-payment'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'terminated'
  | 'awaiting-top-up'
  | 'top-up-pending-confirm'

// ORDER_STAGE.stage_no：五點分段是 1～5，三點分段是 1／4／5，不遞補（data-model.md 4.2）
export type StageNo = 1 | 2 | 3 | 4 | 5

// MESSAGE：案件聊天室的一則訊息（data-model.md 2.4，欄位以 FigJam 為準）
// 一則最多 1 張圖；只傳圖片時 content 是空字串；沒有已讀欄位（聊天室不做已讀／未讀）
export type Message = {
  message_id: string
  order_id: string
  sender_id: string // 傳訊者的 USER.id；等於目前登入者就是「自己的訊息」
  content: string
  image_url: string | null
  created_at: string // ISO 時間字串
}

// ORDER.status：只有 6 個值（order-lifecycle.md 一）。
// 是 OrderStatusTagStatus 的一部分，所以可以直接傳給 OrderStatusTag；中文文字查 statusLabel.ts
export type OrderStatus =
  'awaiting-quote' | 'awaiting-payment' | 'in-progress' | 'completed' | 'cancelled' | 'terminated'

// ORDER：委託案件（data-model.md 2.3，欄位以 FigJam 為準），只列畫面用得到的欄位
// 「目前在哪個階段」不存在這裡，從 OrderStage 找第一個未確認的階段（data-model.md 5.1）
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

// ORDER_STAGE：每個階段一列，五點分段 5 列、三點分段 3 列（stage_no 是 1／4／5）
export type OrderStage = {
  stage_id: string
  order_id: string
  stage_no: StageNo
  deadline: string // 'YYYY-MM-DD'
  confirm_status: '未確認' | '已確認' // 欄位表 2026/11/11 定案（data-model.md 第 6 節 #14）
}

// 約稿管理列表的一筆（GET /orders 回應，api.md 2.3 草案，待後端確認）
// 除了 ORDER 本身，順便帶回卡片要顯示、但不在 ORDER 表的東西，前端就不用每張卡片再打一次 API
export type OrderPartySummary = {
  id: string // USER.id
  nickname: string // USER.nickname
  avatar_url: string | null // USER.avatar_url，null ＝ 用預設圖
}
export type OrderListItem = Order & {
  creator: OrderPartySummary // 雙方都帶，頁面依頁籤挑「對方」
  commissioner: OrderPartySummary
  payment_due_at: string | null // PAYMENT.due_at：產生 ATM 虛擬帳號後才有，之前是 null
  current_stage: { stage_no: StageNo; deadline: string } | null // 第一個未確認的階段；製作中以外是 null
}

// 委託申請頁的一個可委託項目（COMMISSION_ITEM 裡這頁用得到的欄位＋封面）
// 不 import explore/types 的 CommissionItem：features 之間不互相 import（structure.md 2.2）
export type ApplyItem = {
  item_id: string
  title: string
  description: string
  price: number // 新台幣整數，畫面上才格式化
  commercial_allowed: boolean // false ＝ 授權範圍只能選「個人」（features.md 4.1）
  stage_plan_pref: '三點分段' | '五點分段'
  cover_url: string // COMMISSION_ITEM_IMAGE 的 seq_no 1；沒有圖是空字串
}

// 委託申請頁打開時一次拿的資料（fetchApplyInfo 回傳）
// 不含收款帳戶：委託人不該拿到
export type ApplyInfo = {
  creator: OrderPartySummary & {
    is_open: boolean // Amilu 燈，後端算好（data-model.md 5.1）
    deposit_percent: '30%' | '50%' | '無需先支付' // CREATOR_PROFILE.deposit_percent
    revision_count: number // CREATOR_PROFILE.revision_count
  }
  items: ApplyItem[] // 這位創作者的所有項目，給「更換項目」用；包含網址帶來的那筆
}

// 送出委託申請時給後端的資料（POST /orders）；欄位名對齊 FigJam 的 ORDER
// 不含契約快照、委託人是誰：後端自己從資料庫和登入身分拿，不能相信前端送的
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

// 成功拿到新案件編號；失敗拿到要顯示給使用者的文字
export type CreateOrderResult = { ok: true; order_id: string } | { ok: false; message: string }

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
