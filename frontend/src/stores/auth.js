import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { createResource } from 'frappe-ui'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoading = ref(true)

  const isLoggedIn = computed(() => !!user.value && user.value.name !== 'Guest')
  const fullName = computed(() => user.value?.full_name || 'User')
  const userImage = computed(() => user.value?.user_image || '')
  const userRoles = computed(() => user.value?.roles || [])
  const initials = computed(() => {
    if (!user.value?.full_name) return 'U'
    const parts = user.value.full_name.split(' ')
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2)
  })

  // Fetch user info
  const userResource = createResource({
    url: 'frappe.auth.get_logged_user',
    auto: false,
    onSuccess(data) {
      // data is the user email
      fetchUserDetails(data)
    },
    onError() {
      isLoading.value = false
      user.value = null
    },
  })

  async function fetchUser() {
    isLoading.value = true
    try {
      await userResource.fetch()
    } catch {
      isLoading.value = false
    }
  }

  async function fetchUserDetails(email) {
    try {
      const res = await fetch('/api/method/frappe.client.get', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Frappe-CSRF-Token': getCSRFToken() },
        body: JSON.stringify({
          doctype: 'User',
          name: email,
          fields: ['name', 'full_name', 'user_image', 'email', 'language', 'time_zone'],
        }),
      })
      const data = await res.json()
      if (data.message) {
        user.value = data.message
        // Fetch roles
        await fetchRoles(email)
      }
    } catch (err) {
      console.error('Failed to fetch user details:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchRoles(email) {
    try {
      const res = await fetch('/api/method/frappe.client.get_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Frappe-CSRF-Token': getCSRFToken() },
        body: JSON.stringify({
          doctype: 'Has Role',
          filters: { parent: email, parenttype: 'User' },
          fields: ['role'],
          limit_page_length: 0,
        }),
      })
      const data = await res.json()
      if (data.message) {
        user.value.roles = data.message.map(r => r.role)
      }
    } catch (err) {
      console.error('Failed to fetch roles:', err)
    }
  }

  function hasRole(role) {
    return userRoles.value.includes(role)
  }

  function hasAnyRole(roles) {
    return roles.some(r => userRoles.value.includes(r))
  }

  function getCSRFToken() {
    return document.cookie
      .split('; ')
      .find(row => row.startsWith('csrf_token='))
      ?.split('=')[1] || ''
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
    isLoggedIn,
    fullName,
    userImage,
    userRoles,
    initials,
    fetchUser,
    hasRole,
    hasAnyRole,
    logout,
  }
})
