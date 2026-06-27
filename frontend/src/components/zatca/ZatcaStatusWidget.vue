<script setup>
import { ref, onMounted, computed } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'
import { useWorkspaceStore } from '@/stores/workspace'

const { t, formatNumber } = useLocale()
const { call } = useFrappeCall()
const workspaceStore = useWorkspaceStore()

const zatca = ref(null)
const isLoading = ref(true)

const statusItems = computed(() => {
  if (!zatca.value?.status_counts) return []
  const labels = {
    Cleared: { en: 'Cleared (B2B)', ar: 'معتمدة (B2B)', color: 'bg-emerald-500' },
    Reported: { en: 'Reported (B2C)', ar: 'مبلغة (B2C)', color: 'bg-blue-500' },
    Pending: { en: 'Pending', ar: 'قيد الانتظار', color: 'bg-amber-500' },
    Processing: { en: 'Processing', ar: 'قيد المعالجة', color: 'bg-violet-500' },
    Rejected: { en: 'Rejected', ar: 'مرفوضة', color: 'bg-rose-500' },
  }
  return Object.entries(zatca.value.status_counts)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({
      key,
      count,
      ...labels[key],
    }))
})

onMounted(async () => {
  try {
    const metrics = await call('erpnext_ui.api.dashboard.get_dashboard_metrics')
    zatca.value = metrics?.zatca || null
  } catch (err) {
    console.error('Failed to load ZATCA status:', err)
  } finally {
    isLoading.value = false
  }
})

function openSettings() {
  workspaceStore.navigateToDoctype('ZATCA Business Settings')
}

function openInvoice(name) {
  workspaceStore.navigateToDoc('Sales Invoice', name)
}

function envLabel(env) {
  if (!env) return t('Not configured', 'غير مُعد')
  return env === 'Production' ? t('Production', 'إنتاج') : t('Sandbox', 'تجريبي')
}
</script>

<template>
  <section v-if="zatca?.enabled" class="px-4 lg:px-4">
    <div class="card-interactive bg-surface-0 p-5 lg:p-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-semibold text-[var(--text-primary)]">{{ t('ZATCA E-Invoicing', 'الفوترة الإلكترونية ZATCA') }}</h3>
            <p class="text-xs text-[var(--text-tertiary)]">
              {{ t('ksa_compliance integration', 'تكامل ksa_compliance') }}
              · {{ envLabel(zatca?.environment) }}
            </p>
          </div>
        </div>
        <button
          type="button"
          @click="openSettings"
          class="text-xs font-medium text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 px-3 py-1.5 rounded-lg transition-colors"
        >
          {{ t('ZATCA Settings', 'إعدادات ZATCA') }}
        </button>
      </div>

      <div v-if="isLoading" class="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div v-for="n in 5" :key="n" class="skeleton h-16 rounded-xl"></div>
      </div>

      <template v-else>
        <div v-if="!zatca.configured" class="mb-4 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
          {{ t('ZATCA Business Settings not configured. Complete onboarding before go-live.', 'إعدادات ZATCA غير مكتملة. أكمل الإعداد قبل الإطلاق.') }}
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          <div class="col-span-2 lg:col-span-1 p-4 rounded-xl bg-surface-50 dark:bg-surface-100/40 border border-surface-100 dark:border-surface-200">
            <p class="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wide">{{ t('Clearance Rate', 'معدل الاعتماد') }}</p>
            <p class="text-2xl font-display font-bold text-[var(--text-primary)] mt-1">{{ zatca.clearance_rate }}%</p>
            <p class="text-[10px] text-[var(--text-tertiary)] mt-0.5">{{ formatNumber(zatca.total_submitted) }} {{ t('invoices', 'فواتير') }}</p>
          </div>
          <div
            v-for="item in statusItems"
            :key="item.key"
            class="p-4 rounded-xl bg-surface-50 dark:bg-surface-100/40 border border-surface-100 dark:border-surface-200"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="w-2 h-2 rounded-full" :class="item.color"></span>
              <p class="text-[10px] text-[var(--text-tertiary)]">{{ t(item.en, item.ar) }}</p>
            </div>
            <p class="text-xl font-display font-bold text-[var(--text-primary)]">{{ formatNumber(item.count) }}</p>
          </div>
        </div>

        <div v-if="zatca.recent_issues?.length">
          <h4 class="text-xs font-semibold text-[var(--text-secondary)] mb-2">{{ t('Recent Rejections', 'الرفض الأخير') }}</h4>
          <div class="space-y-2">
            <button
              v-for="inv in zatca.recent_issues"
              :key="inv.name"
              type="button"
              @click="openInvoice(inv.name)"
              class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-start hover:bg-surface-50 transition-colors group"
            >
              <div class="min-w-0">
                <p class="text-xs font-medium text-[var(--text-primary)] truncate group-hover:text-brand-600">{{ inv.name }}</p>
                <p class="text-[10px] text-[var(--text-tertiary)] truncate">{{ inv.customer }} · {{ inv.posting_date }}</p>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 flex-shrink-0">
                {{ t('Rejected', 'مرفوضة') }}
              </span>
            </button>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
