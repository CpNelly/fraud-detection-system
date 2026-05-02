<template>
  <AppLayout :show-balance="true" :show-nav="true">
    <!-- Balance Card -->
    <div class="balance-card">
      <p class="balance-card__label">Available Balance</p>
      <h2 class="balance-card__amount">{{ formatAmount(auth.user?.balance ?? 0) }} <span>XAF</span></h2>
      <p class="balance-card__phone">{{ auth.user?.phoneNumber }}</p>
    </div>

    <!-- Quick Actions -->
    <div class="section">
      <h3 class="section__title">Quick Actions</h3>
      <div class="actions">
        <RouterLink v-for="action in quickActions" :key="action.to" :to="action.to" class="action">
          <div class="action__icon" :style="{ background: action.color }">
            <component :is="action.icon" />
          </div>
          <span class="action__label">{{ action.label }}</span>
        </RouterLink>
      </div>
    </div>

    <!-- Pending Alert -->
    <div v-if="pendingTransactions.length" class="pending-alert">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      <span>{{ pendingTransactions.length }} transaction(s) pending review</span>
    </div>

    <!-- Recent Transactions -->
    <div class="section">
      <div class="section__head">
        <h3 class="section__title">Recent Transactions</h3>
        <RouterLink to="/history" class="section__link">See all</RouterLink>
      </div>

      <div v-if="txStore.loading" class="loading-state">
        <BaseSpinner size="md" />
      </div>

      <div v-else-if="recentTransactions.length === 0" class="empty-state">
        <p>No transactions yet</p>
      </div>

      <div v-else class="tx-list">
        <div v-for="tx in recentTransactions" :key="tx.id" class="tx-item">
          <div class="tx-item__icon" :class="`tx-item__icon--${txType(tx)}`">
            <component :is="txIcon(tx)" />
          </div>
          <div class="tx-item__info">
            <p class="tx-item__label">{{ txLabel(tx) }}</p>
            <p class="tx-item__date">{{ formatDate(tx.createdAt) }}</p>
          </div>
          <div class="tx-item__right">
            <p class="tx-item__amount" :class="txAmountClass(tx)">
              {{ txSign(tx) }}{{ formatAmount(tx.amount) }}
            </p>
            <BaseBadge :variant="statusVariant(tx.status)">{{ tx.status }}</BaseBadge>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, defineComponent, h } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useTransactionStore } from '@/stores/transactions'
import AppLayout from '@/components/layout/AppLayout.vue'
import BaseSpinner from '@/components/base/BaseSpinner.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'

const auth = useAuthStore()
const txStore = useTransactionStore()

onMounted(async () => {
  await auth.fetchUser()
  await txStore.fetchTransactions()
})

const recentTransactions = computed(() => txStore.transactions.slice(0, 5))
const pendingTransactions = computed(() => txStore.transactions.filter(t => t.status === 'pending'))

const Icon = (paths: string[]) => defineComponent({
  render: () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'white' },
    paths.map(d => h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d }))
  )
})

const quickActions = [
  { to: '/send',    label: 'Send',    color: '#1a56db', icon: Icon(['M12 19l9 2-9-18-9 18 9-2zm0 0v-8']) },
  { to: '/deposit', label: 'Deposit', color: '#057a55', icon: Icon(['M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z']) },
  { to: '/cashout', label: 'Cash Out', color: '#c27803', icon: Icon(['M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z']) },
  { to: '/history', label: 'History', color: '#6b7280', icon: Icon(['M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z']) },
]

function formatAmount(v: number | string) {
  return Number(v).toLocaleString('fr-CM')
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fr-CM', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}
function txType(tx: any) {
  if (tx.transactionType === 'deposit') return 'in'
  if (tx.transactionType === 'cashout') return 'out'
  return tx.receiverId === auth.user?.id ? 'in' : 'out'
}
function txSign(tx: any)        { return txType(tx) === 'in' ? '+' : '-' }
function txAmountClass(tx: any) { return txType(tx) === 'in' ? 'tx-item__amount--in' : 'tx-item__amount--out' }
function txLabel(tx: any) {
  const map: Record<string, string> = { send: 'Money Sent', deposit: 'Deposit', cashout: 'Cash Out', transfer: 'Transfer' }
  return map[tx.transactionType] || tx.transactionType
}
function txIcon(tx: any) {
  return txType(tx) === 'in'
    ? Icon(['M19 14l-7 7m0 0l-7-7m7 7V3'])
    : Icon(['M5 10l7-7m0 0l7 7m-7-7v18'])
}
function statusVariant(s: string): any {
  const map: Record<string, string> = { completed: 'success', pending: 'pending', rejected: 'danger', blocked: 'danger' }
  return map[s] || 'secondary'
}
</script>

<style scoped>
.balance-card {
  background: linear-gradient(135deg, var(--color-primary-dark), var(--color-primary));
  border-radius: var(--radius-xl);
  padding: 1.75rem 1.5rem;
  margin: 1.25rem 0;
  color: white;
}
.balance-card__label  { font-size: 0.8125rem; opacity: 0.8; margin-bottom: 0.375rem; }
.balance-card__amount { font-size: 2.25rem; font-weight: 800; line-height: 1.1; }
.balance-card__amount span { font-size: 1rem; font-weight: 500; opacity: 0.8; }
.balance-card__phone  { font-size: 0.8125rem; opacity: 0.7; margin-top: 0.5rem; }

.section { margin-top: 1.5rem; }
.section__title { font-size: 0.9375rem; font-weight: 700; margin-bottom: 0.875rem; }
.section__head  { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.875rem; }
.section__link  { font-size: 0.8125rem; font-weight: 600; color: var(--color-primary); }

.actions { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; }
.action  { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
.action__icon { width: 52px; height: 52px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; }
.action__label { font-size: 0.75rem; font-weight: 600; color: var(--color-text); text-align: center; }

.pending-alert { display: flex; align-items: center; gap: 0.5rem; background: #fef3c7; color: #92400e; padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-top: 1rem; font-size: 0.875rem; font-weight: 500; }

.tx-list { display: flex; flex-direction: column; gap: 0.125rem; }
.tx-item { display: flex; align-items: center; gap: 0.875rem; padding: 0.875rem 0; border-bottom: 1px solid var(--color-border); }
.tx-item:last-child { border-bottom: none; }
.tx-item__icon { width: 40px; height: 40px; border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.tx-item__icon--in  { background: var(--color-success-light); color: var(--color-success); }
.tx-item__icon--out { background: var(--color-danger-light); color: var(--color-danger); }
.tx-item__info { flex: 1; min-width: 0; }
.tx-item__label { font-size: 0.9rem; font-weight: 600; }
.tx-item__date  { font-size: 0.75rem; color: var(--color-text-secondary); margin-top: 0.125rem; }
.tx-item__right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.25rem; }
.tx-item__amount { font-size: 0.9375rem; font-weight: 700; }
.tx-item__amount--in  { color: var(--color-success); }
.tx-item__amount--out { color: var(--color-danger); }

.loading-state { display: flex; justify-content: center; padding: 2rem; }
.empty-state   { text-align: center; padding: 2rem; color: var(--color-text-secondary); font-size: 0.875rem; }
</style>
