<template>
  <span :class="['spinner', `spinner--${size}`, `spinner--${color}`]" role="status" aria-label="Loading" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
  color?: 'primary' | 'white' | 'secondary'
}>(), { size: 'md', color: 'primary' })
</script>

<style scoped>
.spinner {
  display: inline-block;
  border-radius: 50%;
  border-style: solid;
  border-color: transparent;
  animation: spin 0.7s linear infinite;
}
.spinner--sm { width: 14px; height: 14px; border-width: 2px; }
.spinner--md { width: 20px; height: 20px; border-width: 2.5px; }
.spinner--lg { width: 32px; height: 32px; border-width: 3px; }

.spinner--primary   { border-top-color: var(--color-primary); }
.spinner--white     { border-top-color: var(--color-white); }
.spinner--secondary { border-top-color: var(--color-text-secondary); }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
