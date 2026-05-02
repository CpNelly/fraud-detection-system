import { defineStore } from 'pinia'
import { ref } from 'vue'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from './auth'

export interface AppNotification {
  id: string
  type: string
  title: string
  message: string
  data?: Record<string, unknown>
  timestamp: string
  read: boolean
}

const REFRESH_ON: Record<string, ('balance' | 'transactions')[]> = {
  'transaction.completed':   ['balance', 'transactions'],
  'transaction.received':    ['balance', 'transactions'],
  'transaction.otp_verified':['balance', 'transactions'],
  'deposit.completed':       ['balance', 'transactions'],
  'balance.updated':         ['balance'],
  'transaction.blocked':     ['transactions'],
}

export const useNotificationsStore = defineStore('notifications', () => {
  const items  = ref<AppNotification[]>([])
  const socket = ref<Socket | null>(null)
  const unread = ref(0)

  function connect() {
    const auth = useAuthStore()
    if (!auth.token || socket.value?.connected) return

    const ws = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
      auth: { token: auth.token },
      transports: ['websocket'],
    })

    ws.on('connect', () => console.log('[WS] Connected'))
    ws.on('disconnect', () => console.log('[WS] Disconnected'))
    ws.on('connect_error', (err) => console.warn('[WS] Error:', err.message))

    ws.on('notification', (payload: Omit<AppNotification, 'id' | 'read'>) => {
      const notification: AppNotification = { ...payload, id: crypto.randomUUID(), read: false }
      items.value.unshift(notification)
      unread.value++
      if (items.value.length > 50) items.value.pop()

      const refreshTargets = REFRESH_ON[payload.type] ?? []
      if (refreshTargets.length) triggerRefresh(refreshTargets)
    })

    socket.value = ws
  }

  async function triggerRefresh(targets: ('balance' | 'transactions')[]) {
    const auth = useAuthStore()
    if (targets.includes('balance')) {
      auth.fetchUser().catch(() => {})
    }
    if (targets.includes('transactions')) {
      const { useTransactionStore } = await import('./transactions')
      useTransactionStore().fetchTransactions().catch(() => {})
    }
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
  }

  function markAllRead() {
    items.value.forEach(n => (n.read = true))
    unread.value = 0
  }

  function markRead(id: string) {
    const n = items.value.find(n => n.id === id)
    if (n && !n.read) { n.read = true; unread.value = Math.max(0, unread.value - 1) }
  }

  function clear() {
    items.value = []
    unread.value = 0
  }

  return { items, unread, socket, connect, disconnect, markAllRead, markRead, clear }
})
