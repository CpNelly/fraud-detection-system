<template>
  <AppLayout title="Verify Transaction" :show-back="false" :show-nav="false">
    <div class="otp-page">
      <div class="otp-page__icon">
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
      </div>
      <h2 class="otp-page__title">Security Verification</h2>
      <p class="otp-page__sub">
        A 6-digit code has been sent to your registered contact.
        Enter it below to complete your transaction.
      </p>

      <div class="otp-page__input">
        <label class="field-label">Enter OTP</label>
        <BaseOtpInput v-model="otp" :error="otpError" />
      </div>

      <div class="otp-page__timer">
        <span v-if="timeLeft > 0">Code expires in <strong>{{ formatTime(timeLeft) }}</strong></span>
        <span v-else class="expired">Code expired</span>
      </div>

      <div class="otp-page__actions">
        <BaseButton :loading="loading" :full-width="true" size="lg" @click="handleVerify">Verify & Complete</BaseButton>
        <BaseButton variant="ghost" :full-width="true" :disabled="timeLeft > 0" @click="resendOtp">
          {{ timeLeft > 0 ? `Resend in ${formatTime(timeLeft)}` : 'Resend Code' }}
        </BaseButton>
      </div>

      <div v-if="error" class="form-error">{{ error }}</div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTransactionStore } from '@/stores/transactions'
import { useAuthStore } from '@/stores/auth'
import type { TxStatusData } from '@/stores/transactions'
import AppLayout from '@/components/layout/AppLayout.vue'
import BaseOtpInput from '@/components/base/BaseOtpInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const route  = useRoute()
const router = useRouter()
const txStore = useTransactionStore()
const auth    = useAuthStore()

const otp      = ref('')
const otpError = ref('')
const error    = ref('')
const loading  = ref(false)
const timeLeft = ref(300) // 5 minutes
let timer: ReturnType<typeof setInterval>

onMounted(() => {
  timer = setInterval(() => { if (timeLeft.value > 0) timeLeft.value-- }, 1000)
})
onUnmounted(() => clearInterval(timer))

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

async function handleVerify() {
  otpError.value = ''
  error.value = ''
  if (otp.value.length !== 6) { otpError.value = 'Enter all 6 digits'; return }
  loading.value = true
  try {
    const result = await txStore.verifyOtp({ transactionId: String(route.query.txId), otp: otp.value })
    await auth.fetchUser()
    if (result) {
      const type = (result.type ?? route.query.type ?? 'send') as TxStatusData['type']
      txStore.txStatus = {
        type,
        amount: result.amount ?? Number(route.query.amount ?? 0),
        transactionId: result.transactionId,
        recipientPhone: result.recipientPhone,
        recipientName: result.recipientName,
        newBalance: result.newBalance,
      }
    }
    router.push({ name: 'status' })
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Verification failed. Please try again.'
    otp.value = ''
  } finally {
    loading.value = false
  }
}

function resendOtp() {
  timeLeft.value = 300
  otp.value = ''
  error.value = ''
}
</script>

<style scoped>
.otp-page { display: flex; flex-direction: column; align-items: center; gap: 1.5rem; padding-top: 2rem; text-align: center; }
.otp-page__icon { width: 80px; height: 80px; background: var(--color-primary-light); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; color: var(--color-primary); }
.otp-page__title { font-size: 1.375rem; font-weight: 800; }
.otp-page__sub   { color: var(--color-text-secondary); font-size: 0.9375rem; max-width: 300px; line-height: 1.6; }
.otp-page__input { width: 100%; display: flex; flex-direction: column; gap: 0.5rem; align-items: center; }
.field-label     { font-size: 0.875rem; font-weight: 600; }
.otp-page__timer { font-size: 0.875rem; color: var(--color-text-secondary); }
.expired         { color: var(--color-danger); font-weight: 600; }
.otp-page__actions { width: 100%; display: flex; flex-direction: column; gap: 0.625rem; }
.form-error { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; width: 100%; }
</style>
