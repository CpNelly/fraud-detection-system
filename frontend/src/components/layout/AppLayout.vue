<template>
  <div class="app-shell">
    <AppHeader :title="title" :show-back="showBack" :show-balance="showBalance" />
    <main class="app-main" :style="{ paddingBottom: showNav ? '72px' : '1.5rem' }">
      <slot />
    </main>
    <AppBottomNav v-if="showNav" />
  </div>
</template>

<script setup lang="ts">
import AppHeader from './AppHeader.vue'
import AppBottomNav from './AppBottomNav.vue'

withDefaults(defineProps<{
  title?: string
  showBack?: boolean
  showBalance?: boolean
  showNav?: boolean
}>(), { showNav: true, showBack: false, showBalance: false })
</script>

<style scoped>
.app-main { padding: 0 1rem 1.5rem; min-height: calc(100vh - 60px); }
</style>
