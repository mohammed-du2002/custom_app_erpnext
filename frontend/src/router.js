import { createRouter, createWebHistory } from 'vue-router'

const PAGE_TITLES = {
  Dashboard: { en: 'Dashboard', ar: 'لوحة القيادة' },
  Module: { en: 'Module', ar: 'الوحدة' },
  Analytics: { en: 'Analytics', ar: 'التحليلات' },
  Settings: { en: 'Settings', ar: 'الإعدادات' },
}

function getPageTitle(key) {
  const rtl = localStorage.getItem('erp-direction') === 'rtl'
  const titles = PAGE_TITLES[key] || PAGE_TITLES.Dashboard
  return rtl ? titles.ar : titles.en
}

function getAppSuffix() {
  const rtl = localStorage.getItem('erp-direction') === 'rtl'
  return rtl ? 'نظام ERP' : 'ERPNext'
}

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/pages/DashboardPage.vue'),
    meta: { titleKey: 'Dashboard', icon: 'home', requiresAuth: true },
  },
  {
    path: '/modules/operations',
    redirect: '/modules/inventory',
  },
  {
    path: '/modules/:module',
    name: 'Module',
    component: () => import('@/pages/ModulePage.vue'),
    meta: { titleKey: 'Module', requiresAuth: true },
    props: true,
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('@/pages/AnalyticsPage.vue'),
    meta: { titleKey: 'Analytics', icon: 'bar-chart-2', requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/pages/SettingsPage.vue'),
    meta: { titleKey: 'Settings', icon: 'settings', requiresAuth: true },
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

router.beforeEach(async (to) => {
  const titleKey = to.meta.titleKey || 'Dashboard'
  document.title = `${getPageTitle(titleKey)} | ${getAppSuffix()}`

  if (!to.meta.requiresAuth) return true

  const sessionUser = window.frappe?.session?.user
  if (sessionUser && sessionUser !== 'Guest') return true

  window.location.href = `/login?redirect-to=${encodeURIComponent('/dashboard' + to.fullPath)}`
  return false
})

export default router
