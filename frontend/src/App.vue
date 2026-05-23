<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import ShellLayout from '@/layouts/ShellLayout.vue'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const router = useRouter()

onMounted(async () => {
  themeStore.init()
  await authStore.fetchUser()
})

// Watch for theme changes
watch(() => themeStore.isDark, (dark) => {
  document.documentElement.classList.toggle('dark', dark)
})

// Watch for RTL changes
watch(() => themeStore.isRTL, (rtl) => {
  document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  document.documentElement.lang = rtl ? 'ar' : 'en'
})
</script>

<template>
  <ShellLayout />
</template>
