<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="$emit('update:modelValue', false)">
        <div class="modal" role="dialog" :aria-label="title">
          <div class="modal__header">
            <h3 class="modal__title">{{ title }}</h3>
            <button class="modal__close" @click="$emit('update:modelValue', false)" aria-label="Close">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="modal__body"><slot /></div>
          <div v-if="$slots.footer" class="modal__footer"><slot name="footer" /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean; title?: string }>()
defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()
</script>

<style scoped>
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex; align-items: flex-end; justify-content: center;
  z-index: 999;
  padding: 0;
}
.modal {
  width: 100%; max-width: 430px;
  background: var(--color-white);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  overflow: hidden;
}
.modal__header { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.25rem 0.75rem; }
.modal__title  { font-size: 1.0625rem; font-weight: 700; }
.modal__close  { background: none; border: none; cursor: pointer; color: var(--color-text-secondary); border-radius: var(--radius-sm); padding: 0.25rem; }
.modal__close:hover { color: var(--color-text); background: var(--color-bg); }
.modal__body   { padding: 0.5rem 1.25rem 1.25rem; }
.modal__footer { padding: 1rem 1.25rem; border-top: 1px solid var(--color-border); display: flex; gap: 0.75rem; }

.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: translateY(100%); }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
