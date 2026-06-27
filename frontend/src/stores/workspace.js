import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useStorage } from '@vueuse/core'

/** Flatten section-based or top-level module actions. */
export function getModuleActions(mod) {
  if (mod?.actions?.length) return mod.actions
  if (mod?.sections?.length) {
    return mod.sections.flatMap((section) => section.actions || [])
  }
  return []
}

/** First N actions for dashboard module cards. */
export function getPreviewActions(mod, limit = 4) {
  return getModuleActions(mod).slice(0, limit)
}

/** Sidebar quick links per module (explicit shortcuts or first section actions). */
export function getSidebarShortcuts(mod, limit = 4) {
  if (mod?.sidebarShortcuts?.length) return mod.sidebarShortcuts.slice(0, limit)
  return getModuleActions(mod).slice(0, limit)
}

const DOCTYPE_SLUG = (doctype) => doctype.toLowerCase().replace(/ /g, '-')

/** Role-based module visibility (System Manager / Administrator sees all). */
export function canAccessModule(mod, userRoles = [], userName = null) {
  if (!mod?.roles?.length) return true
  if (userName === 'Administrator') return true
  if (userRoles.includes('System Manager')) return true
  return mod.roles.some((role) => userRoles.includes(role))
}

export const useWorkspaceStore = defineStore('workspace', () => {
  // Favorites stored in localStorage
  const favorites = useStorage('erp-favorites', [
    { label: 'Sales Invoice', labelAr: 'فاتورة مبيعات', doctype: 'Sales Invoice', icon: 'file-text', color: 'blue' },
    { label: 'Customers', labelAr: 'العملاء', doctype: 'Customer', icon: 'users', color: 'violet' },
    { label: 'Journal Entry', labelAr: 'قيد يومية', doctype: 'Journal Entry', icon: 'book-open', color: 'emerald' },
    { label: 'Purchase Order', labelAr: 'أمر شراء', doctype: 'Purchase Order', icon: 'shopping-cart', color: 'amber' },
    { label: 'Stock Items', labelAr: 'الأصناف', doctype: 'Item', icon: 'package', color: 'cyan' },
    { label: 'Payment Entry', labelAr: 'سند قبض/صرف', doctype: 'Payment Entry', icon: 'credit-card', color: 'rose' },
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
        {
          title: 'Transactions & Party Accounts',
          titleAr: 'المعاملات وحسابات الأطراف',
          description: 'Payment entries, journal entries, and party account mapping per SRS.',
          descriptionAr: 'سندات القبض والصرف، القيود اليومية، وربط حسابات الأطراف حسب متطلبات النظام.',
          actions: [
            { label: 'Payment Entry', labelAr: 'سند قبض/صرف', doctype: 'Payment Entry', icon: 'credit-card' },
            { label: 'Journal Entry', labelAr: 'قيد يومية', doctype: 'Journal Entry', icon: 'book-open' },
            { label: 'Party Account Mapping', labelAr: 'ربط حسابات الأطراف', doctype: 'Party Account Mapping', icon: 'git-branch', requiresApp: 'custom_erpnext' },
            { label: 'Purchase Prepayment', labelAr: 'دفعة مقدمة للمورد', doctype: 'Purchase Prepayment', icon: 'credit-card', requiresApp: 'custom_erpnext' },
          ],
        },
      ],
      sidebarShortcuts: [
        { label: 'Sales Invoice', labelAr: 'فاتورة مبيعات', doctype: 'Sales Invoice', icon: 'file-text' },
        { label: 'Payment Entry', labelAr: 'سند قبض/صرف', doctype: 'Payment Entry', icon: 'credit-card' },
        { label: 'Journal Entry', labelAr: 'قيد يومية', doctype: 'Journal Entry', icon: 'book-open' },
        { label: 'Customers', labelAr: 'العملاء', doctype: 'Customer', icon: 'users' },
      ],
      roles: ['Accounts Manager', 'Accounts User', 'System Manager'],
    },
    {
      id: 'inventory',
      name: 'Inventory',
      nameAr: 'المخزون',
      icon: 'package',
      gradient: 'gradient-card-violet',
      description: 'Warehouses, stock control, transfers, and inventory reports',
      descriptionAr: 'المستودعات، ضبط المخزون، التحويلات، وتقارير الجرد',
      sections: [
        {
          title: 'Warehouse & Item Setup',
          titleAr: 'المستودعات وإعداد الأصناف',
          description: 'Configure warehouses, item groups, brands, and price structures.',
          descriptionAr: 'إعداد المستودعات، مجموعات الأصناف، العلامات التجارية، وبنية الأسعار.',
          actions: [
            { label: 'Warehouses', labelAr: 'المستودعات', doctype: 'Warehouse', icon: 'truck' },
            { label: 'Items', labelAr: 'الأصناف', doctype: 'Item', icon: 'box' },
            { label: 'Item Groups', labelAr: 'مجموعات الأصناف', doctype: 'Item Group', icon: 'git-branch' },
            { label: 'Brands', labelAr: 'العلامات التجارية', doctype: 'Brand', icon: 'briefcase' },
            { label: 'Item Prices', labelAr: 'أسعار الأصناف', doctype: 'Item Price', icon: 'credit-card' },
            { label: 'Warehouse Location', labelAr: 'موقع المستودع', doctype: 'Warehouse Location', icon: 'package', requiresApp: 'custom_erpnext' },
          ],
        },
        {
          title: 'Inventory Transactions',
          titleAr: 'حركة المخزون',
          description: 'Stock entries, material requests, and perpetual inventory movements.',
          descriptionAr: 'قيود المخزون، طلبات المواد، وحركة الجرد المستمر.',
          actions: [
            { label: 'Stock Entry', labelAr: 'قيد مخزون', doctype: 'Stock Entry', icon: 'package' },
            { label: 'Material Request', labelAr: 'طلب مواد', doctype: 'Material Request', icon: 'clipboard' },
            { label: 'Stock Reconciliation', labelAr: 'تسوية الجرد', doctype: 'Stock Reconciliation', icon: 'clipboard' },
          ],
        },
        {
          title: 'Branch Transfers',
          titleAr: 'التحويلات بين الفروع',
          description: 'Inter-branch stock transfer requests and approvals.',
          descriptionAr: 'طلبات وموافقات تحويل المخزون بين الفروع.',
          actions: [
            { label: 'Stock Transfer Request', labelAr: 'طلب تحويل مخزون', doctype: 'Stock Transfer Request', icon: 'truck', requiresApp: 'custom_erpnext' },
            { label: 'Stock Entry', labelAr: 'قيد مخزون', doctype: 'Stock Entry', icon: 'package' },
          ],
        },
        {
          title: 'Inventory Reports',
          titleAr: 'تقارير المخزون',
          description: 'Stock balance, ledger, movement, and transfer reports.',
          descriptionAr: 'تقارير الرصيد، دفتر المخزون، الحركة، والتحويلات.',
          actions: [
            { label: 'Stock Balance', labelAr: 'رصيد المخزون', report: 'Stock Balance', icon: 'bar-chart' },
            { label: 'Stock Ledger', labelAr: 'دفتر المخزون', report: 'Stock Ledger', icon: 'database' },
            { label: 'Stock Ageing', labelAr: 'أعمار المخزون', report: 'Stock Ageing', icon: 'bar-chart' },
          ],
        },
      ],
      sidebarShortcuts: [
        { label: 'Items', labelAr: 'الأصناف', doctype: 'Item', icon: 'box' },
        { label: 'Stock Entry', labelAr: 'قيد مخزون', doctype: 'Stock Entry', icon: 'package' },
        { label: 'Stock Transfer', labelAr: 'طلب تحويل', doctype: 'Stock Transfer Request', icon: 'truck', requiresApp: 'custom_erpnext' },
        { label: 'Stock Balance', labelAr: 'رصيد المخزون', report: 'Stock Balance', icon: 'bar-chart' },
      ],
      roles: ['Stock Manager', 'Stock User', 'System Manager'],
    },
    {
      id: 'purchasing',
      name: 'Purchasing',
      nameAr: 'المشتريات',
      icon: 'shopping-cart',
      gradient: 'gradient-card-rose',
      description: 'Purchase cycle, suppliers, prepayments, and landed costs',
      descriptionAr: 'دورة المشتريات، الموردون، الدفعات المقدمة، وتكاليف الشحن',
      sections: [
        {
          title: 'Purchase Cycle',
          titleAr: 'دورة المشتريات',
          description: 'Material request through purchase invoice and returns.',
          descriptionAr: 'من طلب المواد إلى فاتورة المشتريات والمرتجعات.',
          actions: [
            { label: 'Material Request', labelAr: 'طلب مواد', doctype: 'Material Request', icon: 'clipboard' },
            { label: 'Purchase Order', labelAr: 'أمر شراء', doctype: 'Purchase Order', icon: 'shopping-cart' },
            { label: 'Purchase Receipt', labelAr: 'إذن استلام', doctype: 'Purchase Receipt', icon: 'truck' },
            { label: 'Purchase Invoice', labelAr: 'فاتورة مشتريات', doctype: 'Purchase Invoice', icon: 'file-minus' },
          ],
        },
        {
          title: 'Supplier & Prepayments',
          titleAr: 'الموردون والدفعات المقدمة',
          description: 'Supplier master, prepayments, and party account mapping.',
          descriptionAr: 'بيانات الموردين، الدفعات المقدمة، وربط حسابات الأطراف.',
          actions: [
            { label: 'Suppliers', labelAr: 'الموردون', doctype: 'Supplier', icon: 'users' },
            { label: 'Purchase Prepayment', labelAr: 'دفعة مقدمة', doctype: 'Purchase Prepayment', icon: 'credit-card', requiresApp: 'custom_erpnext' },
            { label: 'Party Account Mapping', labelAr: 'ربط حسابات الأطراف', doctype: 'Party Account Mapping', icon: 'git-branch', requiresApp: 'custom_erpnext' },
          ],
        },
        {
          title: 'Landed Cost & Expenses',
          titleAr: 'تكاليف الشحن والمصاريف',
          description: 'Allocate purchase expenses and landed costs to items.',
          descriptionAr: 'توزيع مصاريف المشتريات وتكاليف الشحن على الأصناف.',
          actions: [
            { label: 'Landed Cost Voucher', labelAr: 'تكلفة الشحن', doctype: 'Landed Cost Voucher', icon: 'truck' },
            { label: 'Purchase Invoice', labelAr: 'فاتورة مشتريات', doctype: 'Purchase Invoice', icon: 'file-minus' },
          ],
        },
        {
          title: 'Purchase Reports',
          titleAr: 'تقارير المشتريات',
          description: 'Open orders, supplier analysis, and purchase trends.',
          descriptionAr: 'أوامر الشراء المفتوحة، تحليل الموردين، واتجاهات المشتريات.',
          actions: [
            { label: 'Purchase Order Analysis', labelAr: 'تحليل أوامر الشراء', report: 'Purchase Order Analysis', icon: 'bar-chart' },
            { label: 'Purchase Register', labelAr: 'سجل المشتريات', report: 'Purchase Register', icon: 'database' },
            { label: 'Accounts Payable', labelAr: 'حسابات الموردين', report: 'Accounts Payable', icon: 'credit-card' },
          ],
        },
      ],
      sidebarShortcuts: [
        { label: 'Purchase Order', labelAr: 'أمر شراء', doctype: 'Purchase Order', icon: 'shopping-cart' },
        { label: 'Purchase Invoice', labelAr: 'فاتورة مشتريات', doctype: 'Purchase Invoice', icon: 'file-minus' },
        { label: 'Suppliers', labelAr: 'الموردون', doctype: 'Supplier', icon: 'users' },
        { label: 'Purchase Prepayment', labelAr: 'دفعة مقدمة', doctype: 'Purchase Prepayment', icon: 'credit-card', requiresApp: 'custom_erpnext' },
      ],
      roles: ['Purchase Manager', 'Purchase User', 'Stock Manager', 'System Manager'],
    },
    {
      id: 'retail',
      name: 'Retail & POS',
      nameAr: 'التجزئة ونقاط البيع',
      icon: 'shopping-bag',
      gradient: 'gradient-card-amber',
      description: 'Multi-branch retail, POS devices, promotions, and ZATCA e-invoicing',
      descriptionAr: 'تجزئة متعددة الفروع، أجهزة نقاط البيع، العروض، والفوترة الإلكترونية ZATCA',
      requiresApp: 'custom_erpnext',
      sections: [
        {
          title: 'Branch & POS',
          titleAr: 'الفروع ونقاط البيع',
          description: 'Manage retail branches, POS terminals, and daily sales summaries.',
          descriptionAr: 'إدارة فروع التجزئة، أجهزة نقاط البيع، وملخصات المبيعات اليومية.',
          actions: [
            { label: 'Company Branch', labelAr: 'فرع الشركة', doctype: 'Company Branch', icon: 'briefcase' },
            { label: 'Branch Section', labelAr: 'قسم الفرع', doctype: 'Branch Section', icon: 'git-branch' },
            { label: 'POS Device', labelAr: 'جهاز نقاط البيع', doctype: 'POS Device', icon: 'credit-card' },
            { label: 'POS Profile', labelAr: 'ملف نقاط البيع', doctype: 'POS Profile', icon: 'sliders' },
            { label: 'Daily Sales Summary', labelAr: 'ملخص المبيعات اليومي', doctype: 'Daily Sales Summary', icon: 'bar-chart' },
          ],
        },
        {
          title: 'Pricing & Promotions',
          titleAr: 'التسعير والعروض',
          description: 'Configure payment methods, promotions, and discount profiles.',
          descriptionAr: 'إعداد طرق الدفع، العروض الترويجية، وملفات الخصم.',
          actions: [
            { label: 'Promotion Rule', labelAr: 'قاعدة العرض', doctype: 'Promotion Rule', icon: 'trending-up' },
            { label: 'Payment Method Config', labelAr: 'إعداد طريقة الدفع', doctype: 'Payment Method Config', icon: 'credit-card' },
            { label: 'User Discount Profile', labelAr: 'ملف خصم المستخدم', doctype: 'User Discount Profile', icon: 'users' },
            { label: 'Item Price', labelAr: 'سعر الصنف', doctype: 'Item Price', icon: 'box' },
          ],
        },
        {
          title: 'Sales & POS Operations',
          titleAr: 'عمليات المبيعات ونقاط البيع',
          description: 'Sales invoices, quotations, returns, and daily reconciliation.',
          descriptionAr: 'فواتير البيع، عروض الأسعار، المرتجعات، وتسوية اليومية.',
          actions: [
            { label: 'Sales Invoice', labelAr: 'فاتورة مبيعات', doctype: 'Sales Invoice', icon: 'file-text' },
            { label: 'Quotation', labelAr: 'عرض سعر', doctype: 'Quotation', icon: 'file-text' },
            { label: 'Sales Order', labelAr: 'أمر بيع', doctype: 'Sales Order', icon: 'shopping-cart' },
            { label: 'Daily Sales Summary', labelAr: 'ملخص المبيعات اليومي', doctype: 'Daily Sales Summary', icon: 'bar-chart' },
          ],
        },
        {
          title: 'Compliance & Monitoring',
          titleAr: 'الامتثال والمراقبة',
          description: 'ZATCA e-invoicing and user activity monitoring.',
          descriptionAr: 'الفوترة الإلكترونية ZATCA ومراقبة نشاط المستخدمين.',
          actions: [
            { label: 'ZATCA Business Settings', labelAr: 'إعدادات ZATCA', doctype: 'ZATCA Business Settings', icon: 'shield-check', requiresApp: 'ksa_compliance' },
            { label: 'User Activity Monitor', labelAr: 'مراقبة نشاط المستخدم', doctype: 'User Activity Monitor', icon: 'users' },
            { label: 'Report Template', labelAr: 'قالب التقرير', doctype: 'Report Template', icon: 'file-text' },
          ],
        },
      ],
      sidebarShortcuts: [
        { label: 'Sales Invoice', labelAr: 'فاتورة مبيعات', doctype: 'Sales Invoice', icon: 'file-text' },
        { label: 'POS Device', labelAr: 'جهاز نقاط البيع', doctype: 'POS Device', icon: 'credit-card' },
        { label: 'Company Branch', labelAr: 'فرع الشركة', doctype: 'Company Branch', icon: 'briefcase' },
        { label: 'Promotion Rule', labelAr: 'قاعدة العرض', doctype: 'Promotion Rule', icon: 'trending-up' },
      ],
      roles: ['Sales Manager', 'Sales User', 'Accounts Manager', 'Stock Manager', 'System Manager'],
    },
    {
      id: 'integration',
      name: 'Integration & Sync',
      nameAr: 'التكامل والمزامنة',
      icon: 'refresh-cw',
      gradient: 'gradient-card-cyan',
      description: 'POS sync dashboard, API settings, and error monitoring',
      descriptionAr: 'لوحة مزامنة نقاط البيع، إعدادات API، ومراقبة الأخطاء',
      requiresApp: 'custom_erpnext',
      sections: [
        {
          title: 'Sync Configuration',
          titleAr: 'إعداد المزامنة',
          description: 'Periodic, full, and real-time sync rules for POS and Laravel.',
          descriptionAr: 'قواعد المزامنة الدورية والكاملة والفورية لنقاط البيع و Laravel.',
          actions: [
            { label: 'Sync Configuration', labelAr: 'إعداد المزامنة', doctype: 'Sync Configuration', icon: 'refresh-cw' },
            { label: 'API Integration Settings', labelAr: 'إعدادات التكامل', doctype: 'API Integration Settings', icon: 'database' },
          ],
        },
        {
          title: 'Monitoring & Errors',
          titleAr: 'المراقبة والأخطاء',
          description: 'Failed sync records, error logs, and POS device status.',
          descriptionAr: 'سجلات المزامنة الفاشلة، سجل الأخطاء، وحالة أجهزة نقاط البيع.',
          actions: [
            { label: 'POS Device', labelAr: 'جهاز نقاط البيع', doctype: 'POS Device', icon: 'credit-card' },
            { label: 'Sales Invoice', labelAr: 'فواتير POS', doctype: 'Sales Invoice', icon: 'file-text' },
            { label: 'Error Log', labelAr: 'سجل الأخطاء', doctype: 'Error Log', icon: 'clipboard' },
          ],
        },
      ],
      sidebarShortcuts: [
        { label: 'Sync Configuration', labelAr: 'إعداد المزامنة', doctype: 'Sync Configuration', icon: 'refresh-cw' },
        { label: 'API Integration', labelAr: 'إعدادات التكامل', doctype: 'API Integration Settings', icon: 'database' },
        { label: 'POS Device', labelAr: 'جهاز نقاط البيع', doctype: 'POS Device', icon: 'credit-card' },
        { label: 'Error Log', labelAr: 'سجل الأخطاء', doctype: 'Error Log', icon: 'clipboard' },
      ],
      roles: ['System Manager', 'Sales Manager', 'Stock Manager'],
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
        { label: 'User Discount Profile', labelAr: 'ملف خصم المستخدم', doctype: 'User Discount Profile', icon: 'users', requiresApp: 'custom_erpnext' },
        { label: 'User Activity Monitor', labelAr: 'مراقبة نشاط المستخدم', doctype: 'User Activity Monitor', icon: 'clipboard', requiresApp: 'custom_erpnext' },
        { label: 'Report Template', labelAr: 'قالب التقرير', doctype: 'Report Template', icon: 'file-text', requiresApp: 'custom_erpnext' },
        { label: 'Workflow', labelAr: 'سير العمل', doctype: 'Workflow', icon: 'git-pull-request' },
        { label: 'Print Format', labelAr: 'تنسيق الطباعة', doctype: 'Print Format', icon: 'printer' },
        { label: 'Email Account', labelAr: 'حساب البريد', doctype: 'Email Account', icon: 'mail' },
        { label: 'System Settings', labelAr: 'إعدادات النظام', doctype: 'System Settings', icon: 'sliders' },
      ],
      sidebarShortcuts: [
        { label: 'Users', labelAr: 'المستخدمين', doctype: 'User', icon: 'users' },
        { label: 'Company', labelAr: 'الشركة', doctype: 'Company', icon: 'briefcase' },
        { label: 'User Activity', labelAr: 'مراقبة النشاط', doctype: 'User Activity Monitor', icon: 'clipboard', requiresApp: 'custom_erpnext' },
        { label: 'System Settings', labelAr: 'إعدادات النظام', doctype: 'System Settings', icon: 'sliders' },
      ],
      roles: ['System Manager'],
    },
  ])

  // Installed-app flags (populated from get_workspace_config)
  const installedApps = ref({
    erpnext: true,
    custom_erpnext: false,
    ksa_compliance: false,
  })

  // Server-authoritative module access list
  const accessibleModules = ref([])

  function setInstalledApps(apps) {
    if (apps) installedApps.value = { ...installedApps.value, ...apps }
  }

  function setAccessibleModules(modules) {
    accessibleModules.value = Array.isArray(modules) ? modules : []
  }

  function filterModulesForUser(userRoles = [], userName = null) {
    return modules.value.filter((mod) => {
      if (mod.requiresApp && !installedApps.value[mod.requiresApp]) return false
      if (accessibleModules.value.length) {
        return accessibleModules.value.includes(mod.id)
      }
      return canAccessModule(mod, userRoles, userName)
    })
  }

  function canUserAccessModule(moduleId, userRoles = [], userName = null) {
    const mod = modules.value.find(m => m.id === moduleId)
    if (!mod) return false
    if (mod.requiresApp && !installedApps.value[mod.requiresApp]) return false
    if (accessibleModules.value.length) {
      return accessibleModules.value.includes(moduleId)
    }
    return canAccessModule(mod, userRoles, userName)
  }

  function filterActionsForApps(actions = []) {
    return actions.filter((action) => {
      if (action.requiresApp && !installedApps.value[action.requiresApp]) return false
      return true
    })
  }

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

  function navigateToDoctype(doctype, filters = null) {
    const slug = DOCTYPE_SLUG(doctype)
    let url = `/app/${slug}`
    if (filters && typeof filters === 'object') {
      const params = new URLSearchParams()
      for (const [key, val] of Object.entries(filters)) {
        if (Array.isArray(val)) params.set(key, JSON.stringify(val))
        else params.set(key, String(val))
      }
      url += `?${params.toString()}`
    }
    window.location.href = url
  }

  function navigateToDoc(doctype, name) {
    window.location.href = `/app/${doctype.toLowerCase().replace(/ /g, '-')}/${name}`
  }

  function navigateToReport(report) {
    window.location.href = `/app/query-report/${report}`
  }

  function navigateToModule(moduleId) {
    window.location.href = `/dashboard/modules/${moduleId}`
  }

  function getSidebarModuleGroups(userRoles = [], userName = null) {
    return filterModulesForUser(userRoles, userName).map((mod) => ({
      ...mod,
      shortcuts: filterActionsForApps(getSidebarShortcuts(mod)),
    }))
  }

  return {
    favorites,
    recentDocs,
    pinnedReports,
    commandPaletteOpen,
    activeModule,
    modules,
    installedApps,
    accessibleModules,
    setInstalledApps,
    setAccessibleModules,
    filterModulesForUser,
    canUserAccessModule,
    filterActionsForApps,
    getSidebarModuleGroups,
    addFavorite,
    removeFavorite,
    addRecentDoc,
    toggleCommandPalette,
    openCommandPalette,
    closeCommandPalette,
    navigateToDoctype,
    navigateToDoc,
    navigateToReport,
    navigateToModule,
  }
})
