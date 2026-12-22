// 假的案件聊天室資料，給聊天室視窗（ChatRoom）測試用。
// 訊息形狀用 features/order/types.ts 的 Message（對齊 MESSAGE）；使用者沿用 mocks/user.ts。
// 之後後端好了，訊息改從 GET /orders/{id}/messages 拿（api.md 草案），到時候只要改這個檔。
// 訂單與階段給委託討論牆左欄（OrderSidePanel）測試用。

import type {
  Message,
  Order,
  OrderListItem,
  OrderStage,
  OrderStageImage,
  OrderApplication,
  StageNo,
  PaymentInfo,
  UserSeenType,
} from '@/features/order/types'
import { MOCK_USERS } from '@/mocks/user'
import gameArt from '@/assets/purpose/game-art.webp'
import characterArt from '@/assets/category/character-art.webp'
import work03 from '@/assets/work/work-03.webp'
import work05 from '@/assets/work/work-05.webp'
import work08 from '@/assets/work/work-08.webp'
import work11 from '@/assets/work/work-11.webp'

// 目前登入的人（自己）和聊天的對象
const me = MOCK_USERS[0]!
const partner = MOCK_USERS[2]!

export const MOCK_CURRENT_USER_ID = me.id

// 聊天室標題列要的資料：對方是誰、哪個案件
// item_title_snapshot 是 ORDER 送出申請時複製的項目標題（契約快照），案件畫面一律讀這個
export const MOCK_CHAT_ORDER = {
  order_id: 'o_001',
  item_title_snapshot: '頭像（肩膀以上）',
  partner,
}

// 訊息依時間由舊到新排；刻意跨兩天，測日期分隔線
export const MOCK_MESSAGES: Message[] = [
  {
    message_id: 'm_001',
    order_id: 'o_001',
    sender_id: partner.id,
    content: '你好！草稿預計 10/11 前上傳，有想補充的參考圖可以直接傳在這裡～',
    image_url: null,
    created_at: '2026-10-09T14:02:00+08:00',
  },
  {
    message_id: 'm_002',
    order_id: 'o_001',
    sender_id: me.id,
    content: '好的，我補一張服裝參考',
    image_url: null,
    created_at: '2026-10-09T14:10:00+08:00',
  },
  {
    message_id: 'm_003',
    order_id: 'o_001',
    sender_id: me.id,
    content: '', // 只傳圖片
    image_url: characterArt,
    created_at: '2026-10-09T14:10:00+08:00',
  },
  {
    message_id: 'm_004',
    order_id: 'o_001',
    sender_id: partner.id,
    content: '收到！配色我先照這張來畫',
    image_url: null,
    created_at: '2026-10-09T14:25:00+08:00',
  },
  {
    message_id: 'm_005',
    order_id: 'o_001',
    sender_id: partner.id,
    content: '',
    image_url: gameArt,
    created_at: '2026-10-09T14:26:00+08:00',
  },
  // ── 隔天 ──
  {
    message_id: 'm_006',
    order_id: 'o_001',
    sender_id: me.id,
    content: '早安～想問背景可以改成淡藍色嗎？\n如果會加價也沒關係',
    image_url: null,
    created_at: '2026-10-10T09:05:00+08:00',
  },
  {
    message_id: 'm_007',
    order_id: 'o_001',
    sender_id: partner.id,
    content: '可以喔，不用加價，草稿會一起換上',
    image_url: null,
    created_at: '2026-10-10T09:40:00+08:00',
  },
]

// 製作中、五點分段、卡在草稿（Figma 616:398）
export const MOCK_ORDER_IN_PROGRESS: Order = {
  order_id: 'o_001', // 跟聊天室同一筆
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: '頭像（肩膀以上）',
  status: 'in-progress',
  quote_amount: 1800,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-10-01T10:00:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}
export const MOCK_STAGES_IN_PROGRESS: OrderStage[] = [
  {
    stage_id: 's_001',
    order_id: 'o_001',
    stage_no: 1,
    deadline: '2026-10-11',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 's_002',
    order_id: 'o_001',
    stage_no: 2,
    deadline: '2026-10-13',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 's_003',
    order_id: 'o_001',
    stage_no: 3,
    deadline: '2026-10-20',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 's_004',
    order_id: 'o_001',
    stage_no: 4,
    deadline: '2026-10-31',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 's_005',
    order_id: 'o_001',
    stage_no: 5,
    deadline: '2026-11-05',
    confirm_status: '未確認',
    submitted_at: null,
  },
]

// 製作中、三點分段、卡在精稿：stage_no 是 1／4／5（不遞補），草稿已確認，所以目前階段是 4
export const MOCK_ORDER_THREE_STAGE: Order = {
  order_id: 'o_002',
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: '頭像（肩膀以上）',
  status: 'in-progress',
  quote_amount: 1800,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-09-28T15:30:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

export const MOCK_STAGES_THREE_STAGE: OrderStage[] = [
  {
    stage_id: 's_006',
    order_id: 'o_002',
    stage_no: 1,
    deadline: '2026-10-11',
    confirm_status: '已確認',
    submitted_at: '2026-10-10T20:00:00+08:00',
  },
  {
    stage_id: 's_007',
    order_id: 'o_002',
    stage_no: 4,
    deadline: '2026-10-25',
    confirm_status: '未確認',
    submitted_at: '2026-10-24T21:30:00+08:00',
  },
  {
    stage_id: 's_008',
    order_id: 'o_002',
    stage_no: 5,
    deadline: '2026-11-05',
    confirm_status: '未確認',
    submitted_at: null,
  },
]

// 已完成、五點分段（Figma 616:460）：全部階段已確認，結案時間看 completed_at
export const MOCK_ORDER_COMPLETED: Order = {
  order_id: 'o_003',
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: '頭像（肩膀以上）',
  status: 'completed',
  quote_amount: 1800,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-09-20T11:00:00+08:00',
  completed_at: '2026-10-30T18:00:00+08:00',
  terminated_at: null,
  rating_for_creator: 5,
}

export const MOCK_STAGES_COMPLETED: OrderStage[] = [
  {
    stage_id: 's_009',
    order_id: 'o_003',
    stage_no: 1,
    deadline: '2026-10-05',
    confirm_status: '已確認',
    submitted_at: '2026-10-04T19:00:00+08:00',
  },
  {
    stage_id: 's_010',
    order_id: 'o_003',
    stage_no: 2,
    deadline: '2026-10-10',
    confirm_status: '已確認',
    submitted_at: '2026-10-09T22:00:00+08:00',
  },
  {
    stage_id: 's_011',
    order_id: 'o_003',
    stage_no: 3,
    deadline: '2026-10-15',
    confirm_status: '已確認',
    submitted_at: '2026-10-14T20:30:00+08:00',
  },
  {
    stage_id: 's_012',
    order_id: 'o_003',
    stage_no: 4,
    deadline: '2026-10-20',
    confirm_status: '已確認',
    submitted_at: '2026-10-19T21:00:00+08:00',
  },
  {
    stage_id: 's_013',
    order_id: 'o_003',
    stage_no: 5,
    deadline: '2026-10-28',
    confirm_status: '已確認',
    submitted_at: '2026-10-27T18:00:00+08:00',
  },
]

export const MOCK_ORDER_STAGES: OrderStage[] = [
  ...MOCK_STAGES_IN_PROGRESS,
  ...MOCK_STAGES_THREE_STAGE,
  ...MOCK_STAGES_COMPLETED,
  // o_007（我是創作者、五點分段）：第 1、2 階段已確認，第 3 階段還沒上傳
  {
    stage_id: 'o_007_01',
    order_id: 'o_007',
    stage_no: 1,
    deadline: '2026-10-10',
    confirm_status: '已確認',
    submitted_at: '2026-10-09T20:00:00+08:00',
  },
  {
    stage_id: 'o_007_02',
    order_id: 'o_007',
    stage_no: 2,
    deadline: '2026-10-17',
    confirm_status: '已確認',
    submitted_at: '2026-10-16T20:00:00+08:00',
  },
  {
    stage_id: 'o_007_03',
    order_id: 'o_007',
    stage_no: 3,
    deadline: '2026-10-24',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_007_04',
    order_id: 'o_007',
    stage_no: 4,
    deadline: '2026-10-31',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_007_05',
    order_id: 'o_007',
    stage_no: 5,
    deadline: '2026-11-07',
    confirm_status: '未確認',
    submitted_at: null,
  },
  // o_013（待付款、三點分段 1／4／5）：報價時建好，還沒開工
  {
    stage_id: 'o_013_01',
    order_id: 'o_013',
    stage_no: 1,
    deadline: '2026-12-20',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_013_04',
    order_id: 'o_013',
    stage_no: 4,
    deadline: '2026-12-28',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_013_05',
    order_id: 'o_013',
    stage_no: 5,
    deadline: '2027-01-05',
    confirm_status: '未確認',
    submitted_at: null,
  },
  // o_014（付款逾期取消）：報價時填的日期還留著
  {
    stage_id: 'o_014_01',
    order_id: 'o_014',
    stage_no: 1,
    deadline: '2026-12-12',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_014_04',
    order_id: 'o_014',
    stage_no: 4,
    deadline: '2026-12-20',
    confirm_status: '未確認',
    submitted_at: null,
  },
  {
    stage_id: 'o_014_05',
    order_id: 'o_014',
    stage_no: 5,
    deadline: '2026-12-28',
    confirm_status: '未確認',
    submitted_at: null,
  },
]

// 階段稿件圖片表（ORDER_STAGE_IMAGE）：一列＝某階段的一張圖，用 stage_id 對應階段表；只有已上傳的階段有
// draft_url 是牆上看的稿，final_url 結案後才給下載（製作中不回傳）
export const MOCK_ORDER_STAGE_IMAGES: OrderStageImage[] = [
  // o_002：草稿 2 張、精稿 1 張
  { stage_id: 's_006', seq_no: 1, draft_url: work03, final_url: work03 },
  { stage_id: 's_006', seq_no: 2, draft_url: work05, final_url: work05 },
  { stage_id: 's_007', seq_no: 1, draft_url: work08, final_url: work08 },
  // o_003（已完成）：每階段 1 張
  { stage_id: 's_009', seq_no: 1, draft_url: work03, final_url: work03 },
  { stage_id: 's_010', seq_no: 1, draft_url: work05, final_url: work05 },
  { stage_id: 's_011', seq_no: 1, draft_url: work08, final_url: work08 },
  { stage_id: 's_012', seq_no: 1, draft_url: work11, final_url: work11 },
  { stage_id: 's_013', seq_no: 1, draft_url: work11, final_url: work11 },
  // o_007：第 1、2 階段各 1 張
  { stage_id: 'o_007_01', seq_no: 1, draft_url: work05, final_url: work05 },
  { stage_id: 'o_007_02', seq_no: 1, draft_url: work11, final_url: work11 },
]

// ── 約稿管理列表用（features.md 3.7）──
// 以 me（im_temp_id）為主角：前半是「我委託別人」，後半是「別人委託我」，六種狀態都至少出現一次
// created_at 刻意錯開，測排序（新到舊）

// 已委託｜進行中：待報價，還沒有報價金額
export const MOCK_ORDER_AWAITING_QUOTE: Order = {
  order_id: 'o_004',
  creator_id: 'painter_01',
  commissioner_id: me.id,
  item_title_snapshot: '全身立繪',
  status: 'awaiting-quote',
  quote_amount: null,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-10-12T09:20:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

// 已委託｜歷史：契約成立前取消
// 待報價、創作者是 moon_sketch（接案中：開放＋有項目＋已開通），案件頁甲方小卡會顯示橘色「接案中」
// 申請的項目是 ci_003；快照值照創作者設定（訂金 30%、修改 2 次）
export const MOCK_ORDER_AWAITING_QUOTE_OPEN_CREATOR: Order = {
  order_id: 'o_011',
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: '角色立繪（全身含背景）',
  status: 'awaiting-quote',
  quote_amount: null,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-10-14T10:30:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

// 已委託｜待甲方付款，訂金快照「無需先支付」：測付款資訊頁的唯讀單張卡（features.md 4.3）
// 一開始就是報完價的狀態，用 im_temp_id 登入直接從約稿管理點進去測，不用先切 moon_sketch 報價
export const MOCK_ORDER_AWAITING_PAYMENT_NO_DEPOSIT: Order = {
  order_id: 'o_013',
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: 'Q版頭像（含簡單背景）',
  status: 'awaiting-payment',
  quote_amount: 1200,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-12-08T14:00:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

// 已委託｜歷史：付款逾期，系統自動取消（features.md 4.3 最後一點）
// 一開始就是逾期取消後的狀態（12/14 決定用 mock，不做計時）；cancel_reason 是 null ＝ 逾期（data-model.md 4.4）
// 測一次頁：im_temp_id、moon_sketch 各自第一次點進來先看到逾期通知，看過之後點進來是唯讀案件頁
export const MOCK_ORDER_PAYMENT_EXPIRED: Order = {
  order_id: 'o_014',
  creator_id: 'moon_sketch',
  commissioner_id: me.id,
  item_title_snapshot: '角色立繪（全身含背景）',
  status: 'cancelled',
  quote_amount: 3000,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-12-01T11:00:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

export const MOCK_ORDER_CANCELLED: Order = {
  order_id: 'o_005',
  creator_id: 'painter_01',
  commissioner_id: me.id,
  item_title_snapshot: 'Q版貼圖 8 張',
  status: 'cancelled',
  quote_amount: 2400,
  revision_count_snapshot: 1,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-09-10T20:00:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: 3,
}

// 已接案｜進行中：我報價了，等委託人付款
export const MOCK_ORDER_RECEIVED_AWAITING_PAYMENT: Order = {
  order_id: 'o_006',
  creator_id: me.id,
  commissioner_id: 'painter_01',
  item_title_snapshot: '頭像（肩膀以上）',
  status: 'awaiting-payment',
  quote_amount: 1500,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-10-14T13:00:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

// 已接案｜進行中：製作中
export const MOCK_ORDER_RECEIVED_IN_PROGRESS: Order = {
  order_id: 'o_007',
  creator_id: me.id,
  commissioner_id: 'moon_sketch',
  item_title_snapshot: '全身立繪',
  status: 'in-progress',
  quote_amount: 4500,
  revision_count_snapshot: 3,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-10-03T16:45:00+08:00',
  completed_at: null,
  terminated_at: null,
  rating_for_creator: null,
}

// 已接案｜歷史：終止合作
export const MOCK_ORDER_RECEIVED_TERMINATED: Order = {
  order_id: 'o_008',
  creator_id: me.id,
  commissioner_id: 'moon_sketch',
  item_title_snapshot: 'Q版貼圖 8 張',
  status: 'terminated',
  quote_amount: 2400,
  revision_count_snapshot: 1,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-08-25T10:10:00+08:00',
  completed_at: null,
  terminated_at: '2026-09-15T18:00:00+08:00',
  rating_for_creator: null,
}

// ── 只給個人專頁合作評分用（features.md 2.7）──
// 雙方都不是登入者（im_temp_id），所以不會出現在約稿管理。
// moon_sketch 收到的評分：o_003 的 5、o_009 的 4、o_010 的 4 → 平均 4.33 → 顯示 4.3（4 顆全星＋半顆）
// painter_01 只有 o_005 的 3 → 3.0；im_temp_id 只有 o_008 且還沒評 → 尚無評分
export const MOCK_ORDER_RATED_A: Order = {
  order_id: 'o_009',
  creator_id: 'moon_sketch',
  commissioner_id: 'painter_01',
  item_title_snapshot: '半身角色立繪',
  status: 'completed',
  quote_amount: 3200,
  revision_count_snapshot: 2,
  stage_plan_snapshot: '五點分段',
  created_at: '2026-08-01T10:00:00+08:00',
  completed_at: '2026-08-30T18:00:00+08:00',
  terminated_at: null,
  rating_for_creator: 4,
}

export const MOCK_ORDER_RATED_B: Order = {
  order_id: 'o_010',
  creator_id: 'moon_sketch',
  commissioner_id: 'a_very_long_account_id_for_test',
  item_title_snapshot: '頭像（肩膀以上）',
  status: 'terminated',
  quote_amount: 1800,
  revision_count_snapshot: 1,
  stage_plan_snapshot: '三點分段',
  created_at: '2026-07-10T10:00:00+08:00',
  completed_at: null,
  terminated_at: '2026-07-28T18:00:00+08:00',
  rating_for_creator: 4,
}

// 全部案件（沒排序、沒篩選）：order/api.ts 從這裡挑出要的
export const MOCK_ORDERS: Order[] = [
  MOCK_ORDER_IN_PROGRESS,
  MOCK_ORDER_THREE_STAGE,
  MOCK_ORDER_COMPLETED,
  MOCK_ORDER_AWAITING_QUOTE,
  MOCK_ORDER_AWAITING_QUOTE_OPEN_CREATOR,
  MOCK_ORDER_AWAITING_PAYMENT_NO_DEPOSIT,
  MOCK_ORDER_CANCELLED,
  MOCK_ORDER_PAYMENT_EXPIRED,
  MOCK_ORDER_RECEIVED_AWAITING_PAYMENT,
  MOCK_ORDER_RECEIVED_IN_PROGRESS,
  MOCK_ORDER_RECEIVED_TERMINATED,
  MOCK_ORDER_RATED_A,
  MOCK_ORDER_RATED_B,
]

// ── 約稿管理列表的回應（GET /orders，api.md 2.3 草案）──
// 假裝是後端組好的：ORDER ＋ 雙方 USER 摘要 ＋ 付款期限 ＋ 目前階段

// 付款期限（PAYMENT.due_at）：只有待付款、且已產生虛擬帳號的案件有
const PAYMENT_DUE_AT: Record<string, string> = {
  o_006: '2026-10-17T13:00:00+08:00',
}

function toParty(userId: string) {
  const user = MOCK_USERS.find((u) => u.id === userId)!
  return { id: user.id, nickname: user.nickname, avatar_url: user.avatar_url }
}

function toCurrentStage(order: Order) {
  if (order.status !== 'in-progress') return null
  const stage = MOCK_ORDER_STAGES.find(
    (s) => s.order_id === order.order_id && s.confirm_status === '未確認',
  )
  if (!stage) return null
  return { stage_no: stage.stage_no, deadline: stage.deadline }
}

export const MOCK_ORDER_LIST: OrderListItem[] = MOCK_ORDERS.map((order) => ({
  ...order,
  creator: toParty(order.creator_id),
  commissioner: toParty(order.commissioner_id),
  payment_due_at: PAYMENT_DUE_AT[order.order_id] ?? null,
  current_stage: toCurrentStage(order),
}))

// 案件頁（features.md 4.2）要的申請內容，用 order_id 對應 MOCK_ORDERS／MOCK_ORDER_LIST（像 JOIN）
// 目前有待報價的 o_004（Figma 595:6510，創作者 painter_01 暫不接案）、o_011（創作者 moon_sketch 接案中）、
// 待付款且無訂金的 o_013、付款逾期取消的 o_014；其餘訂單的案件頁還沒做，之後補
// 快照欄位是送出申請當時複製的值，之後創作者改設定不會跟著變
// 之後後端好了，改從 GET /orders/{id} 拿，到時候整段刪掉
export const MOCK_ORDER_APPLICATIONS: Record<string, OrderApplication> = {
  // 製作中的 o_001、o_002、o_007（討論牆用）
  o_001: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '肩膀以上，表情溫柔，背景淡色即可。',
    license_level: '個人',
    budget: 1800,
    expected_date: '2026-11-10',
    reference_images: [characterArt],
    item_description_snapshot: '頭像（肩膀以上），含簡單背景，交付高解析 PNG。',
    deposit_percent_snapshot: '30%',
    work_start_date: '2026-10-04',
    work_end_date: '2026-11-05',
    cancel_reason: null,
  },
  o_002: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '社群頭貼用，表情開心。',
    license_level: '個人',
    budget: 1500,
    expected_date: '2026-11-10',
    reference_images: [characterArt],
    item_description_snapshot: '頭像（肩膀以上），含簡單背景，交付高解析 PNG。',
    deposit_percent_snapshot: '50%',
    work_start_date: '2026-10-04',
    work_end_date: '2026-11-05',
    cancel_reason: null,
  },
  o_007: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '全身立繪，服裝參考附圖。',
    license_level: '商業',
    budget: 4500,
    expected_date: '2026-11-15',
    reference_images: [characterArt, gameArt],
    item_description_snapshot: '全身角色立繪，含簡單場景背景，交付 PSD 分層檔與高解析 PNG。',
    deposit_percent_snapshot: '30%',
    work_start_date: '2026-10-05',
    work_end_date: '2026-11-07',
    cancel_reason: null,
  },
  o_004: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: null,
    license_level: '個人',
    budget: 2000,
    expected_date: '2026-11-30',
    reference_images: [gameArt, characterArt],
    item_description_snapshot: '全身立繪，含簡單背景。', // 暫代文字，Figma 的說明文字待對照
    deposit_percent_snapshot: '30%',
    work_start_date: null,
    work_end_date: null,
    cancel_reason: null,
  },
  o_011: {
    canvas_orientation: '橫式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '角色為白髮雙馬尾少女，服裝參考附圖的制服款式，背景單色即可。',
    license_level: '商業',
    budget: 3500,
    expected_date: '2026-12-10',
    reference_images: [characterArt, gameArt],
    item_description_snapshot: '全身角色立繪，含簡單場景背景，交付 PSD 分層檔與高解析 PNG。',
    deposit_percent_snapshot: '30%',
    work_start_date: null,
    work_end_date: null,
    cancel_reason: null,
  },
  o_013: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '社群頭貼用，表情開心，背景淡色即可。',
    license_level: '個人',
    budget: 1200,
    expected_date: '2027-01-10',
    reference_images: [characterArt],
    item_description_snapshot: 'Q版頭像一張，含簡單背景，交付高解析 PNG。',
    deposit_percent_snapshot: '無需先支付',
    // 已報價：開工日和截稿日（＝最後一階段）由創作者填好
    work_start_date: '2026-12-15',
    work_end_date: '2027-01-05',
    cancel_reason: null,
  },
  o_014: {
    canvas_orientation: '直式',
    custom_size: null,
    age_rating: '全年齡',
    spec_note: '角色設定見附圖，背景以森林為主。',
    license_level: '個人',
    budget: 3000,
    expected_date: '2026-12-31',
    reference_images: [characterArt],
    item_description_snapshot: '全身角色立繪，含簡單場景背景，交付 PSD 分層檔與高解析 PNG。',
    deposit_percent_snapshot: '30%',
    work_start_date: '2026-12-08',
    work_end_date: '2026-12-28',
    cancel_reason: null, // null ＝ 付款逾期由系統取消，不是有人按取消
  },
}

// 案件頁的階段交稿日，用 order_id 對應；待報價的案件還沒有，所以一開始是空的
// 創作者送出報價（submitQuote）時寫進來，fetchOrderDetail 再讀出來；重新整理後消失
// 之後後端好了，改從 GET /orders/{id} 拿，到時候整段刪掉

export const MOCK_PAYMENTS: Record<string, PaymentInfo> = {}

// 一次頁看過紀錄（ORDER_NOTICE_SEEN）：一個物件＝某人看過某筆的某種一次頁；一開始是空的，一次頁顯示時 push，重新整理後消失
export const MOCK_PAGE_SEEN: UserSeenType[] = []
