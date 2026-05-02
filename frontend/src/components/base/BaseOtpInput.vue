<template>
  <div class="otp">
    <input
      v-for="(_, i) in 6"
      :key="i"
      :ref="el => { if (el) inputs[i] = el as HTMLInputElement }"
      type="text"
      inputmode="numeric"
      maxlength="1"
      :value="digits[i]"
      :class="['otp__cell', { 'otp__cell--filled': digits[i], 'otp__cell--error': error }]"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @paste="onPaste"
    />
  </div>
  <p v-if="error" class="otp__error">{{ error }}</p>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ modelValue: string; error?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const inputs = ref<HTMLInputElement[]>([])
const digits = ref<string[]>(Array(6).fill(''))

watch(() => props.modelValue, v => {
  const chars = v.split('')
  digits.value = Array(6).fill('').map((_, i) => chars[i] || '')
})

function onInput(i: number, e: Event) {
  const val = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(-1)
  digits.value[i] = val
  emit('update:modelValue', digits.value.join(''))
  if (val && i < 5) inputs.value[i + 1]?.focus()
}

function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !digits.value[i] && i > 0) {
    digits.value[i - 1] = ''
    inputs.value[i - 1]?.focus()
    emit('update:modelValue', digits.value.join(''))
  }
}

function onPaste(e: ClipboardEvent) {
  const text = e.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) || ''
  text.split('').forEach((ch, i) => { digits.value[i] = ch })
  emit('update:modelValue', digits.value.join(''))
  inputs.value[Math.min(text.length, 5)]?.focus()
  e.preventDefault()
}

function focus() { inputs.value[0]?.focus() }
defineExpose({ focus })
</script>

<style scoped>
.otp { display: flex; gap: 0.5rem; justify-content: center; }
.otp__cell {
  width: 46px; height: 54px;
  text-align: center;
  font-size: 1.375rem;
  font-weight: 700;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-secondary);
  color: var(--color-text);
  outline: none;
  transition: all var(--transition);
}
.otp__cell:focus        { border-color: var(--color-primary); background: var(--color-white); box-shadow: 0 0 0 3px var(--color-primary-light); }
.otp__cell--filled      { background: var(--color-white); border-color: var(--color-primary); }
.otp__cell--error       { border-color: var(--color-danger); }
.otp__error { text-align: center; font-size: 0.8125rem; color: var(--color-danger); margin-top: 0.5rem; }
</style>
