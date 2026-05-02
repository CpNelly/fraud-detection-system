import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

interface AdminUser {
  id: string
  phoneNumber: string
  fullName: string
  accountType: string
}

export const useAdminAuthStore = defineStore('adminAuth', () => {
  const token = ref<string | null>(localStorage.getItem('adminToken'))
  const user  = ref<AdminUser | null>(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(phoneNumber: string, pin: string) {
    const res = await axios.post('/api/auth/login', { phoneNumber, pin })
    const data = res.data

    if (data.user.accountType !== 'admin') {
      throw new Error('Access denied: admin account required')
    }

    token.value = data.token
    user.value  = data.user
    localStorage.setItem('adminToken', data.token)
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
  }

  async function fetchUser() {
    const res = await axios.get('/api/auth/me')
    user.value = res.data
  }

  function logout() {
    token.value = null
    user.value  = null
    localStorage.removeItem('adminToken')
    delete axios.defaults.headers.common['Authorization']
  }

  return { token, user, isAuthenticated, login, fetchUser, logout }
})
