<template>
  <AppLayout :title="''" :show-back="false" :show-nav="false">
    <div class="status-page">

      <!-- Animated icon -->
      <div :class="['status-icon', `status-icon--${variant}`]">
        <svg class="status-icon__ring" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" stroke-width="4"
            stroke-linecap="round" class="status-icon__ring-circle" />
        </svg>
        <svg class="status-icon__check" width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path v-if="tx.type !== 'cashout'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
            d="M5 13l4 4L19 7" />
          <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
            d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      <!-- Heading -->
      <div class="status-heading">
        <h1 class="status-heading__title">{{ label }}</h1>
        <p class="status-heading__amount">{{ formatAmount(tx.amount) }} <span class="status-heading__currency">XAF</span></p>
      </div>

      <!-- Context line -->
      <p class="status-context">{{ contextLine }}</p>

      <!-- Detail card -->
      <div class="status-card">
        <div class="status-card__row">
          <span class="status-card__key">Reference</span>
          <span class="status-card__val status-card__val--mono">{{ shortRef }}</span>
        </div>
        <div v-if="tx.newBalance !== undefined" class="status-card__row">
          <span class="status-card__key">New balance</span>
          <span class="status-card__val">{{ formatAmount(tx.newBalance) }} XAF</span>
        </div>
        <div class="status-card__row">
          <span class="status-card__key">Date & time</span>
          <span class="status-card__val">{{ now }}</span>
        </div>
        <div class="status-card__row">
          <span class="status-card__key">Status</span>
          <span class="status-card__badge">Completed</span>
        </div>
      </div>

      <!-- Actions -->
      <div class="status-actions">
        <BaseButton :full-width="true" size="lg" @click="goHome">Done</BaseButton>
        <BaseButton variant="ghost" :full-width="true" @click="goHistory">View History</BaseButton>
      </div>

    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTransactionStore } from '@/stores/transactions'
import AppLayout from '@/components/layout/AppLayout.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const router  = useRouter()
const txStore = useTransactionStore()

const tx = computed(() => txStore.txStatus ?? {
  type: 'send' as const,
  amount: 0,
  transactionId: '',
})

onMounted(() => {
  // Guard: if navigated here directly with no status, go home
  if (!txStore.txStatus) router.replace('/dashboard')
})

const variant = computed(() => {
  if (tx.value.type === 'deposit') return 'success'
  if (tx.value.type === 'cashout') return 'warning'
  return 'primary'
})

const label = computed(() => {
  if (tx.value.type === 'send')    return 'Money Sent'
  if (tx.value.type === 'cashout') return 'Cash Out Complete'
  return 'Deposit Successful'
})

const contextLine = computed(() => {
  if (tx.value.type === 'send') {
    const name = (tx.value as any).recipientName
    const phone = (tx.value as any).recipientPhone
    return name ? `Sent to ${name}` : phone ? `Sent to ${phone}` : 'Transfer completed'
  }
  if (tx.value.type === 'cashout') return 'Amount will be dispensed at an agent'
  return 'Funds added to your wallet'
})

const shortRef = computed(() =>
  tx.value.transactionId
    ? `#${tx.value.transactionId.replace(/-/g, '').substring(0, 10).toUpperCase()}`
    : '—'
)

const now = computed(() => {
  return new Date().toLocaleString('fr-CM', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
})

function formatAmount(v: number | string | undefined) {
  return Number(v ?? 0).toLocaleString('fr-CM')
}

function goHome() {
  txStore.clearTxStatus()
  router.push('/dashboard')
}

function goHistory() {
  txStore.clearTxStatus()
  router.push('/history')
}
</script>

<style scoped>
.status-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 2.5rem 0 2rem;
  text-align: center;
}

/* ── Icon ─────────────────────────────────── */
.status-icon {
  position: relative;
  width: 96px;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pop-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.status-icon__ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: draw-ring 0.6s ease-out 0.1s both;
}

.status-icon__check {
  position: relative;
  z-index: 1;
  animation: fade-check 0.3s ease 0.55s both;
}

.status-icon--primary  { color: var(--color-primary); }
.status-icon--success  { color: var(--color-success); }
.status-icon--warning  { color: var(--color-warning); }

/* Filled background circle */
.status-icon::before {
  content: '';
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  animation: fill-bg 0.3s ease 0.5s both;
}
.status-icon--primary::before  { background: var(--color-primary-light); }
.status-icon--success::before  { background: var(--color-success-light); }
.status-icon--warning::before  { background: var(--color-warning-light); }

@keyframes pop-in {
  from { transform: scale(0.4); opacity: 0; }
  to   { transform: scale(1);   opacity: 1; }
}
@keyframes draw-ring {
  from { stroke-dashoffset: 226; }
  to   { stroke-dashoffset: 0; }
}

.status-icon__ring-circle {
  stroke-dasharray: 226;
  stroke-dashoffset: 226;
  animation: draw-ring 0.6s ease-out 0.1s both;
}
@keyframes fade-check {
  from { opacity: 0; transform: scale(0.6); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes fill-bg {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* ── Heading ──────────────────────────────── */
.status-heading__title {
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 0.375rem;
  animation: slide-up 0.35s ease 0.3s both;
}
.status-heading__amount {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.1;
  animation: slide-up 0.35s ease 0.38s both;
}
.status-heading__currency {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

/* ── Context ──────────────────────────────── */
.status-context {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
  animation: slide-up 0.35s ease 0.44s both;
}

/* ── Detail card ──────────────────────────── */
.status-card {
  width: 100%;
  background: var(--color-card, var(--color-white));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  animation: slide-up 0.35s ease 0.5s both;
}
.status-card__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border);
}
.status-card__row:last-child { border-bottom: none; }
.status-card__key  { font-size: 0.8125rem; color: var(--color-text-secondary); }
.status-card__val  { font-size: 0.875rem; font-weight: 600; }
.status-card__val--mono { font-family: monospace; letter-spacing: 0.04em; }
.status-card__badge {
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--color-success-light);
  color: var(--color-success);
  padding: 0.2rem 0.625rem;
  border-radius: var(--radius-full);
}

/* ── Actions ──────────────────────────────── */
.status-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  animation: slide-up 0.35s ease 0.56s both;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
