<script setup>
import { ref, computed } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { useWorkspaceStore } from '@/stores/workspace'
import { useLocale } from '@/composables/useLocale'
import NotificationPanel from './NotificationPanel.vue'
import UserProfileMenu from './UserProfileMenu.vue'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const workspaceStore = useWorkspaceStore()
const { t } = useLocale()

const profileOpen = ref(false)
</script>

<template>
  <header class="fixed top-0 inset-x-0 z-50 h-[var(--navbar-height)] glass-strong">
    <div class="h-full px-4 lg:px-6 flex items-center gap-3">
      <!-- Left: Menu + Brand -->
      <div class="flex items-center gap-3 min-w-0">
        <button class="lg:hidden p-2 rounded-xl hover:bg-surface-100 transition-colors" @click="themeStore.toggleMobileSidebar">
          <svg class="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <button class="hidden lg:flex p-2 rounded-xl hover:bg-surface-100 transition-colors" @click="themeStore.toggleSidebar">
          <svg class="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h10M4 18h16"/></svg>
        </button>
        <div class="flex items-center gap-2.5 min-w-0">
          <img
            v-if="themeStore.brandConfig.logoUrl"
            :src="themeStore.brandConfig.logoUrl"
            alt="Logo"
            class="w-8 h-8 rounded-xl object-contain flex-shrink-0"
          />
          <div v-else class="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow-brand flex-shrink-0">
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          </div>
          <div class="hidden sm:block min-w-0">
            <h1 class="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">{{ themeStore.brandConfig.name }}</h1>
            <p class="text-[10px] text-[var(--text-tertiary)] truncate leading-tight">{{ themeStore.brandConfig.subtitle }}</p>
          </div>
        </div>
      </div>

      <!-- Center: Search Bar -->
      <div class="flex-1 max-w-xl mx-auto hidden md:block">
        <button @click="workspaceStore.openCommandPalette" class="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] bg-surface-100 dark:bg-surface-100 hover:bg-surface-200 transition-all duration-200 group">
          <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <span class="flex-1 text-start">{{ t('Search documents, actions...', 'بحث في المستندات...') }}</span>
          <kbd class="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-200 text-[10px] font-mono text-[var(--text-tertiary)]">⌘K</kbd>
        </button>
      </div>

      <!-- Right: Actions -->
      <div class="flex items-center gap-1.5">
        <button class="md:hidden p-2 rounded-xl hover:bg-surface-100 transition-colors" @click="workspaceStore.openCommandPalette">
          <svg class="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </button>
        <button class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 transition-colors shadow-sm" @click="workspaceStore.navigateToDoctype('Sales Invoice')">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          <span>{{ t('New', 'جديد') }}</span>
        </button>
        <button class="p-2 rounded-xl hover:bg-surface-100 transition-colors" @click="themeStore.toggleDirection">
          <svg class="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"/></svg>
        </button>
        <button class="p-2 rounded-xl hover:bg-surface-100 transition-colors" @click="themeStore.toggleDark">
          <svg v-if="!themeStore.isDark" class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          <svg v-else class="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
        </button>
        <button class="p-2 rounded-xl hover:bg-surface-100 transition-colors relative" @click="notificationStore.togglePanel">
          <svg class="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
          <span v-if="notificationStore.hasUnread" class="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse-soft">{{ notificationStore.unreadCount > 9 ? '9+' : notificationStore.unreadCount }}</span>
        </button>
        <UserProfileMenu />
      </div>
    </div>
    <NotificationPanel />
  </header>
</template>
