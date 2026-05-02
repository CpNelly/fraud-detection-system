<template>
  <AppLayout title="Notifications" :show-back="true" :show-nav="true">
    <div class="notif-header">
      <span class="notif-header__count">{{ store.items.length }} notification{{ store.items.length !== 1 ? 's' : '' }}</span>
      <button v-if="store.unread > 0" class="notif-header__mark-all" @click="store.markAllRead()">Mark all read</button>
    </div>

    <div v-if="store.items.length === 0" class="empty-state">
      <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="opacity:0.3">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
      </svg>
      <p>No notifications yet</p>
      <p class="empty-state__sub">Notifications appear here after transactions</p>
    </div>

    <div v-else class="notif-list">
      <div
        v-for="n in store.items"
        :key="n.id"
        :class="['notif-item', { 'notif-item--unread': !n.read }]"
        @click="store.markRead(n.id)"
      >
        <div :class="['notif-item__icon', `notif-item__icon--${iconVariant(n.type)}`]">
          <component :is="iconFor(n.type)" />
        </div>
        <div class="notif-item__body">
          <p class="notif-item__title">{{ n.title }}</p>
          <p class="notif-item__msg">{{ n.message }}</p>
          <p class="notif-item__time">{{ formatTime(n.timestamp) }}</p>
        </div>
        <div v-if="!n.read" class="notif-item__dot" />
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { defineComponent, h, onMounted } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'
import AppLayout from '@/components/layout/AppLayout.vue'

const store = useNotificationsStore()

onMounted(() => store.markAllRead())

type NotifType = string

function iconVariant(type: NotifType) {
  if (type === 'transaction.blocked')   return 'danger'
  if (type === 'transaction.received')  return 'success'
  if (type === 'deposit.completed')     return 'success'
  if (type === 'transaction.completed') return 'primary'
  if (type === 'balance.updated')       return 'primary'
  return 'warning'
}

const Icon = (paths: string[]) => defineComponent({
  render: () => h('svg', { width: 18, height: 18, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
    paths.map(d => h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d }))
  )
})

function iconFor(type: NotifType) {
  switch (type) {
    case 'transaction.received':
    case 'deposit.completed':
      return Icon(['M19 14l-7 7m0 0l-7-7m7 7V3'])
    case 'transaction.completed':
    case 'transaction.otp_verified':
      return Icon(['M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'])
    case 'transaction.blocked':
      return Icon(['M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636'])
    case 'transaction.pending_otp':
      return Icon(['M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'])
    case 'balance.updated':
      return Icon(['M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3'])
    default:
      return Icon(['M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'])
  }
}

function formatTime(ts: string) {
  const d = new Date(ts)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1)  return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24)   return `${diffH}h ago`
  return d.toLocaleDateString('fr-CM', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.notif-header { display: flex; align-items: center; justify-content: space-between; padding: 1rem 0 0.5rem; }
.notif-header__count { font-size: 0.8125rem; color: var(--color-text-secondary); }
.notif-header__mark-all { font-size: 0.8125rem; font-weight: 600; color: var(--color-primary); background: none; border: none; cursor: pointer; padding: 0; }

.empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 4rem 1rem 2rem; color: var(--color-text-secondary); text-align: center; }
.empty-state p { font-size: 0.9375rem; font-weight: 600; }
.empty-state__sub { font-size: 0.8125rem; font-weight: 400; margin-top: -0.25rem; }

.notif-list { display: flex; flex-direction: column; }

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--color-border);
  cursor: pointer;
  transition: background var(--transition);
  border-radius: var(--radius-md);
}
.notif-item:last-child { border-bottom: none; }
.notif-item--unread { background: var(--color-primary-light); padding: 1rem 0.75rem; margin: 0 -0.75rem; }

.notif-item__icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.notif-item__icon--success { background: var(--color-success-light); color: var(--color-success); }
.notif-item__icon--danger  { background: var(--color-danger-light);  color: var(--color-danger); }
.notif-item__icon--warning { background: var(--color-warning-light); color: var(--color-warning); }
.notif-item__icon--primary { background: var(--color-primary-light); color: var(--color-primary); }

.notif-item__body { flex: 1; min-width: 0; }
.notif-item__title { font-size: 0.875rem; font-weight: 700; margin-bottom: 0.2rem; }
.notif-item__msg   { font-size: 0.8125rem; color: var(--color-text-secondary); line-height: 1.4; }
.notif-item__time  { font-size: 0.75rem; color: var(--color-text-light); margin-top: 0.375rem; }

.notif-item__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
  margin-top: 0.35rem;
  flex-shrink: 0;
}
</style>
