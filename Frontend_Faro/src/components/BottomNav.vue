<script setup>
// Barra in basso: Mappa / Avvisi / Tandem / Profilo (o Login se non sei entrato).
// Vive in App.vue e non si ricarica mai: per questo l'indicatore scivola da una scheda all'altra.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t } from '../i18n/index.js'
import { isLoggedIn } from '../states/loggedUser.js'

const route = useRoute()
const router = useRouter()

// "to" = dove porta la scheda. Mappa e Avvisi sono la stessa pagina (la vista cambia con #avvisi)
const items = computed(() => [
  { id: 'map',     to: { path: '/' },                    icon: 'fa-map',         label: 'nav.map' },
  { id: 'alerts',  to: { path: '/', hash: '#avvisi' },   icon: 'fa-volume-high', label: 'nav.alerts' },
  { id: 'tandem',  to: { path: '/tandem' },              icon: 'fa-users',       label: 'nav.tandem' },
  isLoggedIn()
    ? { id: 'profile', to: { path: '/profile' }, icon: 'fa-user',             label: 'nav.profile' }
    : { id: 'login',   to: { path: '/login' },   icon: 'fa-right-to-bracket', label: 'nav.login' }
])

const current = computed(() => {
  if (route.name === 'home') return route.hash === '#avvisi' ? 1 : 0
  if (route.name === 'tandem') return 2
  if (route.name === 'profile') return 3
  return -1   // es. /route: nessuna scheda attiva
})

function go(item) {
  router.push(item.to)
}
</script>

<template>
  <nav class="nav-bar glass-dock" :aria-label="t('nav.aria')">
    <div class="nav-track" :style="{ '--n': items.length }">
      <span class="nav-indicator" aria-hidden="true" :style="{ '--i': Math.max(current, 0), opacity: current < 0 ? 0 : 1 }"></span>
      <button v-for="(item, i) in items" :key="item.id" type="button" class="nav-item"
              :aria-current="i === current ? 'page' : undefined" @click="go(item)">
        <i class="fa-solid" :class="item.icon" aria-hidden="true"></i>
        <span class="nav-label">{{ t(item.label) }}</span>
      </button>
    </div>
  </nav>
</template>
