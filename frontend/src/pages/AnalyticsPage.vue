<script setup>
import { ref, onMounted, computed } from 'vue'
import { useLocale } from '@/composables/useLocale'

const { t, formatCurrency } = useLocale()

const chartLoaded = ref(false)
const ApexChart = ref(null)

onMounted(async () => {
  try {
    const mod = await import('vue3-apexcharts')
    ApexChart.value = mod.default
    chartLoaded.value = true
  } catch (err) {
    console.error('Failed to load ApexCharts:', err)
  }
})

// Revenue options
const mainOptions = computed(() => ({
  chart: {
    type: 'bar',
    height: 320,
    toolbar: { show: false },
    fontFamily: 'Inter, sans-serif',
    foreColor: 'var(--text-tertiary)',
    background: 'transparent',
  },
  colors: ['#3b82f6', '#f59e0b', '#10b981'],
  stroke: { show: true, width: 2, colors: ['transparent'] },
  grid: { borderColor: 'var(--surface-200)', strokeDashArray: 4 },
  xaxis: {
    categories: [t('Q1','الربع الأول'), t('Q2','الربع الثاني'), t('Q3','الربع الثالث'), t('Q4','الربع الرابع')],
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: { labels: { formatter: v => `${(v / 1000).toFixed(0)}K` } },
  tooltip: { theme: 'dark', y: { formatter: v => formatCurrency(v) } },
  legend: { position: 'top', horizontalAlign: 'right' },
  dataLabels: { enabled: false }
}))

const mainSeries = computed(() => [
  { name: t('Sales', 'المبيعات'), data: [120000, 185000, 240000, 310000] },
  { name: t('Purchases', 'المشتريات'), data: [85000, 110000, 150000, 190000] },
  { name: t('Profit', 'الأرباح'), data: [35000, 75000, 90000, 120000] },
])
</script>

<template>
  <div class="p-4 lg:p-6 space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl lg:text-2xl font-display font-bold text-[var(--text-primary)]">
          {{ t('Executive Business Intelligence', 'ذكاء الأعمال التنفيذي') }}
        </h1>
        <p class="text-xs text-[var(--text-tertiary)] mt-1">
          {{ t('Advanced corporate performance analytics, gross margins, operational statistics, and reports.', 'تحليلات أداء الشركات المتقدمة والهوامش الإجمالية والإحصاءات التشغيلية والتقارير.') }}
        </p>
      </div>
      
      <!-- Date range filters -->
      <div class="flex gap-2">
        <button class="btn-glass text-xs font-semibold hover:bg-surface-100">{{ t('Export PDF', 'تصدير PDF') }}</button>
      </div>
    </div>

    <!-- Overview KPIs -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="card-interactive bg-surface-0 p-5 space-y-2">
        <p class="text-xs font-medium text-[var(--text-tertiary)]">{{ t('Gross Profit Margin', 'هامش الربح الإجمالي') }}</p>
        <p class="text-3xl font-display font-bold text-[var(--text-primary)]">38.4%</p>
        <span class="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
          ↑ 2.4% {{ t('from last quarter', 'عن الربع الماضي') }}
        </span>
      </div>
      <div class="card-interactive bg-surface-0 p-5 space-y-2">
        <p class="text-xs font-medium text-[var(--text-tertiary)]">{{ t('Operating Leverage', 'الرافعة التشغيلية') }}</p>
        <p class="text-3xl font-display font-bold text-[var(--text-primary)]">2.1x</p>
        <span class="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
          ↑ 0.3x {{ t('from last quarter', 'عن الربع الماضي') }}
        </span>
      </div>
      <div class="card-interactive bg-surface-0 p-5 space-y-2">
        <p class="text-xs font-medium text-[var(--text-tertiary)]">{{ t('Net Profit margin', 'صافي هامش الربح') }}</p>
        <p class="text-3xl font-display font-bold text-[var(--text-primary)]">14.9%</p>
        <span class="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
          ↑ 1.1% {{ t('from last quarter', 'عن الربع الماضي') }}
        </span>
      </div>
    </div>

    <!-- Main Chart Widget -->
    <div class="card-interactive bg-surface-0 p-5 lg:p-6">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h3 class="text-sm font-semibold text-[var(--text-primary)]">{{ t('Quarterly Performance', 'الأداء الربع سنوي') }}</h3>
          <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ t('Comparing Sales, Purchases, and net profits by quarters', 'مقارنة المبيعات والمشتريات وصافي الأرباح حسب الأرباع') }}</p>
        </div>
      </div>
      <div v-if="chartLoaded && ApexChart" class="w-full">
        <component :is="ApexChart" type="bar" :options="mainOptions" :series="mainSeries" height="320" />
      </div>
      <div v-else class="w-full h-80 flex items-center justify-center">
        <div class="skeleton w-full h-full rounded-2xl"></div>
      </div>
    </div>
  </div>
</template>
