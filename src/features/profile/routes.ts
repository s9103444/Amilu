export const profileRoutes = [
  {
    path: 'me/profile',
    name: 'profile-settings',
    component: () => import('@/features/profile/pages/ProfileSettingsPage.vue'),
  },
  {
    path: 'me/settings',
    name: 'creator-settings',
    component: () => import('@/features/profile/pages/CreatorSettingsPage.vue'),
  },
  {
    path: 'me/activate',
    name: 'creator-activate',
    component: () => import('@/features/profile/pages/ActivationPage.vue'),
  },
  {
    path: 'me/activate/done',
    name: 'creator-activate-done',
    component: () => import('@/features/profile/pages/ActivationDonePage.vue'),
  },
]
