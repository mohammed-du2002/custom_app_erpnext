<script setup>
import { useWorkspaceStore } from '@/stores/workspace'
import { useLocale } from '@/composables/useLocale'

const workspaceStore = useWorkspaceStore()
const { t, tf } = useLocale()

const colorMap = {
  blue: 'from-blue-500 to-blue-600',
  violet: 'from-violet-500 to-violet-600',
  emerald: 'from-emerald-500 to-emerald-600',
  amber: 'from-amber-500 to-amber-600',
  cyan: 'from-cyan-500 to-cyan-600',
  rose: 'from-rose-500 to-rose-600',
}

const iconMap = {
  'file-text': 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  'users': 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  'book-open': 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  'shopping-cart': 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z',
  'package': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  'credit-card': 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
}
</script>

<template>
  <section class="px-4 lg:px-4">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-display font-semibold text-[var(--text-primary)]">{{ t('Quick Access', 'وصول سريع') }}</h2>
      <button class="text-xs text-brand-600 hover:text-brand-700 font-medium">{{ t('Customize', 'تخصيص') }}</button>
    </div>
    <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
      <button
        v-for="fav in workspaceStore.favorites"
        :key="fav.doctype"
        @click="workspaceStore.navigateToDoctype(fav.doctype)"
        class="flex-shrink-0 snap-start flex items-center gap-3 px-4 py-3 rounded-2xl bg-surface-0 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 group"
      >
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0" :class="colorMap[fav.color]">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconMap[fav.icon] || iconMap['file-text']" />
          </svg>
        </div>
        <span class="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">{{ tf(fav, 'label') }}</span>
        <svg class="w-4 h-4 text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
