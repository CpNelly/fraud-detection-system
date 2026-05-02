<template>
  <AppLayout title="Deposit" :show-back="true" :show-nav="false">
    <form class="form-page" @submit.prevent="handleDeposit">
      <div class="balance-pill">
        Balance: <strong>{{ formatAmount(auth.user?.balance ?? 0) }} XAF</strong>
      </div>

      <div class="form-stack">
        <div class="preset-amounts">
          <button v-for="amt in presets" :key="amt" type="button"
            :class="['preset', { 'preset--active': form.amount === String(amt) }]"
            @click="form.amount = String(amt)">
            {{ formatAmount(amt) }}
          </button>
        </div>

        <BaseInput v-model="form.amount" label="Or enter custom amount (XAF)" type="number"
          placeholder="e.g. 25000" :error="errors.amount">
          <template #suffix><span class="input-unit">XAF</span></template>
        </BaseInput>

        <div v-if="txStore.error" class="form-error">{{ txStore.error }}</div>

        <BaseButton type="submit" :loading="txStore.loading" :full-width="true" size="lg" variant="success">Deposit Funds</BaseButton>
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

const router = useRouter()
const auth = useAuthStore()
const txStore = useTransactionStore()

const presets = [5000, 10000, 25000, 50000]
const form = reactive({ amount: '' })
const errors = reactive({ amount: '' })

function formatAmount(v: number | string) { return Number(v).toLocaleString('fr-CM') }

async function handleDeposit() {
  errors.amount = Number(form.amount) > 0 ? '' : 'Enter a valid amount'
  if (errors.amount) return
  const result = await txStore.deposit({ amount: Number(form.amount) })
  if (result) {
    txStore.txStatus = {
      type: 'deposit',
      amount: result.amount ?? Number(form.amount),
      transactionId: result.transactionId,
      newBalance: result.newBalance,
    }
    await auth.fetchUser()
    router.push({ name: 'status' })
  }
}
</script>

<style scoped>
.form-page    { padding-top: 1.25rem; display: flex; flex-direction: column; gap: 1.25rem; }
.form-stack   { display: flex; flex-direction: column; gap: 1.125rem; }
.balance-pill { background: var(--color-primary-light); color: var(--color-primary-dark); padding: 0.625rem 1rem; border-radius: var(--radius-full); font-size: 0.875rem; text-align: center; }
.preset-amounts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; }
.preset { padding: 0.625rem 0.25rem; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-white); font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all var(--transition); }
.preset:hover, .preset--active { border-color: var(--color-primary); background: var(--color-primary-light); color: var(--color-primary); }
.input-unit   { font-size: 0.875rem; font-weight: 600; color: var(--color-text-secondary); padding-right: 0.25rem; }
.form-error   { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; }
.form-success { background: var(--color-success-light); color: var(--color-success); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; text-align: center; }
</style>
