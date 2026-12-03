<template>
  <span class="field-label">
    <!-- 有對應的輸入框（傳了 for）用原生 label，點文字會跳進輸入框；沒有（單選組、圖片格）就用 span -->
    <label v-if="props.for" class="text-small title" :for="props.for"><slot></slot></label>
    <span v-else class="text-small title"><slot></slot></span>
    <span
      v-if="requirement"
      class="text-note note"
      :class="{ 'note--necessary': requirement === 'necessary' }"
      >{{ requirementLabels[requirement] }}</span
    >
  </span>
</template>

<script setup lang="ts">
/*
元件名稱：欄位小標（標題＋「必填／選填」小字）
全站表單的小標都用這個，要改字級、顏色、間距只改這個檔案
FormInput、FormTextarea、FormSelect、ImageUploadGrid 裡面已經用了，頁面只有自己排的欄位（例如單選組）才要直接用
範例：
使用前先 import：import FieldLabel from '@/shared/components/FieldLabel.vue'
<FieldLabel>畫布方向</FieldLabel>
<FieldLabel requirement="necessary">授權層級</FieldLabel> ---> 旁邊顯示「必填」（optional ＝「選填」），不傳就不顯示
<FieldLabel :for="inputId">暱稱</FieldLabel> ---> for 傳輸入框的 id
*/
const props = defineProps<{
  for?: string
  requirement?: 'necessary' | 'optional'
}>()

const requirementLabels = {
  necessary: '必填',
  optional: '選填',
}
</script>

<style lang="scss" scoped>
// 標題和小字對齊文字基線
// 不用 flex-end：兩種字級的行高留白不同，對齊的是外框底部，字的底部反而會差幾 px
.field-label {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.title {
  color: var(--color-text-primary);
}
.note {
  color: var(--color-text-secondary);
}
.note--necessary {
  color: var(--color-required);
}
</style>
