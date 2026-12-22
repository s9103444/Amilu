// order 功能的「後端呼叫」：頁面一律呼叫這裡，不直接 import mocks（structure.md 3.2）
// 現在是假的，後端好了改成呼叫 GET /orders?role=&phase=、GET /me（api.md 草案），頁面不用動
import { useAuthStore } from '@/features/account/store'
import type {
  ApplyInfo,
  CreateOrderResult,
  NewOrder,
  OrderListItem,
  OrderStatus,
  OrderDetail,
  NewQuote,
  SubmitQuoteResult,
  CancelOrderResult,
  PaymentPlan,
  SubmitPaymentPlanResult,
  PaymentInfo,
  SubmitSimulatePaymentResult,
  NoticeOnceType,
  OrderStage,
} from '@/features/order/types'
import { MOCK_CREATOR_PROFILES } from '@/mocks/creatorProfile'
import { MOCK_USERS } from '@/mocks/user'
import { MOCK_COMMISSION_ITEMS, MOCK_COMMISSION_ITEM_IMAGES } from '@/mocks/commissionItem'
import {
  MOCK_ORDER_APPLICATIONS,
  MOCK_ORDER_LIST,
  MOCK_ORDER_STAGES,
  MOCK_ORDER_STAGE_IMAGES,
  MOCK_PAGE_SEEN,
  MOCK_PAYMENTS,
} from '@/mocks/order'

// 進行中／歷史怎麼分：features.md 3.7（歷史＝三種終態）
const ONGOING_STATUSES: OrderStatus[] = ['awaiting-quote', 'awaiting-payment', 'in-progress'] // 進行中的 3 種
const HISTORY_STATUSES: OrderStatus[] = ['completed', 'cancelled', 'terminated'] // 歷史的 3 種

// 【流程④-1：OrderManagementPage 切頁籤或打開時呼叫】回傳「我」在這個角色、這個階段的案件，新到舊
// role 是「我」的身分：commissioner ＝ 我委託的（已委託）、creator ＝ 我接的（已接案）
export async function fetchOrders(
  role: 'commissioner' | 'creator',
  phase: 'ongoing' | 'history',
): Promise<OrderListItem[]> {
  const me = useAuthStore().currentUser
  if (!me) return [] // 沒登入就沒有案件（之後 /me/* 會有路由守衛擋掉）
  const statuses = phase === 'ongoing' ? ONGOING_STATUSES : HISTORY_STATUSES

  return MOCK_ORDER_LIST.filter(
    (order) => (role === 'commissioner' ? order.commissioner_id : order.creator_id) === me.id,
  )
    .filter((order) => statuses.includes(order.status))
    .sort((a, b) => b.created_at.localeCompare(a.created_at)) // 新到舊
}

// 【流程⑤-1：OrderManagementPage 打開時呼叫】我有沒有開通創作者商店（之後改讀 GET /me 的 store_approved）
export async function fetchIsCreator(): Promise<boolean> {
  const me = useAuthStore().currentUser
  if (!me) return false
  const profile = MOCK_CREATOR_PROFILES.find((p) => p.user_id === me.id)
  return profile?.store_approved ?? false // 沒有這筆 ＝ 沒開通過
}

// 【委託申請頁打開時由 OrderApplyPage 呼叫】用網址帶來的項目 ID，一次拿創作者設定＋他的所有項目
// 後端好了改成呼叫 GET /commission-items/{id}/apply-info（api.md 2.4）
// 找不到項目或創作者回傳 null；換項目時不用再呼叫，items 已經全部拿到了
export async function fetchApplyInfo(itemId: string): Promise<ApplyInfo | null> {
  const item = MOCK_COMMISSION_ITEMS.find((item) => item.item_id === itemId)
  if (!item) return null
  const item_user = MOCK_USERS.find((user) => user.id === item.creator_id)
  const item_creator_profile = MOCK_CREATOR_PROFILES.find(
    (profile) => profile.user_id === item.creator_id,
  )
  if (!item_user || !item_creator_profile) return null

  const items = MOCK_COMMISSION_ITEMS.filter((item) => item.creator_id === item_user.id).map(
    (applyItem) => {
      // 用這一輪的 applyItem.item_id 找，每個項目才會拿到自己的封面（seq_no 1）
      const applyItemCover = MOCK_COMMISSION_ITEM_IMAGES.find(
        (image) => image.item_id === applyItem.item_id && image.seq_no === 1,
      )
      return {
        item_id: applyItem.item_id,
        title: applyItem.title,
        description: applyItem.description,
        price: applyItem.price,
        commercial_allowed: applyItem.commercial_allowed,
        stage_plan_pref: applyItem.stage_plan_pref,
        cover_url: applyItemCover?.image_url ?? '', // find 拿到的是整筆圖片資料，只取網址
      }
    },
  )
  return {
    creator: {
      id: item_user.id,
      nickname: item_user.nickname,
      avatar_url: item_user.avatar_url,
      // Amilu 燈：手動開放＋已開通＋至少 1 筆項目（data-model.md 5.1）；上面已找到項目，第三個一定成立
      is_open: item_creator_profile.light_status === '開放' && item_creator_profile.store_approved,
      deposit_percent: item_creator_profile.deposit_percent,
      revision_count: item_creator_profile.revision_count,
    },
    items,
  }
}

// 【委託申請頁按「我要委託」並確認後呼叫】檢查 → 建立一筆「待乙方報價」的案件
// 後端好了改成呼叫 POST /orders（multipart/form-data）；假資料塞進 mock 陣列，重新整理後消失
export async function createOrder(data: NewOrder): Promise<CreateOrderResult> {
  const me = useAuthStore().currentUser
  if (!me) return { ok: false, message: '請先登入帳戶' }
  if (me.account_status !== '正常') return { ok: false, message: '此帳號目前無法發送新的委託' }

  if (!me.phone_verified) return { ok: false, message: '尚未進行手機驗證' }

  const info = await fetchApplyInfo(data.item_id)
  const item = info?.items.find((item) => item.item_id === data.item_id)
  if (!info || !item) return { ok: false, message: '查無此委託項目' }
  if (info.creator.id === me.id) return { ok: false, message: '無法委託自己的項目' } // ACC-07
  if (!info.creator.is_open) return { ok: false, message: '創作者當前不提供接案' }
  if (data.license_level === '商業' && !item.commercial_allowed) {
    return { ok: false, message: '此項目不開放商用' }
  }

  const orderId = `o_${Date.now()}`
  MOCK_ORDER_APPLICATIONS[orderId] = {
    canvas_orientation: data.canvas_orientation,
    custom_size: data.custom_size,
    age_rating: data.age_rating,
    spec_note: data.spec_note,
    license_level: data.license_level,
    budget: data.budget,
    expected_date: data.expected_date,
    reference_images: data.reference_images.map((image) => URL.createObjectURL(image)),
    item_description_snapshot: item.description,
    deposit_percent_snapshot: info.creator.deposit_percent,
    work_start_date: null,
    work_end_date: null,
    cancel_reason: null,
  }

  MOCK_ORDER_LIST.push({
    order_id: orderId,
    creator_id: info.creator.id,
    commissioner_id: me.id,
    // 契約快照：送出這一刻複製一份，創作者之後改設定不影響這筆
    item_title_snapshot: item.title,
    revision_count_snapshot: info.creator.revision_count,
    stage_plan_snapshot: item.stage_plan_pref,
    status: 'awaiting-quote',
    quote_amount: null,
    created_at: new Date().toISOString(),
    completed_at: null,
    terminated_at: null,
    rating_for_creator: null,
    creator: {
      id: info.creator.id,
      nickname: info.creator.nickname,
      avatar_url: info.creator.avatar_url,
    },
    commissioner: { id: me.id, nickname: me.nickname, avatar_url: me.avatar_url },
    payment_due_at: null,
    current_stage: null,
  })
  return { ok: true, order_id: orderId }
}

export async function fetchOrderDetail(orderId: string): Promise<OrderDetail | null> {
  const me = useAuthStore().currentUser
  if (!me) return null
  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return null
  if (theOrder.commissioner_id !== me.id && theOrder.creator_id !== me.id) return null
  // Amilu 燈：手動開放＋至少 1 筆項目＋已開通，三者同時成立（data-model.md 5.1）；後端好了由後端算好回傳
  const creatorProfile = MOCK_CREATOR_PROFILES.find((row) => row.user_id === theOrder.creator_id)
  const hasItem = MOCK_COMMISSION_ITEMS.some((item) => item.creator_id === theOrder.creator_id)
  const isOpen = creatorProfile?.light_status === '開放' && hasItem && creatorProfile.store_approved
  const theStages = MOCK_ORDER_STAGES.filter((stage) => stage.order_id === orderId)
  return {
    ...theOrder,
    ...theOrderApplication,
    creator: { ...theOrder.creator, is_open: isOpen },
    stages: theStages.map((stage) => ({
      ...stage,
      images: MOCK_ORDER_STAGE_IMAGES.filter((image) => image.stage_id === stage.stage_id).map(
        (img) => img.draft_url,
      ),
    })),
  }
}

// 【案件頁創作者按「確認並送出」並確認後呼叫】檢查 → 寫入報價、階段交稿日，狀態改「待甲方付款」
// 後端好了改成呼叫 POST /orders/{id}/quote（api.md）；假資料直接改 mock 物件，重新整理後消失
export async function submitQuote(orderId: string, data: NewQuote): Promise<SubmitQuoteResult> {
  const me = useAuthStore().currentUser
  if (!me) return { ok: false, message: '請先登入帳戶' }

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return { ok: false, message: '找不到這筆案件' }
  if (theOrder.creator_id !== me.id) return { ok: false, message: '只有這筆案件的創作者可以報價' }
  if (theOrder.status !== 'awaiting-quote') return { ok: false, message: '這筆案件目前無法報價' }

  theOrder.quote_amount = data.quote_amount
  theOrder.status = 'awaiting-payment' //待甲方付款
  theOrderApplication.work_start_date = data.work_start_date
  theOrderApplication.work_end_date = data.stages[data.stages.length - 1]?.deadline ?? null
  const submitStage: OrderStage[] = data.stages.map((stage) => ({
    ...stage,
    stage_id: `${orderId}_0${stage.stage_no}`,
    order_id: orderId,
    confirm_status: '未確認',
    submitted_at: null,
  }))
  MOCK_ORDER_STAGES.push(...submitStage)

  return { ok: true }
}

export async function cancelOrder(orderId: string, reason: string): Promise<CancelOrderResult> {
  const me = useAuthStore().currentUser
  if (!me) return { ok: false, message: '請先登入帳戶' }

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return { ok: false, message: '找不到這筆案件' }

  if (me.id !== theOrder.commissioner_id && me.id !== theOrder.creator_id)
    return { ok: false, message: '使用者並非本專案參與人' }

  if (theOrder.status !== 'awaiting-quote' && theOrder.status !== 'awaiting-payment')
    return { ok: false, message: '此階段不可申請取消委託' }

  const theReason = reason.trim()
  if (theReason.length > 250) return { ok: false, message: '輸入內容不得超出250字' }
  if (theReason === '') return { ok: false, message: '輸入內容不得為空' }

  theOrder.status = 'cancelled'
  theOrderApplication.cancel_reason = theReason

  return { ok: true }
}

// 【付款資訊頁按「確認送出」後呼叫】檢查 → 算這次要匯的金額、產生虛擬帳號與期限，存進 MOCK_PAYMENTS
// 後端好了改成呼叫 POST /orders/{id}/payment/plan（api.md）；假資料直接改 mock 物件，重新整理後消失
export async function submitPaymentPlan(
  orderId: string,
  plan: PaymentPlan,
): Promise<SubmitPaymentPlanResult> {
  const me = useAuthStore().currentUser
  if (!me) return { ok: false, message: '請先登入帳戶' }

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return { ok: false, message: '找不到這筆案件' }

  if (me.id !== theOrder.commissioner_id) return { ok: false, message: '使用者並非本專案委託人' }

  if (theOrder.status !== 'awaiting-payment')
    return { ok: false, message: '這筆案件目前無法執行付款' }
  if (MOCK_PAYMENTS[orderId]) return { ok: false, message: '該筆付款已經建立過' }

  if (theOrderApplication.deposit_percent_snapshot === '無需先支付' && plan === '先付訂金')
    return { ok: false, message: '此案件不得選擇先支付訂金之選項' }

  let amount = theOrder.quote_amount
  if (amount === null) return { ok: false, message: '金額顯示異常' }
  const depositPercent = theOrderApplication.deposit_percent_snapshot
  if (plan === '先付訂金') {
    amount = Math.floor(amount * (parseFloat(depositPercent) / 100)) //運算出訂金模式，沒符合條件就是一次付清的數字
  }
  const threeDays = 3 * 24 * 60 * 60 * 1000
  const dueDate = new Date(Date.now() + threeDays).toISOString()

  MOCK_PAYMENTS[orderId] = {
    payment_plan: plan,
    amount: amount,
    // 假資料：平台託管用的虛擬帳號（不是乙方的帳號），之後由後端向金流商取得
    bank_code: '822',
    bank_name: '中國信託',
    virtual_account: '000012345678',
    due_at: dueDate,
    status: '待託管',
  }
  theOrder.payment_due_at = dueDate // 案件頁「前往付款」靠這個判斷：有值去請前往完成付款頁，沒值去付款資訊頁
  return { ok: true, order_id: orderId }
}

// 【請前往完成付款頁打開時呼叫】只有委託人拿得到；還沒送出方案（MOCK_PAYMENTS 沒這筆）回 null
// 後端好了改成呼叫 GET /orders/{id}/payment（api.md）
export async function fetchPayment(orderId: string): Promise<PaymentInfo | null> {
  const me = useAuthStore().currentUser
  if (!me) return null

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return null
  if (theOrder.commissioner_id !== me.id) return null

  return MOCK_PAYMENTS[orderId] ?? null
}

// 【請前往完成付款頁按「模擬入帳」時呼叫】demo 用，代替第三方金流回報入帳
// 檢查 → 付款改「已託管」、訂單改「製作中」（契約成立）；不動 MOCK_PAGE_SEEN，看過紀錄等委託成立頁顯示時才寫
// 後端好了改成呼叫 POST /orders/{id}/payment/actions，body { action: 'simulate_paid' }（api.md）
export async function submitSimulatePayment(orderId: string): Promise<SubmitSimulatePaymentResult> {
  const me = useAuthStore().currentUser
  if (!me) return { ok: false, message: '請先登入帳戶' }

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  const paymentInfo = MOCK_PAYMENTS[orderId]
  if (!theOrder || !theOrderApplication) return { ok: false, message: '找不到這筆案件' }
  if (me.id !== theOrder.commissioner_id) return { ok: false, message: '使用者並非本專案委託人' }
  if (!paymentInfo) return { ok: false, message: '尚未送出付款方案' }
  if (theOrder.status !== 'awaiting-payment') return { ok: false, message: '當前狀態條件不符' }
  if (paymentInfo.status === '已託管') return { ok: false, message: '這筆款項已經入帳' }

  paymentInfo.status = '已託管'
  theOrder.status = 'in-progress'
  return { ok: true }
}

// 【案件頁打開時呼叫（流程②）】問「我看過這筆的這種一次頁嗎」，只讀不寫；沒看過就轉去一次頁
// 後端好了改成讀 GET /orders/{id} 回應的 seen_notices（api.md）
export async function userHaveSeen(orderId: string, noticeType: NoticeOnceType): Promise<boolean> {
  const me = useAuthStore().currentUser
  if (!me) return false

  const userHasSeen = MOCK_PAGE_SEEN.some(
    (item) =>
      me.id === item.user_id && item.order_id === orderId && item.notice_type === noticeType,
  )
  return userHasSeen
}

// 【一次頁（委託成立頁／逾期取消頁）打開時呼叫（流程③）】記下「我看過了」；已經有就不重複加
// 只有這筆的委託人或創作者能寫；失敗畫面不用提示，所以不回傳結果
// 後端好了改成呼叫 POST /orders/{id}/notices/{notice_type}/seen（api.md）
export async function addHaveSeen(orderId: string, noticeType: NoticeOnceType): Promise<void> {
  const me = useAuthStore().currentUser
  if (!me) return

  const theOrder = MOCK_ORDER_LIST.find((order) => order.order_id === orderId)
  const theOrderApplication = MOCK_ORDER_APPLICATIONS[orderId]
  if (!theOrder || !theOrderApplication) return
  if (me.id !== theOrder.commissioner_id && me.id !== theOrder.creator_id) return

  if (await userHaveSeen(orderId, noticeType)) return

  MOCK_PAGE_SEEN.push({
    user_id: me.id,
    order_id: orderId,
    notice_type: noticeType,
    seen_at: new Date().toISOString(),
  })
}
