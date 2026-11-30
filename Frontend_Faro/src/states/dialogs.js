// Stato dei due pannelli sopra la pagina: informativa privacy e banner dei consensi
import { ref } from 'vue'

export const privacyOpen = ref(false)
export const consentOpen = ref(false)
let consentsGiven = false     // una volta dati, nella stessa visita non si richiedono più
let resolver = null

export function openPrivacy() { privacyOpen.value = true }
export function closePrivacy() { privacyOpen.value = false }

// askConsents() restituisce una Promise: true = consensi dati, false = annullato
export function askConsents() {
  if (consentsGiven) return Promise.resolve(true)
  consentOpen.value = true
  return new Promise((resolve) => { resolver = resolve })
}

export function answerConsents(ok) {
  consentOpen.value = false
  if (ok) consentsGiven = true
  if (resolver) resolver(ok)
  resolver = null
}
