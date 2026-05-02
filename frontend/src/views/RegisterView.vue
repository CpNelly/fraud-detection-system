<template>
  <div class="auth-page">
    <div class="auth-page__hero">
      <div class="auth-page__logo">SP</div>
      <h1 class="auth-page__brand">SecurePay</h1>
      <p class="auth-page__tagline">Create your account</p>
    </div>

    <div class="auth-page__form">
      <h2 class="auth-page__title">Get started</h2>
      <p class="auth-page__sub">Fill in your details below</p>

      <form @submit.prevent="handleRegister">
        <div class="form-stack">
          <BaseInput v-model="form.fullName" label="Full name" placeholder="e.g. Jean Dupont" :error="errors.fullName">
            <template #prefix><svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg></template>
          </BaseInput>

          <BaseInput v-model="form.phoneNumber" label="Phone number" type="tel" placeholder="e.g. 677000000" :error="errors.phoneNumber">
            <template #prefix><svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg></template>
          </BaseInput>

          <BaseInput v-model="form.email" label="Email (optional)" type="email" placeholder="e.g. jean@email.com" :error="errors.email">
            <template #prefix><svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg></template>
          </BaseInput>

          <div>
            <label class="field-label">Create PIN <span class="field-hint">(6 digits)</span></label>
            <BasePinInput v-model="form.pin" :length="6" :error="errors.pin" />
          </div>

          <div>
            <label class="field-label">Confirm PIN</label>
            <BasePinInput v-model="form.confirmPin" :length="6" :error="errors.confirmPin" />
          </div>

          <p v-if="authError" class="form-error">{{ authError }}</p>
          <p v-if="success" class="form-success">{{ success }}</p>

          <BaseButton type="submit" :loading="loading" :full-width="true" size="lg">Create account</BaseButton>
        </div>
      </form>

      <p class="auth-page__switch">
        Already have an account?
        <RouterLink to="/login" class="link">Sign in</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BasePinInput from '@/components/base/BasePinInput.vue'

const router = useRouter()
const auth = useAuthStore()

const form = reactive({ fullName: '', phoneNumber: '', email: '', pin: '', confirmPin: '' })
const errors = reactive({ fullName: '', phoneNumber: '', email: '', pin: '', confirmPin: '' })
const authError = ref('')
const success = ref('')
const loading = ref(false)

function validate() {
  errors.fullName    = form.fullName.trim() ? '' : 'Full name is required'
  errors.phoneNumber = /^\+?[0-9]{9,15}$/.test(form.phoneNumber.trim()) ? '' : 'Enter a valid phone number'
  errors.email       = !form.email || /\S+@\S+\.\S+/.test(form.email) ? '' : 'Enter a valid email'
  errors.pin         = form.pin.length === 6 ? '' : 'PIN must be 6 digits'
  errors.confirmPin  = form.pin === form.confirmPin ? '' : 'PINs do not match'
  return Object.values(errors).every(e => !e)
}

async function handleRegister() {
  authError.value = ''
  success.value = ''
  if (!validate()) return
  loading.value = true
  try {
    await auth.register({ fullName: form.fullName, phoneNumber: form.phoneNumber, email: form.email, pin: form.pin })
    success.value = 'Account created! Redirecting to login...'
    setTimeout(() => router.push('/login'), 1500)
  } catch (e: any) {
    authError.value = e.response?.data?.message || 'Registration failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; flex-direction: column; background: var(--color-white); max-width: 430px; width: 100%; box-shadow: 0 0 40px rgba(0,0,0,0.08); }
.auth-page__hero { background: linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%); padding: 2.5rem 2rem 2rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
.auth-page__logo { width: 56px; height: 56px; background: rgba(255,255,255,0.2); border-radius: var(--radius-xl); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1.375rem; color: white; }
.auth-page__brand   { color: white; font-size: 1.5rem; font-weight: 800; }
.auth-page__tagline { color: rgba(255,255,255,0.75); font-size: 0.875rem; }
.auth-page__form  { flex: 1; padding: 1.75rem 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
.auth-page__title { font-size: 1.25rem; font-weight: 800; }
.auth-page__sub   { color: var(--color-text-secondary); margin-top: -0.5rem; }
.auth-page__switch { text-align: center; font-size: 0.875rem; color: var(--color-text-secondary); padding-top: 0.5rem; }
.form-stack  { display: flex; flex-direction: column; gap: 1rem; }
.field-label { display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }
.field-hint  { font-weight: 400; color: var(--color-text-secondary); font-size: 0.8125rem; }
.form-error  { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; text-align: center; }
.form-success { background: var(--color-success-light); color: var(--color-success); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; text-align: center; }
.link { color: var(--color-primary); font-weight: 600; }
</style>
