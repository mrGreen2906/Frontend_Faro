<script setup>
// Pagina di benvenuto (provvisoria): saluta l'utente e permette di uscire.
import { useRouter } from 'vue-router'
import { api } from '../api.js'
import { t } from '../i18n/index.js'
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js'

const router = useRouter()

async function logout() {
  await api.logout()        // chiude la sessione sul server (se c'è)
  clearLoggedUser()         // dimentica token, ruolo e nome
  router.push('/login')
}
</script>

<template>
  <section class="fixed inset-0 z-40 bg-white text-slate-900 flex flex-col items-center justify-center gap-6 p-5 text-center">
    <h1 class="text-3xl font-bold">
      {{ loggedUser.nickname ? t('welcome.hello', { name: loggedUser.nickname }) : t('welcome.helloNoName') }}
    </h1>
    <button type="button" class="border-2 border-slate-400 text-slate-700 px-6 py-2 rounded-full hover:bg-slate-100" @click="logout">
      {{ t('welcome.logout') }}
    </button>
  </section>
</template>
