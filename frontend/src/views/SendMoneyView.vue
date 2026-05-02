<template>
  <AppLayout title="Send Money" :show-back="true" :show-nav="false">
    <form class="form-page" @submit.prevent="handleSend">
      <div class="balance-pill">
        Balance: <strong>{{ formatAmount(auth.user?.balance ?? 0) }} XAF</strong>
      </div>

      <div class="form-stack">
        <BaseInput v-model="form.receiverPhone" label="Recipient phone number" type="tel"
          placeholder="e.g. 677000000" :error="errors.receiverPhone">
          <template #prefix><svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg></template>
        </BaseInput>

        <BaseInput v-model="form.amount" label="Amount (XAF)" type="number" placeholder="e.g. 5000"
          hint="Max single transaction: 500,000 XAF" :error="errors.amount">
          <template #suffix><span class="input-unit">XAF</span></template>
        </BaseInput>

        <BaseInput v-model="form.description" label="Description (optional)" placeholder="e.g. Rent payment" />

        <div>
          <label class="field-label">Confirm with PIN</label>
          <BasePinInput v-model="form.pin" :length="6" :error="errors.pin" />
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

        <BaseButton v-if="!txStore.fraudBlock" type="submit" :loading="txStore.loading" :full-width="true" size="lg">
          Send Money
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

const form   = reactive({ receiverPhone: '', amount: '', description: '', pin: '' })
const errors = reactive({ receiverPhone: '', amount: '', pin: '' })

function formatAmount(v: number | string) { return Number(v).toLocaleString('fr-CM') }

function validate() {
  errors.receiverPhone = form.receiverPhone.trim() ? '' : 'Recipient phone is required'
  errors.amount = Number(form.amount) > 0 ? '' : 'Enter a valid amount'
  errors.pin    = form.pin.length === 6 ? '' : 'Enter your 6-digit PIN'
  return !errors.receiverPhone && !errors.amount && !errors.pin
}

async function submit(forceOverride = false) {
  const result = await txStore.sendMoney({
    receiverPhone: form.receiverPhone.trim(),
    amount: Number(form.amount),
    description: form.description,
    pin: form.pin,
    forceOverride,
  })
  if (result) {
    if (result.requiresOtp) {
      router.push({ name: 'otp', query: { txId: result.transactionId, type: 'send', amount: form.amount } })
    } else {
      txStore.txStatus = {
        type: 'send',
        amount: result.amount ?? Number(form.amount),
        transactionId: result.transactionId,
        recipientPhone: result.recipientPhone,
        recipientName: result.recipientName,
        newBalance: result.newBalance,
      }
      await auth.fetchUser()
      router.push({ name: 'status' })
    }
  }
}

async function handleSend() {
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
.form-error  { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; }
</style>
