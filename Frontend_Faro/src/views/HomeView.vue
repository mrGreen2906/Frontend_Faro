<script setup>
// Home: mappa a tutto schermo (MU-Fig.3) e vista "Avvisi" (MU-Fig.7) sulla stessa pagina.
// La vista cambia con l'indirizzo "/" oppure "/#avvisi", così la mappa non si ricarica.
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { t } from '../i18n/index.js'
import { ROME_COORDS, HAZARDS, toLngLat } from '../data.js'
import { MAP_STYLE, applyFaroColors } from '../map-style.js'
import { addReport } from '../states/reports.js'
import { showToast } from '../states/toast.js'

const route = useRoute()
const router = useRouter()
const view = computed(() => (route.hash === '#avvisi' ? 'report' : 'home'))

const mapEl = ref(null)
let map = null
let observer = null

function addMarker(lngLat, className) {
  const el = document.createElement('div')
  el.className = className
  return new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(map)
}

onMounted(() => {
  map = new maplibregl.Map({
    container: mapEl.value,
    style: MAP_STYLE.styleUrl,
    center: toLngLat(ROME_COORDS),
    zoom: MAP_STYLE.zoom,
    attributionControl: false
  })
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left')

  // Dissolvenza all'apertura (si apre da sola dopo 2,5 s anche se la mappa non carica)
  mapEl.value.classList.add('map-fade')
  setTimeout(() => mapEl.value && mapEl.value.classList.add('map-ready'), 2500)

  // La mappa si adatta sempre alla grandezza del suo contenitore (senza, può restare alta 300px)
  observer = new ResizeObserver(() => map.resize())
  observer.observe(mapEl.value)

  map.on('load', () => {
    map.resize()
    mapEl.value.classList.add('map-ready')
    applyFaroColors(map)
    addMarker(toLngLat(ROME_COORDS), 'user-marker')
    HAZARDS.home.forEach(pos => addMarker(toLngLat(pos), 'hazard-marker'))
  })
  map.on('error', (e) => console.warn('Mappa:', e && e.error ? e.error.message : e))

  // Tornando da un'altra pagina si riparte dalla stessa inquadratura
  try {
    const cam = JSON.parse(sessionStorage.getItem('faro_cam'))
    if (cam) map.jumpTo(cam)
  } catch (e) {}
  map.on('moveend', () => {
    try { sessionStorage.setItem('faro_cam', JSON.stringify({ center: map.getCenter().toArray(), zoom: map.getZoom() })) } catch (e) {}
  })
})

onUnmounted(() => {
  if (observer) observer.disconnect()
  if (map) map.remove()
})

function recenter() {
  map.flyTo({ center: toLngLat(ROME_COORDS), zoom: MAP_STYLE.zoom })
  showToast(t('home.toast.recenter'))
}

/* ---------- Segnalazione (MU-Fig.7): un tocco la invia ---------- */
const CATEGORIES = [
  { id: 'lighting',   icon: 'fa-lightbulb',            color: 'bg-orange-400 text-gray-950' },
  { id: 'isolated',   icon: 'fa-road',                 color: 'bg-blue-500 text-white' },
  { id: 'harassment', icon: 'fa-triangle-exclamation', color: 'bg-faro-red text-white' },
  { id: 'other',      icon: 'fa-ellipsis',             color: 'bg-white text-gray-900' }
]

const detailsOpen = ref(false)
const details = ref('')
const detailsField = ref(null)
const sentTile = ref('')    // riquadro appena inviato (si illumina di verde)

async function toggleDetails() {
  detailsOpen.value = !detailsOpen.value
  if (detailsOpen.value) { await nextTick(); detailsField.value.focus() }
}

function sendReport(category) {
  sentTile.value = category
  setTimeout(() => { sentTile.value = '' }, 1800)

  // Nuovo marker vicino alla posizione dell'utente
  if (map && map.loaded()) {
    const jitter = () => (Math.random() - 0.5) * 0.0008
    addMarker(toLngLat([ROME_COORDS[0] + jitter(), ROME_COORDS[1] + jitter()]), 'hazard-marker')
  }
  addReport({ category, details: details.value })
  details.value = ''
  showToast(t('home.toast.sent', { type: t('report.' + category) }))
}
</script>

<template>
  <section class="w-full h-full relative flex flex-col">
    <!-- Mappa a schermo intero -->
    <!-- Contenitore a tutta altezza: il CSS di MapLibre cambia la posizione del div della mappa, per questo ce n'è uno dentro l'altro -->
    <div class="absolute inset-0 z-0">
      <div ref="mapEl" class="w-full h-full"></div>
    </div>
    <div class="map-glow" aria-hidden="true"></div>

    <!-- VISTA MAPPA: ricerca in alto -->
    <div class="view-panel relative z-10 pt-4 dock-width space-y-3 pointer-events-none" :class="{ 'is-hidden': view !== 'home' }">
      <div class="flex items-center gap-3 pointer-events-auto">
        <div class="flex-1 glass-panel rounded-full flex items-center px-5 py-3 shadow-panelShadow">
          <i class="fa-solid fa-magnifying-glass text-gray-400 text-base mr-3" aria-hidden="true"></i>
          <input type="text" :aria-label="t('home.search')" :placeholder="t('home.search')" @keydown.enter="router.push('/route')"
                 class="bg-transparent text-sm md:text-base text-white placeholder-gray-400 focus:outline-none w-full">
        </div>
        <button type="button" :aria-label="t('home.recenter')" class="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-faro-accent text-lg shadow-panelShadow hover:scale-105 transition" @click="recenter">
          <i class="fa-solid fa-compass" aria-hidden="true"></i>
        </button>
      </div>

      <div class="flex items-center justify-between pointer-events-auto">
        <button type="button" class="glass-panel px-4 py-2 rounded-full flex items-center gap-2 text-xs md:text-sm text-gray-200 hover:border-faro-accent transition">
          <i class="fa-solid fa-ban text-gray-400" aria-hidden="true"></i>
          <span>{{ t('home.avoid') }}</span>
        </button>
        <div class="glass-panel rounded-full flex items-center p-1 gap-1">
          <button type="button" :aria-label="t('home.zoomIn')" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white font-bold text-sm transition" @click="map.zoomIn()">+</button>
          <button type="button" :aria-label="t('home.zoomOut')" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white font-bold text-sm transition" @click="map.zoomOut()">-</button>
        </div>
      </div>
    </div>

    <!-- VISTA MAPPA: azioni in basso -->
    <div class="view-panel relative z-10 mt-auto dock-width nav-mb space-y-3 pointer-events-none" :class="{ 'is-hidden': view !== 'home' }">
      <div class="glass-panel rounded-full px-5 py-2.5 flex items-center gap-2 text-xs md:text-sm text-gray-200 w-max mx-auto border-red-500/40 shadow-glowRed pointer-events-auto">
        <i class="fa-solid fa-volume-high text-faro-red" aria-hidden="true"></i>
        <span v-html="t('home.nearby')"></span>
      </div>

      <div class="flex items-center gap-3 pointer-events-auto">
        <button type="button" class="flex-1 btn-blue text-white py-4 px-6 rounded-full font-bold flex items-center justify-between shadow-glowBlue text-sm md:text-base" @click="router.push('/route')">
          <div class="w-7 h-7 rounded-full bg-black/20 flex items-center justify-center"><i class="fa-solid fa-route text-xs" aria-hidden="true"></i></div>
          <span>{{ t('home.plan') }}</span>
          <div class="w-7"></div>
        </button>
        <button type="button" class="btn-red text-white py-4 px-6 rounded-full flex items-center justify-center gap-2 text-sm md:text-base font-bold shadow-glowRed flex-shrink-0" @click="router.push({ path: '/', hash: '#avvisi' })">
          <i class="fa-solid fa-volume-high text-base" aria-hidden="true"></i>
          <span>{{ t('home.report') }}</span>
        </button>
      </div>
    </div>

    <!-- VISTA AVVISI -->
    <div class="view-panel absolute inset-0 z-10 pointer-events-none" :class="{ 'is-hidden': view !== 'report' }">
      <div class="absolute top-4 inset-x-0 dock-width flex items-center gap-3 pointer-events-auto">
        <button type="button" :aria-label="t('home.backMap')" class="w-11 h-11 rounded-full glass-panel flex items-center justify-center text-white flex-shrink-0" @click="router.push('/')">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
        <div class="flex-1 glass-panel rounded-full px-4 py-2.5 flex items-center gap-2 text-sm text-gray-200">
          <i class="fa-solid fa-location-crosshairs text-faro-accent" aria-hidden="true"></i>
          <span>{{ t('home.fromHere') }}</span>
        </div>
      </div>

      <div class="absolute inset-x-0 dock-width nav-bottom">
        <div class="glass-panel rounded-3xl p-4 space-y-3 pointer-events-auto">
          <div>
            <h1 class="text-2xl font-black text-white">{{ t('home.notice') }}</h1>
            <p class="text-sm text-gray-200">{{ t('home.noticeSub') }}</p>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <button v-for="c in CATEGORIES" :key="c.id" type="button" class="report-tile glass-card rounded-2xl p-3 flex items-center gap-3 text-left"
                    :class="{ 'report-sent': sentTile === c.id }" @click="sendReport(c.id)">
              <span class="w-10 h-10 rounded-xl flex items-center justify-center text-base flex-shrink-0" :class="c.color"><i class="fa-solid" :class="c.icon" aria-hidden="true"></i></span>
              <span class="text-sm font-bold text-white">{{ t('report.' + c.id) }}</span>
            </button>
          </div>

          <button type="button" :aria-expanded="detailsOpen" aria-controls="details-box" class="w-full glass-card rounded-full px-5 py-3 flex items-center justify-center gap-2 text-sm font-semibold text-white" @click="toggleDetails">
            <i class="fa-solid fa-pen" aria-hidden="true"></i>
            <span>{{ t('home.addDetails') }}</span>
          </button>
          <div id="details-box" :hidden="!detailsOpen">
            <label for="details-text" class="text-xs font-medium text-gray-200">{{ t('home.detailsLabel') }}</label>
            <textarea id="details-text" ref="detailsField" v-model="details" rows="2" maxlength="200" :placeholder="t('home.detailsPh')"
                      class="mt-1 w-full glass-input text-sm rounded-xl px-3 py-2 text-white"></textarea>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
