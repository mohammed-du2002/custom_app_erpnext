<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'
import { useWorkspaceStore } from '@/stores/workspace'

const { t, formatNumber } = useLocale()
const { call } = useFrappeCall()
const workspaceStore = useWorkspaceStore()
const router = useRouter()

const metrics = ref(null)
const isLoading = ref(true)

const retail = computed(() => metrics.value?.retail || {})
const alerts = computed(() => metrics.value?.alerts || [])

const statCards = computed(() => {
  if (!retail.value?.has_retail) return []
  return [
    {
      key: 'branches',
      label: t('Active Branches', 'الفروع النشطة'),
      value: retail.value.active_branches,
      icon: 'M3 21h18M5 21V7l7-4 7 4v14',
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      module: 'retail',
    },
    {
      key: 'pos',
      label: t('POS Devices', 'أجهزة نقاط البيع'),
      value: retail.value.pos_devices,
      sub: retail.value.pos_online != null
        ? `${formatNumber(retail.value.pos_online)} ${t('online', 'متصل')}`
        : null,
      icon: 'M9 17v-6h6v6m-7 4h8a2 2 0 002-2V7a2 2 0 00-2-2H8a2 2 0 00-2 2v12a2 2 0 002 2z',
      color: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-900/20',
      doctype: 'POS Device',
    },
    {
      key: 'transfers',
      label: t('Pending Transfers', 'تحويلات معلقة'),
      value: retail.value.pending_transfers,
      icon: 'M13 16V6a1 1 0 00-1-1H4',
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      doctype: 'Stock Transfer Request',
      filters: { docstatus: 0 },
      highlight: retail.value.pending_transfers > 0,
    },
    {
      key: 'sync',
      label: t('Failed Sync', 'مزامنة فاشلة'),
      value: retail.value.failed_sync,
      sub: retail.value.pending_sync
        ? `${formatNumber(retail.value.pending_sync)} ${t('pending', 'معلق')}`
        : null,
      icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
      module: 'integration',
      highlight: retail.value.failed_sync > 0,
    },
    {
      key: 'zatca',
      label: t('ZATCA Pending', 'ZATCA معلقة'),
      value: retail.value.zatca_pending,
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      doctype: 'Sales Invoice',
      highlight: retail.value.zatca_pending > 0,
    },
    {
      key: 'po',
      label: t('Open POs', 'أوامر شراء مفتوحة'),
      value: retail.value.open_purchase_orders,
      icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4',
      color: 'text-cyan-600 dark:text-cyan-400',
      bg: 'bg-cyan-50 dark:bg-cyan-900/20',
      doctype: 'Purchase Order',
    },
  ]
})

const severityStyles = {
  danger: 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300',
  warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300',
}

onMounted(async () => {
  if (!workspaceStore.installedApps.custom_erpnext) {
    isLoading.value = false
    return
  }
  try {
    metrics.value = await call('erpnext_ui.api.dashboard.get_dashboard_metrics')
  } catch (err) {
    console.error('Failed to load retail operations:', err)
  } finally {
    isLoading.value = false
  }
})

function openCard(card) {
  if (card.module) {
    router.push(`/modules/${card.module}`)
    return
  }
  if (card.doctype) {
    workspaceStore.navigateToDoctype(card.doctype, card.filters)
  }
}

function openAlert(alert) {
  if (alert.doctype) {
    workspaceStore.navigateToDoctype(alert.doctype, alert.filters)
  }
}
</script>

<template>
  <section v-if="retail.has_retail || isLoading" class="px-4 lg:px-4">
    <div class="card-interactive bg-surface-0 p-5 lg:p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-[var(--text-primary)]">
              {{ t('Retail Backoffice Operations', 'عمليات المكتب الخلفي للتجزئة') }}
            </h3>
            <p class="text-xs text-[var(--text-tertiary)]">
              {{ t('Branches, POS, sync, transfers, and compliance', 'الفروع، نقاط البيع، المزامنة، التحويلات، والامتثال') }}
            </p>
          </div>
        </div>
        <button
          type="button"
          @click="router.push('/modules/integration')"
          class="text-xs font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 px-3 py-1.5 rounded-lg transition-colors"
        >
          {{ t('Sync Dashboard', 'لوحة المزامنة') }}
        </button>
      </div>

      <div v-if="isLoading" class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <div v-for="n in 6" :key="n" class="skeleton h-20 rounded-xl"></div>
      </div>

      <template v-else>
        <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-5">
          <button
            v-for="card in statCards"
            :key="card.key"
            type="button"
            @click="openCard(card)"
            class="p-4 rounded-xl border text-start transition-all hover-lift"
            :class="[
              card.highlight ? 'border-amber-300 dark:border-amber-700 ring-1 ring-amber-200 dark:ring-amber-800' : 'border-surface-200',
              'bg-surface-50 dark:bg-surface-100/40',
            ]"
          >
            <div class="flex items-center gap-2 mb-2">
              <div class="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" :class="card.bg">
                <svg class="w-3.5 h-3.5" :class="card.color" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="card.icon"/>
                </svg>
              </div>
              <p class="text-[10px] text-[var(--text-tertiary)] leading-tight">{{ card.label }}</p>
            </div>
            <p class="text-xl font-display font-bold text-[var(--text-primary)]">{{ formatNumber(card.value) }}</p>
            <p v-if="card.sub" class="text-[10px] text-[var(--text-tertiary)] mt-0.5">{{ card.sub }}</p>
          </button>
        </div>

        <div v-if="alerts.length" class="space-y-2">
          <h4 class="text-xs font-semibold text-[var(--text-secondary)]">{{ t('Action Required', 'يتطلب إجراء') }}</h4>
          <button
            v-for="alert in alerts"
            :key="alert.id"
            type="button"
            @click="openAlert(alert)"
            class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-start transition-colors hover:opacity-90"
            :class="severityStyles[alert.severity] || severityStyles.info"
          >
            <span class="text-xs font-medium">{{ alert.label }}</span>
            <span class="text-sm font-bold tabular-nums">{{ formatNumber(alert.count) }}</span>
          </button>
        </div>
      </template>
    </div>
  </section>
</template>
