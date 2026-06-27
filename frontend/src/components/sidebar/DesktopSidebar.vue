<script setup>
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useWorkspaceStore } from '@/stores/workspace'
import { useAuthStore } from '@/stores/auth'
import { useLocale } from '@/composables/useLocale'

const emit = defineEmits(['close'])
const router = useRouter()
const route = useRoute()
const themeStore = useThemeStore()
const workspaceStore = useWorkspaceStore()
const authStore = useAuthStore()
const { t, tf } = useLocale()

const collapsed = computed(() => themeStore.sidebarCollapsed)
const expandedModules = ref({})

const mainNav = computed(() => [
  { path: '/', label: 'Dashboard', labelAr: 'لوحة القيادة', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { path: '/analytics', label: 'Analytics', labelAr: 'التحليلات', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
])

const moduleGroups = computed(() => {
  const groups = workspaceStore.getSidebarModuleGroups(authStore.userRoles, authStore.user?.name)
  const settingsMod = groups.find((m) => m.id === 'settings')
  const businessMods = groups.filter((m) => m.id !== 'settings')
  return { businessMods, settingsMod }
})

function navigate(path) {
  router.push(path)
  emit('close')
}

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

function isModuleActive(moduleId) {
  return route.path === `/modules/${moduleId}` || route.path.startsWith(`/modules/${moduleId}/`)
}

function toggleModule(moduleId) {
  expandedModules.value[moduleId] = !expandedModules.value[moduleId]
}

function isModuleExpanded(moduleId) {
  if (isModuleActive(moduleId)) return true
  return expandedModules.value[moduleId] !== false
}

function handleShortcut(action) {
  if (action.doctype) workspaceStore.navigateToDoctype(action.doctype)
  else if (action.report) workspaceStore.navigateToReport(action.report)
}

const moduleIcons = {
  financial: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  inventory: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  purchasing: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z',
  retail: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
  integration: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  settings: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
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
  <nav
    class="h-full flex flex-col py-4 px-3 overflow-y-auto bg-surface-0 border-r border-surface-200"
    :class="themeStore.isRTL ? 'border-r-0 border-l' : ''"
  >
    <!-- Main navigation -->
    <div class="space-y-1">
      <button
        v-for="item in mainNav"
        :key="item.path"
        @click="navigate(item.path)"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
        :class="[
          isActive(item.path)
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 shadow-sm'
            : 'text-[var(--text-secondary)] hover:bg-surface-100 hover:text-[var(--text-primary)]',
          collapsed ? 'justify-center' : '',
        ]"
        :title="collapsed ? t(item.label, item.labelAr) : ''"
      >
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
        </svg>
        <span v-if="!collapsed" class="truncate">{{ t(item.label, item.labelAr) }}</span>
      </button>
    </div>

    <!-- Module groups by responsibility -->
    <div v-if="moduleGroups.businessMods.length" class="mt-4">
      <h3
        v-if="!collapsed"
        class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
      >
        {{ t('Modules', 'الموديلات') }}
      </h3>

      <div class="space-y-1">
        <div v-for="mod in moduleGroups.businessMods" :key="mod.id">
          <div class="flex items-center gap-0.5">
            <button
              @click="navigate(`/modules/${mod.id}`)"
              class="flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-w-0"
              :class="[
                isModuleActive(mod.id)
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 shadow-sm'
                  : 'text-[var(--text-secondary)] hover:bg-surface-100 hover:text-[var(--text-primary)]',
                collapsed ? 'justify-center flex-none w-full' : '',
              ]"
              :title="collapsed ? tf(mod, 'name') : ''"
            >
              <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="moduleIcons[mod.id] || moduleIcons.inventory" />
              </svg>
              <span v-if="!collapsed" class="truncate">{{ tf(mod, 'name') }}</span>
            </button>
            <button
              v-if="!collapsed && mod.shortcuts?.length"
              type="button"
              @click.stop="toggleModule(mod.id)"
              class="p-2 rounded-lg text-[var(--text-tertiary)] hover:bg-surface-100 hover:text-[var(--text-secondary)] flex-shrink-0"
              :aria-label="t('Toggle shortcuts', 'تبديل الاختصارات')"
            >
              <svg
                class="w-3.5 h-3.5 transition-transform"
                :class="isModuleExpanded(mod.id) ? 'rotate-180' : ''"
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
          </div>

          <div
            v-if="!collapsed && mod.shortcuts?.length && isModuleExpanded(mod.id)"
            class="ms-3 mt-0.5 mb-1 border-s border-surface-200 ps-2 space-y-0.5"
          >
            <button
              v-for="action in mod.shortcuts"
              :key="action.label"
              type="button"
              @click="handleShortcut(action)"
              class="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-tertiary)] hover:bg-surface-100 hover:text-[var(--text-primary)] transition-colors text-start truncate"
            >
              <span class="w-1 h-1 rounded-full bg-surface-400 flex-shrink-0"></span>
              <span class="truncate">{{ tf(action, 'label') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Settings module -->
    <div v-if="moduleGroups.settingsMod" class="mt-2 space-y-1">
      <button
        @click="navigate('/settings')"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
        :class="[
          isActive('/settings')
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 shadow-sm'
            : 'text-[var(--text-secondary)] hover:bg-surface-100 hover:text-[var(--text-primary)]',
          collapsed ? 'justify-center' : '',
        ]"
        :title="collapsed ? t('Settings', 'الإعدادات') : ''"
      >
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="moduleIcons.settings" />
        </svg>
        <span v-if="!collapsed" class="truncate">{{ t('Settings', 'الإعدادات') }}</span>
      </button>
    </div>

    <div class="my-4 border-t border-surface-200"></div>

    <!-- Favorites -->
    <div v-if="!collapsed" class="flex-1 min-h-0">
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
            <div class="w-1.5 h-1.5 rounded-full bg-surface-0"></div>
          </div>
          <span class="truncate">{{ tf(fav, 'label') }}</span>
        </button>
      </div>
    </div>

    <div v-else class="flex-1 space-y-1">
      <button
        v-for="fav in workspaceStore.favorites.slice(0, 6)"
        :key="fav.doctype"
        @click="workspaceStore.navigateToDoctype(fav.doctype)"
        class="w-full flex justify-center py-2 rounded-lg hover:bg-surface-100 transition-colors"
        :title="collapsed ? tf(fav, 'label') : ''"
      >
        <div class="w-6 h-6 rounded-md flex items-center justify-center" :class="favoriteColors[fav.color] || 'bg-surface-400'">
          <div class="w-1.5 h-1.5 rounded-full bg-surface-0"></div>
        </div>
      </button>
    </div>

    <div class="mt-auto pt-4 border-t border-surface-200">
      <a
        href="/app"
        class="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-surface-100 transition-colors"
        :class="collapsed ? 'justify-center' : ''"
        :title="collapsed ? t('Classic Desk', 'المكتب الكلاسيكي') : ''"
      >
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
        </svg>
        <span v-if="!collapsed">{{ t('Classic Desk', 'المكتب الكلاسيكي') }}</span>
      </a>
    </div>
  </nav>
</template>
