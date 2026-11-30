<script setup>
// Pulsante "Accedi con Google" (slide Authentication: initialize() + renderButton()).
// Quando Google restituisce l'ID token lo mandiamo al backend e avvisiamo la pagina con gli eventi:
//   @success (risposta del backend)   @error (risposta di errore)
import { ref, onMounted } from 'vue'
import { GOOGLE_CLIENT_ID } from '../config.js'
import { api } from '../api.js'

const props = defineProps({
  text: { type: String, default: 'continue_with' },   // signin_with | signup_with | continue_with
  getNickname: Function                                 // (solo registrazione) nickname già scritto nel form
})
const emit = defineEmits(['success', 'error'])
const box = ref(null)

async function onCredential(response) {
  if (!response.credential) {
    emit('error', { ok: false, status: 400, code: 'INVALID_GOOGLE_TOKEN' })
    return
  }
  const nick = props.getNickname ? props.getNickname() : undefined
  const res = await api.google(response.credential, nick)
  if (res.ok) emit('success', res)
  else emit('error', res)
}

// Lo script di Google si carica in modo asincrono: aspettiamo che sia pronto (max 5 secondi)
function waitForGoogle() {
  return new Promise((resolve) => {
    let tries = 0
    const timer = setInterval(() => {
      tries++
      if (window.google?.accounts?.id) { clearInterval(timer); resolve(true) }
      else if (tries > 50) { clearInterval(timer); resolve(false) }
    }, 100)
  })
}

onMounted(async () => {
  if (!(await waitForGoogle())) {
    emit('error', { ok: false, status: 0, code: 'NETWORK' })
    return
  }
  window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onCredential })
  window.google.accounts.id.renderButton(box.value, {
    text: props.text, size: 'large', theme: 'outline', shape: 'pill', width: 280
  })
})
</script>

<template>
  <div ref="box" class="flex justify-center min-h-[44px]" style="color-scheme: light"></div>
</template>
