<script setup>
import { lang, setLang, LANGS, LANG_NAMES, t } from '../i18n/index.js'
</script>

<template>
  <div class="lang-float" role="group" :aria-label="t('lang.label')">
    <button v-for="code in LANGS" :key="code" type="button" class="lang-btn"
            :lang="code" :aria-label="LANG_NAMES[code]" :aria-pressed="code === lang"
            @click="setLang(code)">{{ code.toUpperCase() }}</button>
  </div>
</template>
