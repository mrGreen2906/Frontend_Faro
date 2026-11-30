<script setup>
// Banner con le due caselle obbligatorie (posizione e messaggi Tandem). Si apre con askConsents().
import { ref, watch, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { consentOpen, privacyOpen, answerConsents, openPrivacy } from '../states/dialogs.js'
import { t } from '../i18n/index.js'

const location = ref(false)
const tandem = ref(false)
const locBox = ref(null)
const bothChecked = computed(() => location.value && tandem.value)
let opener = null

watch(consentOpen, async (open) => {
  if (open) {
    opener = document.activeElement
    location.value = tandem.value = false
    await nextTick()
    locBox.value?.focus()
  } else if (opener && opener.focus) {
    opener.focus()
  }
})

// Esc annulla; se è aperta l'informativa chiude solo quella (ci pensa PrivacyModal)
function onKey(e) {
  if (e.key === 'Escape' && consentOpen.value && !privacyOpen.value) answerConsents(false)
}
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="consentOpen" id="consent-banner" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
       role="dialog" aria-modal="true" aria-labelledby="consent-title">
    <div class="glass-panel w-full max-w-md rounded-3xl p-5 space-y-3 shadow-panelShadow">
      <div>
        <h2 id="consent-title" class="text-lg font-black text-white">{{ t('cons.title') }}</h2>
        <p class="text-xs text-gray-300 leading-snug">{{ t('cons.text') }}</p>
      </div>

      <label class="flex items-center gap-3 glass-card p-3 rounded-2xl cursor-pointer">
        <div class="relative">
          <input ref="locBox" v-model="location" type="checkbox" class="sr-only peer">
          <div class="consent-box w-6 h-6 rounded-lg bg-gray-900 border border-gray-600 peer-checked:bg-faro-blue peer-checked:border-faro-accent flex items-center justify-center transition">
            <i class="fa-solid fa-check text-xs text-white" aria-hidden="true"></i>
          </div>
        </div>
        <span class="text-xs text-gray-200 leading-snug">{{ t('cons.location') }}</span>
      </label>

      <label class="flex items-center gap-3 glass-card p-3 rounded-2xl cursor-pointer">
        <div class="relative">
          <input v-model="tandem" type="checkbox" class="sr-only peer">
          <div class="consent-box w-6 h-6 rounded-lg bg-gray-900 border border-gray-600 peer-checked:bg-faro-blue peer-checked:border-faro-accent flex items-center justify-center transition">
            <i class="fa-solid fa-check text-xs text-white" aria-hidden="true"></i>
          </div>
        </div>
        <span class="text-xs text-gray-200 leading-snug">{{ t('cons.tandem') }}</span>
      </label>

      <button type="button" class="text-xs text-faro-accent underline py-1" @click="openPrivacy">{{ t('cons.read') }}</button>

      <div class="flex items-center gap-3">
        <button type="button" class="flex-1 glass-card rounded-full py-2.5 text-sm font-semibold text-white" @click="answerConsents(false)">{{ t('cons.cancel') }}</button>
        <button type="button" :disabled="!bothChecked" class="flex-1 btn-blue text-white font-bold py-2.5 rounded-full text-sm shadow-glowBlue disabled:opacity-40 disabled:cursor-not-allowed" @click="answerConsents(true)">{{ t('cons.accept') }}</button>
      </div>
    </div>
  </div>
</template>
