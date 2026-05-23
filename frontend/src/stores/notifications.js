import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useStorage } from '@vueuse/core'

export const useNotificationStore = defineStore('notifications', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const isLoading = ref(false)
  const panelOpen = ref(false)
  const lastFetched = ref(null)

  // Read state persisted
  const readIds = useStorage('erp-read-notifications', [])

  const hasUnread = computed(() => unreadCount.value > 0)

  async function fetchNotifications() {
    isLoading.value = true
    try {
      const res = await fetch('/api/method/frappe.client.get_list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Frappe-CSRF-Token': getCSRFToken(),
        },
        body: JSON.stringify({
          doctype: 'Notification Log',
          fields: ['name', 'subject', 'email_content', 'document_type', 'document_name', 'from_user', 'creation', 'read'],
          order_by: 'creation desc',
          limit_page_length: 20,
          filters: { for_user: getCookieUser() },
        }),
      })
      const data = await res.json()
      if (data.message) {
        notifications.value = data.message
        unreadCount.value = data.message.filter(n => !n.read).length
        lastFetched.value = new Date()
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function markAsRead(name) {
    try {
      await fetch('/api/method/frappe.client.set_value', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Frappe-CSRF-Token': getCSRFToken(),
        },
        body: JSON.stringify({
          doctype: 'Notification Log',
          name: name,
          fieldname: 'read',
          value: 1,
        }),
      })
      const notification = notifications.value.find(n => n.name === name)
      if (notification) {
        notification.read = 1
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err)
    }
  }

  async function markAllAsRead() {
    try {
      await fetch('/api/method/frappe.desk.doctype.notification_log.notification_log.mark_all_as_read', {
        method: 'POST',
        headers: { 'X-Frappe-CSRF-Token': getCSRFToken() },
      })
      notifications.value.forEach(n => (n.read = 1))
      unreadCount.value = 0
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  function togglePanel() {
    panelOpen.value = !panelOpen.value
    if (panelOpen.value && !lastFetched.value) {
      fetchNotifications()
    }
  }

  function getCSRFToken() {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('csrf_token='))
      ?.split('=')[1] || ''
  }

  function getCookieUser() {
    const match = document.cookie.match(/user_id=([^;]+)/)
    return match ? decodeURIComponent(match[1]) : 'Guest'
  }

  return {
    notifications,
    unreadCount,
    isLoading,
    panelOpen,
    hasUnread,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    togglePanel,
  }
})
