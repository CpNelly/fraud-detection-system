import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/admin/dashboard' },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/AdminLoginView.vue'),
    },
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/alerts',
      name: 'admin-alerts',
      component: () => import('../views/FraudAlertsView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/alerts/:id',
      name: 'admin-alert-detail',
      component: () => import('../views/AlertDetailView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/analytics',
      name: 'admin-analytics',
      component: () => import('../views/AnalyticsView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: () => import('../views/UserManagementView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/rules',
      name: 'admin-rules',
      component: () => import('../views/FraudRulesView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/replay',
      name: 'admin-replay',
      component: () => import('../views/ReplaySimulatorView.vue'),
      meta: { requiresAdmin: true },
    },
    {
      path: '/admin/models',
      name: 'admin-models',
      component: () => import('../views/ModelManagementView.vue'),
      meta: { requiresAdmin: true },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('adminToken')
  if (to.meta.requiresAdmin && !token) {
    next('/admin/login')
  } else {
    next()
  }
})

export default router
