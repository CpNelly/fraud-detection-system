import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user  = ref<any>(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(phoneNumber: string, pin: string) {
    const res = await axios.post('/api/auth/login', { phoneNumber, pin })
    token.value = res.data.token
    user.value  = res.data.user
    localStorage.setItem('token', token.value!)
    axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`

    const { useNotificationsStore } = await import('./notifications')
    useNotificationsStore().connect()
  }

  async function register(data: { phoneNumber: string; fullName: string; email: string; pin: string }) {
    const res = await axios.post('/api/auth/register', data)
    return res.data
  }

  async function fetchUser() {
    if (!token.value) return
    axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
    const res = await axios.get('/api/auth/me')
    user.value = res.data
  }

  function logout() {
    import('./notifications').then(({ useNotificationsStore }) => {
      useNotificationsStore().disconnect()
      useNotificationsStore().clear()
    })
    token.value = null
    user.value  = null
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
  }

  return { token, user, isAuthenticated, login, register, fetchUser, logout }
})
