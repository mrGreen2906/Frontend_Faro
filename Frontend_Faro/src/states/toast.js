// Messaggi brevi in basso (toast). <ToastHost /> in App.vue li mostra.
import { ref } from 'vue'
import { a11yOn } from './a11y.js'

export const toasts = ref([])
let nextId = 0

export function showToast(message) {
  const id = nextId++
  toasts.value.push({ id, message })
  // WCAG 2.2.1: in modalità accessibile il messaggio resta più a lungo
  setTimeout(() => { toasts.value = toasts.value.filter(x => x.id !== id) }, a11yOn.value ? 8000 : 2500)
}
