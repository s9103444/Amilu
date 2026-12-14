<template>
  <!-- orderInfo、paymentInfo 也寫進 v-if：TypeScript 才知道裡面一定有值，不用每個地方寫 ?. -->
  <div v-if="isReady && orderInfo && paymentInfo" class="transfer-page">
    <h1 class="text-h3 page-title">請前往完成付款</h1>

    <!-- 匯款資訊：期限、銀行、帳號、金額（spec 4.3 第 2 點） -->
    <section class="card">
      <InfoBox>請於 {{ dueText }} 前使用 ATM 轉帳至收款帳號付款。</InfoBox>
      <dl class="info-list">
        <div class="info-row">
          <dt class="text-body">銀行代碼</dt>
          <dd class="text-body-l">{{ paymentInfo.bank_code }} {{ paymentInfo.bank_name }}</dd>
        </div>
        <div class="info-row">
          <dt class="text-body">收款帳號</dt>
          <dd class="text-body-l">{{ accountText }}</dd>
        </div>
        <div class="info-row">
          <dt class="text-body">匯款金額</dt>
          <dd class="text-body-l">{{ formatAmount(paymentInfo.amount) }}</dd>
        </div>
      </dl>
    </section>

    <!-- 委託摘要＋付款人資訊 -->
    <section class="card">
      <div class="summary-heading">
        <h2 class="text-title summary-title">{{ orderInfo.item_title_snapshot }}</h2>
        <span class="text-title summary-amount">{{ formatAmount(paymentInfo.amount) }}</span>
      </div>
      <p class="text-small creator">{{ orderInfo.creator.nickname }} @{{ orderInfo.creator.id }}</p>
      <dl class="info-list text-body">
        <div class="info-row">
          <dt>付款方案</dt>
          <dd>{{ planText }}</dd>
        </div>
        <div class="info-row">
          <dt>委託總額</dt>
          <dd>{{ formatAmount(orderInfo.quote_amount ?? 0) }}</dd>
        </div>
      </dl>
      <hr class="divider" />
      <!-- 付款人＝登入者：能進這頁的一定是委託人（onMounted 已擋） -->
      <dl class="info-list text-body">
        <div class="info-row">
          <dt>暱稱</dt>
          <dd>{{ auth.currentUser?.nickname }}</dd>
        </div>
        <div class="info-row">
          <dt>手機號碼</dt>
          <dd>{{ auth.currentUser?.phone_number }}</dd>
        </div>
        <div class="info-row">
          <dt>電子郵件</dt>
          <dd>{{ auth.currentUser?.email }}</dd>
        </div>
      </dl>
    </section>

    <!-- 沒有「通知已付款」（2026/12/14 拿掉，spec 4.3）：ATM 由銀行自動回報入帳 -->
    <p class="text-small note">
      完成轉帳後，平台確認入帳會以站內通知及 Email 告知。「模擬入帳」為 Demo
      用，按下即視同平台已確認入帳，委託正式進入第一階段。
    </p>
    <div class="action-buttons">
      <!-- 【付款流程⑤：點按鈕】約稿管理用 push（可按上一頁回來看帳號）；模擬入帳 → onSubmit() -->
      <Button variant="outline" width="hug" @click="router.push(`/me/orders`)">前往約稿管理</Button>
      <Button variant="demo" width="hug" @click="onSubmit()">模擬入帳</Button>
    </div>
    <!-- onSubmit() 失敗的訊息（submitSimulatePayment 擋下來的原因） -->
    <p v-if="submitError" class="text-small submit-error">{{ submitError }}</p>
  </div>
</template>

<script setup lang="ts">
/*
頁面：請前往完成付款（/orders/:orderId/payment/transfer，features.md 4.3）
付款資訊頁送出方案後轉來；案件頁「前往付款」已送出過方案時，也經付款資訊頁轉來
只有委託人、待付款、已送出方案時看得到；按「模擬入帳」→ 委託成立頁（/orders/:orderId/established）
*/
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/features/account/store'
import { useRouter, useRoute } from 'vue-router'
import { fetchPayment, fetchOrderDetail, submitSimulatePayment } from '@/features/order/api'
import type { OrderDetail, PaymentInfo } from '@/features/order/types'
import InfoBox from '@/shared/components/InfoBox.vue'
import Button from '@/shared/components/Button.vue'
import { formatAmount } from '@/shared/utils/formatAmount'
import { formatDateTime } from '@/features/order/formatDate'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const isReady = ref(false)
const orderInfo = ref<OrderDetail>()
const paymentInfo = ref<PaymentInfo>()
const submitError = ref('')

const orderId = String(route.params.orderId)

// 【付款流程④：頁面打開時觸發】先擋人，全部通過才顯示畫面（擋走的一律用 replace，按上一頁不會再被擋一次）
onMounted(async () => {
  const me = auth.currentUser
  if (!me) {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 找不到案件、不是委託人、不是待付款（含已入帳變製作中）：導回案件頁
  const result = await fetchOrderDetail(orderId)
  if (!result || result.commissioner_id !== me.id || result.status !== 'awaiting-payment') {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 還沒送出方案（沒有虛擬帳號）：送去付款資訊頁選方案；要放在身分檢查後面，不然別人的單也會被送去
  const paymentResult = await fetchPayment(orderId)
  if (!paymentResult) {
    router.replace(`/orders/${orderId}/payment`)
    return
  }
  orderInfo.value = result
  paymentInfo.value = paymentResult
  isReady.value = true
})

// 付款期限：要顯示到幾點幾分（Figma「2026/10/03 23:59」），formatDate 只有日期，所以用 formatDateTime
const dueText = computed(() => (paymentInfo.value ? formatDateTime(paymentInfo.value.due_at) : ''))
// 收款帳號每 4 碼空一格，方便對著 ATM 輸入：'000012345678' → '0000 1234 5678'
const accountText = computed(
  () => paymentInfo.value?.virtual_account.replace(/(\d{4})(?=\d)/g, '$1 ') ?? '',
)
// 付款方案：先付訂金要帶比例（讀契約快照），一次付清不用
const planText = computed(() => {
  if (paymentInfo.value?.payment_plan === '先付訂金') {
    return `先付訂金（${orderInfo.value?.deposit_percent_snapshot}）`
  }
  return '一次付清'
})
// 【付款流程⑤：按「模擬入帳」】demo 代替第三方回報入帳 → 失敗顯示訊息 → 成功轉去委託成立頁
async function onSubmit() {
  submitError.value = '' // 重按前清掉上一次的錯誤
  const result = await submitSimulatePayment(orderId)
  if (!result.ok) {
    submitError.value = result.message
    return
  }
  // 成功：入帳後這頁已失效（訂單變製作中），用 replace 不留在上一頁紀錄裡
  router.replace(`/orders/${orderId}/established`)
}
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;

// 卡片、分隔線、列距沿用付款資訊頁；Figma 請前往完成付款頁（彥廷 12/14 截圖）標題置中、標題欄固定寬
.transfer-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-block: var(--space-6);
  color: var(--color-text-primary);
}

.page-title {
  margin: 0;
  text-align: center;
}

// 白色卡片（同付款資訊頁）：桌機內距 40、手機 24
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);

  @include bp.tablet-up {
    padding: var(--space-5);
  }
}

// 左標題（灰）、右值：手機上下排，平板以上標題欄固定寬、值靠左（Figma）
.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 4px;

  @include bp.tablet-up {
    flex-direction: row;
    align-items: baseline;
    gap: var(--space-2);
  }

  dt {
    flex-shrink: 0;
    color: var(--color-text-secondary);

    @include bp.tablet-up {
      width: 144px;
    }
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere; // email 太長時換行，不撐破卡片
  }
}

.summary-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-2);
}

.summary-title {
  margin: 0;
}

// 作者名稱貼近標題（Figma），抵掉一部分卡片的 gap
.creator {
  margin: calc(var(--space-2) * -1) 0 0;
  color: var(--color-text-secondary);
}

.summary-amount {
  white-space: nowrap;
}

.divider {
  width: 100%;
  margin: 0;
  border: none;
  border-top: 1px solid var(--color-border-light);
}

.note {
  margin: 0;
  color: var(--color-text-secondary);
  text-align: center;
}

// 模擬入帳失敗的訊息：紅字置中（同付款資訊頁 .submit-error）
.submit-error {
  margin: 0;
  color: var(--color-error);
  text-align: center;
}

// 兩顆按鈕置中並排；手機太窄時換行
.action-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
}
</style>
