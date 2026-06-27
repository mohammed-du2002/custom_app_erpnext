import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { createResource } from 'frappe-ui'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoading = ref(true)
  const isReady = ref(false)

  const isLoggedIn = computed(() => !!user.value && user.value.name !== 'Guest')
  const fullName = computed(() => user.value?.full_name || 'User')
  const userImage = computed(() => user.value?.user_image || '')
  const userRoles = computed(() => user.value?.roles || [])
  const initials = computed(() => {
    if (!user.value?.full_name) return 'U'
    const parts = user.value.full_name.split(' ')
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2)
  })

  const userResource = createResource({
    url: 'frappe.auth.get_logged_user',
    auto: false,
    onSuccess(data) {
      fetchUserDetails(data)
    },
    onError() {
      isLoading.value = false
      user.value = null
    },
  })

  function applySession(session = {}) {
    if (!session?.user) return
    user.value = {
      name: session.user,
      full_name: session.full_name || session.user,
      user_image: session.user_image || '',
      email: session.email || session.user,
      roles: session.roles || [],
    }
    isReady.value = true
  }

  function setRoles(roles = []) {
    if (!user.value) {
      user.value = { name: window.frappe?.session?.user || 'Guest', roles: [] }
    }
    user.value.roles = roles
    isReady.value = true
  }

  async function fetchUser() {
    isLoading.value = true

    // Use server-injected session (roles included) for immediate access
    if (window.frappe?.session?.user) {
      applySession(window.frappe.session)
    }

    try {
      await userResource.fetch()
    } catch {
      if (window.frappe?.session?.user) {
        applySession(window.frappe.session)
      }
      isLoading.value = false
    }
  }

  async function fetchUserDetails(email) {
    try {
      const res = await fetch('/api/method/frappe.client.get', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Frappe-CSRF-Token': getCSRFToken() },
        body: JSON.stringify({ doctype: 'User', name: email }),
      })
      const data = await res.json()
      if (data.message) {
        const existingRoles = user.value?.roles || window.frappe?.session?.roles || []
        user.value = {
          name: data.message.name,
          full_name: data.message.full_name,
          user_image: data.message.user_image,
          email: data.message.email,
          language: data.message.language,
          time_zone: data.message.time_zone,
          roles: existingRoles,
        }
        await fetchRoles(email)
      }
    } catch (err) {
      console.error('Failed to fetch user details:', err)
      if (window.frappe?.session) {
        applySession(window.frappe.session)
      }
    } finally {
      isLoading.value = false
      isReady.value = true
    }
  }

  async function fetchRoles(email) {
    try {
      const res = await fetch('/api/method/frappe.core.doctype.user.user.get_roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Frappe-CSRF-Token': getCSRFToken() },
        body: JSON.stringify({ uid: email }),
      })
      const data = await res.json()
      if (data.message && user.value) {
        user.value.roles = data.message
      }
    } catch (err) {
      console.error('Failed to fetch roles:', err)
      // Keep server-injected roles as fallback
      if (window.frappe?.session?.roles && user.value) {
        user.value.roles = window.frappe.session.roles
      }
    }
  }

  function hasRole(role) {
    return userRoles.value.includes(role)
  }

  function hasAnyRole(roles) {
    if (user.value?.name === 'Administrator') return true
    if (userRoles.value.includes('System Manager')) return true
    return roles.some(r => userRoles.value.includes(r))
  }

  function isAdministrator() {
    return user.value?.name === 'Administrator' || userRoles.value.includes('System Manager')
  }

  function getCSRFToken() {
    return window.frappe?.csrf_token
      || document.cookie.split('; ').find(row => row.startsWith('csrf_token='))?.split('=')[1]
      || ''
  }

  async function logout() {
    try {
      await fetch('/api/method/logout', {
        method: 'POST',
        headers: { 'X-Frappe-CSRF-Token': getCSRFToken() },
      })
      window.location.href = '/login'
    } catch {
      window.location.href = '/login'
    }
  }

  return {
    user,
    isLoading,
    isReady,
    isLoggedIn,
    fullName,
    userImage,
    userRoles,
    initials,
    applySession,
    setRoles,
    fetchUser,
    hasRole,
    hasAnyRole,
    isAdministrator,
    logout,
  }
})
