<script setup>
// Registrazione (US-01): il server invia una email con il link di verifica.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, apiErrorKey } from '../api.js'
import { t } from '../i18n/index.js'
import { setLoggedUser, setNickname } from '../states/loggedUser.js'
import { setPendingEmail, setConsents } from '../states/signup.js'
import { askConsents, openPrivacy } from '../states/dialogs.js'
import { showToast } from '../states/toast.js'
import FormError from '../components/FormError.vue'
import PasswordInput from '../components/PasswordInput.vue'
import GoogleButton from '../components/GoogleButton.vue'

const router = useRouter()
const NICK_RE = /^[a-zA-Z0-9_-]{3,30}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const nick = ref('')
const email = ref('')
const pass = ref('')
const pass2 = ref('')
const errorKey = ref('')
const loading = ref(false)
const done = ref(false)          // true = registrazione inviata, mostro "Controlla la tua email"
const registeredEmail = ref('')
const googleReady = ref(false)   // true dopo che l'utente ha dato i consensi (serve per Google)

// Controlli sul telefono prima di disturbare il server (le regole sono quelle dell'API)
function validate() {
  if (!NICK_RE.test(nick.value.trim())) return 'reg.errNick'
  if (!EMAIL_RE.test(email.value.trim().toLowerCase())) return 'reg.errEmail'
  if (pass.value.length < 8 || !/[A-Za-z]/.test(pass.value) || !/[0-9]/.test(pass.value)) return 'reg.errPass'
  if (pass.value !== pass2.value) return 'reg.errMatch'
  return null
}

async function register() {
  errorKey.value = ''
  const problem = validate()
  if (problem) { errorKey.value = problem; return }

  // Servono entrambi i consensi: se mancano compare il banner con le due caselle
  if (!(await askConsents())) return

  loading.value = true
  const mail = email.value.trim().toLowerCase()
  const res = await api.register(mail, pass.value, nick.value.trim())
  loading.value = false

  if (!res.ok) { errorKey.value = apiErrorKey(res); return }

  registeredEmail.value = mail
  setConsents({ location: true, tandem: true })
  setNickname(nick.value.trim())   // per il saluto dopo la verifica
  setPendingEmail(mail)
  done.value = true
}

async function resend() {
  const res = await api.resendVerification(registeredEmail.value)
  showToast(res.ok ? t('reg.resent') : t(apiErrorKey(res)))
}

// Google: il pulsante vero è dentro un iframe di Google, quindi non possiamo intercettare il clic.
// Finché i consensi non sono dati lo copriamo con un pulsante trasparente che apre il banner.
async function askForGoogle() {
  if (await askConsents()) {
    googleReady.value = true
    showToast(t('reg.googleConsent'))
  }
}

function googleDone(res) {
  setConsents({ location: true, tandem: true })
  setLoggedUser(res.data)
  const user = (res.data && res.data.user) || {}
  router.push(user.role === 'operatore' ? '/admin' : '/')
}

const googleNick = () => (NICK_RE.test(nick.value.trim()) ? nick.value.trim() : undefined)
</script>

<template>
  <section class="w-full h-full flex flex-col items-center justify-center p-4 md:p-12 bg-gradient-to-br from-[#060e20] via-faro-bg to-[#02050b] overflow-y-auto aurora-bg">
    <div class="w-full max-w-md my-auto space-y-4">
      <div class="text-center space-y-1">
        <h1 class="text-3xl font-black text-white">Faro</h1>
        <h2 class="text-lg font-bold text-gray-300">{{ t('reg.heading') }}</h2>
      </div>

      <div class="glass-panel p-5 sm:p-6 rounded-3xl space-y-3 shadow-panelShadow">
        <form v-if="!done" novalidate class="space-y-2.5" @submit.prevent="register">
          <div class="relative">
            <i class="fa-regular fa-user absolute left-4 top-3.5 text-gray-400" aria-hidden="true"></i>
            <input v-model="nick" type="text" :aria-label="t('reg.nick')" autocomplete="username" maxlength="30" :placeholder="t('reg.nick')"
                   class="w-full glass-input text-sm rounded-xl pl-11 pr-4 py-3 text-white">
          </div>

          <div class="relative">
            <i class="fa-regular fa-envelope absolute left-4 top-3.5 text-gray-400" aria-hidden="true"></i>
            <input v-model="email" type="email" :aria-label="t('c.email')" autocomplete="email" :placeholder="t('c.email')"
                   class="w-full glass-input text-sm rounded-xl pl-11 pr-4 py-3 text-white">
          </div>

          <PasswordInput v-model="pass" autocomplete="new-password" :aria-label="t('reg.passAria')" :placeholder="t('reg.passPh')" />
          <PasswordInput v-model="pass2" autocomplete="new-password" :aria-label="t('reg.repeat')" :placeholder="t('reg.repeat')" />

          <!-- Apre il pannello con informativa e norme -->
          <button type="button" aria-haspopup="dialog" class="w-full glass-card rounded-2xl px-4 py-3 flex items-center gap-3 text-left hover:border-faro-accent transition" @click="openPrivacy">
            <i class="fa-solid fa-shield-halved text-faro-accent" aria-hidden="true"></i>
            <span class="flex-1 text-xs text-gray-200 leading-snug">{{ t('reg.infoOpen') }}</span>
            <i class="fa-solid fa-chevron-right text-xs text-gray-400" aria-hidden="true"></i>
          </button>

          <FormError :message="errorKey && t(errorKey)" />

          <button type="submit" :disabled="loading" class="w-full btn-blue text-white font-bold py-3.5 px-6 rounded-full flex items-center justify-center gap-3 text-sm shadow-glowBlue disabled:opacity-60">
            <span class="w-6 h-6 rounded-full bg-black/20 flex items-center justify-center">
              <i class="fa-solid fa-check text-xs" aria-hidden="true"></i>
            </span>
            <span>{{ t('c.createAccount') }}</span>
          </button>
        </form>

        <!-- Dopo la registrazione: invito a controllare la email -->
        <div v-else class="text-center space-y-4 py-2">
          <div class="w-14 h-14 mx-auto rounded-full bg-faro-blue/30 border border-faro-accent/50 flex items-center justify-center text-faro-accent text-xl">
            <i class="fa-regular fa-envelope" aria-hidden="true"></i>
          </div>
          <h3 class="text-xl font-bold text-white">{{ t('reg.successTitle') }}</h3>
          <p class="text-sm text-gray-300">{{ t('reg.successText') }}</p>
          <button type="button" class="text-xs text-faro-accent underline py-1" @click="resend">{{ t('reg.resend') }}</button>
          <button type="button" class="w-full btn-blue text-white font-bold py-3.5 px-6 rounded-full text-sm shadow-glowBlue" @click="router.push('/login')">{{ t('reg.toLogin') }}</button>
        </div>

        <div class="relative">
          <GoogleButton text="signup_with" :get-nickname="googleNick" @success="googleDone" @error="errorKey = apiErrorKey($event)" />
          <button v-if="!googleReady" type="button" class="absolute inset-0 z-10 cursor-pointer" :aria-label="t('reg.google')" @click="askForGoogle"></button>
        </div>

        <div class="flex items-center justify-between text-xs pt-3 border-t border-gray-800">
          <span class="text-gray-400">{{ t('reg.haveAccount') }}</span>
          <button type="button" class="px-4 py-2 rounded-full border border-gray-600 hover:border-faro-accent text-white font-medium transition hover:bg-white/5" @click="router.push('/login')">
            {{ t('c.login') }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
