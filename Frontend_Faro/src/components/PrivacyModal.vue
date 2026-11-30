<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { privacyOpen, closePrivacy } from '../states/dialogs.js'
import { t } from '../i18n/index.js'

const tab = ref('info')          // 'info' | 'laws'
const closeBtn = ref(null)
let opener = null                // elemento che ha aperto il pannello: il focus torna lì alla chiusura

watch(privacyOpen, async (open) => {
  if (open) {
    opener = document.activeElement
    tab.value = 'info'
    await nextTick()
    closeBtn.value?.focus()
  } else if (opener && opener.focus) {
    opener.focus()
  }
})

function onKey(e) { if (e.key === 'Escape' && privacyOpen.value) closePrivacy() }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div v-if="privacyOpen" id="privacy-modal" class="is-open fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70"
       role="dialog" aria-modal="true" aria-labelledby="privacy-title" @click.self="closePrivacy">
    <div class="glass-panel w-full max-w-2xl max-h-full overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-3 shadow-panelShadow">
      <div class="flex items-center gap-3">
        <h2 id="privacy-title" class="flex-1 text-lg font-black text-white">{{ t('priv.title') }}</h2>
        <button ref="closeBtn" type="button" :aria-label="t('priv.close')" class="w-9 h-9 rounded-full glass-card flex items-center justify-center text-white flex-shrink-0" @click="closePrivacy">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>

      <div role="tablist" class="flex gap-2">
        <button type="button" role="tab" class="privacy-tab flex-1 rounded-full px-4 py-2 text-xs font-bold" :aria-selected="tab === 'info'" @click="tab = 'info'">{{ t('priv.tabInfo') }}</button>
        <button type="button" role="tab" class="privacy-tab flex-1 rounded-full px-4 py-2 text-xs font-bold" :aria-selected="tab === 'laws'" @click="tab = 'laws'">{{ t('priv.tabLaws') }}</button>
      </div>

      <div v-if="tab === 'info'" role="tabpanel" class="space-y-2.5 text-xs text-gray-300 leading-snug">
        <section><h3 class="text-sm font-bold text-white">{{ t('priv.h1') }}</h3><p>{{ t('priv.p1') }}</p></section>
        <section>
          <h3 class="text-sm font-bold text-white">{{ t('priv.h2') }}</h3>
          <ul class="space-y-1 list-disc pl-4">
            <li v-html="t('priv.p2a')"></li><li v-html="t('priv.p2b')"></li><li v-html="t('priv.p2c')"></li>
          </ul>
        </section>
        <section><h3 class="text-sm font-bold text-white">{{ t('priv.h3') }}</h3><p>{{ t('priv.p3') }}</p></section>
        <section><h3 class="text-sm font-bold text-white">{{ t('priv.h4') }}</h3><p>{{ t('priv.p4') }}</p></section>
        <section><h3 class="text-sm font-bold text-white">{{ t('priv.h5') }}</h3><p>{{ t('priv.p5') }}</p></section>
      </div>

      <div v-else role="tabpanel" class="space-y-2 text-xs text-gray-300 leading-snug">
        <p>{{ t('priv.lawsIntro') }}</p>
        <ul class="space-y-1.5 list-disc pl-4">
          <li v-for="n in 7" :key="n" v-html="t('priv.l' + n)"></li>
        </ul>
      </div>
    </div>
  </div>
</template>
