<template>
  <Lightbox size="sm" @close="emit('close')">
    <div class="cancel-dialog">
      <h2 class="text-h3 title">取消委託</h2>
      <hr class="divider" />
      <FormTextarea
        v-model="reason"
        :text-limit="250"
        placeholder="請輸入取消原因，例如：時程無法配合、需求有變動⋯"
        >請告訴對方</FormTextarea
      >
      <InfoBox>若委託人已完成匯款但尚未入帳確認，款項將於取消後原路退回。</InfoBox>
      <div class="actions">
        <Button variant="outline" @click="emit('close')">返回</Button>
        <!-- 【點「送出」時觸發】把原因交給頁面，呼叫 cancelOrder、跳頁由頁面處理 -->
        <Button :disabled="reason.trim() === ''" @click="emit('submit', reason.trim())"
          >送出</Button
        >
      </div>
    </div>
  </Lightbox>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Lightbox from '@/shared/components/Lightbox.vue'
import FormTextarea from '@/shared/components/FormTextarea.vue'
import InfoBox from '@/shared/components/InfoBox.vue'
import Button from '@/shared/components/Button.vue'

/*
元件名稱：取消委託燈箱（features.md 4.8，委託人與創作者共用）
範例：
<CancelOrderLightbox v-if="showCancel" @close="showCancel = false" @submit="handleCancel" />
close：✕、返回、點黑底、Esc；submit：帶著去掉頭尾空白的原因，呼叫 cancelOrder 與換頁由頁面處理
原因空白時「送出」反灰；字數上限 250 由 FormTextarea 擋
每次打開都是重新建立（外面用 v-if），所以 reason 不用自己清空
*/
const emit = defineEmits<{ close: []; submit: [reason: string] }>()
const reason = ref('') // 取消原因（textarea 的內容）
</script>

<style lang="scss" scoped>
// 燈箱內容：每一塊上下間距 24，同刪除帳號燈箱；框的內距由 Lightbox size="sm" 給
.cancel-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  color: var(--color-text-primary);
}

.title {
  margin: 0;
  // 標題列右邊留空給 Lightbox 的 ✕
  padding-right: var(--space-4);
}

.divider {
  width: 100%;
  margin: 0;
  border: none;
  border-top: 1px solid var(--color-border-light);
}

// 兩顆按鈕平分寬度，中間 16
.actions {
  display: flex;
  gap: var(--space-2);

  > * {
    flex: 1;
  }
}
</style>
