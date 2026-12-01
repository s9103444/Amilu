<template>
  <div ref="menu" class="user-menu">
    <!-- 頭像讀登入者：個人資料設定存好新大頭照後，這裡跟著換 -->
    <UserMenuButton :avatar-url="auth.currentUser?.avatar_url" :open="isOpen" @click="toggle" />
    <ul v-if="isOpen" class="panel">
      <li class="menu-title text-small">個人選單</li>
      <li v-for="item in profile" :key="item.key">
        <UserMenuItem
          :icon="item.icon"
          :main-title="item.mainTitle"
          :sub-title="item.subTitle"
          @click="handleItemClick(item)"
          :sub-require="!!item.children"
          :is-open="isUploadOpen"
        />
        <ul v-if="isUploadOpen && item.children">
          <li v-for="sub in item.children" :key="sub.key">
            <!-- 【點上傳子選單項目】關選單＋通知 AppHeader 打開對應的上傳燈箱 -->
            <UserSubMenuItem :icon="sub.icon" :title="sub.title" @click="onPick(sub.key)" />
          </li>
        </ul>
      </li>
      <li>
        <MenuDivider />
      </li>
      <li v-for="item in work" :key="item.key">
        <UserMenuItem
          :icon="item.icon"
          :main-title="item.mainTitle"
          :sub-title="item.subTitle"
          @click="handleItemClick(item)"
        />
      </li>
      <li v-if="!auth.isCreator" class="activate">
        <ActivateCreatorButton @click="goActivate" />
      </li>
      <li>
        <MenuDivider />
      </li>
      <li>
        <UserMenuItem :icon="logout.icon" :main-title="logout.mainTitle" @click="handleLogout" />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { UserMenuItemData } from '@/layouts/components/header/userMenuItems'
import UserMenuItem from '@/layouts/components/header/UserMenuItem.vue'
import UserSubMenuItem from '@/layouts/components/header/UserSubMenuItem.vue'
import {
  PROFILE_ITEMS as profile,
  WORK_ITEMS as work,
  LOGOUT_ITEM as logout,
} from '@/layouts/components/header/userMenuItems'
import UserMenuButton from '@/layouts/components/header/UserMenuButton.vue'
import MenuDivider from '@/shared/components/MenuDivider.vue'
import ActivateCreatorButton from '@/layouts/components/header/ActivateCreatorButton.vue'
import { useDropdown } from '@/shared/composables/useDropdown'
import { useAuthStore } from '@/features/account/store'

// 登入者（唯讀，structure.md 2.2）：傳頭像給 UserMenuButton
const auth = useAuthStore()
const menuEl = useTemplateRef<HTMLElement>('menu')
// 外層選單開關＋點外面自動關閉
const { isOpen, toggle, close } = useDropdown(menuEl)
// 子選單（「上傳」底下）自己的開關，不歸 useDropdown 管
const isUploadOpen = ref(false)
const router = useRouter()
const emit = defineEmits<{
  pick: [key: string] // 點了上傳子選單的哪一項，帶 UPLOAD_ITEMS 的 key；燈箱由 AppHeader 打開
}>()

// 【流程①：點個人選單的項目時觸發】
function handleItemClick(item: UserMenuItemData) {
  // 有子選單（上傳作品）：展開或收起子選單，外層選單不關
  if (item.children) {
    isUploadOpen.value = !isUploadOpen.value
  }
  // 有網址（個人資料設定等）：換頁，並關掉選單
  if (item.to) {
    router.push(item.to)
    close()
  }
  if (item.key === 'profile') {
    router.push(`/users/${auth.currentUser?.id}`)
    close()
  }
}

// 【外層選單關閉時觸發（點外面、或再按一次頭像）】子選單一起收起，下次打開不會還展開著
watch(isOpen, (open) => {
  if (!open) {
    isUploadOpen.value = false
  }
})

// 【點上傳子選單項目時觸發】先關選單（子選單會跟著被 watch 收起），再把 key 交給 AppHeader（同 UploadMenu）
function onPick(key: string) {
  close()
  emit('pick', key)
}

// 【點「登出」時觸發】登出 → 關選單 → 回首頁
// 一定要換頁：守衛只在換頁時檢查，停在 /me/* 的話登出後還看得到需要登入的頁面
function handleLogout() {
  auth.logOut()
  close()
  router.push('/')
}

// 【點「開通創作者模式」時觸發】換到開通清單頁，並關掉選單（header 換頁不會重建，不關的話面板會蓋在新頁上）
function goActivate() {
  router.push('/me/activate')
  close()
}
</script>

<style lang="scss" scoped>
@use '@/styles/breakpoints' as bp;
// 拿掉 <ul> 預設的圓點和左邊空白（子選單的 <ul> 也一起）
// .panel 的 padding 不會被這裡的 0 蓋掉：class 選擇器比標籤選擇器優先，跟先後順序無關
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

// 外框：讓面板以這裡為基準定位
.user-menu {
  position: relative;
  width: fit-content;
  margin-inline: 4px;

  @include bp.tablet-up {
    margin-inline: 0;
  }
}

// 面板：浮在按鈕正下方、對齊右邊（頭像在 header 最右邊，面板往左長才不會超出畫面）（Figma 719:14347）
// 和按鈕的距離 8px 是暫定值，Figma 這個節點沒畫到 header
.panel {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10;
  width: 244px;
  margin: 8px 0 0;
  padding: 12px 0;
  border-radius: 10px;
  background: var(--color-bg-subtle);
  box-shadow: var(--shadow-menu);
}

// 選單最上面的灰色小標「個人選單」（Figma 719:14348）
// 下方 10px ＝ 小標自己的 6px ＋ 小標和項目之間的間距 4px
.menu-title {
  padding: 0 14px 10px;
  color: var(--color-text-secondary);
}

// 開通創作者模式按鈕：置中，上下留 8px（Figma 719:14361）
.activate {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}
</style>
