<script setup>
// Segnaposto per le schermate non ancora realizzate (Tandem, Profilo, percorsi, admin)
import { useRouter } from 'vue-router'
import { t } from '../i18n/index.js'

const router = useRouter()
</script>

<template>
  <section class="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center bg-gradient-to-br from-[#060e20] via-faro-bg to-[#02050b]">
    <i class="fa-solid fa-lightbulb text-3xl text-faro-accent" aria-hidden="true"></i>
    <h1 class="text-2xl font-black text-white">{{ t('soon.title') }}</h1>
    <p class="text-sm text-gray-300">{{ t('soon.text') }}</p>
    <button type="button" class="btn-blue text-white font-bold py-3 px-6 rounded-full text-sm shadow-glowBlue" @click="router.push('/')">{{ t('soon.back') }}</button>
  </section>
</template>
