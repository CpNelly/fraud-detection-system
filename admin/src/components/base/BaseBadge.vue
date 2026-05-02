<template>
  <span :class="['badge', `badge--${variant}`]">
    <slot />
  </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'secondary' | 'pending'
}>(), { variant: 'info' })
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.625rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.badge--success   { background: var(--color-success-light); color: var(--color-success); }
.badge--danger    { background: var(--color-danger-light);  color: var(--color-danger); }
.badge--warning   { background: var(--color-warning-light); color: var(--color-warning); }
.badge--info      { background: var(--color-info-light);    color: var(--color-info); }
.badge--secondary { background: var(--color-bg);            color: var(--color-text-secondary); }
.badge--pending   { background: #fef3c7;                    color: #92400e; }
</style>
