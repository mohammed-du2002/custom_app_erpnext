<script setup>
import { computed, onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useWorkspaceStore } from '@/stores/workspace'
import { useKeyboardShortcut } from '@/composables/useFrappe'
import TopNavBar from '@/components/navbar/TopNavBar.vue'
import DesktopSidebar from '@/components/sidebar/DesktopSidebar.vue'
import MobileBottomNav from '@/components/sidebar/MobileBottomNav.vue'
import CommandPalette from '@/components/command-palette/CommandPalette.vue'

const themeStore = useThemeStore()
const workspaceStore = useWorkspaceStore()

const sidebarWidth = computed(() =>
  themeStore.sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)'
)

// Global keyboard shortcut for command palette
useKeyboardShortcut('k', () => {
  workspaceStore.toggleCommandPalette()
}, { ctrl: true })
</script>

<template>
  <div class="shell-layout min-h-screen bg-surface-50 transition-colors duration-300">
    <!-- Top Navigation Bar -->
    <TopNavBar />

    <!-- Main Content Area -->
    <div class="flex pt-[var(--navbar-height)]">
      <!-- Desktop Sidebar -->
      <aside
        class="hidden lg:block fixed top-[var(--navbar-height)] bottom-0 z-30 transition-all duration-300 ease-out"
        :class="themeStore.isRTL ? 'right-0' : 'left-0'"
        :style="{ width: sidebarWidth }"
      >
        <DesktopSidebar />
      </aside>

      <!-- Mobile Sidebar Overlay -->
      <Transition name="overlay">
        <div
          v-if="themeStore.sidebarMobileOpen"
          class="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          @click="themeStore.closeMobileSidebar"
        />
      </Transition>

      <!-- Mobile Sidebar Drawer -->
      <Transition name="slide">
        <aside
          v-if="themeStore.sidebarMobileOpen"
          class="lg:hidden fixed top-0 bottom-0 z-50 w-[280px] bg-surface-0 shadow-elevated"
          :class="themeStore.isRTL ? 'right-0' : 'left-0'"
        >
          <DesktopSidebar @close="themeStore.closeMobileSidebar" />
        </aside>
      </Transition>

      <!-- Main Content -->
      <main
        class="flex-1 min-h-[calc(100vh-var(--navbar-height))] transition-all duration-300 ease-out pb-24 lg:pb-8"
        :class="themeStore.isRTL
          ? `lg:pr-[${sidebarWidth}]`
          : `lg:pl-[${sidebarWidth}]`"
        :style="{ [themeStore.isRTL ? 'paddingRight' : 'paddingLeft']: `calc(${sidebarWidth} + 0px)` }"
      >
        <div class="max-w-[1400px] mx-auto">
          <router-view v-slot="{ Component }">
            <Transition name="fade" mode="out-in">
              <component :is="Component" />
            </Transition>
          </router-view>
        </div>
      </main>
    </div>

    <!-- Mobile Bottom Navigation -->
    <MobileBottomNav class="lg:hidden" />

    <!-- Command Palette -->
    <CommandPalette />
  </div>
</template>

<style scoped>
/* Responsive sidebar margin for main content */
@media (max-width: 1023px) {
  main {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}
</style>
