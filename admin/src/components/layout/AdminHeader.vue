<template>
  <header class="admin-header">
    <div class="admin-header__left">
      <h1 class="admin-header__title">{{ title }}</h1>
    </div>
    <div class="admin-header__right">
      <div class="admin-header__status">
        <span class="status-dot" />
        System Online
      </div>
      <div class="admin-header__user">
        <div class="admin-header__avatar">A</div>
        <span class="admin-header__name">Admin</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<style scoped>
.admin-header {
  height: 60px;
  background: var(--color-white);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  position: sticky;
  top: 0;
  z-index: 20;
}
.admin-header__title { font-size: 1.0625rem; font-weight: 700; }
.admin-header__right { display: flex; align-items: center; gap: 1.25rem; }
.admin-header__status { display: flex; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: var(--color-text-secondary); }
.status-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-success); }
.admin-header__user   { display: flex; align-items: center; gap: 0.5rem; }
.admin-header__avatar { width: 32px; height: 32px; background: var(--color-primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.875rem; }
.admin-header__name   { font-size: 0.875rem; font-weight: 600; }
</style>
