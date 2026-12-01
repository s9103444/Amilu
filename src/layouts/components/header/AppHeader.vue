<template>
  <!-- container：左右留白＋最寬 1440 置中（main.scss），全站共用 -->
  <header class="app-header container">
    <!-- 【流程①：點 Logo】通知外框；在首頁時由外框重建頁面 -->
    <RouterLink class="logo" to="/" aria-label="回到首頁" @click="emit('logo-click')">
      <img :src="base + 'picture/logo-header.png'" alt="Amilu" />
    </RouterLink>

    <div class="search-area">
      <SearchBar v-model="keyword" />
    </div>

    <div class="actions">
      <a class="about text-button-sm" href="#">瞭解網站</a>
      <!-- 登入後：通知、上傳、個人選單 -->
      <template v-if="loggedIn">
        <NotificationMenu />
        <!-- 【流程②：點上傳選項】兩個入口都把 key 交給 handlePick，決定開燈箱還是導去開通 -->
        <UploadMenu @pick="handlePick" />
        <UserMenu @pick="handlePick" />
      </template>
      <!-- 登入前：只有登入按鈕 -->
      <!-- 不用 RouterLink 包 Button：<a> 裡放 <button> 是不合法的 HTML，還會多出連結底線 -->
      <Button v-else size="sm" variant="secondary" width="hug" @click="router.push('/login')"
        >登入</Button
      >
    </div>

    <!-- 【流程③：uploadKey 變了】打開對應的上傳燈箱；Lightbox 會 Teleport 到 body，放在 header 裡也蓋得住整頁 -->
    <!-- profile 的燈箱可以在 layouts 用（structure.md 例外二） -->
    <!-- TODO 送出成功後要通知目前的頁面重抓（等 POST /works、POST /commission-items 接好） -->
    <UploadWorkLightbox
      v-if="uploadKey === 'upload-post'"
      @close="uploadKey = ''"
      @submit="onUploaded()"
    />
    <CommissionItemLightbox
      v-if="uploadKey === 'upload-commission-item'"
      @close="uploadKey = ''"
      @submit="onUploaded()"
    />
  </header>
</template>

<script setup lang="ts">
/*
元件名稱：網站 header（登入前 Figma 484:98、登入後 569:3299）
範例：
使用前先 import：import AppHeader from '@/layouts/components/header/AppHeader.vue'
<AppHeader :logged-in="false" />
loggedIn：false 顯示「登入」按鈕；true 顯示通知、上傳、個人選單。
登入狀態之後改由 account 的 store 提供，由 DefaultLayout 傳進來。
「登入」已接 /login；Logo 回首頁（已在首頁時發 logo-click，由 DefaultLayout 重建首頁）；上傳選單、頭像選單的「上傳作品」打開上傳燈箱（燈箱放這裡，兩個入口共用）；瞭解網站還沒有對應頁面，先不接；搜尋關鍵字也還沒有搜尋結果頁可以送。
首頁的分類下拉、自訂標籤列不在這裡，屬於首頁（explore）。
*/
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import Button from '@/shared/components/Button.vue'
import SearchBar from '@/layouts/components/header/SearchBar.vue'
import NotificationMenu from '@/layouts/components/header/NotificationMenu.vue'
import UserMenu from '@/layouts/components/header/UserMenu.vue'
import UploadMenu from '@/layouts/components/header/UploadMenu.vue'
import UploadWorkLightbox from '@/features/profile/components/UploadWorkLightbox.vue'
import CommissionItemLightbox from '@/features/profile/components/CommissionItemLightbox.vue'
import { useAuthStore } from '@/features/account/store'

defineProps<{
  loggedIn: boolean
}>()

const emit = defineEmits<{
  'logo-click': [] // 點 Logo 時通知 DefaultLayout，不帶資料
  uploaded: []
}>()
const router = useRouter()
const base = import.meta.env.BASE_URL
const keyword = ref('')
// 現在開著哪個上傳燈箱：UPLOAD_ITEMS 的 key；'' ＝沒有開
const uploadKey = ref('')
const auth = useAuthStore()

// 【流程②】還沒開通的人點「委託項目」：導去開通清單，不開燈箱（features.md 3.3、CTR-06）；其他照舊存進 uploadKey 開燈箱
function handlePick(key: string) {
  if (key === 'upload-commission-item' && !auth.isCreator) {
    router.push('/me/activate')
    return
  }
  uploadKey.value = key
}

function onUploaded() {
  uploadKey.value = ''
  emit('uploaded')
}
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;

// 數值取自 Figma 484:98（登入前）、569:3299（登入後）。手機優先
// 手機（< 768）兩行：第一行 Logo＋右側按鈕，第二行搜尋欄撐滿（Figma 沒畫 375 寬，2026/11/10 決定）
// 平板以上一行：Logo｜搜尋欄｜右側按鈕
.app-header {
  display: flex;
  flex-wrap: wrap; // 手機：放不下就換行，搜尋欄才擠得到第二行
  row-gap: var(--space-2); // 手機兩行之間的距離
  align-items: center;
  justify-content: space-between;
  width: 100%;
  // 左右留白由 .container 給，這裡只設上下，不能寫 padding 簡寫（會蓋掉左右）
  padding-block: var(--space-5) var(--space-4);

  @include bp.tablet-up {
    flex-wrap: nowrap; // 平板以上固定一行
  }
}

.logo {
  flex-shrink: 0;

  & img {
    display: block;
    width: 140px;
    height: auto; // 原圖 841×262，照比例約 48 高
  }
}

// 搜尋欄
// 手機：order 3 排到右側按鈕後面，flex-basis 100% 要整行寬，所以自己換到第二行；獨佔一行不用左右留白
// 平板以上：回到 Logo 和按鈕中間，吃掉剩下的寬度，左右各留 60（Figma）
// 注意：order 只改畫面順序，鍵盤 Tab 還是照 HTML（Logo → 搜尋 → 右側）
.search-area {
  flex: 1 1 100%;
  min-width: 0;
  max-width: 1200px;
  padding-inline: 0;
  order: 3;

  @include bp.tablet-up {
    padding-inline: 60px;
    order: 0;
    flex: 1;
  }
}

// 右側按鈕：手機間距 26（Figma 494:297），平板以上 32
.actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 16px;

  @include bp.tablet-up {
    gap: var(--space-3);
  }
}

// 瞭解網站：手機放不下，先藏起來（footer 有「網站說明」，入口不會消失）；平板以上才顯示
.about {
  display: none;
  color: var(--color-text-primary);
  text-decoration: none;
  white-space: nowrap;

  @include bp.tablet-up {
    display: inline;
  }
}
</style>
