<template>
  <aside class="sidebar">
    <div class="sidebar__brand">
      <div class="sidebar__logo">SP</div>
      <div>
        <p class="sidebar__name">SecurePay</p>
        <p class="sidebar__role">Admin Panel</p>
      </div>
    </div>

    <nav class="sidebar__nav">
      <RouterLink v-for="item in navItems" :key="item.to" :to="item.to"
        :class="['nav-item', { 'nav-item--active': route.path === item.to }]">
        <component :is="item.icon" class="nav-item__icon" />
        <span>{{ item.label }}</span>
        <span v-if="item.badge" class="nav-item__badge">{{ item.badge }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__footer">
      <button class="nav-item nav-item--logout" @click="handleLogout">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
        <span>Sign out</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { defineComponent, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route  = useRoute()
const router = useRouter()

const Icon = (paths: string[]) => defineComponent({
  render: () => h('svg', { width: 18, height: 18, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
    paths.map(d => h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d }))
  )
})

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard',  icon: Icon(['M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6']) },
  { to: '/admin/alerts',    label: 'Fraud Alerts', icon: Icon(['M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z']) },
  { to: '/admin/analytics', label: 'Analytics',  icon: Icon(['M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z']) },
  { to: '/admin/users',     label: 'Users',      icon: Icon(['M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z']) },
  { to: '/admin/rules',     label: 'Fraud Rules', icon: Icon(['M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z', 'M15 12a3 3 0 11-6 0 3 3 0 016 0z']) },
  { to: '/admin/replay',    label: 'Replay',     icon: Icon(['M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z', 'M21 12a9 9 0 11-18 0 9 9 0 0118 0z']) },
  { to: '/admin/models',    label: 'Models',     icon: Icon(['M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z']) },
]

function handleLogout() {
  localStorage.removeItem('adminToken')
  router.push('/admin/login')
}
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--color-white);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0; left: 0;
  z-index: 30;
}

.sidebar__brand { display: flex; align-items: center; gap: 0.75rem; padding: 1.25rem 1rem; border-bottom: 1px solid var(--color-border); }
.sidebar__logo  { width: 36px; height: 36px; background: var(--color-primary); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-weight: 800; color: white; font-size: 0.875rem; flex-shrink: 0; }
.sidebar__name  { font-weight: 700; font-size: 0.9375rem; line-height: 1.2; }
.sidebar__role  { font-size: 0.75rem; color: var(--color-text-secondary); }

.sidebar__nav { flex: 1; padding: 0.75rem 0.625rem; display: flex; flex-direction: column; gap: 0.125rem; overflow-y: auto; }

.nav-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 0.875rem; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 500; color: var(--color-text-secondary); transition: all var(--transition); border: none; background: none; cursor: pointer; width: 100%; text-align: left; }
.nav-item:hover      { background: var(--color-bg); color: var(--color-text); }
.nav-item--active    { background: var(--color-primary-light); color: var(--color-primary); font-weight: 600; }
.nav-item--logout    { color: var(--color-danger); }
.nav-item--logout:hover { background: var(--color-danger-light); }
.nav-item__badge     { margin-left: auto; background: var(--color-danger); color: white; font-size: 0.6875rem; font-weight: 700; padding: 0.125rem 0.5rem; border-radius: var(--radius-full); }

.sidebar__footer { padding: 0.75rem 0.625rem; border-top: 1px solid var(--color-border); }
</style>
