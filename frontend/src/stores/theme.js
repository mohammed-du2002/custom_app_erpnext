import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePreferredDark, useStorage } from '@vueuse/core'

export const useThemeStore = defineStore('theme', () => {
  // Theme mode: 'light' | 'dark' | 'system'
  const mode = useStorage('erp-theme-mode', 'system')
  const systemDark = usePreferredDark()

  // RTL/LTR direction
  const direction = useStorage('erp-direction', 'ltr')

  // Sidebar state
  const sidebarCollapsed = useStorage('erp-sidebar-collapsed', false)
  const sidebarMobileOpen = ref(false)

  // Brand customization (white-label)
  const brandConfig = useStorage('erp-brand', {
    name: 'ERPNext',
    subtitle: 'Enterprise Suite',
    primaryColor: '#3b82f6',
    accentColor: '#8b5cf6',
    logoUrl: '',
  })

  // Computed
  const isDark = computed(() => {
    if (mode.value === 'system') return systemDark.value
    return mode.value === 'dark'
  })

  const isRTL = computed(() => direction.value === 'rtl')

  // Actions
  function setMode(newMode) {
    mode.value = newMode
  }

  function toggleDark() {
    if (mode.value === 'system') {
      mode.value = systemDark.value ? 'light' : 'dark'
    } else {
      mode.value = mode.value === 'dark' ? 'light' : 'dark'
    }
  }

  function toggleDirection() {
    direction.value = direction.value === 'ltr' ? 'rtl' : 'ltr'
  }

  function setDirection(dir) {
    direction.value = dir
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleMobileSidebar() {
    sidebarMobileOpen.value = !sidebarMobileOpen.value
  }

  function closeMobileSidebar() {
    sidebarMobileOpen.value = false
  }

  function updateBrand(config) {
    brandConfig.value = { ...brandConfig.value, ...config }
    applyBrandCss()
  }

  function applyBrandFromServer(branding) {
    if (!branding) return
    brandConfig.value = {
      ...brandConfig.value,
      name: branding.brand_name || brandConfig.value.name,
      subtitle: branding.subtitle || brandConfig.value.subtitle,
      primaryColor: branding.primary_color || brandConfig.value.primaryColor,
      accentColor: branding.accent_color || brandConfig.value.accentColor,
      logoUrl: branding.logo_url || brandConfig.value.logoUrl,
    }
    applyBrandCss()
  }

  function applyBrandCss() {
    if (brandConfig.value.primaryColor) {
      document.documentElement.style.setProperty('--brand-primary', brandConfig.value.primaryColor)
    }
    if (brandConfig.value.accentColor) {
      document.documentElement.style.setProperty('--brand-accent', brandConfig.value.accentColor)
    }
  }

  function init() {
    // Apply initial theme
    document.documentElement.classList.toggle('dark', isDark.value)
    document.documentElement.dir = isRTL.value ? 'rtl' : 'ltr'
    document.documentElement.lang = isRTL.value ? 'ar' : 'en'
    applyBrandCss()
  }

  return {
    mode,
    isDark,
    isRTL,
    direction,
    sidebarCollapsed,
    sidebarMobileOpen,
    brandConfig,
    setMode,
    toggleDark,
    toggleDirection,
    setDirection,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar,
    updateBrand,
    applyBrandFromServer,
    applyBrandCss,
    init,
  }
})
