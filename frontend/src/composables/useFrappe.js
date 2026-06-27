import { ref, onMounted, onUnmounted } from 'vue'

/**
 * Composable for fetching data from Frappe API
 * Wraps frappe.call with reactive state management
 */
export function useFrappeCall(options = {}) {
  const data = ref(null)
  const error = ref(null)
  const isLoading = ref(false)

  function getCSRFToken() {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('csrf_token='))
      ?.split('=')[1] || ''
  }

  async function call(method, args = {}) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(`/api/method/${method}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Frappe-CSRF-Token': getCSRFToken(),
        },
        body: JSON.stringify(args),
      })
      const json = await res.json()
      if (!res.ok || json.exc) {
        const msg = json._server_messages
          ? JSON.parse(json._server_messages).map(m => JSON.parse(m).message).join(' ')
          : (json.message || `API error (${res.status})`)
        error.value = msg
        throw new Error(msg)
      }
      data.value = json.message
      return json.message
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function getCSRFToken() {
    return window.frappe?.csrf_token
      || document.cookie.split('; ').find(row => row.startsWith('csrf_token='))?.split('=')[1]
      || ''
  }

  async function getList(doctype, opts = {}) {
    const { fields = ['*'], filters = {}, orderBy = 'creation desc', limit = 20, start = 0 } = opts
    return call('frappe.client.get_list', {
      doctype,
      fields,
      filters,
      order_by: orderBy,
      limit_page_length: limit,
      limit_start: start,
    })
  }

  async function getDoc(doctype, name) {
    return call('frappe.client.get', { doctype, name })
  }

  async function getCount(doctype, filters = {}) {
    return call('frappe.client.get_count', { doctype, filters })
  }

  async function getValue(doctype, name, fieldname) {
    return call('frappe.client.get_value', { doctype, filters: { name }, fieldname })
  }

  async function runReport(reportName, filters = {}) {
    return call('frappe.desk.query_report.run', { report_name: reportName, filters })
  }

  return {
    data,
    error,
    isLoading,
    call,
    getList,
    getDoc,
    getCount,
    getValue,
    runReport,
  }
}

/**
 * Composable for Frappe realtime (socket.io) events
 */
export function useFrappeRealtime() {
  const listeners = ref([])

  function on(event, callback) {
    if (window.frappe?.realtime) {
      window.frappe.realtime.on(event, callback)
      listeners.value.push({ event, callback })
    }
  }

  function off(event, callback) {
    if (window.frappe?.realtime) {
      window.frappe.realtime.off(event, callback)
    }
  }

  function emit(event, data) {
    if (window.frappe?.realtime) {
      window.frappe.realtime.emit(event, data)
    }
  }

  onUnmounted(() => {
    listeners.value.forEach(({ event, callback }) => {
      off(event, callback)
    })
    listeners.value = []
  })

  return { on, off, emit }
}

/**
 * Composable for keyboard shortcuts
 */
export function useKeyboardShortcut(key, callback, options = {}) {
  const { ctrl = false, meta = false, shift = false, prevent = true } = options

  function handler(e) {
    const isCtrlOrMeta = (ctrl && (e.ctrlKey || e.metaKey)) || (meta && e.metaKey)
    const isShift = shift ? e.shiftKey : true

    if (e.key.toLowerCase() === key.toLowerCase() && isCtrlOrMeta && isShift) {
      if (prevent) e.preventDefault()
      callback(e)
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handler)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handler)
  })
}
