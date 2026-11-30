<script setup>
// Schermata di caricamento col faro animato: solo al primo accesso della sessione
import { ref } from 'vue'
import { a11yOn } from '../states/a11y.js'
import { t } from '../i18n/index.js'

let seen = false
try { seen = sessionStorage.getItem('faro_loader_seen') === '1' } catch (e) {}

// In modalità accessibile niente animazione
const visible = ref(!seen && !a11yOn.value)
const fading = ref(false)

if (visible.value) {
  try { sessionStorage.setItem('faro_loader_seen', '1') } catch (e) {}
  setTimeout(close, 2500)   // si chiude da sola dopo 2,5 secondi
}

function close() {
  fading.value = true
  setTimeout(() => { visible.value = false }, 500)
}
</script>

<template>
  <div v-if="visible" class="fixed inset-0 z-[100] bg-[#030712] flex flex-col items-center justify-center transition-opacity duration-500"
       :style="{ opacity: fading ? 0 : 1 }">
    <div class="relative w-80 h-96 flex flex-col items-center justify-center lighthouse">
      <div class="flare"></div>
      <div class="beam"></div>
      <svg viewBox="0 0 200 320" class="w-full h-full relative z-10 drop-shadow-[0_0_20px_rgba(0,240,255,0.3)]" aria-hidden="true">
        <defs>
          <radialGradient id="glowLamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="40%" stop-color="#00f0ff" />
            <stop offset="100%" stop-color="rgba(0,240,255,0)" />
          </radialGradient>
        </defs>
        <line x1="40" y1="290" x2="160" y2="290" stroke="#00f0ff" stroke-width="3" stroke-linecap="round" opacity="0.4"/>
        <polygon points="72,285 128,285 120,95 80,95" fill="none" stroke="#00f0ff" stroke-width="2.5" stroke-linejoin="round" opacity="0.9" />
        <line x1="77" y1="160" x2="123" y2="160" stroke="#00f0ff" stroke-width="1.5" opacity="0.5" />
        <line x1="74" y1="225" x2="126" y2="225" stroke="#00f0ff" stroke-width="1.5" opacity="0.5" />
        <circle cx="100" cy="125" r="2.5" fill="#00f0ff" opacity="0.8" />
        <circle cx="100" cy="190" r="2.5" fill="#00f0ff" opacity="0.8" />
        <circle cx="100" cy="255" r="2.5" fill="#00f0ff" opacity="0.8" />
        <line x1="68" y1="95" x2="132" y2="95" stroke="#00f0ff" stroke-width="3" stroke-linecap="round" />
        <rect x="80" y="55" width="40" height="40" fill="none" stroke="#00f0ff" stroke-width="2" rx="2" opacity="0.9" />
        <circle cx="100" cy="68" r="16" fill="url(#glowLamp)" />
        <circle cx="100" cy="68" r="5" fill="#ffffff" />
        <polygon points="76,55 124,55 100,32" fill="none" stroke="#00f0ff" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="100" cy="27" r="2" fill="#00f0ff" />
      </svg>
    </div>
    <div class="mt-6 text-center space-y-2 z-30">
      <h2 class="text-2xl font-black text-white tracking-widest">FARO</h2>
      <p class="text-xs text-faro-accent animate-pulse font-medium tracking-wider">{{ t('loader.sync') }}</p>
      <button type="button" class="mt-4 px-5 py-2 rounded-full border border-faro-accent/40 text-xs text-gray-300 hover:text-white hover:bg-faro-accent/20 transition" @click="close">
        {{ t('loader.close') }}
      </button>
    </div>
  </div>
</template>
