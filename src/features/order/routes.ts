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
  {
    path: 'orders/:orderId/cancelled',
    name: 'order-cancelled',
    component: () => import('@/features/order/pages/OrderCancelledPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/:orderId/payment',
    name: 'order-payment',
    component: () => import('@/features/order/pages/OrderPaymentPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/:orderId/payment/transfer',
    name: 'order-transfer',
    component: () => import('@/features/order/pages/OrderTransferPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/:orderId/established',
    name: 'order-established',
    component: () => import('@/features/order/pages/OrderEstablishedPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: 'orders/:orderId/failed',
    name: 'order-failed',
    component: () => import('@/features/order/pages/OrderfailedPage.vue'),
    meta: { requiresAuth: true },
  },
]
