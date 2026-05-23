<script setup>
import { ref, onMounted } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'

const { t, timeAgo } = useLocale()
const { call } = useFrappeCall()

const activities = ref([])
const isLoading = ref(true)

onMounted(async () => {
  try {
    const res = await call('frappe.client.get_list', {
      doctype: 'Activity Log',
      fields: ['name', 'subject', 'operation', 'creation', 'status'],
      order_by: 'creation desc',
      limit: 10
    })
    
    if (res && res.length > 0) {
      activities.value = res.map(act => ({
        id: act.name,
        user: act.operation || 'System',
        action: act.subject || 'System Action',
        time: act.creation,
        type: act.status || 'Success',
        badgeColor: getBadgeColor(act.status)
      }))
    } else {
      // Mock data if empty
      activities.value = [
        { id: '1', user: 'Administrator', action: 'Approved Sales Invoice ACC-SINV-2026-0001', time: new Date(Date.now() - 1000 * 60 * 10), type: 'Approval', badgeColor: 'bg-emerald-500' },
        { id: '2', user: 'Salim Ahmed', action: 'Created new Customer "Apex Solutions Ltd"', time: new Date(Date.now() - 1000 * 60 * 45), type: 'Customer', badgeColor: 'bg-blue-500' },
        { id: '3', user: 'System Worker', action: 'Stock level alert for "Item-10029" (Below minimum level)', time: new Date(Date.now() - 1000 * 60 * 120), type: 'Alert', badgeColor: 'bg-rose-500' },
        { id: '4', user: 'Nour Al-Huda', action: 'Submitted Journal Entry JV-2026-0012', time: new Date(Date.now() - 1000 * 60 * 300), type: 'Finance', badgeColor: 'bg-violet-500' }
      ]
    }
  } catch (err) {
    // Mock fallback
    activities.value = [
      { id: '1', user: 'Administrator', action: 'Approved Sales Invoice ACC-SINV-2026-0001', time: new Date(Date.now() - 1000 * 60 * 10), type: 'Approval', badgeColor: 'bg-emerald-500' },
      { id: '2', user: 'Salim Ahmed', action: 'Created new Customer "Apex Solutions Ltd"', time: new Date(Date.now() - 1000 * 60 * 45), type: 'Customer', badgeColor: 'bg-blue-500' },
      { id: '3', user: 'System Worker', action: 'Stock level alert for "Item-10029" (Below minimum level)', time: new Date(Date.now() - 1000 * 60 * 120), type: 'Alert', badgeColor: 'bg-rose-500' },
      { id: '4', user: 'Nour Al-Huda', action: 'Submitted Journal Entry JV-2026-0012', time: new Date(Date.now() - 1000 * 60 * 300), type: 'Finance', badgeColor: 'bg-violet-500' }
    ]
  } finally {
    isLoading.value = false
  }
})

function getBadgeColor(status) {
  if (!status) return 'bg-blue-500'
  const s = status.toLowerCase()
  if (s === 'success' || s === 'completed') return 'bg-emerald-500'
  if (s === 'failed' || s === 'error') return 'bg-rose-500'
  return 'bg-amber-500'
}
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="card-interactive bg-surface-0 p-5 lg:p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">
          {{ t('Realtime Activity Feed', 'موجز النشاط المباشر') }}
        </h3>
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          {{ t('Live', 'مباشر') }}
        </span>
      </div>

      <div class="relative pl-4 rtl:pl-0 rtl:pr-4 border-l rtl:border-l-0 rtl:border-r border-surface-200 dark:border-surface-200 space-y-6">
        <div v-if="isLoading" class="space-y-4">
          <div v-for="n in 3" :key="n" class="flex gap-4">
            <div class="skeleton w-8 h-8 rounded-full"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-1/3"></div>
              <div class="skeleton h-3 w-3/4"></div>
            </div>
          </div>
        </div>

        <div v-else v-for="activity in activities" :key="activity.id" class="relative group">
          <!-- Timeline point indicator -->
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
          <p class="text-xs text-[var(--text-secondary)] mt-1 font-sans group-hover:text-[var(--text-primary)] transition-colors leading-relaxed">
            {{ activity.action }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
