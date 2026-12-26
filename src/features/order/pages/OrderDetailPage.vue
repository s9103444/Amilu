<template>
  <div class="order-detail-page">
    <div v-if="isLoading" class="content-is-loading">載入中...</div>
    <div v-else-if="order === null" class="content-not-found">查無此案件</div>
    <div v-else class="content-is-found">
      <p class="text-small breadcrumb">首頁／約稿管理／委託項目／{{ order.item_title_snapshot }}</p>
      <div v-if="panelProps" class="wall-layout">
        <OrderSidePanel
          class="wall-side"
          v-bind="panelProps"
          :viewer-role="viewerRole === '乙方' ? 'creator' : 'commissioner'"
          :active="activeMenu"
          @select="onSelect"
        />
        <div class="wall-content">
          <!-- 窄螢幕永遠顯示討論牆（項目檢視在燈箱裡）；桌機才照選單切換 -->
          <div class="wall-view" :class="{ 'wall-view--off': activeMenu !== 'wall' }">
            <DiscussionTitleBar
              :role="viewerRole === '乙方' ? 'creator' : 'commissioner'"
              :is-closed="order.status !== 'in-progress'"
            />
          </div>
          <div v-if="activeMenu === 'item'" class="item-view">
            <OrderItemView
              :order="order"
              :deadlines="deadlines"
              :deposit-percent="depositPercent"
            />
          </div>
        </div>
        <div class="float-content">
          <OrderFloatingButton class="panel-button" status="info" @click="showPanel = true" />
          <Lightbox v-if="showPanel" size="sm" @close="showPanel = false">
            <div class="panel-lightbox">
              <OrderSidePanel
                class="order-panel-float"
                v-bind="panelProps"
                :viewer-role="viewerRole === '乙方' ? 'creator' : 'commissioner'"
                :active="activeMenu"
                hideMenu
              />
              <OrderItemView
                :order="order"
                :deadlines="deadlines"
                :deposit-percent="depositPercent"
              />
              <Button
                v-if="order.status === 'in-progress'"
                class="btn-terminate"
                variant="outline"
                @click="onSelect('terminate')"
                >申請終止合作</Button
              >
            </div>
          </Lightbox>
        </div>
      </div>
      <div v-else class="layout">
        <!-- 左欄：委託內容（唯讀） -->
        <OrderInfoCard class="info-main" :order="order" />
        <!-- 右欄：雙方資訊欄（顯示對方）＋委託排程欄位（甲方唯讀/乙方可編輯）-->
        <div class="info-column">
          <div v-if="otherUser" class="other-party-information">
            <div class="party-header">
              <UserInfoBar
                class="party-user"
                :avatar-url="otherUser.avatar_url"
                :name="otherUser.nickname"
                :user-id="otherUser.id"
                layout="horizontal"
              />
              <!-- 只有對方是創作者（甲方在看）才有 Amilu 燈標籤；委託人沒有（Figma 596:6687） -->
              <OpenStatusTag
                v-if="otherUser.id === order.creator.id"
                :open="order.creator.is_open"
              />
            </div>
            <div class="btns">
              <FollowButton
                size="xs"
                class="party-follow"
                :followed="isFollowed"
                @click="isFollowed = !isFollowed"
              />
              <Button
                class="btn-check-profile"
                variant="outline"
                size="sm"
                @click="router.push(`/users/${otherUser.id}`)"
                >查看專頁</Button
              >
            </div>
          </div>
          <ScheduleCard
            v-model:quote-amount="quote"
            v-model:start-date="startDate"
            v-model:deadlines="deadlinesDraft"
            :stage-plan="order.stage_plan_snapshot"
            :deposit-percent="depositPercent"
            :editable="viewerRole === '乙方' && order.status === 'awaiting-quote'"
            :min-date="todayString()"
          >
            <!-- 放進排程卡底部（ScheduleCard 的插槽） -->
            <div
              class="error-content"
              v-if="
                viewerRole === '乙方' &&
                order.status === 'awaiting-quote' &&
                (quoteError !== '' || dateError !== '')
              "
            >
              <p v-if="quoteError !== ''" class="text-small submit-error">* {{ quoteError }}</p>
              <p v-if="dateError !== ''" class="text-small submit-error">* {{ dateError }}</p>
            </div>
          </ScheduleCard>

          <FormCheckbox
            v-if="viewerRole === '乙方' && order.status === 'awaiting-quote'"
            v-model="agreed"
            class="form-checkbox"
          >
            <span class="text-small agree-text"
              >我已閱讀並同意<span class="terms-link">《服務條款》與本委託授權條款</span></span
            >
          </FormCheckbox>

          <!-- 【甲方｜待乙方報價】等乙方報價，只能取消 -->
          <div
            v-if="viewerRole === '甲方' && order.status === 'awaiting-quote'"
            class="action-buttons"
          >
            <Button disabled>等待對方確認中</Button>
            <Button variant="outline" @click="showCancel = true">取消委託申請</Button>
          </div>
          <!-- 【甲方｜待甲方付款】乙方已報價。點「前往付款」→ 付款資訊頁（spec 4.3） -->
          <div
            v-if="viewerRole === '甲方' && order.status === 'awaiting-payment'"
            class="action-buttons"
          >
            <Button @click="router.push(`/orders/${orderId}/payment`)">前往付款</Button>
            <Button variant="outline" @click="showCancel = true">取消委託申請</Button>
          </div>
          <!-- 【乙方｜待乙方報價】填報價。點「確認並送出」→ onSubmit() → 成功後重讀訂單，狀態變 awaiting-payment，這組消失、換下面那組 -->
          <div
            v-if="viewerRole === '乙方' && order.status === 'awaiting-quote'"
            class="action-buttons"
          >
            <Button :disabled="!canSubmit" @click="onSubmit()">確認並送出</Button>
            <Button variant="outline" @click="showCancel = true">取消委託</Button>
          </div>
          <!-- 【乙方｜待甲方付款】已送出報價，等對方付款（spec 4.2 最後一點） -->
          <div
            v-if="viewerRole === '乙方' && order.status === 'awaiting-payment'"
            class="action-buttons"
          >
            <Button disabled>等待對方確認中</Button>
            <Button variant="outline" @click="showCancel = true">取消委託</Button>
          </div>
          <!-- onSubmit()（送出報價）或 onCancel()（取消委託）失敗時的訊息，顯示在按鈕下方 -->
          <p v-if="submitError" class="text-small submit-error">{{ submitError }}</p>
        </div>
      </div>
    </div>
    <!-- 【取消流程①：上面三顆「取消委託（申請）」任一顆點下去 → showCancel = true → 燈箱掛上】
         【取消流程②：燈箱按「送出」→ emit submit 帶原因 → onCancel(reason)】 -->
    <CancelOrderLightbox v-if="showCancel" @close="showCancel = false" @submit="onCancel" />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { fetchOrderDetail, submitQuote, cancelOrder, userHaveSeen } from '@/features/order/api'
import { useAuthStore } from '@/features/account/store'
import type { OrderDetail, StageNo, NewQuote, OrderPartySummary } from '@/features/order/types'
import OrderItemView from '@/features/order/components/OrderItemView.vue'
import OrderSidePanel from '@/features/order/components/OrderSidePanel.vue'

// 左欄：委託內容卡
import OrderInfoCard from '@/features/order/components/OrderInfoCard.vue'
// 右欄：對方小卡、委託排程（含 StageDeadlineRow、AmountRow）
import UserInfoBar from '@/shared/components/UserInfoBar.vue'
import ScheduleCard from '@/features/order/components/ScheduleCard.vue'
// 按鈕、聊天室浮動按鈕
import Button from '@/shared/components/Button.vue'
import FollowButton from '@/shared/components/FollowButton.vue'
import OpenStatusTag from '@/shared/components/OpenStatusTag.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'
import CancelOrderLightbox from '@/features/order/components/CancelOrderLightbox.vue'
import DiscussionTitleBar from '@/features/order/components/DiscussionTitleBar.vue'
import OrderFloatingButton from '@/features/order/components/OrderFloatingButton.vue'
import Lightbox from '@/shared/components/Lightbox.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const orderId = String(route.params.orderId)

const isLoading = ref(true)
const order = ref<OrderDetail | null>(null)

const isFollowed = ref(false)
const agreed = ref(false)

const quote = ref<number | null>(null)
const startDate = ref('')
const deadlinesDraft = ref<Partial<Record<StageNo, string>>>({})

const showCancel = ref(false)
const activeMenu = ref<'wall' | 'item'>('wall')
const showPanel = ref(false)

onMounted(async () => {
  order.value = await fetchOrderDetail(orderId)
  const expiredHaveSeen = await userHaveSeen(orderId, '付款逾期取消')
  const successHaveSeen = await userHaveSeen(orderId, '委託成立')
  if (
    order.value?.status === 'cancelled' &&
    !order.value?.cancel_reason &&
    expiredHaveSeen === false
  ) {
    router.replace(`/orders/${orderId}/cancelled`)
    return
  }
  if (order.value?.status === 'in-progress' && successHaveSeen === false) {
    router.replace(`/orders/${orderId}/established`)
    return
  }
  quote.value = order.value?.quote_amount ?? null
  startDate.value = order.value?.work_start_date ?? ''
  deadlinesDraft.value = { ...deadlines.value }

  isLoading.value = false
})

const viewerRole = computed(() => {
  const me = auth.currentUser
  if (!me) return null
  if (me.id === order.value?.commissioner_id) {
    return '甲方'
  } else if (me.id === order.value?.creator_id) {
    return '乙方'
  } else return null
})

const otherUser = computed(() => {
  const me = auth.currentUser
  if (!me) return null
  if (me.id === order.value?.creator.id) {
    return order.value.commissioner
  } else if (me.id === order.value?.commissioner.id) {
    return order.value.creator
  } else return null
})

const deadlines = computed(() => {
  const result: Partial<Record<StageNo, string>> = {}
  if (!order.value) return result
  order.value.stages.forEach((stage) => {
    result[stage.stage_no] = stage.deadline
  })
  return result
})

const depositPercent = computed(() => {
  const data = order.value?.deposit_percent_snapshot
  if (data === '30%' || data === '50%') {
    return Number(data.replaceAll('%', ''))
  }
  if (data === '無需先支付') {
    return 0
  }
  return 0
})

const quoteError = computed(() => {
  if (quote.value === null) return '請填寫最終報價'
  if (quote.value <= 0) return '最終報價要大於 0'
  if (!Number.isInteger(quote.value)) return '最終報價要是整數'

  return ''
})

const stageNos = computed<StageNo[]>(() => {
  if (order.value?.stage_plan_snapshot === '三點分段') return [1, 4, 5]
  return [1, 2, 3, 4, 5]
})

const dateError = computed(() => {
  if (!startDate.value) return '請將所有日期填寫完成'
  let previous = startDate.value
  for (const no of stageNos.value) {
    const current = deadlinesDraft.value[no]
    if (!current) return '請將所有日期填寫完成'
    if (current < previous) return '每個日期不得早於前一個'
    previous = current
  }
  if (startDate.value < todayString()) return '開始日期不得早於今日'
  return ''
})

const currentStage = computed(() => {
  const stages = order.value?.stages
  if (!stages) return null
  const nowStage = stages.find((stage) => stage.confirm_status === '未確認') //找第一個'未確認'的階段內容
  if (!nowStage) return stages.at(-1) //都沒有'未確認'的話就是顯示最後階段的部分
  return nowStage
})

function toParty(user: OrderPartySummary) {
  return {
    userId: user.id,
    nickname: user.nickname,
    avatarUrl: user.avatar_url,
  }
}

const panelProps = computed(() => {
  const data = order.value
  const stage = currentStage.value
  if (!data || !stage) return null
  const status = data.status
  if (status !== 'in-progress' && status !== 'completed' && status !== 'terminated') return null

  return {
    status,
    commissioner: toParty(data.commissioner),
    creator: toParty(data.creator),
    title: data.item_title_snapshot,
    totalAmount: data.quote_amount ?? 0,
    revisionCount: data.revision_count_snapshot,
    stagePlan: data.stage_plan_snapshot,
    currentStage: stage.stage_no,
    stageDeadline: stage.deadline,
    closedAt: data.completed_at ?? data.terminated_at ?? undefined,
  }
})

function todayString() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const canSubmit = computed(() => dateError.value === '' && quoteError.value === '' && agreed.value)

function buildQuote(): NewQuote {
  return {
    quote_amount: quote.value ?? 0,
    work_start_date: startDate.value,
    stages: stageNos.value.map((no) => ({
      stage_no: no,
      deadline: deadlinesDraft.value[no] ?? '',
    })),
  }
}

const submitError = ref('')

async function onSubmit() {
  if (!canSubmit.value) return
  const okSubmit = window.confirm('是否確定報價？送出後不得作更改')
  if (!okSubmit) return
  submitError.value = ''
  const result = await submitQuote(orderId, buildQuote())
  if (!result.ok) {
    submitError.value = result.message
    return
  }
  order.value = await fetchOrderDetail(orderId)
}

// 【取消流程③：燈箱送出後】呼叫 cancelOrder → 成功跳取消通知頁；失敗關燈箱、顯示訊息、重讀訂單（例如對方已先取消，狀態變了）
async function onCancel(reason: string) {
  const result = await cancelOrder(orderId, reason)
  if (!result.ok) {
    showCancel.value = false
    submitError.value = result.message
    order.value = await fetchOrderDetail(orderId)
    return
  }
  router.push(`/orders/${orderId}/cancelled`)
}

function onSelect(key: 'wall' | 'item' | 'terminate') {
  if (key === 'terminate') return
  activeMenu.value = key
}
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;

// 頁面外框：左右留白由 DefaultLayout 的 .container 管，上方留白由 AppHeader 給，這裡只管麵包屑到主體的間距
.content-is-found {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  color: var(--color-text-primary);
}
.content-is-loading,
.content-not-found {
  padding-block: var(--space-8);
  text-align: center;
  color: var(--color-text-secondary);
}
.breadcrumb {
  margin: 0;
  color: var(--color-text-secondary);
}

// 主體：手機上下排（右欄在上，和申請頁一致），平板以上左右排，左右間距 24
.layout {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  @include bp.tablet-up {
    flex-direction: row;
    align-items: flex-start;
  }
}

// 右欄：對方小卡、委託排程、按鈕直排，間距 24；手機排在左欄上面
.info-column {
  display: contents;
  flex-direction: column;
  gap: var(--space-3);

  @include bp.tablet-up {
    position: sticky;
    top: 20px;
    display: flex;
    flex-shrink: 0;
    width: 300px;
  }

  @include bp.desktop-up {
    width: 420px;
  }
}

// 討論牆版面：手機上下排，平板以上左右排（左欄固定寬，右欄吃剩下的寬度）
.wall-layout {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 100dvh;
  @include bp.desktop-up {
    flex-direction: row;
    align-items: flex-start;
    min-height: 0;
  }
}
.wall-side {
  display: none;
  @include bp.desktop-up {
    display: flex;
    flex-shrink: 0;
    width: 360px;
  }
}
// 右欄：吃剩下的寬度；白底由裡面的卡片自己給
.wall-content {
  flex: 1;
  min-width: 0; // 內容太寬時允許縮，不撐破版面
}
// 討論牆：白色大卡，同 OrderInfoCard
.wall-view {
  padding: var(--space-5);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
}

// 乙方報價的錯誤紅字（排程卡下方、同意勾選上方），同申請頁
.submit-error {
  margin: 0;
  color: var(--color-error);
}

// 乙方同意勾選（排程卡下方、送出按鈕正上方，features.md 4.2）：灰字，條款名稱加底線，同申請頁
.agree-text {
  display: block;
  color: var(--color-text-secondary);
}
.terms-link {
  text-decoration: underline;
}

// 甲方底下兩顆按鈕：直排，各佔滿寬
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

// 左欄：吃掉右欄以外的寬度；平板以上撐到和右欄一樣高（卡片外觀在 OrderInfoCard）
.info-main {
  flex: 1;
  min-width: 0; // 內容太寬時允許縮，不撐破版面

  @include bp.tablet-up {
    align-self: stretch;
  }
}
// 右欄：對方小卡（Figma 595:6595）白底大圓角卡，上面人資訊條、下面兩顆按鈕並排
.other-party-information {
  order: -1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
  @include bp.tablet-up {
    order: 0;
  }
}
.party-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
// 對方小卡的人資訊條：只在這頁放大，跟下方按鈕比例才對（UserInfoBar 預設是卡片用的小尺寸）
// 頭像 28 → 40；暱稱 text-small → caption 字級；@ID text-note → small 字級
.party-user :deep(.avatar) {
  width: 60px;
  height: 60px;
}
.party-user :deep(.name) {
  font-size: var(--fs-body);
}
.party-user :deep(.user-id) {
  font-size: var(--fs-caption);
}
@include bp.tablet-up {
  .party-user :deep(.avatar) {
    width: 40px;
    height: 40px;
  }
  .party-user :deep(.name) {
    font-size: var(--fs-caption);
  }
  .party-user :deep(.user-id) {
    font-size: var(--fs-small);
  }
}

.btns {
  display: flex;
  gap: 12px;
  // 兩顆各佔一半寬
  > * {
    flex: 1;
    width: auto;
  }
}

.party-follow:deep(span) {
  font-size: var(--fs-caption);
}
// 排程卡底部的錯誤紅字（放在 ScheduleCard 插槽裡，和上面說明的間距由卡片的 gap 管）
.error-content {
  display: flex;
  gap: 10px;
}
.btn-check-profile {
  border-radius: 12px;
}

// 選單切到「委託項目檢視」時：桌機藏討論牆、顯示項目檢視；窄螢幕相反
.wall-view--off {
  @include bp.desktop-up {
    display: none;
  }
}
.item-view {
  display: none;

  @include bp.desktop-up {
    display: block;
  }
}

//漂浮按鈕 + 燈箱內容(手機版才會出現)
.float-content {
  position: sticky;
  bottom: 20px;
  align-self: flex-end;
  margin-top: auto;

  @include bp.desktop-up {
    display: none;
  }
}

// 燈箱裡的樣式要寫在最外層：Lightbox 會把內容搬到 body，不在 .float-content 裡面
.panel-lightbox {
  display: flex;
  flex-direction: column;
  gap: var(--space-3); // 資訊、項目檢視、終止按鈕之間
}
// 燈箱比較窄，兩張卡片的內距縮成和上面的資訊一樣
.panel-lightbox :deep(.order-info-card),
.panel-lightbox :deep(.schedule-card) {
  padding: 20px;
}
// 終止按鈕：左右各縮 20，和上面卡片的文字對齊
.panel-lightbox .btn-terminate {
  align-self: center;
  width: calc(100% - 40px);
}
.order-side-panel.order-panel-float {
  padding: 20px;
  background: none;
}
</style>
