<template>
  <AppLayout title="Transaction History" :show-back="true" :show-nav="true">
    <!-- Filter Tabs -->
    <div class="filters">
      <button v-for="tab in tabs" :key="tab.value"
        :class="['filter', { 'filter--active': activeTab === tab.value }]"
        @click="activeTab = tab.value">
        {{ tab.label }}
      </button>
    </div>

    <div v-if="txStore.loading" class="loading-state"><BaseSpinner /></div>

    <div v-else-if="filtered.length === 0" class="empty-state">
      <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="opacity:0.3"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
      <p>No transactions found</p>
    </div>

    <div v-else class="tx-list">
      <div v-for="tx in filtered" :key="tx.id" class="tx-item">
        <div class="tx-item__icon" :class="isIncoming(tx) ? 'tx-item__icon--in' : 'tx-item__icon--out'">
          <svg v-if="isIncoming(tx)" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
          <svg v-else width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
        </div>
        <div class="tx-item__info">
          <p class="tx-item__label">{{ txLabel(tx) }}</p>
          <p class="tx-item__date">{{ formatDate(tx.createdAt) }}</p>
          <BaseBadge v-if="tx.severity && tx.severity !== 'LOW'" :variant="severityVariant(tx.severity)" class="tx-item__severity">
            {{ tx.severity }} risk
          </BaseBadge>
        </div>
        <div class="tx-item__right">
          <p class="tx-item__amount" :class="isIncoming(tx) ? 'amount--in' : 'amount--out'">
            {{ isIncoming(tx) ? '+' : '-' }}{{ formatAmount(tx.amount) }} XAF
          </p>
          <BaseBadge :variant="statusVariant(tx.status)">{{ tx.status }}</BaseBadge>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useTransactionStore } from '@/stores/transactions'
import AppLayout from '@/components/layout/AppLayout.vue'
import BaseSpinner from '@/components/base/BaseSpinner.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'

const auth = useAuthStore()
const txStore = useTransactionStore()

const tabs = [
  { label: 'All',      value: 'all' },
  { label: 'Sent',     value: 'send' },
  { label: 'Received', value: 'receive' },
  { label: 'Cash Out', value: 'cashout' },
  { label: 'Deposit',  value: 'deposit' },
]
const activeTab = ref('all')

onMounted(() => txStore.fetchTransactions())

const filtered = computed(() => {
  const txs = txStore.transactions
  if (activeTab.value === 'all') return txs
  if (activeTab.value === 'receive') return txs.filter(t => t.receiverId === auth.user?.id && t.transactionType === 'send')
  return txs.filter(t => t.transactionType === activeTab.value)
})

function isIncoming(tx: any) { return tx.transactionType === 'deposit' || (tx.transactionType === 'send' && tx.receiverId === auth.user?.id) }
function formatAmount(v: any) { return Number(v).toLocaleString('fr-CM') }
function formatDate(d: string) { return new Date(d).toLocaleDateString('fr-CM', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
function txLabel(tx: any) {
  const map: Record<string, string> = { send: isIncoming(tx) ? 'Money Received' : 'Money Sent', deposit: 'Deposit', cashout: 'Cash Out', transfer: 'Transfer' }
  return map[tx.transactionType] || tx.transactionType
}
function statusVariant(s: string): any {
  const map: Record<string, string> = { completed: 'success', pending: 'pending', rejected: 'danger', blocked: 'danger' }
  return map[s] || 'secondary'
}
function severityVariant(s: string): any {
  const map: Record<string, string> = { MEDIUM: 'warning', HIGH: 'danger', BLOCKED: 'danger' }
  return map[s] || 'secondary'
}
</script>

<style scoped>
.filters { display: flex; gap: 0.5rem; overflow-x: auto; padding: 1rem 0 0.75rem; scrollbar-width: none; }
.filters::-webkit-scrollbar { display: none; }
.filter { padding: 0.4rem 1rem; border-radius: var(--radius-full); font-size: 0.8125rem; font-weight: 600; border: 1.5px solid var(--color-border); background: var(--color-white); cursor: pointer; white-space: nowrap; transition: all var(--transition); }
.filter--active { background: var(--color-primary); color: white; border-color: var(--color-primary); }

.tx-list { display: flex; flex-direction: column; }
.tx-item { display: flex; align-items: center; gap: 0.875rem; padding: 0.875rem 0; border-bottom: 1px solid var(--color-border); }
.tx-item:last-child { border-bottom: none; }
.tx-item__icon { width: 40px; height: 40px; border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.tx-item__icon--in  { background: var(--color-success-light); color: var(--color-success); }
.tx-item__icon--out { background: var(--color-danger-light); color: var(--color-danger); }
.tx-item__info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.2rem; }
.tx-item__label { font-size: 0.9rem; font-weight: 600; }
.tx-item__date  { font-size: 0.75rem; color: var(--color-text-secondary); }
.tx-item__right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.3rem; }
.tx-item__amount { font-size: 0.9375rem; font-weight: 700; }
.amount--in  { color: var(--color-success); }
.amount--out { color: var(--color-danger); }

.loading-state { display: flex; justify-content: center; padding: 3rem; }
.empty-state   { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 3rem 1rem; color: var(--color-text-secondary); font-size: 0.9rem; }
</style>
