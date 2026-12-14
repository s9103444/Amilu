<template>
  <div class="established-page" v-if="isReady">
    <!-- 勾勾用 inline SVG＋currentColor，同取消通知頁 -->
    <svg class="icon" width="72" height="72" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M2.5 7.5L6.25 11.25L12.5 3.75"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <div class="text">
      <h1 class="text-h3 title">付款完成，委託正式成立</h1>
      <!-- 文案分甲乙兩版（features.md 4.3 第 3 點）；Figma 的「5 天內未確認，系統會自動代為確認」已不適用，沒放 -->
      <p v-if="isCommissioner" class="text-caption description">
        平台已確認收到你的款項，並由平台代為保管，創作者會開始進行第一階段。<br />每個階段完成後，請到委託討論牆確認，確認後才會撥款給創作者。
      </p>
      <p v-else class="text-caption description">
        委託人已完成付款，款項由平台代為保管，可以開始進行第一階段。<br />每個階段完成後上傳到委託討論牆，委託人確認後才會撥款。
      </p>
    </div>
    <div class="actions">
      <!-- 【點按鈕】約稿管理／案件頁（製作中＝委託討論牆，還沒做） -->
      <Button class="action-btn" variant="outline" @click="router.push('/me/orders')"
        >查看約稿管理</Button
      >
      <Button class="action-btn" @click="router.push(`/orders/${orderId}`)">開始進行討論</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：付款完成，委託正式成立（/orders/:orderId/established，features.md 4.3 第 3 點）
一次頁：甲乙各自第一次點進製作中的案件時看到一次，看過記一筆 ORDER_NOTICE_SEEN，之後點進案件直接到討論牆
從哪來：① demo 按「模擬入帳」成功後直接 replace 過來 ② 案件頁打開時發現「製作中且我還沒看過」轉過來（下一輪做）
*/
import { computed, onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/features/account/store'
import Button from '@/shared/components/Button.vue'
import { addHaveSeen, fetchOrderDetail } from '@/features/order/api'
import type { OrderDetail } from '@/features/order/types'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const isReady = ref(false)
const order = ref<OrderDetail | null>(null)

const orderId = String(route.params.orderId)

// 文案分兩版：委託人看「已收到你的款項」，創作者看「委託人已完成付款」
const isCommissioner = computed(() => order.value?.commissioner_id === auth.currentUser?.id)

// 【一次頁流程③：頁面打開時觸發】擋人 → 記下「我看過了」 → 顯示
onMounted(async () => {
  const me = auth.currentUser
  if (!me) {
    router.replace(`/orders/${orderId}`)
    return
  }
  // 找不到、不是這筆的當事人、還不是製作中：導回案件頁
  const result = await fetchOrderDetail(orderId)
  if (
    !result ||
    (result.commissioner_id !== me.id && result.creator_id !== me.id) ||
    result.status !== 'in-progress'
  ) {
    router.replace(`/orders/${orderId}`)
    return
  }
  order.value = result
  // 顯示時才寫，不在入帳時寫：甲乙各記各的，demo 和真實流程都走這裡
  await addHaveSeen(orderId, '委託成立')
  isReady.value = true
})
</script>

<style lang="scss" scoped>
// 版面同取消通知頁（OrderCancelledPage）
.established-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-8);
  text-align: center;
}

.icon {
  display: block;
  color: var(--color-icon-secondary);
}

.text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.title {
  margin: 0;
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
}

.description {
  margin: 0;
  color: var(--color-text-secondary);
}

// 兩顆按鈕並排、各寬 200；窄螢幕放不下時換行
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);

  .action-btn {
    width: 200px;
  }
}
</style>
