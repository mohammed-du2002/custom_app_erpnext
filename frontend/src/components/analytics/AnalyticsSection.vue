<script setup>
import { ref, onMounted, computed } from 'vue'
import { useLocale } from '@/composables/useLocale'

const { t, formatCurrency } = useLocale()

const chartLoaded = ref(false)
const ApexChart = ref(null)

// Chart options
const revenueChartOptions = computed(() => ({
  chart: {
    type: 'area',
    height: 280,
    toolbar: { show: false },
    fontFamily: 'Inter, sans-serif',
    foreColor: 'var(--text-tertiary)',
    background: 'transparent',
  },
  colors: ['#3b82f6', '#8b5cf6'],
  fill: {
    type: 'gradient',
    gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05, stops: [0, 90, 100] },
  },
  stroke: { curve: 'smooth', width: 2 },
  grid: { borderColor: 'var(--surface-200)', strokeDashArray: 4, padding: { left: 0, right: 0 } },
  xaxis: {
    categories: [t('Jan','يناير'), t('Feb','فبراير'), t('Mar','مارس'), t('Apr','أبريل'), t('May','مايو'), t('Jun','يونيو'), t('Jul','يوليو')],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { fontSize: '11px' } },
  },
  yaxis: { labels: { style: { fontSize: '11px' }, formatter: v => `${(v / 1000).toFixed(0)}K` } },
  tooltip: { theme: 'dark', y: { formatter: v => formatCurrency(v) } },
  legend: { position: 'top', horizontalAlign: 'right', fontSize: '12px', markers: { radius: 4 } },
  dataLabels: { enabled: false },
}))

const revenueChartSeries = ref([
  { name: t('Revenue', 'الإيرادات'), data: [45000, 52000, 38000, 65000, 48000, 72000, 84000] },
  { name: t('Expenses', 'المصروفات'), data: [32000, 41000, 29000, 51000, 38000, 55000, 62000] },
])

const healthScore = ref(87)

onMounted(async () => {
  try {
    const mod = await import('vue3-apexcharts')
    ApexChart.value = mod.default
    chartLoaded.value = true
  } catch (err) {
    console.error('Failed to load ApexCharts:', err)
  }
})
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-display font-semibold text-[var(--text-primary)]">{{ t('Analytics', 'التحليلات') }}</h2>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
      <!-- Revenue Chart (2 cols) -->
      <div class="lg:col-span-2 card-interactive bg-surface-0 p-5 lg:p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-semibold text-[var(--text-primary)]">{{ t('Revenue Overview', 'نظرة عامة على الإيرادات') }}</h3>
            <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ t('Last 7 months performance', 'أداء آخر 7 أشهر') }}</p>
          </div>
          <div class="flex gap-1 bg-surface-100 rounded-xl p-1">
            <button class="px-3 py-1 rounded-lg text-xs font-medium bg-surface-0 shadow-sm text-[var(--text-primary)]">{{ t('Monthly', 'شهري') }}</button>
            <button class="px-3 py-1 rounded-lg text-xs font-medium text-[var(--text-tertiary)]">{{ t('Weekly', 'أسبوعي') }}</button>
          </div>
        </div>
        <div v-if="chartLoaded && ApexChart" class="w-full">
          <component :is="ApexChart" type="area" :options="revenueChartOptions" :series="revenueChartSeries" height="280" />
        </div>
        <div v-else class="w-full h-[280px] flex items-center justify-center">
          <div class="skeleton w-full h-full rounded-xl"></div>
        </div>
      </div>

      <!-- Business Health Card -->
      <div class="card-interactive bg-surface-0 p-5 lg:p-6">
        <h3 class="text-sm font-semibold text-[var(--text-primary)] mb-4">{{ t('Business Health', 'صحة الأعمال') }}</h3>

        <!-- Score Ring -->
        <div class="flex justify-center mb-6">
          <div class="relative w-32 h-32">
            <svg class="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--surface-200)" stroke-width="8"/>
              <circle cx="60" cy="60" r="52" fill="none" stroke="#3b82f6" stroke-width="8" stroke-linecap="round"
                :stroke-dasharray="`${healthScore * 3.27} 327`"
                class="transition-all duration-1000 ease-out"/>
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="text-3xl font-display font-bold text-[var(--text-primary)]">{{ healthScore }}</span>
              <span class="text-[10px] text-[var(--text-tertiary)] font-medium">{{ t('Score', 'النتيجة') }}</span>
            </div>
          </div>
        </div>

        <!-- Mini Stats -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs text-[var(--text-secondary)]">{{ t('Cash Flow', 'التدفق النقدي') }}</span>
            <div class="flex items-center gap-1.5">
              <div class="w-16 h-1.5 rounded-full bg-surface-200 overflow-hidden">
                <div class="h-full rounded-full bg-emerald-500" style="width: 78%"></div>
              </div>
              <span class="text-xs font-medium text-[var(--text-primary)]">78%</span>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-[var(--text-secondary)]">{{ t('Receivables', 'المستحقات') }}</span>
            <div class="flex items-center gap-1.5">
              <div class="w-16 h-1.5 rounded-full bg-surface-200 overflow-hidden">
                <div class="h-full rounded-full bg-blue-500" style="width: 62%"></div>
              </div>
              <span class="text-xs font-medium text-[var(--text-primary)]">62%</span>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-[var(--text-secondary)]">{{ t('Inventory', 'المخزون') }}</span>
            <div class="flex items-center gap-1.5">
              <div class="w-16 h-1.5 rounded-full bg-surface-200 overflow-hidden">
                <div class="h-full rounded-full bg-violet-500" style="width: 91%"></div>
              </div>
              <span class="text-xs font-medium text-[var(--text-primary)]">91%</span>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-[var(--text-secondary)]">{{ t('Compliance', 'الامتثال') }}</span>
            <div class="flex items-center gap-1.5">
              <div class="w-16 h-1.5 rounded-full bg-surface-200 overflow-hidden">
                <div class="h-full rounded-full bg-amber-500" style="width: 95%"></div>
              </div>
              <span class="text-xs font-medium text-[var(--text-primary)]">95%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
