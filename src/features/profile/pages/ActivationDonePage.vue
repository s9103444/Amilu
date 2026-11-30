<template>
  <div class="activate-done">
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
    <div class="text">
      <h1 class="text-h3 title">創作者模式已開通</h1>
      <p class="text-caption description">
        你的委託項目已公開在首頁與個人專頁，<br />現在開始可以接受委託了。
      </p>
    </div>
    <div class="actions">
      <!-- 【點按鈕】前往接案設定／自己的個人專頁（features.md 3.4） -->
      <Button class="action-btn" variant="outline" @click="router.push('/me/settings')"
        >前往接案設定</Button
      >
      <Button class="action-btn" @click="router.push(`/users/${auth.currentUser?.id}`)"
        >查看個人專頁</Button
      >
    </div>
  </div>
</template>

<script setup lang="ts">
/*
頁面：開通成功（/me/activate/done，features.md 3.4）
開通頁按「確認開通」成功後 push 過來；按鈕：前往接案設定、查看個人專頁
*/
import { useRouter } from 'vue-router'
import Button from '@/shared/components/Button.vue'
import { useAuthStore } from '@/features/account/store'

const router = useRouter()
const auth = useAuthStore()

// 沒開通的人直接輸入這個網址：導回開通清單，不顯示「已開通」
// 注意：假資料只在記憶體，開通後重新整理 isCreator 會變回 false，也會被導回去（等後端）
if (!auth.isCreator) {
  router.replace('/me/activate')
}
</script>

<style lang="scss" scoped>
// 置中直排：勾勾、文字、按鈕；上下留白讓內容落在畫面中段（Figma 開通成功頁）
.activate-done {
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
