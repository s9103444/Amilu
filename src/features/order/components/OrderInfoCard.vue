<template>
  <div class="order-info-card">
    <div class="card">
      <div class="content-title" v-if="!hideTitle">
        <span class="text-h3-m title">{{ order.item_title_snapshot }}</span>
        <OrderStatusTag class="order-status-tag" :status="order.status" />
        <span class="text-small hint">唯讀</span>
      </div>
      <div>
        <p v-if="hideTitle" class="text-title section-title">項目說明</p>
        <p class="text-small description">
          {{ order.item_description_snapshot }}
        </p>
      </div>
    </div>
    <!--左側資訊細項-->
    <div>
      <p v-if="hideTitle" class="text-title section-title">委託詳情</p>
      <ul class="spec-list text-caption">
        <li class="content-row">
          <span>畫布方向</span><span>{{ order.canvas_orientation }}</span>
        </li>
        <li class="content-row">
          <span>年齡分級</span><span>{{ order.age_rating }}</span>
        </li>
        <li class="content-row">
          <span>授權範圍</span><span>{{ order.license_level }}</span>
        </li>
        <li class="content-row">
          <span>排程方式</span><span>{{ order.stage_plan_snapshot }}製程</span>
        </li>
        <li class="content-row">
          <span>修改次數</span><span>包含 {{ order.revision_count_snapshot }} 次修改</span>
        </li>
        <li v-if="order.budget !== null" class="content-row">
          <span>委託預算</span><span>NT$ {{ order.budget.toLocaleString() }}</span>
        </li>
        <li v-if="order.expected_date" class="content-row">
          <span>預期收件日期</span><span>{{ formatDate(order.expected_date) }}</span>
        </li>
      </ul>
    </div>
    <FormCheckbox :model-value="true" disabled class="consent"
      >已閱讀並同意
      Amilu《服務條款》與本委託授權條款，了解成品授權範圍以本次選擇為準。</FormCheckbox
    >
    <div class="content-description text-caption">
      <span>補充規格說明</span>
      <span>{{ order.spec_note || '委託人並未提供文字敘述' }}</span>
    </div>
    <div class="divider"></div>
    <div class="content-images text-caption">
      <span>參考圖片</span>
      <div class="image-wrapper">
        <button
          v-for="(image, index) in order.reference_images"
          :key="index"
          @click="previewIndex = index"
        >
          <img :src="image" alt="" />
        </button>
      </div>
    </div>
    <!-- 點參考圖 → previewIndex 變成第幾張 → 放大檢視掛上 -->
    <ImagePreview
      v-if="previewIndex !== null"
      :images="order.reference_images"
      :start-index="previewIndex"
      @close="previewIndex = null"
    />
  </div>
</template>

<script setup lang="ts">
/*
元件名稱：委託內容卡（Figma 595:6543），唯讀顯示標題、說明、規格、同意紀錄、補充說明、參考圖片
只收一筆訂單，點參考圖放大由元件自己處理
hide-title：不顯示標題列，改用「項目說明」「委託詳情」小標（委託項目檢視用，標題已經在案件資訊裡）
範例：
使用前先 import：import OrderInfoCard from '@/features/order/components/OrderInfoCard.vue'
<OrderInfoCard :order="order" />
*/
import { ref } from 'vue'
import type { OrderDetail } from '@/features/order/types'
import { formatDate } from '@/features/order/formatDate'
import OrderStatusTag from '@/features/order/components/OrderStatusTag.vue'
import ImagePreview from '@/features/order/components/ImagePreview.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'

defineProps<{
  order: OrderDetail
  hideTitle?: boolean
}>()

// 目前放大第幾張參考圖，沒放大是 null
const previewIndex = ref<number | null>(null)
</script>

<style lang="scss" scoped>
// 白色大卡（Figma 595:6543）；寬度由外面決定
.order-info-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
}
// 標題區：標題＋狀態標籤靠左，「唯讀」標籤靠右，下面是項目說明
.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.content-title {
  display: flex;
  align-items: center;
  gap: 12px;
}
.title {
  color: var(--color-text-primary);
}
.hint {
  margin-left: auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--color-bg-subtle);
  color: var(--color-text-secondary);
  white-space: nowrap;
}
.description {
  color: var(--color-text-secondary);
}
// 隱藏標題列時才出現的小標（項目說明、委託詳情）；拿掉段落預設的上下間距，讓它貼近下面的內容
.section-title {
  margin: 0;
}
// 規格表：每列左邊標題、右邊內容，列下方一條線（Figma 每一列都有，包含最後一列）
.spec-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.content-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  > span:first-child {
    color: var(--color-text-primary);
  }
}
// 同意紀錄：淺灰底圓角框，文字反灰
.consent {
  display: flex;
  padding: var(--space-2) 20px;
  border-radius: 12px;
  background: var(--color-bg-subtle);
}
// 補充規格說明、參考圖片：上面標題、下面內容
.content-description,
.content-images {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  > span:first-child {
    color: var(--color-text-primary);
  }
  > span:last-child {
    color: var(--color-text-secondary);
  }
}
.divider {
  height: 1px;
  background: var(--color-border);
}
.content-images {
  gap: 12px;
}
.image-wrapper {
  display: flex;
  gap: var(--space-2);
  button {
    padding: 0;
    border: 0;
    border-radius: 12px;
    background: var(--color-bg-main);
    overflow: hidden;
    cursor: pointer;
  }
  img {
    display: block;
    height: 140px;
    width: auto;
    object-fit: cover;
  }
}
.order-status-tag {
  font-size: var(--fs-small);
}
</style>
