<template>
  <div :class="['card', `card--${variant}`, { 'card--clickable': clickable }]" v-bind="$attrs">
    <div v-if="$slots.header" class="card__header">
      <slot name="header" />
    </div>
    <div class="card__body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="card__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'default' | 'flat' | 'outlined'
  clickable?: boolean
}>(), { variant: 'default', clickable: false })
</script>

<style scoped>
.card { border-radius: var(--radius-lg); overflow: hidden; background: var(--color-white); }
.card--default  { box-shadow: var(--shadow-sm); }
.card--flat     { background: var(--color-bg-secondary); }
.card--outlined { border: 1.5px solid var(--color-border); }
.card--clickable { cursor: pointer; transition: box-shadow var(--transition), transform var(--transition); }
.card--clickable:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }

.card__header { padding: 1rem 1.25rem; border-bottom: 1px solid var(--color-border); font-weight: 600; }
.card__body   { padding: 1.25rem; }
.card__footer { padding: 0.875rem 1.25rem; border-top: 1px solid var(--color-border); background: var(--color-bg-secondary); }
</style>
