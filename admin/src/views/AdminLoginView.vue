<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-card__brand">
        <div class="login-card__logo">SP</div>
        <div>
          <p class="login-card__name">SecurePay</p>
          <p class="login-card__role">Admin Panel</p>
        </div>
      </div>

      <div class="login-card__body">
        <h1 class="login-card__title">Sign in</h1>
        <p class="login-card__sub">Enter your admin credentials to continue.</p>

        <form class="login-form" @submit.prevent="handleLogin">
          <BaseInput
            v-model="phoneNumber"
            label="Phone Number"
            placeholder="+237 6XX XXX XXX"
            type="tel"
            :error="errors.phoneNumber"
          />

          <BaseInput
            v-model="pin"
            label="PIN"
            placeholder="Enter your PIN"
            type="password"
            :error="errors.pin"
          />

          <div v-if="loginError" class="login-error">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ loginError }}
          </div>

          <BaseButton type="submit" :loading="loading" :full-width="true" size="lg">
            Sign In
          </BaseButton>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminAuthStore } from '@/stores/auth'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const router = useRouter()
const auth   = useAdminAuthStore()

const phoneNumber = ref('')
const pin         = ref('')
const loading     = ref(false)
const loginError  = ref('')
const errors      = reactive({ phoneNumber: '', pin: '' })

async function handleLogin() {
  errors.phoneNumber = ''
  errors.pin = ''
  loginError.value = ''

  if (!phoneNumber.value.trim()) {
    errors.phoneNumber = 'Phone number is required'
    return
  }

  if (!pin.value.trim()) {
    errors.pin = 'PIN is required'
    return
  }

  loading.value = true
  try {
    await auth.login(phoneNumber.value.trim(), pin.value)
    router.push('/admin/dashboard')
  } catch (e: any) {
    loginError.value = e.response?.data?.message || e.message || 'Login failed. Please try again.'
    pin.value = ''
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.login-card {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  width: 100%;
  max-width: 420px;
  overflow: hidden;
}

.login-card__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg-secondary);
}

.login-card__logo {
  width: 40px;
  height: 40px;
  background: var(--color-primary);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  color: white;
  font-size: 0.9375rem;
  flex-shrink: 0;
}

.login-card__name { font-weight: 700; font-size: 1rem; line-height: 1.2; }
.login-card__role { font-size: 0.75rem; color: var(--color-text-secondary); }

.login-card__body  { padding: 1.75rem 1.5rem; }
.login-card__title { font-size: 1.375rem; font-weight: 800; margin-bottom: 0.25rem; }
.login-card__sub   { color: var(--color-text-secondary); font-size: 0.875rem; margin-bottom: 1.5rem; }

.login-form { display: flex; flex-direction: column; gap: 1.25rem; }

.login-error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--color-danger-light);
  color: var(--color-danger);
  padding: 0.625rem 0.875rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
}
</style>
