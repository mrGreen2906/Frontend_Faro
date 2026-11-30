<script setup>
// Login (US-02): email + password oppure Google. Se va a buon fine si entra nell'app.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, apiErrorKey } from '../api.js'
import { t } from '../i18n/index.js'
import { setLoggedUser } from '../states/loggedUser.js'
import { getPendingEmail } from '../states/signup.js'
import { showToast } from '../states/toast.js'
import FormError from '../components/FormError.vue'
import PasswordInput from '../components/PasswordInput.vue'
import GoogleButton from '../components/GoogleButton.vue'

const router = useRouter()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const email = ref('')
const password = ref('')
const errorKey = ref('')       // chiave di traduzione dell'errore (vuota = nessun errore)
const showResend = ref(false)  // "Reinvia email di verifica"
const loading = ref(false)

// Dopo il login: l'operatore del Comune va all'area admin, il cittadino alla mappa
function enter(data) {
  setLoggedUser(data)
  const user = (data && data.user) || {}
  router.push(user.role === 'operatore' ? '/admin' : '/')
}

async function login() {
  errorKey.value = ''
  showResend.value = false
  const mail = email.value.trim().toLowerCase()

  if (!mail || !password.value) { errorKey.value = 'login.error'; return }
  if (!EMAIL_RE.test(mail)) { errorKey.value = 'reg.errEmail'; return }

  loading.value = true
  const res = await api.login(mail, password.value)
  loading.value = false

  if (res.ok) { enter(res.data); return }
  errorKey.value = apiErrorKey(res)
  if (res.code === 'EMAIL_NOT_VERIFIED' || res.status === 403) showResend.value = true
}

// Reinvia il link di verifica all'email scritta nel form (o a quella usata alla registrazione)
async function resend() {
  const mail = (email.value || getPendingEmail()).trim().toLowerCase()
  if (!EMAIL_RE.test(mail)) { errorKey.value = 'reg.errEmail'; return }
  const res = await api.resendVerification(mail)
  if (res.ok) showToast(t('reg.resent'))
  else errorKey.value = apiErrorKey(res)
}
</script>

<template>
  <section class="w-full h-full flex flex-col md:flex-row items-center justify-center p-4 md:p-12 bg-gradient-to-br from-[#060e20] via-faro-bg to-[#02050b] overflow-y-auto aurora-bg">
    <div class="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between gap-8 my-auto">

      <!-- Colonna del marchio -->
      <div class="w-full md:w-1/2 space-y-4 text-center md:text-left">
        <div class="hide-small inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-faro-blue/20 border border-faro-accent/40 text-faro-accent text-xs font-semibold">
          <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
          <span>{{ t('login.badge') }}</span>
        </div>
        <h1 class="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">Faro</h1>
        <p class="text-lg md:text-xl text-gray-300 font-light">{{ t('login.tagline') }}</p>
        <p class="hide-small text-xs md:text-sm text-gray-400 max-w-md">{{ t('login.desc') }}</p>
      </div>

      <!-- Scheda del form -->
      <div class="w-full md:w-1/2 max-w-md">
        <div class="glass-panel p-6 sm:p-8 rounded-3xl space-y-5 shadow-panelShadow">
          <div>
            <h2 class="text-2xl font-bold text-white">{{ t('c.login') }}</h2>
            <p class="text-xs text-gray-400 mt-1">{{ t('login.sub') }}</p>
          </div>

          <form novalidate class="space-y-4" @submit.prevent="login">
            <div class="relative">
              <i class="fa-regular fa-envelope absolute left-4 top-3.5 text-gray-400 text-sm" aria-hidden="true"></i>
              <input v-model="email" type="email" :aria-label="t('c.email')" :placeholder="t('c.email')" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false"
                     class="w-full glass-input text-sm rounded-xl pl-11 pr-4 py-3 text-white">
            </div>

            <PasswordInput v-model="password" autocomplete="current-password" :aria-label="t('c.password')" :placeholder="t('c.password')" />

            <FormError :message="errorKey && t(errorKey)" />

            <button v-if="showResend" type="button" class="w-full text-xs text-faro-accent underline py-1" @click="resend">
              {{ t('reg.resend') }}
            </button>

            <button type="submit" :disabled="loading" class="w-full btn-blue text-white font-bold py-3.5 px-6 rounded-full flex items-center justify-center gap-3 text-sm shadow-glowBlue disabled:opacity-60">
              <span class="w-6 h-6 rounded-full bg-black/20 flex items-center justify-center">
                <i class="fa-solid fa-arrow-right text-xs" aria-hidden="true"></i>
              </span>
              <span>{{ t('c.login') }}</span>
            </button>
          </form>

          <div class="flex items-center my-3">
            <div class="flex-grow border-t border-gray-800"></div>
            <span class="px-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">{{ t('login.or') }}</span>
            <div class="flex-grow border-t border-gray-800"></div>
          </div>

          <GoogleButton text="continue_with" @success="enter($event.data)" @error="errorKey = apiErrorKey($event)" />

          <div class="flex items-center justify-between text-xs pt-4 border-t border-gray-800">
            <span class="text-gray-400">{{ t('login.noAccount') }}</span>
            <button type="button" class="px-4 py-2 rounded-full border border-gray-600 hover:border-faro-accent text-white font-medium transition hover:bg-white/5" @click="router.push('/register')">
              {{ t('c.createAccount') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
