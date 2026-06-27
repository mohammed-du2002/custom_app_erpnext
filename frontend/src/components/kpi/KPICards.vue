<script setup>
import { ref, onMounted } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'

const { t, formatCurrency, formatNumber } = useLocale()
const { call } = useFrappeCall()

const kpis = ref([
  { id: 'sales', label: "Today's Sales", labelAr: 'مبيعات اليوم', value: 0, trend: 0, trendUp: true, color: 'emerald', loading: true, isCurrency: true },
  { id: 'collections', label: "Today's Collections", labelAr: 'تحصيلات اليوم', value: 0, trend: 0, trendUp: true, color: 'blue', loading: true, isCurrency: true },
  { id: 'due', label: 'Due Invoices', labelAr: 'فواتير مستحقة', value: 0, trend: 0, trendUp: false, color: 'amber', loading: true, isCurrency: false },
  { id: 'inventory', label: 'Stock Movements (MTD)', labelAr: 'حركات المخزون (الشهر)', value: 0, trend: 0, trendUp: true, color: 'violet', loading: true, isCurrency: false },
])

const colorMap = {
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', icon: 'text-emerald-500', ring: 'ring-emerald-200 dark:ring-emerald-800' },
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', icon: 'text-blue-500', ring: 'ring-blue-200 dark:ring-blue-800' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', icon: 'text-amber-500', ring: 'ring-amber-200 dark:ring-amber-800' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-900/20', icon: 'text-violet-500', ring: 'ring-violet-200 dark:ring-violet-800' },
}

onMounted(async () => {
  try {
    const metrics = await call('erpnext_ui.api.dashboard.get_dashboard_metrics')
    if (!metrics?.kpis) return

    const { kpis: data } = metrics
    kpis.value[0].value = data.net_sales_today
    kpis.value[0].trend = Math.abs(data.net_sales_trend)
    kpis.value[0].trendUp = data.net_sales_trend >= 0
    kpis.value[0].loading = false

    kpis.value[1].value = data.collections_today
    kpis.value[1].trend = Math.abs(data.collections_trend)
    kpis.value[1].trendUp = data.collections_trend >= 0
    kpis.value[1].loading = false

    kpis.value[2].value = data.due_invoices
    kpis.value[2].trend = data.due_invoices
    kpis.value[2].trendUp = false
    kpis.value[2].loading = false

    kpis.value[3].value = data.inventory_activity
    kpis.value[3].trend = Math.abs(data.inventory_trend)
    kpis.value[3].trendUp = data.inventory_trend >= 0
    kpis.value[3].loading = false
  } catch (err) {
    console.error('Failed to load dashboard KPIs:', err)
    kpis.value.forEach((kpi) => { kpi.loading = false })
  }
})

function displayValue(kpi) {
  if (kpi.isCurrency) return formatCurrency(kpi.value)
  return formatNumber(kpi.value)
}

function trendLabel(kpi) {
  if (kpi.id === 'due') {
    return t('outstanding', 'مستحقة')
  }
  return `${kpi.trend}%`
}
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-display font-semibold text-[var(--text-primary)]">{{ t('Key Metrics', 'المؤشرات الرئيسية') }}</h2>
      <router-link to="/analytics" class="text-xs text-brand-600 hover:text-brand-700 font-medium">{{ t('View All', 'عرض الكل') }}</router-link>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      <div
        v-for="(kpi, index) in kpis"
        :key="kpi.id"
        class="card-interactive bg-surface-0 p-4 lg:p-5 animate-slide-up"
        :style="{ animationDelay: `${index * 0.08}s` }"
      >
        <template v-if="kpi.loading">
          <div class="skeleton h-4 w-20 mb-3"></div>
          <div class="skeleton h-8 w-32 mb-2"></div>
          <div class="skeleton h-3 w-16"></div>
        </template>

        <template v-else>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-medium text-[var(--text-tertiary)]">{{ t(kpi.label, kpi.labelAr) }}</span>
            <div class="w-8 h-8 rounded-xl flex items-center justify-center" :class="colorMap[kpi.color].bg">
              <svg v-if="kpi.id === 'sales'" :class="colorMap[kpi.color].icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
              <svg v-else-if="kpi.id === 'collections'" :class="colorMap[kpi.color].icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              <svg v-else-if="kpi.id === 'due'" :class="colorMap[kpi.color].icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <svg v-else :class="colorMap[kpi.color].icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
            </div>
          </div>
          <p class="text-xl lg:text-2xl font-display font-bold text-[var(--text-primary)] mb-1">
            {{ displayValue(kpi) }}
          </p>
          <div class="flex items-center gap-1.5">
            <span
              v-if="kpi.id !== 'due'"
              class="inline-flex items-center gap-0.5 text-xs font-medium"
              :class="kpi.trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
            >
              <svg v-if="kpi.trendUp" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
              <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
              {{ trendLabel(kpi) }}
            </span>
            <span v-else class="text-xs font-medium text-amber-600 dark:text-amber-400">
              {{ trendLabel(kpi) }}
            </span>
            <span class="text-[10px] text-[var(--text-tertiary)]">
              {{ kpi.id === 'due' ? t('invoices', 'فواتير') : t('vs last month', 'مقارنة بالشهر الماضي') }}
            </span>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
