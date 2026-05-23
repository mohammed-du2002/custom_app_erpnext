<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import { useLocale } from '@/composables/useLocale'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const { t } = useLocale()
const open = ref(false)
</script>

<template>
  <div class="relative">
    <button class="flex items-center gap-2 p-1 rounded-xl hover:bg-surface-100 transition-colors" @click="open = !open">
      <div v-if="authStore.userImage" class="w-8 h-8 rounded-xl overflow-hidden ring-2 ring-surface-200">
        <img :src="authStore.userImage" :alt="authStore.fullName" class="w-full h-full object-cover" />
      </div>
      <div v-else class="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold ring-2 ring-surface-200">
        {{ authStore.initials }}
      </div>
    </button>
    <Transition name="scale">
      <div v-if="open" class="absolute top-full mt-2 w-64 rounded-2xl bg-surface-0 shadow-elevated border border-surface-200 overflow-hidden z-50" :class="themeStore.isRTL ? 'left-0' : 'right-0'">
        <div class="p-4 border-b border-surface-200">
          <p class="text-sm font-semibold text-[var(--text-primary)]">{{ authStore.fullName }}</p>
          <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ authStore.user?.email }}</p>
        </div>
        <div class="p-2">
          <a href="/app/user" class="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-surface-100 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            {{ t('My Profile', 'ملفي الشخصي') }}
          </a>
          <a href="/app/system-settings" class="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-surface-100 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            {{ t('Settings', 'الإعدادات') }}
          </a>
          <button @click="authStore.logout" class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            {{ t('Logout', 'تسجيل الخروج') }}
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
