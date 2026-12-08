<template>
  <label class="checkbox" :class="{ disabled }">
    <!-- 真正的 checkbox 藏起來，保留鍵盤（Tab、空白鍵）和螢幕閱讀器的功能；畫面上看到的是 .box -->
    <input v-model="checked" class="native" type="checkbox" :disabled="disabled" />
    <span class="box" aria-hidden="true">
      <img v-if="checked" class="check" src="/icons/check-white.svg" alt="" />
    </span>
    <span class="text text-caption">
      <slot></slot>
    </span>
  </label>
</template>

<script setup lang="ts">
/*
元件名稱：勾選框（Figma 535:2953，兩種狀態：未勾選、已勾選）
範例：
使用前先 import：import FormCheckbox from '@/shared/components/FormCheckbox.vue'
<FormCheckbox v-model="agreed">我已閱讀並同意服務條款</FormCheckbox>
agreed 是 ref(false)，勾選後變成 true
<FormCheckbox :model-value="true" disabled>唯讀紀錄</FormCheckbox>  ---> 反灰、不能點；沒有 v-model，值由父層單向傳入（案件頁的同意紀錄）
*/
withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false })
const checked = defineModel<boolean>({ default: false })
</script>

<style lang="scss" scoped>
// 整個 label 都可以點，點文字也會勾選
.checkbox {
  position: relative; // 讓藏起來的原生 checkbox 待在這裡，不會跑到頁面角落
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}
// 把原生 checkbox 藏起來，但不用 display: none（那樣鍵盤就選不到了）
.native {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}
// 畫面上的方框：未勾選是白底灰框
.box {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border: 1px solid var(--color-checkbox-border);
  border-radius: 4px;
  background: var(--color-checkbox-bg);
}

// 已勾選：深色底、白勾，框線跟底色同色
.native:checked + .box {
  border-color: var(--color-bg-inverse);
  background: var(--color-bg-inverse);
}
// 用鍵盤移到這裡時顯示外框，滑鼠點擊不顯示
.native:focus-visible + .box {
  outline: 2px solid var(--color-bg-inverse);
  outline-offset: 2px;
}
// 反灰（唯讀）：不能點；已勾選時方框改灰底，文字改次要色
.checkbox.disabled {
  cursor: default;
}
.checkbox.disabled .native:checked + .box {
  border-color: var(--color-checkbox-border);
  background: var(--color-checkbox-border);
}
.checkbox.disabled .text {
  color: var(--color-text-secondary);
}
.check {
  width: 14px;
  height: 14px;
}
.text {
  color: var(--color-text-primary);
}
</style>
