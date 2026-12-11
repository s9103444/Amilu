<template>
  <div class="payment-page" v-if="isReady">
    <h1 class="text-h3">付款資訊</h1>
  </div>
</template>

<script setup lang="ts">
/*
頁面：付款資訊（/orders/:orderId/payment，features.md 4.3）
案件頁「前往付款」進來；只有委託人、待付款、還沒送出過付款方案時看得到
選方案、勾同意、按「確認送出」→ submitPaymentPlan（③-3 做）
*/
import { onMounted, ref } from 'vue'
import { useAuthStore } from '@/features/account/store'
import { fetchOrderDetail, fetchPayment } from '@/features/order/api'
import { useRoute, useRouter } from 'vue-router'

const isReady = ref(false)
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const orderId = String(route.params.orderId)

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

  // 找不到案件、不是委託人、不是待付款、已送出過方案：導回案件頁，return 掉，畫面不顯示
  if (
    !result ||
    result.commissioner_id !== me.id ||
    result.status !== 'awaiting-payment' ||
    paymentResult // ④ 做好後：已送出過要拆出來，改導到 /orders/:orderId/payment/transfer
  ) {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 【付款流程②：擋人全部通過】顯示畫面，等甲方選方案（③-3）
  isReady.value = true
})
</script>

<style lang="scss" scoped></style>
