import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useStorage } from '@vueuse/core'

export const useWorkspaceStore = defineStore('workspace', () => {
  // Favorites stored in localStorage
  const favorites = useStorage('erp-favorites', [
    { label: 'Sales Invoice', doctype: 'Sales Invoice', icon: 'file-text', color: 'blue' },
    { label: 'Customers', doctype: 'Customer', icon: 'users', color: 'violet' },
    { label: 'Journal Entry', doctype: 'Journal Entry', icon: 'book-open', color: 'emerald' },
    { label: 'Purchase Order', doctype: 'Purchase Order', icon: 'shopping-cart', color: 'amber' },
    { label: 'Stock Items', doctype: 'Item', icon: 'package', color: 'cyan' },
    { label: 'Payment Entry', doctype: 'Payment Entry', icon: 'credit-card', color: 'rose' },
  ])

  // Recent documents
  const recentDocs = useStorage('erp-recent-docs', [])

  // Pinned reports
  const pinnedReports = useStorage('erp-pinned-reports', [])

  // Command palette state
  const commandPaletteOpen = ref(false)

  // Active module
  const activeModule = ref(null)

  // Module registry
  const modules = ref([
    {
      id: 'financial',
      name: 'Finance',
      nameAr: 'المالية',
      icon: 'trending-up',
      gradient: 'gradient-card-blue',
      description: 'Accounting, invoicing, and financial management',
      descriptionAr: 'المحاسبة والفواتير والإدارة المالية',
      sections: [
        {
          title: 'General Ledger',
          titleAr: 'الأستاذ العام',
          description: 'Record all accounting entries and review financial statements.',
          descriptionAr: 'تسجيل جميع القيود المحاسبية واستعراض القوائم المالية.',
          actions: [
            { label: 'Chart of Accounts', labelAr: 'شجرة الحسابات', doctype: 'Account', icon: 'git-branch' },
            { label: 'General Ledger', labelAr: 'الأستاذ العام', report: 'General Ledger', icon: 'database' },
            { label: 'Trial Balance', labelAr: 'ميزان المراجعة', report: 'Trial Balance', icon: 'bar-chart' },
            { label: 'Profit and Loss', labelAr: 'قائمة الدخل', report: 'Profit and Loss Statement', icon: 'trending-up' },
            { label: 'Balance Sheet', labelAr: 'الميزانية العمومية', report: 'Balance Sheet', icon: 'shield-check' },
            { label: 'Cash Flow', labelAr: 'التدفق النقدي', report: 'Cash Flow', icon: 'refresh-cw' },
          ],
        },
        {
          title: 'Accounts Receivable',
          titleAr: 'الذمم المدينة',
          description: 'Manage customer receivables and ageing reports.',
          descriptionAr: 'إدارة ذمم العملاء وتقارير أعمار الديون.',
          actions: [
            { label: 'Customers', labelAr: 'العملاء', doctype: 'Customer', icon: 'users' },
            { label: 'Accounts Receivable', labelAr: 'حسابات العملاء', report: 'Accounts Receivable', icon: 'credit-card' },
            { label: 'Customer Statement', labelAr: 'كشف حساب العميل', report: 'Accounts Receivable', icon: 'file-text' },
          ],
        },
        {
          title: 'Accounts Payable',
          titleAr: 'الذمم الدائنة',
          description: 'Manage supplier payables, ageing, and due alerts.',
          descriptionAr: 'إدارة ذمم الموردين وأعمار الديون والتنبيهات بموعد الاستحقاق.',
          actions: [
            { label: 'Suppliers', labelAr: 'الموردون', doctype: 'Supplier', icon: 'users' },
            { label: 'Accounts Payable', labelAr: 'حسابات الموردين', report: 'Accounts Payable', icon: 'credit-card' },
            { label: 'Supplier Statement', labelAr: 'كشف حساب المورد', report: 'Accounts Payable', icon: 'file-text' },
          ],
        },
      ],
      roles: ['Accounts Manager', 'Accounts User', 'System Manager'],
    },
    {
      id: 'operations',
      name: 'Operations',
      nameAr: 'العمليات',
      icon: 'layers',
      gradient: 'gradient-card-violet',
      description: 'Inventory, purchasing, and supply chain',
      descriptionAr: 'المخزون والمشتريات وسلسلة التوريد',
      sections: [
        {
          title: 'Warehouse & Item Setup',
          titleAr: 'المستودعات وإعداد الأصناف',
          description: 'Configure warehouses, branches, item groups, brands, and price structures.',
          descriptionAr: 'إعداد المستودعات، الفروع، مجموعات الأصناف، العلامات التجارية، وبنية الأسعار.',
          actions: [
            { label: 'Warehouses', labelAr: 'المستودعات', doctype: 'Warehouse', icon: 'truck' },
            { label: 'Items', labelAr: 'الأصناف', doctype: 'Item', icon: 'box' },
            { label: 'Item Groups', labelAr: 'مجموعات الأصناف', doctype: 'Item Group', icon: 'git-branch' },
            { label: 'Brands', labelAr: 'العلامات التجارية', doctype: 'Brand', icon: 'briefcase' },
            { label: 'Item Prices', labelAr: 'أسعار الأصناف', doctype: 'Item Price', icon: 'credit-card' },
          ],
        },
        {
          title: 'Inventory Transactions',
          titleAr: 'حركة المخزون',
          description: 'Manage stock movements, transfers, and valuation in a perpetual inventory system.',
          descriptionAr: 'إدارة حركة المخزون، التحويلات، والتقييم في نظام جرد مستمر.',
          actions: [
            { label: 'Stock Entry', labelAr: 'قيد مخزون', doctype: 'Stock Entry', icon: 'package' },
            { label: 'Purchase Order', labelAr: 'أمر شراء', doctype: 'Purchase Order', icon: 'shopping-cart' },
            { label: 'Purchase Invoice', labelAr: 'فاتورة مشتريات', doctype: 'Purchase Invoice', icon: 'file-minus' },
            { label: 'Material Request', labelAr: 'طلب مواد', doctype: 'Material Request', icon: 'clipboard' },
          ],
        },
        {
          title: 'Inventory Control',
          titleAr: 'ضبط الجرد',
          description: 'Perform reconciliations, count cycles, and ensure accurate stock balances.',
          descriptionAr: 'إجراء التسويات، جرد جزئي وكامل، وضمان أرصدة مخزون دقيقة.',
          actions: [
            { label: 'Stock Reconciliation', labelAr: 'تسوية الجرد', doctype: 'Stock Reconciliation', icon: 'clipboard' },
            { label: 'Stock Balance', labelAr: 'رصيد المخزون', report: 'Stock Balance', icon: 'bar-chart' },
            { label: 'Stock Ledger', labelAr: 'دفتر المخزون', report: 'Stock Ledger', icon: 'database' },
          ],
        },
        {
          title: 'Purchasing & Transfers',
          titleAr: 'المشتريات والتحويلات',
          description: 'Manage suppliers, branch transfers, approvals, and transfer costing.',
          descriptionAr: 'إدارة الموردين، التحويلات بين الفروع، الموافقات، وتكلفة التحويل.',
          actions: [
            { label: 'Suppliers', labelAr: 'الموردون', doctype: 'Supplier', icon: 'users' },
            { label: 'Purchase Order', labelAr: 'أمر شراء', doctype: 'Purchase Order', icon: 'shopping-cart' },
            { label: 'Purchase Invoice', labelAr: 'فاتورة مشتريات', doctype: 'Purchase Invoice', icon: 'file-minus' },
          ],
        },
        {
          title: 'Sales Management',
          titleAr: 'إدارة المبيعات',
          description: 'Manage sales orders, invoices, delivery notes, and customer relationships.',
          descriptionAr: 'إدارة أوامر المبيعات، الفواتير، إذن التسليم، وعلاقات العملاء.',
          actions: [
            { label: 'Sales Order', labelAr: 'أمر بيع', doctype: 'Sales Order', icon: 'shopping-cart' },
            { label: 'Sales Invoice', labelAr: 'فاتورة مبيعات', doctype: 'Sales Invoice', icon: 'file-text' },
            { label: 'Delivery Note', labelAr: 'إذن تسليم', doctype: 'Delivery Note', icon: 'truck' },
            { label: 'Customers', labelAr: 'العملاء', doctype: 'Customer', icon: 'users' },
          ],
        },
        {
          title: 'Inventory Reports',
          titleAr: 'تقارير المخزون',
          description: 'Capture stock movement, warehouse status, transfer history, and item performance.',
          descriptionAr: 'عرض حركة المخزون، حالة المستودعات، تاريخ التحويلات، وأداء الأصناف.',
          actions: [
            { label: 'Stock Balance', labelAr: 'رصيد المخزون', report: 'Stock Balance', icon: 'bar-chart' },
            { label: 'Stock Ledger', labelAr: 'دفتر المخزون', report: 'Stock Ledger', icon: 'database' },
          ],
        },
      ],
      roles: ['Stock Manager', 'Stock User', 'Purchase Manager', 'System Manager'],
    },
    {
      id: 'settings',
      name: 'Settings',
      nameAr: 'الإعدادات',
      icon: 'settings',
      gradient: 'gradient-card-emerald',
      description: 'System configuration and administration',
      descriptionAr: 'إعدادات النظام والإدارة',
      actions: [
        { label: 'Company', labelAr: 'الشركة', doctype: 'Company', icon: 'briefcase' },
        { label: 'Users', labelAr: 'المستخدمين', doctype: 'User', icon: 'users' },
        { label: 'Workflow', labelAr: 'سير العمل', doctype: 'Workflow', icon: 'git-pull-request' },
        { label: 'Print Format', labelAr: 'تنسيق الطباعة', doctype: 'Print Format', icon: 'printer' },
        { label: 'Email Account', labelAr: 'حساب البريد', doctype: 'Email Account', icon: 'mail' },
        { label: 'System Settings', labelAr: 'إعدادات النظام', doctype: 'System Settings', icon: 'sliders' },
      ],
      roles: ['System Manager'],
    },
  ])

  // Computed
  const favoriteCount = computed(() => favorites.value.length)

  // Actions
  function addFavorite(item) {
    const exists = favorites.value.find(f => f.doctype === item.doctype)
    if (!exists) {
      favorites.value.push(item)
    }
  }

  function removeFavorite(doctype) {
    favorites.value = favorites.value.filter(f => f.doctype !== doctype)
  }

  function addRecentDoc(doc) {
    // Remove if exists, add to front
    recentDocs.value = recentDocs.value.filter(d => d.name !== doc.name || d.doctype !== doc.doctype)
    recentDocs.value.unshift(doc)
    // Keep max 20
    if (recentDocs.value.length > 20) {
      recentDocs.value = recentDocs.value.slice(0, 20)
    }
  }

  function toggleCommandPalette() {
    commandPaletteOpen.value = !commandPaletteOpen.value
  }

  function openCommandPalette() {
    commandPaletteOpen.value = true
  }

  function closeCommandPalette() {
    commandPaletteOpen.value = false
  }

  function navigateToDoctype(doctype) {
    window.location.href = `/app/${doctype.toLowerCase().replace(/ /g, '-')}`
  }

  function navigateToDoc(doctype, name) {
    window.location.href = `/app/${doctype.toLowerCase().replace(/ /g, '-')}/${name}`
  }

  function navigateToReport(report) {
    window.location.href = `/app/query-report/${report}`
  }

  return {
    favorites,
    recentDocs,
    pinnedReports,
    commandPaletteOpen,
    activeModule,
    modules,
    favoriteCount,
    addFavorite,
    removeFavorite,
    addRecentDoc,
    toggleCommandPalette,
    openCommandPalette,
    closeCommandPalette,
    navigateToDoctype,
    navigateToDoc,
    navigateToReport,
  }
})
