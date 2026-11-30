// Chiamate al backend Faro. Ogni funzione restituisce sempre:
//   { ok: true, status, data }                    se va bene
//   { ok: false, status, code, message }          se c'è un errore (code 'NETWORK' = server non raggiungibile)
import { API_BASE } from './config.js'
import { lang } from './i18n/index.js'
import { loggedUser } from './states/loggedUser.js'

async function request(path, method, body) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  // Se il backend ci ha dato un token JWT lo mandiamo come nelle slide (Authorization: Bearer ...)
  if (loggedUser.token) headers['Authorization'] = 'Bearer ' + loggedUser.token

  let res
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      credentials: 'include',   // se invece il backend usa il cookie di sessione
      body: body ? JSON.stringify(body) : undefined
    })
  } catch (e) {
    return { ok: false, status: 0, code: 'NETWORK', message: null }
  }
  let json = null
  try { json = await res.json() } catch (e) {}
  if (res.ok) return { ok: true, status: res.status, data: json && json.data }
  const err = (json && json.error) || {}
  return { ok: false, status: res.status, code: err.code || null, message: err.message || null }
}

export const api = {
  register: (email, password, nickname) => request('/auth/register', 'POST', { email, password, nickname, lang: lang.value }),
  verifyEmail: (token) => request('/auth/verify-email', 'POST', { token }),
  resendVerification: (email) => request('/auth/resend-verification', 'POST', { email, lang: lang.value }),
  login: (email, password) => request('/auth/login', 'POST', { email, password }),
  logout: () => request('/auth/logout', 'POST'),
  // Google: il frontend manda l'ID token ricevuto da Google, il backend lo verifica
  google: (idToken, preferredNickname) => {
    const body = { idToken }
    if (preferredNickname) body.preferredNickname = preferredNickname
    return request('/auth/google', 'POST', body)
  }
}

// Da risposta di errore a chiave di traduzione da mostrare
export function apiErrorKey(res) {
  if (res.code === 'NETWORK') return 'err.network'
  if (res.code === 'EMAIL_ALREADY_EXISTS') return 'err.emailExists'
  if (res.code === 'NICKNAME_ALREADY_EXISTS') return 'err.nickExists'
  if (res.code === 'EMAIL_NOT_VERIFIED' || res.status === 403) return 'err.notVerified'
  if (res.status === 401) return 'login.error'
  if (res.status === 429) return 'err.tooMany'
  if (res.status === 400 || res.status === 422) return 'err.invalid'
  return 'err.generic'
}
