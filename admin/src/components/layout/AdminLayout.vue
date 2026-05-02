<template>
  <div class="admin-shell">
    <AdminSidebar />
    <div class="admin-main">
      <AdminHeader :title="title" />
      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import AdminSidebar from './AdminSidebar.vue'
import AdminHeader from './AdminHeader.vue'

defineProps<{ title?: string }>()
</script>

<style scoped>
.admin-shell { display: flex; min-height: 100vh; }
.admin-main  { margin-left: var(--sidebar-width); flex: 1; min-width: 0; display: flex; flex-direction: column; }
.admin-content { padding: 1.5rem; flex: 1; }
</style>
