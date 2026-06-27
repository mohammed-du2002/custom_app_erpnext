<script setup>
import { ref, onMounted } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'
import { useWorkspaceStore } from '@/stores/workspace'

const { t, timeAgo } = useLocale()
const { call } = useFrappeCall()
const workspaceStore = useWorkspaceStore()

const activities = ref([])
const isLoading = ref(true)
const isEmpty = ref(false)

const badgeColors = {
  SalesInvoice: 'bg-emerald-500',
  PaymentEntry: 'bg-blue-500',
  StockEntry: 'bg-violet-500',
  Customer: 'bg-cyan-500',
  MaterialRequest: 'bg-amber-500',
}

onMounted(async () => {
  try {
    const metrics = await call('erpnext_ui.api.dashboard.get_dashboard_metrics')
    const items = metrics?.activity || []

    if (items.length > 0) {
      activities.value = items.map((act) => ({
        ...act,
        badgeColor: badgeColors[act.type] || 'bg-blue-500',
      }))
    } else {
      isEmpty.value = true
    }
  } catch (err) {
    console.error('Failed to load activity feed:', err)
    isEmpty.value = true
  } finally {
    isLoading.value = false
  }
})

function openDocument(activity) {
  if (activity.doctype && activity.docname) {
    workspaceStore.navigateToDoc(activity.doctype, activity.docname)
  }
}
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="card-interactive bg-surface-0 p-5 lg:p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">
          {{ t('Recent Activity', 'النشاط الأخير') }}
        </h3>
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-100 text-[10px] font-medium text-[var(--text-tertiary)]">
          {{ t('From ERPNext', 'من ERPNext') }}
        </span>
      </div>

      <div v-if="isLoading" class="space-y-4">
        <div v-for="n in 3" :key="n" class="flex gap-4">
          <div class="skeleton w-8 h-8 rounded-full"></div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-4 w-1/3"></div>
            <div class="skeleton h-3 w-3/4"></div>
          </div>
        </div>
      </div>

      <div v-else-if="isEmpty" class="py-8 text-center text-xs text-[var(--text-tertiary)]">
        {{ t('No recent activity found.', 'لا يوجد نشاط حديث.') }}
      </div>

      <div v-else class="relative pl-4 rtl:pl-0 rtl:pr-4 border-l rtl:border-l-0 rtl:border-r border-surface-200 dark:border-surface-200 space-y-6">
        <div v-for="activity in activities" :key="activity.id" class="relative group">
          <div class="absolute -left-[21px] rtl:left-auto rtl:-right-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-surface-0 bg-surface-300 group-hover:bg-brand-500 group-hover:scale-125 transition-all duration-200"></div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-[var(--text-primary)]">{{ activity.user }}</span>
              <span class="px-1.5 py-0.5 rounded text-[9px] font-medium text-white" :class="activity.badgeColor">
                {{ activity.type }}
              </span>
            </div>
            <span class="text-[10px] text-[var(--text-tertiary)] font-mono">{{ timeAgo(activity.time) }}</span>
          </div>
          <button
            type="button"
            @click="openDocument(activity)"
            class="text-xs text-[var(--text-secondary)] mt-1 font-sans group-hover:text-brand-600 transition-colors leading-relaxed text-start"
          >
            {{ activity.action }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
