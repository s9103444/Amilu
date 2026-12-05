import { createRouter, createWebHistory } from 'vue-router'
import { exploreRoutes } from '@/features/explore/routes'
import { accountRoutes, accountDefaultRoutes } from '@/features/account/routes'
import { profileRoutes } from '@/features/profile/routes'
import { orderRoutes } from '@/features/order/routes'
import { useAuthStore } from '@/features/account/store'

// 開發用頁面：只在 npm run dev 時登記，正式版是空清單（規則見 spec/structure.md）
const devRoutes = import.meta.env.DEV
  ? [{ path: '/dev/components', component: () => import('@/dev/ComponentPlaygroundPage.vue') }]
  : []

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/DefaultLayout.vue'),
      children: [...exploreRoutes, ...profileRoutes, ...orderRoutes, ...accountDefaultRoutes],
    },
    {
      path: '/',
      component: () => import('@/layouts/AuthLayout.vue'),
      children: [...accountRoutes],
    },
    ...devRoutes,
  ],
})

// 【每次換頁前】貼了 meta.requiresAuth 的頁面（structure.md 3.5 的 🔒）沒登入不能進：
// 導到登入頁，把原本要去的網址寫在 ?redirect=，登入頁登入成功後讀它導回來；其他情況不 return ＝放行
router.beforeEach((to) => {
  const auth = useAuthStore() // 要寫在守衛裡面：檔案最外層執行時 Pinia 還沒裝好
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})
export default router
