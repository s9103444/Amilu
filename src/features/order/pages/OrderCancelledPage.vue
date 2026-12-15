<template>
  <div class="cancelled-page" v-if="isReady">
    <!-- 勾勾用 inline SVG＋currentColor，顏色才能吃 token（public/icons 的 svg 顏色寫死在檔案裡） -->
    <svg class="icon" width="72" height="72" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M2.5 7.5L6.25 11.25L12.5 3.75"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <template v-if="!isExpired">
      <div class="text">
        <h1 class="text-h3 title">已成功取消本次委託</h1>
        <p class="text-caption description">
          很遺憾本次合作發生了一些插曲，這次的委託已經取消。若委託人已完成匯款，<br />款項將原路退回。期待下次還有機會一起完成好作品！
        </p>
      </div>
    </template>
    <template v-else>
      <div class="text">
        <h1 class="text-h3 title">委託已逾期取消</h1>
        <p class="text-caption description">
          委託人未在付款期限內完成付款，這次的委託已由系統自動取消。期待下次還有機會一起完成好作品！
        </p>
      </div>
    </template>
    <div class="actions">
      <!-- 【點按鈕】前往約稿管理／首頁（features.md 4.8） -->
      <Button class="action-btn" variant="outline" @click="router.push('/me/orders')"
        >查看約稿管理</Button
      >
      <Button class="action-btn" @click="router.push('/')">看看其他作品</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：已成功取消本次委託（/orders/:orderId/cancelled，features.md 4.8）
案件頁取消燈箱送出、cancelOrder 成功後 push 過來；甲乙方共用；按鈕：查看約稿管理、看看其他作品
之後付款逾期自動取消也共用這頁（structure.md 3.5）
*/
import { onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Button from '@/shared/components/Button.vue'
import { addHaveSeen, fetchOrderDetail } from '@/features/order/api'

const router = useRouter()
const route = useRoute()
const isReady = ref(false)
const isExpired = ref(false)

const orderId = String(route.params.orderId)

onMounted(async () => {
  const result = await fetchOrderDetail(orderId)
  // 沒取消的訂單：導回案件頁，return 掉，畫面不顯示
  if (!result || result.status !== 'cancelled') {
    router.replace(`/orders/${orderId}`)
    return
  }
  isExpired.value = !result.cancel_reason ? true : false
  if (isExpired.value) await addHaveSeen(orderId, '付款逾期取消')
  isReady.value = true
})
</script>

<style lang="scss" scoped>
.cancelled-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding-block: var(--space-8);
  text-align: center;
}

// Figma 是淺灰勾勾；最接近的 semantic token 是次要圖示色
.icon {
  display: block;
  color: var(--color-icon-secondary);
}

// 標題和說明之間 16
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

  // 寫成 .actions .action-btn 提高權重，才蓋得過 Button 自己的 width: 100%（同開通頁 .check-layout .confirm）
  .action-btn {
    width: 200px;
  }
}
</style>
