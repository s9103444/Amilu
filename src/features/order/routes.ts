export const orderRoutes = [
  {
    path: 'me/orders',
    name: 'orders',
    component: () => import('@/features/order/pages/OrderManagementPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/new',
    name: 'order-apply',
    component: () => import('@/features/order/pages/OrderApplyPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/:orderId',
    name: 'order-detail',
    component: () => import('@/features/order/pages/OrderDetailPage.vue'),
    meta: { requiresAuth: true },
  },
]
