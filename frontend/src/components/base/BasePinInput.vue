<template>
  <div class="pin">
    <input
      v-for="(_, i) in length"
      :key="i"
      :ref="el => { if (el) inputs[i] = el as HTMLInputElement }"
      type="password"
      inputmode="numeric"
      maxlength="1"
      :value="digits[i]"
      :class="['pin__cell', { 'pin__cell--filled': digits[i], 'pin__cell--error': error }]"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @paste="onPaste"
    />
  </div>
  <p v-if="error" class="pin__error">{{ error }}</p>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  length?: number
  error?: string
}>(), { length: 6 })

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const inputs = ref<HTMLInputElement[]>([])
const digits = ref<string[]>(Array(props.length).fill(''))

watch(() => props.modelValue, v => {
  const chars = v.split('')
  digits.value = Array(props.length).fill('').map((_, i) => chars[i] || '')
})

function onInput(i: number, e: Event) {
  const val = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(-1)
  digits.value[i] = val
  emit('update:modelValue', digits.value.join(''))
  if (val && i < props.length - 1) inputs.value[i + 1]?.focus()
}

function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !digits.value[i] && i > 0) {
    digits.value[i - 1] = ''
    inputs.value[i - 1]?.focus()
    emit('update:modelValue', digits.value.join(''))
  }
}

function onPaste(e: ClipboardEvent) {
  const text = e.clipboardData?.getData('text').replace(/\D/g, '').slice(0, props.length) || ''
  text.split('').forEach((ch, i) => { digits.value[i] = ch })
  emit('update:modelValue', digits.value.join(''))
  inputs.value[Math.min(text.length, props.length - 1)]?.focus()
  e.preventDefault()
}

function focus() { inputs.value[0]?.focus() }
defineExpose({ focus })
</script>

<style scoped>
.pin { display: flex; gap: 0.625rem; justify-content: center; }

.pin__cell {
  width: 48px; height: 56px;
  text-align: center;
  font-size: 1.5rem;
  font-weight: 700;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-secondary);
  color: var(--color-text);
  transition: all var(--transition);
  outline: none;
  -webkit-text-security: disc;
}
.pin__cell:focus         { border-color: var(--color-primary); background: var(--color-white); box-shadow: 0 0 0 3px var(--color-primary-light); }
.pin__cell--filled       { background: var(--color-white); border-color: var(--color-primary); }
.pin__cell--error        { border-color: var(--color-danger); }
.pin__cell--error:focus  { box-shadow: 0 0 0 3px var(--color-danger-light); }

.pin__error { text-align: center; font-size: 0.8125rem; color: var(--color-danger); margin-top: 0.5rem; }
</style>
