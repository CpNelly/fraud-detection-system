<template>
  <button
    v-bind="$attrs"
    :type="type"
    :disabled="disabled || loading"
    :class="['btn', `btn--${variant}`, `btn--${size}`, { 'btn--full': fullWidth }]"
  >
    <BaseSpinner v-if="loading" size="sm" :color="variant === 'primary' || variant === 'danger' || variant === 'success' ? 'white' : 'primary'" />
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
import BaseSpinner from './BaseSpinner.vue'

withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
}>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  loading: false,
  disabled: false,
  fullWidth: false,
})
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition);
  white-space: nowrap;
  outline: none;
}
.btn:focus-visible { box-shadow: 0 0 0 3px var(--color-primary-light); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn--full { width: 100%; }

/* Sizes */
.btn--sm { padding: 0.375rem 0.875rem; font-size: 0.8125rem; }
.btn--md { padding: 0.688rem 1.375rem; font-size: 0.9375rem; }
.btn--lg { padding: 0.875rem 1.75rem;  font-size: 1rem; }

/* Variants */
.btn--primary { background: var(--color-primary); color: var(--color-white); }
.btn--primary:hover:not(:disabled) { background: var(--color-primary-hover); }

.btn--secondary { background: transparent; color: var(--color-primary); border: 1.5px solid var(--color-primary); }
.btn--secondary:hover:not(:disabled) { background: var(--color-primary-light); }

.btn--danger { background: var(--color-danger); color: var(--color-white); }
.btn--danger:hover:not(:disabled) { background: #b91c1c; }

.btn--success { background: var(--color-success); color: var(--color-white); }
.btn--success:hover:not(:disabled) { background: #046c4e; }

.btn--ghost { background: transparent; color: var(--color-text-secondary); }
.btn--ghost:hover:not(:disabled) { background: var(--color-bg); color: var(--color-text); }
</style>
