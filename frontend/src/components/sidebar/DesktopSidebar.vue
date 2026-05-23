<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useWorkspaceStore } from '@/stores/workspace'
import { useLocale } from '@/composables/useLocale'

const emit = defineEmits(['close'])
const router = useRouter()
const route = useRoute()
const themeStore = useThemeStore()
const workspaceStore = useWorkspaceStore()
const { t, tf } = useLocale()

const collapsed = computed(() => themeStore.sidebarCollapsed)

const navItems = [
  { path: '/', label: 'Dashboard', labelAr: 'لوحة القيادة', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { path: '/modules/financial', label: 'Finance', labelAr: 'المالية', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  { path: '/modules/operations', label: 'Operations', labelAr: 'العمليات', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
  { path: '/analytics', label: 'Analytics', labelAr: 'التحليلات', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { path: '/settings', label: 'Settings', labelAr: 'الإعدادات', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
]

function navigate(path) {
  router.push(path)
  emit('close')
}

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const favoriteColors = {
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  cyan: 'bg-cyan-500',
  rose: 'bg-rose-500',
}
</script>

<template>
  <nav class="h-full flex flex-col py-4 px-3 overflow-y-auto bg-surface-0 border-r border-surface-200 dark:border-surface-200" :class="themeStore.isRTL ? 'border-r-0 border-l' : ''">
    <!-- Navigation Items -->
    <div class="space-y-1">
      <button
        v-for="item in navItems"
        :key="item.path"
        @click="navigate(item.path)"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
        :class="[
          isActive(item.path)
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 shadow-sm'
            : 'text-[var(--text-secondary)] hover:bg-surface-100 hover:text-[var(--text-primary)]',
          collapsed ? 'justify-center' : ''
        ]"
        :title="collapsed ? t(item.label, item.labelAr) : ''"
      >
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
        </svg>
        <span v-if="!collapsed" class="truncate">{{ t(item.label, item.labelAr) }}</span>
        <div v-if="isActive(item.path) && !collapsed" class="w-1.5 h-1.5 rounded-full bg-brand-500 ms-auto flex-shrink-0"></div>
      </button>
    </div>

    <!-- Divider -->
    <div class="my-4 border-t border-surface-200"></div>

    <!-- Favorites Section -->
    <div v-if="!collapsed" class="flex-1">
      <h3 class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
        {{ t('Favorites', 'المفضلة') }}
      </h3>
      <div class="space-y-0.5">
        <button
          v-for="fav in workspaceStore.favorites"
          :key="fav.doctype"
          @click="workspaceStore.navigateToDoctype(fav.doctype)"
          class="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-surface-100 hover:text-[var(--text-primary)] transition-colors group"
        >
          <div class="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" :class="favoriteColors[fav.color] || 'bg-surface-400'">
            <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
          </div>
          <span class="truncate">{{ fav.label }}</span>
          <svg class="w-3 h-3 ms-auto opacity-0 group-hover:opacity-100 transition-opacity text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Collapsed Favorites (icons only) -->
    <div v-else class="flex-1 space-y-1">
      <button
        v-for="fav in workspaceStore.favorites.slice(0, 6)"
        :key="fav.doctype"
        @click="workspaceStore.navigateToDoctype(fav.doctype)"
        class="w-full flex justify-center py-2 rounded-lg hover:bg-surface-100 transition-colors"
        :title="fav.label"
      >
        <div class="w-6 h-6 rounded-md flex items-center justify-center" :class="favoriteColors[fav.color] || 'bg-surface-400'">
          <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
        </div>
      </button>
    </div>

    <!-- Quick Links -->
    <div class="mt-auto pt-4 border-t border-surface-200">
      <a
        href="/app"
        class="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-surface-100 transition-colors"
        :class="collapsed ? 'justify-center' : ''"
        :title="collapsed ? t('Classic Desk', 'المكتب الكلاسيكي') : ''"
      >
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
        <span v-if="!collapsed">{{ t('Classic Desk', 'المكتب الكلاسيكي') }}</span>
      </a>
    </div>
  </nav>
</template>
