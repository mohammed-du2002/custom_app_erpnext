import { computed } from 'vue'
import { useThemeStore } from '@/stores/theme'

/**
 * Composable for locale/i18n aware text
 * Returns the appropriate text based on current direction (RTL/LTR)
 */
export function useLocale() {
  const themeStore = useThemeStore()

  const isRTL = computed(() => themeStore.isRTL)
  const lang = computed(() => isRTL.value ? 'ar' : 'en')

  /**
   * Returns localized text
   * @param {string} en - English text
   * @param {string} ar - Arabic text
   */
  function t(en, ar) {
    return isRTL.value && ar ? ar : en
  }

  /**
   * Returns localized field from an object
   * Tries field + 'Ar' suffix for Arabic
   */
  function tf(obj, field) {
    if (isRTL.value) {
      const arField = field + 'Ar'
      if (obj[arField]) return obj[arField]
    }
    return obj[field]
  }

  /**
   * Format number with locale
   */
  function formatNumber(num, options = {}) {
    const locale = isRTL.value ? 'ar-SA' : 'en-US'
    return new Intl.NumberFormat(locale, options).format(num)
  }

  /**
   * Format currency
   */
  function formatCurrency(amount, currency = 'SAR') {
    const locale = isRTL.value ? 'ar-SA' : 'en-US'
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount)
  }

  /**
   * Format date
   */
  function formatDate(date, options = {}) {
    const locale = isRTL.value ? 'ar-SA' : 'en-US'
    const defaultOpts = { year: 'numeric', month: 'short', day: 'numeric', ...options }
    return new Intl.DateTimeFormat(locale, defaultOpts).format(new Date(date))
  }

  /**
   * Relative time formatting
   */
  function timeAgo(date) {
    const now = new Date()
    const then = new Date(date)
    const seconds = Math.floor((now - then) / 1000)

    const intervals = [
      { label: isRTL.value ? 'سنة' : 'year', seconds: 31536000 },
      { label: isRTL.value ? 'شهر' : 'month', seconds: 2592000 },
      { label: isRTL.value ? 'أسبوع' : 'week', seconds: 604800 },
      { label: isRTL.value ? 'يوم' : 'day', seconds: 86400 },
      { label: isRTL.value ? 'ساعة' : 'hour', seconds: 3600 },
      { label: isRTL.value ? 'دقيقة' : 'minute', seconds: 60 },
    ]

    for (const interval of intervals) {
      const count = Math.floor(seconds / interval.seconds)
      if (count > 0) {
        if (isRTL.value) {
          return `منذ ${count} ${interval.label}`
        }
        return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`
      }
    }

    return isRTL.value ? 'الآن' : 'just now'
  }

  return {
    isRTL,
    lang,
    t,
    tf,
    formatNumber,
    formatCurrency,
    formatDate,
    timeAgo,
  }
}
