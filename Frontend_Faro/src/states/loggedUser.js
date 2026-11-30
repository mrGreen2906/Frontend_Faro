// Utente collegato: stato condiviso e reattivo (come nelle slide), salvato in localStorage
import { reactive } from 'vue'

const KEY = 'loggedUser'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(loggedUser)) } catch (e) {}
}

// role: 'user' (cittadino) oppure 'admin' (operatore). Senza role l'utente non è entrato.
const loggedUser = reactive({ token: undefined, email: undefined, nickname: undefined, role: undefined, ...load() })

// Chiamata dopo login / Google con la risposta del server (data.user, ed eventualmente data.token)
function setLoggedUser(data) {
  const user = (data && data.user) || {}
  loggedUser.token = (data && data.token) || undefined
  loggedUser.email = user.email || loggedUser.email
  loggedUser.nickname = user.nickname || user.username || user.name || loggedUser.nickname
  loggedUser.role = user.role === 'operatore' ? 'admin' : 'user'
  save()
}

// Solo il nome (registrazione / verifica email): serve al saluto, ma l'utente NON è ancora entrato
function setNickname(nickname) {
  if (!nickname) return
  loggedUser.nickname = nickname
  save()
}

function clearLoggedUser() {
  loggedUser.token = loggedUser.email = loggedUser.nickname = loggedUser.role = undefined
  try { localStorage.removeItem(KEY) } catch (e) {}
}

const isLoggedIn = () => !!loggedUser.role

export { loggedUser, setLoggedUser, setNickname, clearLoggedUser, isLoggedIn }
