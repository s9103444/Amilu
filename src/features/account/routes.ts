import type { RouteRecordRaw } from 'vue-router'
export const accountRoutes: RouteRecordRaw[] = [
  {
    path: 'login',
    name: 'login',
    component: () => import('@/features/account/pages/LoginPage.vue'),
  },
  {
    path: 'register',
    name: 'register',
    component: () => import('@/features/account/pages/RegisterPage.vue'),
  },
]

// 帳號功能裡要套 DefaultLayout（有 header）的頁面；手機驗證照 Figma 有 header，和登入／註冊分開掛（structure.md 3.5）
export const accountDefaultRoutes: RouteRecordRaw[] = [
  {
    path: 'verify-phone',
    name: 'verify-phone',
    component: () => import('@/features/account/pages/VerifyPhonePage.vue'),
    meta: { requiresAuth: true },
  },
]
