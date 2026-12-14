<template>
  <div class="payment-page" v-if="isReady">
    <div class="page-heading">
      <p class="text-small breadcrumb">首頁／約稿管理／付款資訊</p>
      <h1 class="text-h3">付款資訊</h1>
    </div>
    <InfoBox
      >請選擇付款方案並送出，系統將產生專屬 ATM 虛擬帳號。<br />付款期限：送出後 3 天內</InfoBox
    >
    <section class="card">
      <h2 class="text-title card-title">付款人資訊</h2>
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
    <section class="card">
      <div class="card-heading">
        <h2 class="text-title card-title">付款方案</h2>
        <span v-if="!isNoDeposit" class="text-small hint">請選擇一種方案</span>
      </div>
      <!-- 有訂金：兩張可選；value 用 PaymentPlan 的字串，送 API 時不用轉換 -->
      <div v-if="!isNoDeposit" class="plan-list">
        <PaymentPlanCard
          v-model="plan"
          name="payment-plan"
          value="先付訂金"
          :title="`先付訂金（${depositPercent}%）`"
          :amount="formatAmount(depositNumber)"
          :note="`其餘 ${formatAmount(restNumber)} 於最終結算時補齊`"
        />
        <PaymentPlanCard
          v-model="plan"
          name="payment-plan"
          value="一次付清"
          title="一次付清"
          :amount="formatAmount(quote)"
          note="全額由平台託管，最終結算時無需補款"
        />
      </div>
      <!-- 無需先支付：只有一次付清，唯讀（spec 4.3）；plan 在 onMounted 已設好 -->
      <div v-else class="plan-list">
        <PaymentPlanCard
          v-model="plan"
          name="payment-plan"
          value="一次付清"
          title="一次付清(無需選填)"
          :amount="formatAmount(quote)"
          note="全額由平台託管，最終結算時無需補款"
          disabled
        />
      </div>
      <hr class="divider" />
      <div class="total-row">
        <span class="text-body">總共需支付金額</span>
        <span class="text-title total-amount">{{ payAmountText }}</span>
      </div>
    </section>
    <section class="card">
      <h2 class="text-title card-title">付款方式</h2>
      <div class="options">
        <OptionButton v-model="paymentMethod" name="payment-method" value="ATM"
          >ATM 虛擬帳號</OptionButton
        >
      </div>
      <div class="steps-box text-small">
        <p>ATM 虛擬帳號請照下列步驟付款：</p>
        <ol class="steps-list">
          <li>收款帳號將顯示於下一頁，並同步寄送至您的 Email。</li>
          <li>請於 3 天內使用網路銀行或實體 ATM 將款項轉入收款帳號。</li>
          <li>匯款金額須與應付金額相符，金額不正確將退款。</li>
          <li>
            款項由第三方託管，確認入帳後系統將以站內通知及 Email 通知您，委託正式進入第一階段。
          </li>
          <li>安全提醒：Amilu 不會要求您轉帳至私人帳號，若有人如此要求請提高警覺。</li>
        </ol>
      </div>
    </section>
    <div class="submit-area">
      <FormCheckbox v-model="agreed">我已確認付款方案與金額，並同意第三方支付服務條款</FormCheckbox>
      <!-- 【付款流程③：按確認送出】onSubmit() → 成功轉去請前往完成付款頁；失敗顯示下方訊息 -->
      <Button :disabled="!canSubmit" @click="onSubmit()">確認送出</Button>
      <p v-if="submitError" class="text-small submit-error">{{ submitError }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：付款資訊（/orders/:orderId/payment，features.md 4.3）
案件頁「前往付款」進來；只有委託人、待付款、還沒送出過付款方案時看得到（已送出過直接轉去 transfer 頁）
選方案、勾同意、按「確認送出」→ submitPaymentPlan → 成功轉去請前往完成付款頁（/payment/transfer）
*/
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/features/account/store'
import { fetchOrderDetail, fetchPayment, submitPaymentPlan } from '@/features/order/api'
import { useRoute, useRouter } from 'vue-router'
import type { OrderDetail, PaymentPlan } from '@/features/order/types'
import InfoBox from '@/shared/components/InfoBox.vue'
import PaymentPlanCard from '@/features/order/components/PaymentPlanCard.vue'
import { formatAmount } from '@/shared/utils/formatAmount'
import OptionButton from '@/shared/components/OptionButton.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'
import Button from '@/shared/components/Button.vue'

const isReady = ref(false)
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const orderId = String(route.params.orderId)
const order = ref<OrderDetail | null>(null)
const plan = ref<PaymentPlan | ''>('')
const paymentMethod = ref<'ATM'>('ATM') // 目前只有 ATM 一種，預設選好
const agreed = ref(false)

// 【付款流程①：頁面打開時觸發】先擋人，全部通過才顯示畫面
onMounted(async () => {
  const me = auth.currentUser
  if (!me) {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 已送出過方案時拿得到付款資料（虛擬帳號、期限）；還沒送出是 null
  const paymentResult = await fetchPayment(orderId)
  const result = await fetchOrderDetail(orderId)

  // 找不到案件、不是委託人、不是待付款：導回案件頁，return 掉，畫面不顯示
  if (!result || result.commissioner_id !== me.id || result.status !== 'awaiting-payment') {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 已送出過方案（有虛擬帳號）：不用再選，直接轉去請前往完成付款頁；放在上面那個 if 後面，別人的單、已入帳的單才不會被送進去
  if (paymentResult) {
    router.replace(`/orders/${orderId}/payment/transfer`)
    return
  }
  order.value = result
  // 無訂金不給選，直接定為一次付清；要放在 order.value 寫入之後，isNoDeposit 才算得出來
  if (isNoDeposit.value) plan.value = '一次付清'

  // 【付款流程②：擋人全部通過】顯示畫面，等甲方選方案（③-3）
  isReady.value = true
})

const isNoDeposit = computed(() => order.value?.deposit_percent_snapshot === '無需先支付')
const quote = computed(() => order.value?.quote_amount ?? 0)
const depositPercent = computed(() => {
  const depositString = order.value?.deposit_percent_snapshot
  if (depositString === '30%' || depositString === '50%') {
    return parseFloat(depositString)
  } else {
    return 0
  }
})
const depositNumber = computed(() => Math.floor((quote.value * depositPercent.value) / 100))
const restNumber = computed(() => quote.value - depositNumber.value)
// 總共需支付：跟著選的方案變；還沒選顯示 —
const payAmountText = computed(() => {
  if (plan.value === '先付訂金') return formatAmount(depositNumber.value)
  if (plan.value === '一次付清') return formatAmount(quote.value)
  return '—'
})
const canSubmit = computed(() => plan.value !== '' && agreed.value)

// 送出失敗的訊息（API 擋下來的原因），顯示在按鈕下方
const submitError = ref('')

async function onSubmit() {
  const me = auth.currentUser
  if (!me) return
  if (!canSubmit.value) return
  if (plan.value === '') return // 讓 TypeScript 確定 plan 不是空字串（canSubmit 裡的檢查它看不到）
  submitError.value = '' // 重送前清掉上一次的錯誤
  const result = await submitPaymentPlan(orderId, plan.value)
  if (!result.ok) {
    submitError.value = result.message
    return
  }
  // 【付款流程③：送出成功】轉去請前往完成付款頁，用 replace：按上一頁不會回到已送出的付款資訊頁
  router.replace(`/orders/${orderId}/payment/transfer`)
}
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;

// 版面數值沿用委託申請頁（Figma 593:6249）；付款資訊頁 Figma 還沒對過
.payment-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-block: var(--space-6);
  color: var(--color-text-primary);
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  h1,
  p {
    margin: 0;
  }
}

.breadcrumb,
.hint {
  color: var(--color-text-secondary);
}

// 白色卡片（同申請頁）：桌機內距 40、手機 24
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

.card-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-1) 12px;
}

.card-title {
  margin: 0;
}

// 付款人資訊：左標題（灰）、右值，列距 12
.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.info-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-1) var(--space-2);

  dt {
    color: var(--color-text-secondary);
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere; // email 太長時換行，不撐破卡片
  }
}

// 方案卡：手機上下排，平板以上並排（spec 4.3「兩張方案卡並排」）
.plan-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  > * {
    flex: 1;
    min-width: 0;
  }

  @include bp.tablet-up {
    flex-direction: row;
  }
}

.divider {
  width: 100%;
  margin: 0;
  border: none;
  border-top: 1px solid var(--color-border-light);
}

.total-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-1) var(--space-2);
}

.total-amount {
  white-space: nowrap;
}

.options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

// 付款步驟：淺底圓角框（同申請頁的 info-box）
.steps-box {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 20px;
  border-radius: 12px;
  background: var(--color-bg-subtle);
  color: var(--color-text-secondary);

  p {
    margin: 0;
  }
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding-left: 1.5em; // 留位置給 ol 自動編號
}

.submit-error {
  margin: 0;
  color: var(--color-error);
}

// 勾選與送出：勾選靠左，按鈕滿版（Button 預設 width 100%）
.submit-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start; // 勾選靠左；不用 stretch，不然整列空白處點了都會勾選（label 被拉滿）
  gap: var(--space-2);
}
</style>
