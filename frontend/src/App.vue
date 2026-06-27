<script setup>
import { onMounted, watch } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { useWorkspaceStore } from '@/stores/workspace'
import { useFrappeCall } from '@/composables/useFrappe'
import ShellLayout from '@/layouts/ShellLayout.vue'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const workspaceStore = useWorkspaceStore()
const { call } = useFrappeCall()

onMounted(async () => {
  themeStore.init()
  await authStore.fetchUser()

  try {
    const config = await call('erpnext_ui.api.dashboard.get_workspace_config')
    if (config?.apps) {
      workspaceStore.setInstalledApps(config.apps)
    }
    if (config?.accessible_modules) {
      workspaceStore.setAccessibleModules(config.accessible_modules)
    }
    if (config?.roles) {
      authStore.setRoles(config.roles)
    }
    if (config?.full_name || config?.user) {
      authStore.applySession({
        user: config.user,
        full_name: config.full_name,
        user_image: config.user_image,
        email: config.email,
        roles: config.roles || authStore.userRoles,
      })
    }
    if (config?.branding) {
      themeStore.applyBrandFromServer(config.branding)
    } else if (config?.company_name) {
      themeStore.updateBrand({ name: config.company_name })
    }
    if (config?.language?.startsWith('ar')) {
      themeStore.setDirection('rtl')
    }
  } catch (err) {
    console.error('Failed to load workspace config:', err)
  }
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
