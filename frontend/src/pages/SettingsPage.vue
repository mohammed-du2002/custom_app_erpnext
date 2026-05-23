<script setup>
import { ref } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useLocale } from '@/composables/useLocale'

const themeStore = useThemeStore()
const { t } = useLocale()

const companyName = ref(themeStore.brandConfig.name)
const companySubtitle = ref(themeStore.brandConfig.subtitle)
const primaryColor = ref(themeStore.brandConfig.primaryColor)

function saveBranding() {
  themeStore.updateBrand({
    name: companyName.value,
    subtitle: companySubtitle.value,
    primaryColor: primaryColor.value
  })
  
  // Apply visual updates instantly
  document.documentElement.style.setProperty('--brand-primary', primaryColor.value)
  alert(t('Branding settings saved successfully!', 'تم حفظ إعدادات الهوية بنجاح!'))
}
</script>

<template>
  <div class="p-4 lg:p-6 space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl lg:text-2xl font-display font-bold text-[var(--text-primary)]">
          {{ t('Settings & White-Labeling', 'الإعدادات وتخصيص العلامة التجارية') }}
        </h1>
        <p class="text-xs text-[var(--text-tertiary)] mt-1">
          {{ t('Customize theme preference, interface language, and corporate branding identity.', 'قم بتخصيص سمة المظهر ولغة الواجهة وهوية العلامة التجارية للشركة.') }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Preferences card -->
      <div class="lg:col-span-2 space-y-6">
        <div class="card-interactive bg-surface-0 p-5 lg:p-6 space-y-5">
          <h2 class="text-sm font-semibold text-[var(--text-primary)] border-b border-surface-100 pb-3">
            {{ t('Interface Customization', 'تخصيص الواجهة') }}
          </h2>
          
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-surface-50">
            <div>
              <p class="text-sm font-medium text-[var(--text-primary)]">{{ t('Color Theme Mode', 'وضع سمة المظهر') }}</p>
              <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ t('Toggle between Light, Dark, or System mode.', 'التبديل بين الوضع الفاتح، الداكن، أو وضع النظام.') }}</p>
            </div>
            <div class="flex bg-surface-100 rounded-xl p-1">
              <button 
                @click="themeStore.setMode('light')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                :class="themeStore.mode === 'light' ? 'bg-surface-0 shadow-sm text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'"
              >
                {{ t('Light', 'فاتح') }}
              </button>
              <button 
                @click="themeStore.setMode('dark')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                :class="themeStore.mode === 'dark' ? 'bg-surface-0 shadow-sm text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'"
              >
                {{ t('Dark', 'داكن') }}
              </button>
              <button 
                @click="themeStore.setMode('system')"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                :class="themeStore.mode === 'system' ? 'bg-surface-0 shadow-sm text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'"
              >
                {{ t('System', 'النظام') }}
              </button>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div>
              <p class="text-sm font-medium text-[var(--text-primary)]">{{ t('RTL Support & Language', 'دعم RTL واللغة') }}</p>
              <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ t('Enable right-to-left layout and Arabic language interface.', 'تمكين التخطيط من اليمين إلى اليسار وواجهة اللغة العربية.') }}</p>
            </div>
            <button 
              @click="themeStore.toggleDirection"
              class="px-4 py-2 rounded-xl text-xs font-semibold border transition-all"
              :class="themeStore.isRTL ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30' : 'bg-surface-0 border-surface-200 text-[var(--text-secondary)]'"
            >
              {{ themeStore.isRTL ? t('Arabic (RTL)', 'العربية (RTL)') : t('English (LTR)', 'الإنجليزية (LTR)') }}
            </button>
          </div>
        </div>

        <!-- Corporate branding (White-Label) -->
        <div class="card-interactive bg-surface-0 p-5 lg:p-6 space-y-5">
          <h2 class="text-sm font-semibold text-[var(--text-primary)] border-b border-surface-100 pb-3">
            {{ t('Corporate White-Label Branding', 'العلامة التجارية والبيضاء للشركة') }}
          </h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Company/Brand Name', 'اسم الشركة/العلامة التجارية') }}</label>
              <input 
                v-model="companyName"
                type="text" 
                class="w-full px-3 py-2 border rounded-xl text-xs bg-surface-50 border-surface-200 focus:outline-none focus:ring-1 focus:ring-brand-500" 
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Subtitle / Workspace Suffix', 'الترجمة المصاحبة / لاحقة مساحة العمل') }}</label>
              <input 
                v-model="companySubtitle"
                type="text" 
                class="w-full px-3 py-2 border rounded-xl text-xs bg-surface-50 border-surface-200 focus:outline-none focus:ring-1 focus:ring-brand-500" 
              />
            </div>
          </div>

          <div class="space-y-1.5 max-w-xs">
            <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Brand Primary Theme Color', 'لون سمة العلامة التجارية الرئيسي') }}</label>
            <div class="flex items-center gap-3">
              <input 
                v-model="primaryColor"
                type="color" 
                class="w-10 h-10 border-0 rounded-xl cursor-pointer p-0 overflow-hidden" 
              />
              <span class="text-xs font-mono text-[var(--text-secondary)] uppercase">{{ primaryColor }}</span>
            </div>
          </div>

          <div class="pt-2">
            <button 
              @click="saveBranding"
              class="btn-primary flex items-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
              </svg>
              {{ t('Save Branding Settings', 'حفظ إعدادات الهوية') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Preview card -->
      <div class="card-interactive bg-surface-0 p-5 lg:p-6 space-y-4 h-fit">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] border-b border-surface-100 pb-3">
          {{ t('Realtime Branding Preview', 'معاينة مباشرة للهوية') }}
        </h2>
        
        <div class="rounded-2xl border border-surface-150 p-4 space-y-3 bg-surface-50">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center text-white" :style="{ backgroundColor: primaryColor }">
              <span class="text-[10px] font-bold">★</span>
            </div>
            <div>
              <p class="text-xs font-bold text-[var(--text-primary)]">{{ companyName }}</p>
              <p class="text-[9px] text-[var(--text-tertiary)]">{{ companySubtitle }}</p>
            </div>
          </div>
          
          <div class="h-6 rounded-lg shimmer-bg skeleton"></div>
          
          <button 
            class="w-full py-2 rounded-xl text-[10px] font-bold text-center text-white transition-colors"
            :style="{ backgroundColor: primaryColor }"
          >
            {{ t('Interactive Button Preview', 'معاينة زر تفاعلي') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
