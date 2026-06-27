<script setup>
import { ref, onMounted } from 'vue'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { useLocale } from '@/composables/useLocale'
import { useFrappeCall } from '@/composables/useFrappe'

const themeStore = useThemeStore()
const authStore = useAuthStore()
const { t } = useLocale()
const { call } = useFrappeCall()

const companyName = ref('')
const companySubtitle = ref('')
const primaryColor = ref('#3b82f6')
const accentColor = ref('#8b5cf6')
const logoUrl = ref('')
const isSaving = ref(false)
const isLoading = ref(true)
const saveMessage = ref('')
const saveError = ref(false)
const canEdit = ref(false)

onMounted(async () => {
  canEdit.value = authStore.hasRole('System Manager')
  try {
    const branding = await call('erpnext_ui.api.branding.get_branding')
    if (branding) {
      companyName.value = branding.brand_name || ''
      companySubtitle.value = branding.subtitle || ''
      primaryColor.value = branding.primary_color || '#3b82f6'
      accentColor.value = branding.accent_color || '#8b5cf6'
      logoUrl.value = branding.logo_url || ''
      themeStore.applyBrandFromServer(branding)
    }
  } catch (err) {
    console.error('Failed to load branding:', err)
  } finally {
    isLoading.value = false
  }
})

async function saveBranding() {
  if (!canEdit.value) return

  isSaving.value = true
  saveMessage.value = ''
  saveError.value = false

  try {
    const branding = await call('erpnext_ui.api.branding.save_branding', {
      brand_name: companyName.value,
      subtitle: companySubtitle.value,
      primary_color: primaryColor.value,
      accent_color: accentColor.value,
      logo_url: logoUrl.value,
    })
    themeStore.applyBrandFromServer(branding)
    saveMessage.value = t('Branding saved for all users.', 'تم حفظ الهوية لجميع المستخدمين.')
  } catch (err) {
    saveError.value = true
    saveMessage.value = t('Failed to save branding. Check permissions.', 'فشل حفظ الهوية. تحقق من الصلاحيات.')
    console.error(err)
  } finally {
    isSaving.value = false
  }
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

        <div class="card-interactive bg-surface-0 p-5 lg:p-6 space-y-5">
          <div class="flex items-center justify-between border-b border-surface-100 pb-3">
            <h2 class="text-sm font-semibold text-[var(--text-primary)]">
              {{ t('Corporate White-Label Branding', 'العلامة التجارية للشركة') }}
            </h2>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-surface-100 text-[var(--text-tertiary)]">
              {{ t('Server-side', 'محفوظ على الخادم') }}
            </span>
          </div>

          <div v-if="isLoading" class="space-y-3">
            <div class="skeleton h-10 rounded-xl"></div>
            <div class="skeleton h-10 rounded-xl"></div>
          </div>

          <template v-else>
            <p v-if="!canEdit" class="text-xs text-amber-600 dark:text-amber-400">
              {{ t('Only System Manager can edit branding. You can preview current settings below.', 'يمكن لمدير النظام فقط تعديل الهوية. يمكنك معاينة الإعدادات الحالية أدناه.') }}
            </p>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Company/Brand Name', 'اسم الشركة/العلامة التجارية') }}</label>
                <input
                  v-model="companyName"
                  type="text"
                  :disabled="!canEdit"
                  class="w-full px-3 py-2 border rounded-xl text-xs bg-surface-50 border-surface-200 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-60"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Subtitle', 'الترجمة المصاحبة') }}</label>
                <input
                  v-model="companySubtitle"
                  type="text"
                  :disabled="!canEdit"
                  class="w-full px-3 py-2 border rounded-xl text-xs bg-surface-50 border-surface-200 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-60"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Primary Color', 'اللون الرئيسي') }}</label>
                <div class="flex items-center gap-3">
                  <input v-model="primaryColor" type="color" :disabled="!canEdit" class="w-10 h-10 border-0 rounded-xl cursor-pointer p-0 overflow-hidden disabled:opacity-60" />
                  <span class="text-xs font-mono text-[var(--text-secondary)] uppercase">{{ primaryColor }}</span>
                </div>
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Accent Color', 'لون التمييز') }}</label>
                <div class="flex items-center gap-3">
                  <input v-model="accentColor" type="color" :disabled="!canEdit" class="w-10 h-10 border-0 rounded-xl cursor-pointer p-0 overflow-hidden disabled:opacity-60" />
                  <span class="text-xs font-mono text-[var(--text-secondary)] uppercase">{{ accentColor }}</span>
                </div>
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium text-[var(--text-secondary)]">{{ t('Logo URL', 'رابط الشعار') }}</label>
              <input
                v-model="logoUrl"
                type="text"
                :disabled="!canEdit"
                placeholder="/assets/erpnext_ui/logo.svg"
                class="w-full px-3 py-2 border rounded-xl text-xs bg-surface-50 border-surface-200 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-60"
              />
            </div>

            <div v-if="saveMessage" class="text-xs px-3 py-2 rounded-lg" :class="saveError ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'">
              {{ saveMessage }}
            </div>

            <div v-if="canEdit" class="pt-2">
              <button
                @click="saveBranding"
                :disabled="isSaving"
                class="btn-primary flex items-center gap-2 disabled:opacity-60"
              >
                <svg v-if="isSaving" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
                </svg>
                {{ isSaving ? t('Saving…', 'جاري الحفظ…') : t('Save Branding Settings', 'حفظ إعدادات الهوية') }}
              </button>
            </div>
          </template>
        </div>
      </div>

      <div class="card-interactive bg-surface-0 p-5 lg:p-6 space-y-4 h-fit">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] border-b border-surface-100 pb-3">
          {{ t('Realtime Branding Preview', 'معاينة مباشرة للهوية') }}
        </h2>

        <div class="rounded-2xl border border-surface-150 dark:border-surface-200 p-4 space-y-3 bg-surface-50 dark:bg-surface-100/40">
          <div class="flex items-center gap-2">
            <img
              v-if="logoUrl"
              :src="logoUrl"
              alt="Logo"
              class="w-7 h-7 rounded-lg object-contain"
              @error="($event.target.style.display = 'none')"
            />
            <div v-else class="w-7 h-7 rounded-lg flex items-center justify-center text-white" :style="{ backgroundColor: primaryColor }">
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
