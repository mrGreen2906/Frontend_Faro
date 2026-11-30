<script setup>
import { ref } from 'vue'
import { a11yOn, setA11y } from '../states/a11y.js'
import { t } from '../i18n/index.js'

const announce = ref('')   // messaggio letto dagli screen reader

function toggle() {
  setA11y(!a11yOn.value)
  announce.value = a11yOn.value ? t('a11y.msgOn') : t('a11y.msgOff')
}
</script>

<template>
  <button type="button" class="a11y-toggle" :aria-pressed="a11yOn" @click="toggle">
    <i class="fa-solid fa-universal-access" aria-hidden="true"></i>
    <span>{{ a11yOn ? t('a11y.toggleOn') : t('a11y.toggle') }}</span>
  </button>
  <div class="sr-only" role="status">{{ announce }}</div>
</template>
