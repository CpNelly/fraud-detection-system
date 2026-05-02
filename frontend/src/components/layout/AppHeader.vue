<template>
  <header class="header">
    <button v-if="showBack" class="header__back" @click="router.back()" aria-label="Go back">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>
    <div v-else class="header__logo">SP</div>

    <div class="header__center">
      <span v-if="title" class="header__title">{{ title }}</span>
      <div v-else-if="showBalance && auth.user" class="header__greeting">
        <span class="header__name">Hi, {{ firstName }} 👋</span>
        <span class="header__balance">{{ formatBalance(auth.user.balance) }} XAF</span>
      </div>
    </div>

    <RouterLink to="/notifications" class="header__action header__bell" aria-label="Notifications">
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      <span v-if="notifications.unread > 0" class="header__badge">{{ notifications.unread > 9 ? '9+' : notifications.unread }}</span>
    </RouterLink>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

defineProps<{ title?: string; showBack?: boolean; showBalance?: boolean }>()

const router       = useRouter()
const auth         = useAuthStore()
const notifications = useNotificationsStore()
const firstName    = computed(() => auth.user?.fullName?.split(' ')[0] || '')

function formatBalance(bal: number | string): string {
  return Number(bal).toLocaleString('fr-CM')
}
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  padding: 0.875rem 1rem;
  background: var(--color-white);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
  height: 60px;
}
.header__logo { width: 36px; height: 36px; border-radius: var(--radius-md); background: var(--color-primary); color: white; font-weight: 800; font-size: 0.875rem; display: flex; align-items: center; justify-content: center; }
.header__back { background: none; border: none; cursor: pointer; color: var(--color-text); padding: 0.25rem; border-radius: var(--radius-sm); display: flex; align-items: center; }
.header__back:hover { background: var(--color-bg); }

.header__center { flex: 1; margin: 0 0.75rem; }
.header__title { font-size: 1rem; font-weight: 700; }
.header__greeting { display: flex; flex-direction: column; gap: 0.1rem; }
.header__name { font-size: 0.8125rem; color: var(--color-text-secondary); }
.header__balance { font-size: 1rem; font-weight: 700; color: var(--color-text); }

.header__action { color: var(--color-text-secondary); display: flex; align-items: center; padding: 0.25rem; border-radius: var(--radius-sm); }
.header__action:hover { color: var(--color-text); background: var(--color-bg); }

.header__bell { position: relative; }
.header__badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: var(--color-danger);
  color: white;
  font-size: 0.625rem;
  font-weight: 700;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
</style>
