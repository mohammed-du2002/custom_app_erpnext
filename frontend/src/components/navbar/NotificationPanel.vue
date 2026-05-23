<script setup>
import { useNotificationStore } from '@/stores/notifications'
import { useThemeStore } from '@/stores/theme'
import { useLocale } from '@/composables/useLocale'

const notificationStore = useNotificationStore()
const themeStore = useThemeStore()
const { t } = useLocale()
</script>

<template>
  <Transition name="scale">
    <div v-if="notificationStore.panelOpen" class="absolute top-full mt-1 w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-surface-0 shadow-elevated border border-surface-200 overflow-hidden z-50" :class="themeStore.isRTL ? 'left-4' : 'right-4'">
      <div class="flex items-center justify-between p-4 border-b border-surface-200">
        <h3 class="text-sm font-semibold text-[var(--text-primary)]">{{ t('Notifications', 'الإشعارات') }}</h3>
        <button v-if="notificationStore.hasUnread" @click="notificationStore.markAllAsRead" class="text-xs text-brand-600 hover:text-brand-700 font-medium">{{ t('Mark all read', 'تحديد الكل كمقروء') }}</button>
      </div>
      <div class="max-h-80 overflow-y-auto">
        <div v-if="notificationStore.notifications.length === 0 && !notificationStore.isLoading" class="p-8 text-center">
          <svg class="w-12 h-12 mx-auto text-surface-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
          <p class="text-sm text-[var(--text-tertiary)]">{{ t('No notifications', 'لا توجد إشعارات') }}</p>
        </div>
        <div v-else>
          <button v-for="notif in notificationStore.notifications" :key="notif.name" @click="notificationStore.markAsRead(notif.name)" class="w-full flex items-start gap-3 p-4 hover:bg-surface-50 transition-colors border-b border-surface-100 last:border-0 text-start" :class="{ 'bg-brand-50/50 dark:bg-brand-900/10': !notif.read }">
            <div class="w-2 h-2 rounded-full mt-2 flex-shrink-0" :class="notif.read ? 'bg-surface-300' : 'bg-brand-500'"></div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-[var(--text-primary)] line-clamp-2">{{ notif.subject }}</p>
              <p class="text-xs text-[var(--text-tertiary)] mt-1">{{ notif.creation }}</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
