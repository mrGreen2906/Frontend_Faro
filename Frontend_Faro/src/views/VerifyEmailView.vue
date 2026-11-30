<script setup>
// Conferma email (US-01): il link nella email arriva qui con ?token=...
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, apiErrorKey } from '../api.js'
import { t } from '../i18n/index.js'
import { setNickname } from '../states/loggedUser.js'
import { showToast } from '../states/toast.js'
import FormError from '../components/FormError.vue'

const route = useRoute()
const router = useRouter()

const state = ref('loading')   // 'loading' | 'ok' | 'error'
const email = ref('')
const errorKey = ref('')

onMounted(async () => {
  const token = route.query.token
  if (!token) { state.value = 'error'; return }
  const res = await api.verifyEmail(token)
  if (res.ok) {
    const user = res.data && res.data.user
    if (user) setNickname(user.nickname || user.username || user.name)
    state.value = 'ok'
  } else {
    state.value = 'error'
  }
})

// Se il link è scaduto se ne può chiedere uno nuovo
async function resend() {
  errorKey.value = ''
  const mail = email.value.trim().toLowerCase()
  if (!mail) return
  const res = await api.resendVerification(mail)
  if (res.ok) showToast(t('reg.resent'))
  else errorKey.value = apiErrorKey(res)
}
</script>

<template>
  <section class="w-full h-full flex flex-col items-center justify-center p-4 md:p-12 bg-gradient-to-br from-[#060e20] via-faro-bg to-[#02050b] overflow-y-auto aurora-bg">
    <div class="w-full max-w-md my-auto space-y-4">
      <div class="text-center"><h1 class="text-3xl font-black text-white">Faro</h1></div>

      <div class="glass-panel p-6 sm:p-8 rounded-3xl text-center space-y-4 shadow-panelShadow" aria-live="polite">

        <div v-if="state === 'loading'" class="space-y-3 py-4">
          <span class="loading loading-spinner loading-lg text-info" aria-hidden="true"></span>
          <h2 class="text-lg font-bold text-white">{{ t('ver.loading') }}</h2>
        </div>

        <div v-else-if="state === 'ok'" class="space-y-4">
          <div class="w-14 h-14 mx-auto rounded-full bg-green-900/40 border border-green-500/50 flex items-center justify-center text-green-400 text-xl">
            <i class="fa-solid fa-check" aria-hidden="true"></i>
          </div>
          <h2 class="text-xl font-bold text-white">{{ t('ver.okTitle') }}</h2>
          <p class="text-sm text-gray-300">{{ t('ver.okText') }}</p>
          <button type="button" class="w-full btn-blue text-white font-bold py-3.5 px-6 rounded-full text-sm shadow-glowBlue" @click="router.push('/benvenuto')">{{ t('ver.continue') }}</button>
        </div>

        <div v-else class="space-y-4">
          <div class="w-14 h-14 mx-auto rounded-full bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400 text-xl">
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          </div>
          <h2 class="text-xl font-bold text-white">{{ t('ver.errTitle') }}</h2>
          <p class="text-sm text-gray-300">{{ t('ver.errText') }}</p>
          <form novalidate class="space-y-3 text-left" @submit.prevent="resend">
            <div class="relative">
              <i class="fa-regular fa-envelope absolute left-4 top-3.5 text-gray-400" aria-hidden="true"></i>
              <input v-model="email" type="email" :aria-label="t('c.email')" autocomplete="email" :placeholder="t('c.email')"
                     class="w-full glass-input text-sm rounded-xl pl-11 pr-4 py-3 text-white">
            </div>
            <FormError :message="errorKey && t(errorKey)" />
            <button type="submit" class="w-full btn-blue text-white font-bold py-3.5 px-6 rounded-full text-sm shadow-glowBlue">{{ t('ver.send') }}</button>
          </form>
          <button type="button" class="text-xs text-gray-400 underline" @click="router.push('/login')">{{ t('c.login') }}</button>
        </div>
      </div>
    </div>
  </section>
</template>
