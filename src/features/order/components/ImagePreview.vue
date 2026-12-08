<template>
  <div class="image-preview">
    <button class="close-btn" type="button" aria-label="關閉" @click="emit('close')">
      <img :src="base + 'icons/close-lightbox.svg'" alt="" />
    </button>
    <div class="preview-body">
      <ImageCarousel :images="images" :start-index="startIndex" />
    </div>
  </div>
</template>

<script setup lang="ts">
/*
元件名稱：圖片放大預覽（全螢幕燈箱，裡面是 ImageCarousel，右上角有關閉鈕）
範例：
使用前先 import：import ImagePreview from '@/features/order/components/ImagePreview.vue'
const previewIndex = ref<number | null>(null)   // 點的是第幾張（從 0 開始）；null＝燈箱關著
<ImagePreview
  v-if="previewIndex !== null"
  :images="imageUrls"
  :start-index="previewIndex"
  @close="previewIndex = null"
/>
- 要用 v-if 開關，不要用 v-show：每次打開都重建，startIndex 才會重新讀
- 點縮圖時把 previewIndex 設成那張的 index，就會打開；按關閉鈕會發出 close，父層把它設回 null
*/
import ImageCarousel from '@/features/order/components/ImageCarousel.vue'
const base = import.meta.env.BASE_URL
defineProps<{
  images: string[]
  startIndex: number
}>()
const emit = defineEmits<{
  close: []
}>()
</script>

<style lang="scss" scoped>
.image-preview {
  position: fixed;
  inset: 0;
  background: var(--color-overlay);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}
.preview-body {
  width: min(90vw, 1200px);
}
.close-btn {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--color-bg-page);
}
</style>
