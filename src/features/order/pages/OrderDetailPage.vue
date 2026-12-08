<template>
  <div class="order-detail-page">
    <div v-if="isLoading" class="content-is-loading">載入中...</div>
    <div v-else-if="order === null" class="content-not-found">查無此案件</div>
    <div v-else class="content-is-found">
      <p class="text-small breadcrumb">首頁／約稿管理／委託項目／{{ order.item_title_snapshot }}</p>
      <div class="layout">
        <!-- 左欄：報價資訊（唯讀） -->
        <div class="content-column">
          <div class="card">
            <div class="content-title">
              <span class="text-h3-m title">{{ order.item_title_snapshot }}</span>
              <OrderStatusTag :status="order.status" />
              <span class="text-small hint">唯讀</span>
            </div>
            <p class="text-small description">{{ order.item_description_snapshot }}</p>
          </div>
          <!--左側資訊細項-->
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
          <FormCheckbox :model-value="true" disabled class="consent"
            >已閱讀並同意
            Amilu《服務條款》與本委託授權條款，了解成品授權範圍以本次選擇為準。</FormCheckbox
          >
          <div class="content-description text-caption">
            <span>補充規格說明</span>
            <span>{{ order.spec_note }}</span>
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
        </div>
        <!-- 右欄：雙方資訊欄（顯示對方）＋委託排程欄位（甲方唯讀/乙方可編輯）-->
        <div class="info-column">
          <div v-if="otherUser" class="other-party-information">
            <div class="party-header">
              <UserInfoBar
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
              <FollowButton size="xs" :followed="isFollowed" @click="isFollowed = !isFollowed" />
              <Button variant="outline" size="sm">查看專頁</Button>
            </div>
          </div>
          <div></div>
        </div>
      </div>
      <ImagePreview
        v-if="previewIndex !== null"
        :images="order.reference_images"
        :start-index="previewIndex"
        @close="previewIndex = null"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { fetchOrderDetail } from '@/features/order/api'
import { useAuthStore } from '@/features/account/store'
import type { OrderDetail } from '@/features/order/types'
import { formatDate } from '@/features/order/formatDate'

// 左欄：標題旁的狀態標籤、參考圖
import OrderStatusTag from '@/features/order/components/OrderStatusTag.vue'
import ImagePreview from '@/features/order/components/ImagePreview.vue'
// 右欄：對方小卡、委託排程（含 StageDeadlineRow、AmountRow）
import UserInfoBar from '@/shared/components/UserInfoBar.vue'
import ScheduleCard from '@/features/order/components/ScheduleCard.vue'
// 按鈕、聊天室浮動按鈕
import Button from '@/shared/components/Button.vue'
import FollowButton from '@/shared/components/FollowButton.vue'
import OpenStatusTag from '@/shared/components/OpenStatusTag.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'
import OrderFloatingButton from '@/features/order/components/OrderFloatingButton.vue'
import StepStatusTag from '@/features/profile/components/StepStatusTag.vue'

const auth = useAuthStore()
const route = useRoute()
const orderId = String(route.params.orderId)

const isLoading = ref(true)
const order = ref<OrderDetail | null>(null)

const previewIndex = ref<number | null>(null)

const isFollowed = ref(false)

onMounted(async () => {
  order.value = await fetchOrderDetail(orderId)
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
</script>

<style lang="scss" scoped>
.layout {
  display: flex;
}

// 左欄：白色大卡（Figma 595:6543）
.content-column {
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
}
.description {
  color: var(--color-text-secondary);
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
// 右欄：對方小卡（Figma 595:6595）白底大圓角卡，上面人資訊條、下面兩顆按鈕並排
.other-party-information {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-card);
  background: var(--color-bg-card);
}
.party-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
</style>
