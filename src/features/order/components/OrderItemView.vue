<template>
  <div class="order-item-view">
    <OrderInfoCard hide-title :order="order" />
    <ScheduleCard
      :quote-amount="order.quote_amount"
      :start-date="order.work_start_date ?? ''"
      :deadlines="deadlines"
      :stage-plan="order.stage_plan_snapshot"
      :deposit-percent="depositPercent"
      hide-note
    />
  </div>
</template>

<script setup lang="ts">
/*
元件名稱：委託項目檢視，正式委託後（製作中、已完成、已終止）看原本的委託內容，全部唯讀
由上到下：委託內容卡（OrderInfoCard）、委託排程卡（ScheduleCard）
用在兩個地方：桌機討論牆右欄、窄螢幕案件資訊燈箱
範例：
使用前先 import：import OrderItemView from '@/features/order/components/OrderItemView.vue'
<OrderItemView :order="order" :deadlines="deadlines" :deposit-percent="depositPercent" />
*/
import type { OrderDetail, StageNo } from '@/features/order/types'
import OrderInfoCard from '@/features/order/components/OrderInfoCard.vue'
import ScheduleCard from '@/features/order/components/ScheduleCard.vue'

defineProps<{
  order: OrderDetail
  deadlines: Partial<Record<StageNo, string>> // 各階段截稿日，用 stage_no 當鑰匙
  depositPercent: number
}>()
</script>

<style lang="scss" scoped>
.order-item-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
</style>
