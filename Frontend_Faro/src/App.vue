<script setup>
import { useRoute } from 'vue-router'
import { t } from './i18n/index.js'
import LoadingScreen from './components/LoadingScreen.vue'
import BottomNav from './components/BottomNav.vue'
import LangSwitcher from './components/LangSwitcher.vue'
import A11yToggle from './components/A11yToggle.vue'
import ToastHost from './components/ToastHost.vue'
import PrivacyModal from './components/PrivacyModal.vue'
import ConsentBanner from './components/ConsentBanner.vue'

const route = useRoute()

// Link "Vai al contenuto principale" (solo da tastiera)
function skipToMain() {
  document.getElementById('main-content')?.focus()
}
</script>

<template>
  <a href="#main-content" class="skip-link" @click.prevent="skipToMain">{{ t('a11y.skip') }}</a>
  <LoadingScreen />

  <!-- Selettore lingua e pulsante accessibilità: solo login e registrazione -->
  <template v-if="route.meta.float">
    <LangSwitcher />
    <A11yToggle />
  </template>

  <main id="main-content" tabindex="-1" class="flex-1 w-full relative overflow-hidden flex">
    <RouterView />
  </main>

  <BottomNav v-if="route.meta.nav" />
  <PrivacyModal />
  <ConsentBanner />
  <ToastHost />
</template>
