<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useWorkspaceStore, getModuleActions } from '@/stores/workspace'
import { useAuthStore } from '@/stores/auth'
import { useLocale } from '@/composables/useLocale'

const workspaceStore = useWorkspaceStore()
const authStore = useAuthStore()
const { t } = useLocale()

const searchInput = ref('')
const selectedIndex = ref(0)
const inputRef = ref(null)

const allActions = computed(() => {
  const list = []
  const visibleModules = workspaceStore.filterModulesForUser(authStore.userRoles, authStore.user?.name)

  visibleModules.forEach((mod) => {
    workspaceStore.filterActionsForApps(getModuleActions(mod)).forEach((action) => {
      list.push({
        ...action,
        moduleName: mod.name,
        moduleNameAr: mod.nameAr,
      })
    })
  })

  list.push({ label: 'Open Classic Desk', labelAr: 'فتح المكتب الكلاسيكي', action: 'open-desk', icon: 'external', moduleName: 'System', moduleNameAr: 'النظام' })
  list.push({ label: 'Open System Settings', labelAr: 'افتح إعدادات النظام', doctype: 'System Settings', icon: 'sliders', moduleName: 'System', moduleNameAr: 'النظام' })
  list.push({ label: 'User List', labelAr: 'قائمة المستخدمين', doctype: 'User', icon: 'users', moduleName: 'System', moduleNameAr: 'النظام' })
  list.push({ label: 'Toggle Light/Dark Theme', labelAr: 'تبديل المظهر المضيء/الداكن', action: 'toggle-theme', icon: 'moon', moduleName: 'Branding', moduleNameAr: 'الهوية' })
  list.push({ label: 'Switch Language (Arabic/English)', labelAr: 'تغيير اللغة (العربية/الإنجليزية)', action: 'toggle-lang', icon: 'globe', moduleName: 'Branding', moduleNameAr: 'الهوية' })

  return list
})

const filteredActions = computed(() => {
  if (!searchInput.value.trim()) return allActions.value.slice(0, 10)
  const q = searchInput.value.toLowerCase().trim()
  return allActions.value.filter((act) => {
    return act.label.toLowerCase().includes(q) ||
           (act.labelAr && act.labelAr.toLowerCase().includes(q)) ||
           (act.doctype && act.doctype.toLowerCase().includes(q))
  })
})

watch(() => workspaceStore.commandPaletteOpen, (open) => {
  if (open) {
    selectedIndex.value = 0
    searchInput.value = ''
    setTimeout(() => {
      inputRef.value?.focus()
    }, 100)
  }
})

watch(filteredActions, () => {
  selectedIndex.value = 0
})

function selectNext() {
  if (selectedIndex.value < filteredActions.value.length - 1) {
    selectedIndex.value++
  }
}

function selectPrev() {
  if (selectedIndex.value > 0) {
    selectedIndex.value--
  }
}

function triggerSelected() {
  const active = filteredActions.value[selectedIndex.value]
  if (active) {
    executeAction(active)
  }
}

function executeAction(act) {
  workspaceStore.closeCommandPalette()
  if (act.action === 'toggle-theme') {
    import('@/stores/theme').then((m) => {
      const store = m.useThemeStore()
      store.toggleDark()
    })
  } else if (act.action === 'toggle-lang') {
    import('@/stores/theme').then((m) => {
      const store = m.useThemeStore()
      store.toggleDirection()
    })
  } else if (act.action === 'open-desk') {
    window.location.href = '/app'
  } else if (act.doctype) {
    workspaceStore.navigateToDoctype(act.doctype)
  } else if (act.report) {
    workspaceStore.navigateToReport(act.report)
  }
}

function handleOverlayClick(e) {
  if (e.target === e.currentTarget) {
    workspaceStore.closeCommandPalette()
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape') {
    workspaceStore.closeCommandPalette()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Transition name="fade">
    <div
      v-if="workspaceStore.commandPaletteOpen"
      class="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 bg-black/60 backdrop-blur-sm"
      @click="handleOverlayClick"
    >
      <div
        class="w-full max-w-2xl rounded-2xl overflow-hidden glass-strong border border-surface-200 dark:border-surface-200 shadow-glass-lg animate-scale-in"
        @keydown.down.prevent="selectNext"
        @keydown.up.prevent="selectPrev"
        @keydown.enter.prevent="triggerSelected"
      >
        <div class="flex items-center gap-3 px-4 py-3 border-b border-surface-150 dark:border-surface-200">
          <svg class="w-5 h-5 text-[var(--text-secondary)] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            ref="inputRef"
            v-model="searchInput"
            type="text"
            class="flex-1 bg-transparent border-0 outline-none text-sm text-[var(--text-primary)] placeholder-surface-400"
            :placeholder="t('Type a command or search doctype...', 'اكتب أمراً أو ابحث عن نوع مستند...')"
          />
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-surface-100 text-[var(--text-tertiary)] border border-surface-200 font-mono">ESC</span>
        </div>

        <div class="max-h-96 overflow-y-auto p-2 space-y-0.5">
          <div
            v-if="filteredActions.length === 0"
            class="py-8 text-center text-xs text-[var(--text-tertiary)]"
          >
            {{ t('No commands found.', 'لم يتم العثور على أوامر.') }}
          </div>

          <button
            v-for="(act, idx) in filteredActions"
            :key="`${act.label}-${idx}`"
            @click="executeAction(act)"
            class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-start text-xs font-medium transition-all duration-150"
            :class="idx === selectedIndex
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/10'
              : 'text-[var(--text-secondary)] hover:bg-surface-50 hover:text-[var(--text-primary)]'"
          >
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              :class="idx === selectedIndex ? 'bg-white/20' : 'bg-surface-100 dark:bg-surface-100'"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>

            <div class="flex-1 min-w-0">
              <p class="font-semibold truncate text-sm" :class="idx === selectedIndex ? 'text-white' : 'text-[var(--text-primary)]'">
                {{ t(act.label, act.labelAr) }}
              </p>
              <p class="text-[10px] mt-0.5 truncate" :class="idx === selectedIndex ? 'text-white/60' : 'text-[var(--text-tertiary)]'">
                {{ t(act.moduleName, act.moduleNameAr) }}
              </p>
            </div>

            <span
              v-if="idx === selectedIndex"
              class="text-[10px] font-mono opacity-80"
            >
              {{ t('↵ Enter', '↵ ادخال') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
