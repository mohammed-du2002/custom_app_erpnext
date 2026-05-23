import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
    meta: { title: 'Dashboard', icon: 'home' },
  },
  {
    path: '/modules/:module',
    name: 'Module',
    component: () => import('@/pages/ModulePage.vue'),
    meta: { title: 'Module' },
    props: true,
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('@/pages/AnalyticsPage.vue'),
    meta: { title: 'Analytics', icon: 'bar-chart-2' },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/pages/SettingsPage.vue'),
    meta: { title: 'Settings', icon: 'settings' },
  },
]

const router = createRouter({
  history: createWebHistory('/dashboard'),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  },
})

// Dynamic page title
router.beforeEach((to) => {
  document.title = `${to.meta.title || 'Dashboard'} | ERPNext`
})

export default router
