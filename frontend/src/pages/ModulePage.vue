<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkspaceStore } from '@/stores/workspace'
import { useAuthStore } from '@/stores/auth'
import { useLocale } from '@/composables/useLocale'

const props = defineProps({
  module: { type: String, required: true }
})

const router = useRouter()
const workspaceStore = useWorkspaceStore()
const authStore = useAuthStore()
const { t, tf } = useLocale()

const activeModule = computed(() => {
  return workspaceStore.modules.find(m => m.id === props.module)
})

const accessState = computed(() => {
  if (authStore.isLoading) return 'loading'
  if (!activeModule.value) return 'missing'
  if (!workspaceStore.canUserAccessModule(
    props.module,
    authStore.userRoles,
    authStore.user?.name,
  )) return 'denied'
  return 'allowed'
})

const moduleSections = computed(() => {
  if (!activeModule.value) return []
  const sections = activeModule.value.sections || [{
    title: activeModule.value.name,
    titleAr: activeModule.value.nameAr,
    description: activeModule.value.description,
    descriptionAr: activeModule.value.descriptionAr,
    actions: activeModule.value.actions || [],
  }]
  return sections.map((section) => ({
    ...section,
    actions: workspaceStore.filterActionsForApps(section.actions || []),
  }))
})

const gradientClasses = {
  'gradient-card-blue': 'from-blue-600 to-indigo-600',
  'gradient-card-violet': 'from-violet-600 to-fuchsia-600',
  'gradient-card-emerald': 'from-emerald-600 to-teal-600',
  'gradient-card-amber': 'from-amber-600 to-orange-600',
  'gradient-card-rose': 'from-rose-600 to-pink-600',
  'gradient-card-cyan': 'from-cyan-600 to-teal-600',
}

const actionIcons = {
  'file-text': 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  'file-minus': 'M9 13h6m2 6H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  'credit-card': 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  'book-open': 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253',
  'git-branch': 'M6 3v12m0 0a3 3 0 106 0 3 3 0 00-6 0zm0 0h6m6-12v6m0 0a3 3 0 11-6 0 3 3 0 016 0z',
  'database': 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7',
  'shopping-cart': 'M3 3h2l.4 2M7 13h10l4-8H5.4',
  'package': 'M20 7l-8-4-8 4m16 0l-8 4',
  'clipboard': 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2',
  'truck': 'M13 16V6a1 1 0 00-1-1H4',
  'box': 'M20 7l-8-4-8 4',
  'bar-chart': 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z',
  'briefcase': 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745',
  'users': 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z',
  'git-pull-request': 'M18 15l-6-6m0 0l-6 6',
  'printer': 'M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2',
  'mail': 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8',
  'sliders': 'M12 6V4m0 2a2 2 0 100 4'
}

function handleAction(action) {
  if (action.doctype) workspaceStore.navigateToDoctype(action.doctype)
  else if (action.report) workspaceStore.navigateToReport(action.report)
}
</script>

<template>
  <div class="p-4 lg:p-6 space-y-6">
    <div v-if="accessState === 'loading'" class="card-interactive bg-surface-0 p-8">
      <div class="space-y-4 max-w-lg mx-auto">
        <div class="skeleton h-8 w-48 mx-auto"></div>
        <div class="skeleton h-4 w-64 mx-auto"></div>
        <div class="grid grid-cols-2 gap-4 mt-6">
          <div v-for="n in 4" :key="n" class="skeleton h-24 rounded-xl"></div>
        </div>
      </div>
    </div>

    <div v-else-if="accessState !== 'allowed'" class="card-interactive bg-surface-0 p-8 text-center">
      <h1 class="text-lg font-semibold text-[var(--text-primary)]">{{ t('Module not available', 'الموديل غير متاح') }}</h1>
      <p class="text-sm text-[var(--text-secondary)] mt-2">
        {{ accessState === 'missing'
          ? t('This module does not exist.', 'هذا الموديل غير موجود.')
          : t('You do not have permission to access this module.', 'ليس لديك صلاحية للوصول إلى هذا الموديل.') }}
      </p>
      <button @click="router.push('/')" class="mt-4 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-medium">{{ t('Back to Dashboard', 'العودة للوحة القيادة') }}</button>
    </div>

    <template v-else>
    <div class="rounded-2xl p-6 lg:p-8 text-white bg-gradient-to-r shadow-lg relative overflow-hidden" :class="gradientClasses[activeModule.gradient]">
      <div class="relative z-10">
        <span class="text-xs font-semibold uppercase tracking-wider text-white/70">{{ t('Module View', 'عرض الموديل') }}</span>
        <h1 class="text-2xl lg:text-3xl font-display font-bold mt-1">{{ tf(activeModule, 'name') }}</h1>
        <p class="text-sm text-white/80 mt-2 max-w-xl">{{ tf(activeModule, 'description') }}</p>
      </div>
      <div class="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-xl"></div>
    </div>

    <div class="space-y-6">
      <div v-if="activeModule.id === 'financial'" class="rounded-2xl border border-surface-200 bg-surface-50 dark:bg-surface-100/40 p-5 text-sm text-[var(--text-primary)]">
        <h2 class="text-base font-semibold">{{ t('Party Accounts', 'حسابات الأطراف') }}</h2>
        <p class="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {{ t(
            'Use a single ledger account for customer and supplier parties in the chart of accounts. Detailed party balances are derived from party-specific reports.',
            'عدم إنشاء حساب مستقل لكل عميل أو مورد داخل الشجرة، وبدلاً من ذلك يتم تجميع حسابات الأطراف ضمن حساب واحد في الشجرة المحاسبية واستنتاج التقارير التفصيلية للأطراف ضمن الأقسام الخاصة بها.'
          ) }}
        </p>
      </div>

      <div v-else-if="activeModule.id === 'inventory'" class="rounded-2xl border border-surface-200 bg-surface-50 dark:bg-surface-100/40 p-5 text-sm text-[var(--text-primary)]">
        <h2 class="text-base font-semibold">{{ t('Inventory Management', 'إدارة المخزون') }}</h2>
        <p class="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {{ t(
            'Support multiple warehouses, item classifications, perpetual inventory, branch transfers, pricing, and stock alerts with operational reports.',
            'دعم المستودعات المتعددة، تصنيف الأصناف، الجرد المستمر، التحويلات بين الفروع، التسعير، وتنبيهات المخزون مع تقارير تشغيلية.'
          ) }}
        </p>
      </div>

      <div v-else-if="activeModule.id === 'purchasing'" class="rounded-2xl border border-surface-200 bg-surface-50 dark:bg-surface-100/40 p-5 text-sm text-[var(--text-primary)]">
        <h2 class="text-base font-semibold">{{ t('Purchasing Cycle', 'دورة المشتريات') }}</h2>
        <p class="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {{ t(
            'Manage purchase requests, orders, receipts, prepayments, landed costs, and supplier payables.',
            'إدارة طلبات الشراء، الأوامر، الاستلام، الدفعات المقدمة، تكاليف الشحن، وسداد الموردين.'
          ) }}
        </p>
      </div>

      <div v-else-if="activeModule.id === 'retail'" class="rounded-2xl border border-surface-200 bg-surface-50 dark:bg-surface-100/40 p-5 text-sm text-[var(--text-primary)]">
        <h2 class="text-base font-semibold">{{ t('Retail & Multi-Branch Operations', 'عمليات التجزئة والفروع المتعددة') }}</h2>
        <p class="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {{ t(
            'Manage retail branches, POS devices, promotions, stock transfers, and ZATCA e-invoicing integrated with custom_erpnext.',
            'إدارة فروع التجزئة، أجهزة نقاط البيع، العروض، تحويلات المخزون، والفوترة الإلكترونية ZATCA المتكاملة مع custom_erpnext.'
          ) }}
        </p>
      </div>

      <div v-else-if="activeModule.id === 'integration'" class="rounded-2xl border border-surface-200 bg-surface-50 dark:bg-surface-100/40 p-5 text-sm text-[var(--text-primary)]">
        <h2 class="text-base font-semibold">{{ t('Sync Dashboard', 'لوحة المزامنة') }}</h2>
        <p class="mt-2 leading-relaxed text-[var(--text-secondary)]">
          {{ t(
            'Monitor POS sync status, API integration settings, failed records, and device connectivity across branches.',
            'مراقبة حالة مزامنة نقاط البيع، إعدادات التكامل، السجلات الفاشلة، واتصال الأجهزة عبر الفروع.'
          ) }}
        </p>
      </div>

      <div v-for="section in moduleSections" :key="section.title" class="space-y-4">
        <div class="rounded-2xl border border-surface-200 bg-surface-0 p-5">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold">{{ tf(section, 'title') }}</h2>
              <p class="text-sm text-[var(--text-secondary)] mt-1">{{ tf(section, 'description') }}</p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
            <button
              v-for="action in section.actions"
              :key="action.label"
              @click="handleAction(action)"
              class="card-interactive bg-surface-0 border border-surface-100 p-5 flex items-center gap-4 text-start hover-lift group"
            >
              <div class="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="actionIcons[action.icon] || actionIcons['file-text']" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="text-sm font-semibold text-[var(--text-primary)] group-hover:text-brand-600 transition-colors truncate">
                  {{ tf(action, 'label') }}
                </h3>
                <p class="text-xs text-[var(--text-tertiary)] mt-0.5">{{ action.doctype ? t('DocType', 'نوع مستند') : t('Report', 'تقرير') }}</p>
              </div>
              <svg class="w-5 h-5 text-[var(--text-tertiary)] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>
