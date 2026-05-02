<template>
  <div class="auth-page">
    <div class="auth-page__hero">
      <div class="auth-page__logo">SP</div>
      <h1 class="auth-page__brand">SecurePay</h1>
      <p class="auth-page__tagline">Mobile money you can trust</p>
    </div>

    <div class="auth-page__form">
      <h2 class="auth-page__title">Welcome back</h2>
      <p class="auth-page__sub">Sign in to your account</p>

      <form @submit.prevent="handleLogin">
        <div class="form-stack">
          <BaseInput v-model="form.phoneNumber" label="Phone number" type="tel"
            placeholder="e.g. 677000000" :error="errors.phoneNumber">
            <template #prefix>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </template>
          </BaseInput>

          <div>
            <label class="field-label">PIN</label>
            <BasePinInput v-model="form.pin" :length="6" :error="errors.pin" />
          </div>

          <p v-if="authError" class="form-error">{{ authError }}</p>

          <BaseButton type="submit" :loading="loading" :full-width="true" size="lg">Sign in</BaseButton>
        </div>
      </form>

      <p class="auth-page__switch">
        Don't have an account?
        <RouterLink to="/register" class="link">Create one</RouterLink>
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

const form = reactive({ phoneNumber: '', pin: '' })
const errors = reactive({ phoneNumber: '', pin: '' })
const authError = ref('')
const loading = ref(false)

function validate() {
  errors.phoneNumber = form.phoneNumber.trim() ? '' : 'Phone number is required'
  errors.pin = form.pin.length === 6 ? '' : 'Enter your 6-digit PIN'
  return !errors.phoneNumber && !errors.pin
}

async function handleLogin() {
  authError.value = ''
  if (!validate()) return
  loading.value = true
  try {
    await auth.login(form.phoneNumber.trim(), form.pin)
    router.push('/dashboard')
  } catch (e: any) {
    authError.value = e.response?.data?.message || 'Login failed. Please try again.'
    form.pin = ''
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page { min-height: 100vh; display: flex; flex-direction: column; background: var(--color-white); max-width: 430px; width: 100%; box-shadow: 0 0 40px rgba(0,0,0,0.08); }

.auth-page__hero { background: linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%); padding: 3rem 2rem 2.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
.auth-page__logo { width: 64px; height: 64px; background: rgba(255,255,255,0.2); border-radius: var(--radius-xl); display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1.5rem; color: white; }
.auth-page__brand   { color: white; font-size: 1.75rem; font-weight: 800; }
.auth-page__tagline { color: rgba(255,255,255,0.75); font-size: 0.875rem; }

.auth-page__form { flex: 1; padding: 2rem 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }
.auth-page__title { font-size: 1.375rem; font-weight: 800; }
.auth-page__sub   { color: var(--color-text-secondary); margin-top: -0.75rem; }
.auth-page__switch { text-align: center; font-size: 0.875rem; color: var(--color-text-secondary); padding-top: 1rem; }

.form-stack { display: flex; flex-direction: column; gap: 1.125rem; }
.field-label { display: block; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }
.form-error { background: var(--color-danger-light); color: var(--color-danger); padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; text-align: center; }
.link { color: var(--color-primary); font-weight: 600; }
</style>
