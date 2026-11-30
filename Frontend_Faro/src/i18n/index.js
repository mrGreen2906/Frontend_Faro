// Traduzioni IT / EN / DE (RNF5). La lingua è una "ref": cambiandola, i testi nelle pagine si aggiornano da soli.
import { ref } from 'vue'
import { TRANSLATIONS } from './translations.js'

export const LANGS = ['it', 'en', 'de']
export const LANG_NAMES = { it: 'Italiano', en: 'English', de: 'Deutsch' }

let saved = null
try { saved = localStorage.getItem('faro_lang') } catch (e) {}

export const lang = ref(LANGS.includes(saved) ? saved : 'it')
document.documentElement.lang = lang.value

export function setLang(code) {
  if (!LANGS.includes(code)) return
  lang.value = code
  document.documentElement.lang = code
  try { localStorage.setItem('faro_lang', code) } catch (e) {}
}

// t('chiave') oppure t('chiave', { nome: valore }). Se manca la traduzione si usa l'italiano.
export function t(key, params) {
  let text = TRANSLATIONS[lang.value][key]
  if (text === undefined) text = TRANSLATIONS.it[key]
  if (text === undefined) return key
  if (params) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? params[name] : m))
  return text
}
