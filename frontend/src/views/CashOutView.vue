<template>
  <AppLayout title="Cash Out" :show-back="true" :show-nav="false">
    <form class="form-page" @submit.prevent="handleCashOut">
      <div class="balance-pill">
        Balance: <strong>{{ formatAmount(auth.user?.balance ?? 0) }} XAF</strong>
      </div>

      <div class="form-stack">
        <BaseInput v-model="form.amount" label="Amount (XAF)" type="number" placeholder="e.g. 10000"
          hint="Amount will be dispensed at an agent" :error="errors.amount">
          <template #suffix><span class="input-unit">XAF</span></template>
        </BaseInput>

        <div>
          <label class="field-label">Confirm with PIN</label>
          <BasePinInput v-model="form.pin" :length="6" :error="errors.pin" />
        </div>

        <div class="info-box">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          Transactions above 100,000 XAF require OTP verification
        </div>

        <!-- Generic error -->
        <div v-if="txStore.error" class="form-error">{{ txStore.error }}</div>

        <!-- Fraud block card -->
        <FraudBlockCard
          v-if="txStore.fraudBlock"
          :message="txStore.fraudBlock.message"
          :detail="txStore.fraudBlock.detail"
          :rules-breached="txStore.fraudBlock.rulesBreached"
          :can-override="txStore.fraudBlock.canOverride"
          :loading="txStore.loading"
          @cancel="handleCancelBlock"
          @proceed="handleProceedAnyway"
        />

        <BaseButton v-if="!txStore.fraudBlock" type="submit" :loading="txStore.loading" :full-width="true" size="lg" variant="danger">
          Cash Out
        </BaseButton>
      </div>
    </form>
  </AppLayout>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTransactionStore } from '@/stores/transactions'
import AppLayout from '@/components/layout/AppLayout.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BasePinInput from '@/components/base/BasePinInput.vue'
import FraudBlockCard from '@/components/base/FraudBlockCard.vue'

const router  = useRouter()
const auth    = useAuthStore()
const txStore = useTransactionStore()

const form   = reactive({ amount: '', pin: '' })
const errors = reactive({ amount: '', pin: '' })

function formatAmount(v: number | string) { return Number(v).toLocaleString('fr-CM') }

function validate() {
  errors.amount = Number(form.amount) > 0 ? '' : 'Enter a valid amount'
  errors.pin    = form.pin.length === 6 ? '' : 'Enter your 6-digit PIN'
  return !errors.amount && !errors.pin
}

async function submit(forceOverride = false) {
  const result = await txStore.cashOut({
    amount: Number(form.amount),
    pin: form.pin,
    forceOverride,
  })
  if (result) {
    if (result.requiresOtp) {
      router.push({ name: 'otp', query: { txId: result.transactionId, type: 'cashout', amount: form.amount } })
    } else {
      txStore.txStatus = {
        type: 'cashout',
        amount: result.amount ?? Number(form.amount),
        transactionId: result.transactionId,
        newBalance: result.newBalance,
      }
      await auth.fetchUser()
      router.push({ name: 'status' })
    }
  }
}

async function handleCashOut() {
  if (!validate()) return
  await submit(false)
}

async function handleProceedAnyway() {
  await submit(true)
}

function handleCancelBlock() {
  txStore.clearFraudBlock()
}
</script>

<style scoped>
.form-page   { padding-top: 1.25rem; display: flex; flex-direction: column; gap: 1.25rem; }
.form-stack  { display: flex; flex-direction: column; gap: 1.125rem; }
.balance-pill { background: var(--color-primary-light); color: var(--color-primary-dark); padding: 0.625rem 1rem; border-radius: var(--radius-full); font-size: 0.875rem; text-align: center; }
.field-label { display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }
.input-unit  { font-size: 0.875rem; font-weight: 600; color: var(--color-text-secondary); padding-right: 0.25rem; }
.info-box    { display: flex; align-items: flex-start; gap: 0.5rem; background: var(--color-info-light); color: var(--color-info); padding: 0.75rem 0.875rem; border-radius: var(--radius-md); font-size: 0.8125rem; }
.form-error  { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; }
</style>
