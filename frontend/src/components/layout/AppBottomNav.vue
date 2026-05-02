<template>
  <nav class="bottom-nav">
    <RouterLink v-for="item in items" :key="item.to" :to="item.to" class="bottom-nav__item" :class="{ 'bottom-nav__item--active': route.path === item.to }">
      <component :is="item.icon" class="bottom-nav__icon" />
      <span class="bottom-nav__label">{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { defineComponent, h } from 'vue'

const route = useRoute()

const Icon = (paths: string[]) => defineComponent({
  render: () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
    paths.map(d => h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d }))
  )
})

const items = [
  { to: '/dashboard', label: 'Home',    icon: Icon(['M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6']) },
  { to: '/send',      label: 'Send',    icon: Icon(['M12 19l9 2-9-18-9 18 9-2zm0 0v-8']) },
  { to: '/history',   label: 'History', icon: Icon(['M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z']) },
  { to: '/profile',   label: 'Profile', icon: Icon(['M16 7a4 4 0 11-8 0 4 4 0 018 0z', 'M12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z']) },
]
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 430px;
  height: 68px;
  background: var(--color-white);
  border-top: 1px solid var(--color-border);
  display: flex;
  z-index: 20;
}
.bottom-nav__item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  color: var(--color-text-light);
  transition: color var(--transition);
  padding: 0.5rem 0;
}
.bottom-nav__item--active { color: var(--color-primary); }
.bottom-nav__item:hover   { color: var(--color-primary); }
.bottom-nav__label { font-size: 0.6875rem; font-weight: 600; }
</style>
