<template>
  <div :class="['fraud-card', canOverride ? 'fraud-card--warn' : 'fraud-card--hard']">
    <!-- Icon -->
    <div class="fraud-card__icon">
      <svg v-if="!canOverride" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
      </svg>
      <svg v-else width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
      </svg>
    </div>

    <!-- Body -->
    <div class="fraud-card__body">
      <p class="fraud-card__title">{{ message }}</p>
      <p class="fraud-card__detail">{{ detail }}</p>

      <!-- Per-rule breakdown if multiple rules triggered -->
      <ul v-if="rulesBreached.length > 1" class="fraud-card__rules">
        <li v-for="r in rulesBreached" :key="r.rule">{{ r.message }}</li>
      </ul>

      <!-- Actions -->
      <div class="fraud-card__actions">
        <button class="fraud-card__cancel" @click="$emit('cancel')">Cancel</button>
        <button
          v-if="canOverride"
          class="fraud-card__proceed"
          :disabled="loading"
          @click="$emit('proceed')"
        >
          <span v-if="loading">Processing…</span>
          <span v-else>Proceed anyway</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RuleBreached } from '@/stores/transactions'

defineProps<{
  message: string
  detail: string
  rulesBreached: RuleBreached[]
  canOverride: boolean
  loading?: boolean
}>()

defineEmits<{
  cancel: []
  proceed: []
}>()
</script>

<style scoped>
.fraud-card {
  border-radius: var(--radius-lg);
  padding: 1rem 1.125rem;
  display: flex;
  gap: 0.875rem;
  align-items: flex-start;
}
.fraud-card--hard {
  background: var(--color-danger-light);
  border: 1px solid var(--color-danger);
  color: var(--color-danger-dark, #7f1d1d);
}
.fraud-card--warn {
  background: var(--color-warning-light);
  border: 1px solid var(--color-warning);
  color: var(--color-warning-dark, #78350f);
}

.fraud-card__icon {
  flex-shrink: 0;
  margin-top: 0.125rem;
}
.fraud-card--hard .fraud-card__icon { color: var(--color-danger); }
.fraud-card--warn .fraud-card__icon { color: var(--color-warning); }

.fraud-card__body { flex: 1; min-width: 0; }

.fraud-card__title {
  font-size: 0.9375rem;
  font-weight: 700;
  margin-bottom: 0.375rem;
  line-height: 1.3;
}
.fraud-card__detail {
  font-size: 0.8125rem;
  line-height: 1.5;
  opacity: 0.9;
}

.fraud-card__rules {
  margin-top: 0.625rem;
  padding-left: 1.125rem;
  font-size: 0.8125rem;
  opacity: 0.85;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.fraud-card__actions {
  display: flex;
  gap: 0.625rem;
  margin-top: 1rem;
}

.fraud-card__cancel {
  flex: 1;
  padding: 0.625rem;
  border-radius: var(--radius-md);
  border: 1px solid currentColor;
  background: transparent;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  opacity: 0.8;
}
.fraud-card__cancel:hover { opacity: 1; }

.fraud-card__proceed {
  flex: 1;
  padding: 0.625rem;
  border-radius: var(--radius-md);
  border: none;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  background: var(--color-warning);
  color: white;
}
.fraud-card__proceed:hover { filter: brightness(0.92); }
.fraud-card__proceed:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
