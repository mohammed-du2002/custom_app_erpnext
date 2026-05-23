<script setup>
import { useLocale } from '@/composables/useLocale'
import { useAuthStore } from '@/stores/auth'

const { t } = useLocale()
const authStore = useAuthStore()

const greeting = (() => {
  const hour = new Date().getHours()
  if (hour < 12) return { en: 'Good Morning', ar: 'صباح الخير' }
  if (hour < 18) return { en: 'Good Afternoon', ar: 'مساء الخير' }
  return { en: 'Good Evening', ar: 'مساء الخير' }
})()
</script>

<template>
  <section class="relative overflow-hidden gradient-hero rounded-none lg:rounded-3xl lg:mx-4 lg:mt-4">
    <!-- Animated Background Elements -->
    <div class="absolute inset-0 overflow-hidden">
      <div class="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl animate-float"></div>
      <div class="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-violet-500/10 blur-3xl animate-float-delayed"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-emerald-500/5 blur-2xl animate-glow"></div>
      <!-- Grid pattern overlay -->
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 24px 24px;"></div>
    </div>

    <!-- Content -->
    <div class="relative z-10 px-6 lg:px-10 py-12 lg:py-16">
      <div class="max-w-3xl">
        <!-- Badge -->
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 mb-6 animate-fade-in">
          <div class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft"></div>
          <span class="text-xs font-medium text-white/80">{{ t('Enterprise Resource Planning', 'تخطيط موارد المؤسسة') }}</span>
        </div>

        <!-- Welcome Text -->
        <h1 class="text-3xl lg:text-4xl font-display font-bold text-white mb-3 animate-slide-up">
          {{ t(greeting.en, greeting.ar) }}, <span class="text-gradient bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">{{ authStore.fullName }}</span>
        </h1>
        <p class="text-base lg:text-lg text-white/60 max-w-xl leading-relaxed animate-slide-up" style="animation-delay: 0.1s">
          {{ t(
            'Monitor your business performance, manage operations, and make data-driven decisions from your unified dashboard.',
            'راقب أداء أعمالك وأدر العمليات واتخذ قرارات مبنية على البيانات من لوحة القيادة الموحدة.'
          ) }}
        </p>

        <!-- Quick Stats Mini -->
        <div class="flex flex-wrap gap-4 mt-8 animate-slide-up" style="animation-delay: 0.2s">
          <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <div class="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </div>
            <div>
              <p class="text-[10px] text-white/40">{{ t('Revenue', 'الإيرادات') }}</p>
              <p class="text-sm font-semibold text-white">{{ t('+12.5%', '+12.5%') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <div class="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <p class="text-[10px] text-white/40">{{ t('Tasks', 'المهام') }}</p>
              <p class="text-sm font-semibold text-white">{{ t('24 Active', '24 نشطة') }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <div class="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <p class="text-[10px] text-white/40">{{ t('Pending', 'قيد الانتظار') }}</p>
              <p class="text-sm font-semibold text-white">{{ t('7 Items', '7 عناصر') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
