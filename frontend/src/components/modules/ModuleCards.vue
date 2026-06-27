<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkspaceStore, getPreviewActions } from '@/stores/workspace'
import { useAuthStore } from '@/stores/auth'
import { useLocale } from '@/composables/useLocale'

const router = useRouter()
const workspaceStore = useWorkspaceStore()
const authStore = useAuthStore()
const { t, tf } = useLocale()

const visibleModules = computed(() =>
  workspaceStore.filterModulesForUser(authStore.userRoles, authStore.user?.name)
)

const gradientClasses = {
  'gradient-card-blue': 'from-blue-900 to-blue-600',
  'gradient-card-violet': 'from-violet-900 to-violet-600',
  'gradient-card-emerald': 'from-emerald-900 to-emerald-600',
  'gradient-card-amber': 'from-amber-900 to-amber-600',
  'gradient-card-rose': 'from-rose-900 to-rose-600',
  'gradient-card-cyan': 'from-cyan-900 to-cyan-600',
}

const iconPaths = {
  'trending-up': 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  'package': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  'shopping-cart': 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z',
  'settings': 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z',
  'shopping-bag': 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
  'refresh-cw': 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
}

const actionIcons = {
  'file-text': 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  'file-minus': 'M9 13h6m2 6H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  'credit-card': 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  'book-open': 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  'git-branch': 'M6 3v12m0 0a3 3 0 106 0 3 3 0 00-6 0zm0 0h6m6-12v6m0 0a3 3 0 11-6 0 3 3 0 016 0z',
  'database': 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4',
  'shopping-cart': 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z',
  'package': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  'clipboard': 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  'truck': 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0',
  'box': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  'bar-chart': 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  'briefcase': 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  'users': 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  'git-pull-request': 'M18 15l-6-6m0 0l-6 6m6-6v12',
  'printer': 'M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z',
  'mail': 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  'sliders': 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4',
  'shield-check': 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  'refresh-cw': 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
}

function previewActions(mod) {
  return workspaceStore.filterActionsForApps(getPreviewActions(mod, 4))
}

function handleAction(action) {
  if (action.doctype) workspaceStore.navigateToDoctype(action.doctype)
  else if (action.report) workspaceStore.navigateToReport(action.report)
}

function openModule(mod) {
  router.push(`/modules/${mod.id}`)
}
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
      <div
        v-for="(mod, index) in visibleModules"
        :key="mod.id"
        class="group rounded-2xl overflow-hidden hover-lift animate-slide-up"
        :style="{ animationDelay: `${index * 0.1}s` }"
      >
        <!-- Card Header with Gradient -->
        <button
          type="button"
          @click="openModule(mod)"
          class="w-full p-6 text-white text-start bg-gradient-to-br cursor-pointer"
          :class="gradientClasses[mod.gradient]"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconPaths[mod.icon] || iconPaths['layers']" />
              </svg>
            </div>
            <svg class="w-5 h-5 text-white/40 group-hover:text-white/70 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
            </svg>
          </div>
          <h3 class="text-lg font-display font-bold mb-1">{{ tf(mod, 'name') }}</h3>
          <p class="text-sm text-white/60">{{ tf(mod, 'description') }}</p>
        </button>

        <!-- Card Actions -->
        <div class="bg-surface-0 divide-y divide-surface-100">
          <button
            v-for="action in previewActions(mod)"
            :key="action.label"
            @click.stop="handleAction(action)"
            class="w-full flex items-center gap-3 px-6 py-3 text-sm text-[var(--text-secondary)] hover:bg-surface-50 hover:text-[var(--text-primary)] transition-colors group/action"
          >
            <svg class="w-4 h-4 flex-shrink-0 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="actionIcons[action.icon] || actionIcons['file-text']" />
            </svg>
            <span class="flex-1 text-start">{{ tf(action, 'label') }}</span>
            <svg class="w-4 h-4 text-[var(--text-tertiary)] opacity-0 group-hover/action:opacity-100 transition-opacity rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
          <button
            v-if="previewActions(mod).length === 0"
            @click="openModule(mod)"
            class="w-full px-6 py-3 text-sm text-brand-600 hover:bg-surface-50 transition-colors text-start"
          >
            {{ t('Open module', 'فتح الموديل') }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
