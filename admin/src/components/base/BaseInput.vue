<template>
  <div class="field">
    <label v-if="label" :for="id" class="field__label">{{ label }}</label>
    <div :class="['field__wrap', { 'field__wrap--error': error, 'field__wrap--disabled': disabled }]">
      <span v-if="$slots.prefix" class="field__icon field__icon--left">
        <slot name="prefix" />
      </span>
      <input
        :id="id"
        v-bind="$attrs"
        :type="inputType"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="['field__input', { 'field__input--padded-left': $slots.prefix, 'field__input--padded-right': type === 'password' || $slots.suffix }]"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button v-if="type === 'password'" type="button" class="field__icon field__icon--right field__toggle" @click="showPassword = !showPassword">
        <svg v-if="showPassword" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
        <svg v-else width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
      </button>
      <span v-else-if="$slots.suffix" class="field__icon field__icon--right">
        <slot name="suffix" />
      </span>
    </div>
    <p v-if="error" class="field__error">{{ error }}</p>
    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: string | number
  label?: string
  placeholder?: string
  type?: string
  error?: string
  hint?: string
  disabled?: boolean
  id?: string
}>(), { type: 'text', disabled: false, id: () => `input-${Math.random().toString(36).slice(2)}` })

defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const showPassword = ref(false)
const inputType = computed(() => props.type === 'password' && showPassword.value ? 'text' : props.type)
</script>

<style scoped>
.field { display: flex; flex-direction: column; gap: 0.375rem; }

.field__label { font-size: 0.875rem; font-weight: 600; color: var(--color-text); }

.field__wrap {
  display: flex;
  align-items: center;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-white);
  transition: border-color var(--transition);
  overflow: hidden;
}
.field__wrap:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
.field__wrap--error { border-color: var(--color-danger); }
.field__wrap--error:focus-within { box-shadow: 0 0 0 3px var(--color-danger-light); }
.field__wrap--disabled { opacity: 0.55; background: var(--color-bg); }

.field__input {
  flex: 1;
  border: none;
  outline: none;
  padding: 0.688rem 0.875rem;
  font-size: 0.9375rem;
  color: var(--color-text);
  background: transparent;
  width: 100%;
}
.field__input--padded-left  { padding-left: 0.5rem; }
.field__input--padded-right { padding-right: 0.5rem; }
.field__input::placeholder  { color: var(--color-text-light); }

.field__icon { display: flex; align-items: center; padding: 0 0.75rem; color: var(--color-text-secondary); }
.field__icon--left  { padding-right: 0; }
.field__icon--right { padding-left: 0; }
.field__toggle { background: none; border: none; cursor: pointer; }
.field__toggle:hover { color: var(--color-text); }

.field__error { font-size: 0.8125rem; color: var(--color-danger); }
.field__hint  { font-size: 0.8125rem; color: var(--color-text-secondary); }
</style>
